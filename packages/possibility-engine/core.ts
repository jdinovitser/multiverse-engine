/**
 * Possibility Engine core: the browser-independent extension contract.
 *
 * What the engine provides: input parsing hooks, a reproducible seeded random
 * context, output validation, explicit failures and an optional registry.
 * What a strategy provides: its own input type, output type and generation rules.
 *
 * This module imports only `./random`. It must never import React, browser
 * storage, the API client or an application. `core.test.ts` enforces that.
 */
import { hash, pick, random } from './random';

export { hash, pick, random };

/** Result of parsing untrusted input. Strategies return errors instead of throwing. */
export type Validation<T> = { ok: true; value: T } | { ok: false; error: string };
export const valid = <T>(value: T): Validation<T> => ({ ok: true, value });
export const invalid = (error: string): Validation<never> => ({ ok: false, error });

/** Everything a strategy may use to generate. Equal seed gives an equal random stream. */
export interface StrategyContext {
  readonly strategyId: string;
  /** Unsigned 32-bit seed used for this run. */
  readonly seed: number;
  /** Seeded stream of numbers in [0, 1). Consumed in call order. */
  readonly rng: () => number;
  /** Choose one item using the seeded stream. Throws on an empty list. */
  pick<T>(items: readonly T[]): T;
  /** Stable 32-bit string hash, for deriving ids that must repeat for equal input. */
  hash(value: string): number;
}

export interface StrategyDefinition<Input, Output> {
  /** Lowercase kebab-case identifier, for example `writing-warmup`. */
  readonly id: string;
  /** Normalize and validate untrusted input. Return `invalid(message)` to reject it. */
  parseInput(raw: unknown): Validation<Input>;
  /** Optional seed rule. The default hashes the strategy id and the parsed input. */
  deriveSeed?(input: Input): number;
  /** Produce the result. Use only `context` for randomness so runs are reproducible. */
  generate(input: Input, context: StrategyContext): Output;
  /** Return an error message when the output is unusable, otherwise null. */
  validateOutput?(output: Output): string | null;
  /** Optional step that runs after validation, for example computing totals. */
  finalize?(output: Output, context: StrategyContext, input: Input): Output;
}

export interface RunOptions {
  /** Explicit seed. Overrides the strategy's seed rule. Must be a finite number. */
  seed?: number;
}

export interface StrategyRun<Output> {
  strategyId: string;
  seed: number;
  output: Output;
}

export type StrategyErrorCode =
  | 'invalid-strategy'
  | 'unknown-strategy'
  | 'invalid-input'
  | 'invalid-output'
  | 'generation-failed';

/** Every failure from the runner. `message` is safe to show; `cause` keeps the original. */
export class StrategyError extends Error {
  constructor(
    readonly code: StrategyErrorCode,
    message: string,
    readonly strategyId: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = 'StrategyError';
  }
}

const STRATEGY_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** Throws `invalid-strategy` when a definition cannot be run. */
export function assertStrategy(strategy: unknown): asserts strategy is StrategyDefinition<unknown, unknown> {
  const candidate = strategy as Partial<StrategyDefinition<unknown, unknown>> | null;
  const id = typeof candidate?.id === 'string' ? candidate.id : '(unnamed)';
  const fail = (reason: string): never => { throw new StrategyError('invalid-strategy', `Strategy ${id}: ${reason}`, id); };
  if (!candidate || typeof candidate !== 'object') fail('a strategy must be an object.');
  if (typeof candidate!.id !== 'string' || !STRATEGY_ID.test(candidate!.id)) fail('id must be lowercase kebab-case, such as "writing-warmup".');
  if (typeof candidate!.parseInput !== 'function') fail('parseInput must be a function.');
  if (typeof candidate!.generate !== 'function') fail('generate must be a function.');
  for (const optional of ['deriveSeed', 'validateOutput', 'finalize'] as const) {
    if (candidate![optional] !== undefined && typeof candidate![optional] !== 'function') fail(`${optional} must be a function when provided.`);
  }
}

/** Identity helper that checks the definition immediately and keeps type inference. */
export function defineStrategy<Input, Output>(strategy: StrategyDefinition<Input, Output>): StrategyDefinition<Input, Output> {
  assertStrategy(strategy);
  return strategy;
}

/** JSON with sorted keys, so equal inputs always produce the same seed text. */
export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(item => stableStringify(item === undefined ? null : item)).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${stableStringify(item)}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Run one strategy: parse input, choose a seed, generate, validate, finalize.
 * Failures throw `StrategyError`; nothing silently falls back to other output.
 */
export function runStrategy<Input, Output>(
  strategy: StrategyDefinition<Input, Output>,
  rawInput: unknown,
  options: RunOptions = {},
): StrategyRun<Output> {
  assertStrategy(strategy);
  const { id } = strategy;

  let parsed: Validation<Input>;
  try { parsed = strategy.parseInput(rawInput); }
  catch (error) { throw new StrategyError('invalid-input', message(error), id, { cause: error }); }
  if (!parsed || typeof parsed !== 'object' || typeof parsed.ok !== 'boolean') {
    throw new StrategyError('invalid-strategy', `Strategy ${id}: parseInput must return valid(value) or invalid(message).`, id);
  }
  if (!parsed.ok) throw new StrategyError('invalid-input', parsed.error, id);
  const input = parsed.value;

  let seed: number;
  if (options.seed !== undefined) {
    if (typeof options.seed !== 'number' || !Number.isFinite(options.seed)) throw new StrategyError('invalid-input', 'The seed must be a finite number.', id);
    seed = options.seed >>> 0;
  } else {
    const derived = strategy.deriveSeed ? strategy.deriveSeed(input) : hash(`${id}:${stableStringify(input)}`);
    if (typeof derived !== 'number' || !Number.isFinite(derived)) throw new StrategyError('invalid-strategy', `Strategy ${id}: deriveSeed must return a finite number.`, id);
    seed = derived >>> 0;
  }

  const rng = random(seed);
  const context: StrategyContext = {
    strategyId: id, seed, rng, hash,
    pick: items => {
      if (!items.length) throw new Error('Cannot pick from an empty list.');
      return pick(items, rng);
    },
  };

  let output: Output;
  try { output = strategy.generate(input, context); }
  catch (error) { throw new StrategyError('generation-failed', message(error), id, { cause: error }); }

  let problem: string | null | undefined;
  try { problem = strategy.validateOutput?.(output); }
  catch (error) { throw new StrategyError('invalid-output', message(error), id, { cause: error }); }
  if (typeof problem === 'string' && problem) throw new StrategyError('invalid-output', problem, id);

  if (strategy.finalize) {
    try { output = strategy.finalize(output, context, input); }
    catch (error) { throw new StrategyError('generation-failed', message(error), id, { cause: error }); }
  }
  return { strategyId: id, seed, output };
}

/** A named set of strategies for applications that switch between several. */
export interface StrategyRegistry {
  register(strategy: StrategyDefinition<any, any>): void;
  has(id: string): boolean;
  get<Input = unknown, Output = unknown>(id: string): StrategyDefinition<Input, Output>;
  list(): string[];
  run<Output = unknown>(id: string, rawInput: unknown, options?: RunOptions): StrategyRun<Output>;
}

export function createStrategyRegistry(initial: readonly StrategyDefinition<any, any>[] = []): StrategyRegistry {
  const strategies = new Map<string, StrategyDefinition<any, any>>();
  const registry: StrategyRegistry = {
    register(strategy) {
      assertStrategy(strategy);
      if (strategies.has(strategy.id)) throw new StrategyError('invalid-strategy', `Strategy ${strategy.id} is already registered.`, strategy.id);
      strategies.set(strategy.id, strategy);
    },
    has: id => strategies.has(id),
    get(id) {
      const found = strategies.get(id);
      if (!found) throw new StrategyError('unknown-strategy', `No strategy is registered as "${id}".`, id);
      return found;
    },
    list: () => [...strategies.keys()],
    run: (id, rawInput, options) => runStrategy(registry.get(id), rawInput, options) as StrategyRun<any>,
  };
  initial.forEach(registry.register);
  return registry;
}
