import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  createStrategyRegistry, defineStrategy, invalid, runStrategy, StrategyError, stableStringify, valid,
  type StrategyDefinition,
} from './core';
import { builtInStrategies, createBuiltInRegistry, generatePossibilities } from './index';

interface DiceInput { sides: number; rolls: number }
interface DiceOutput { rolls: number[]; total: number }
const dice = defineStrategy<DiceInput, DiceOutput>({
  id: 'dice-roller',
  parseInput(raw) {
    const value = raw as Partial<DiceInput> | null;
    if (!value || !Number.isInteger(value.sides) || value.sides! < 2) return invalid('Dice need at least 2 sides.');
    if (!Number.isInteger(value.rolls) || value.rolls! < 1 || value.rolls! > 20) return invalid('Roll between 1 and 20 times.');
    return valid({ sides: value.sides!, rolls: value.rolls! });
  },
  generate: ({ sides, rolls }, context) => {
    const results = Array.from({ length: rolls }, () => 1 + Math.floor(context.rng() * sides));
    return { rolls: results, total: 0 };
  },
  validateOutput: output => (output.rolls.some(n => n < 1) ? 'A die rolled below 1.' : null),
  finalize: output => ({ ...output, total: output.rolls.reduce((a, b) => a + b, 0) }),
});

const failureOf = (fn: () => unknown): StrategyError => {
  try { fn(); } catch (error) { assert.ok(error instanceof StrategyError, `Expected StrategyError, got ${String(error)}`); return error; }
  throw new assert.AssertionError({ message: 'Expected the call to throw.' });
};

describe('strategy contract', () => {
  it('runs an unrelated strategy with typed input and output and finalizes after validation', () => {
    const run = runStrategy(dice, { sides: 6, rolls: 5 });
    assert.equal(run.strategyId, 'dice-roller');
    assert.equal(run.output.rolls.length, 5);
    assert.equal(run.output.total, run.output.rolls.reduce((a, b) => a + b, 0));
    assert.ok(run.output.rolls.every(n => n >= 1 && n <= 6));
  });

  it('is deterministic: equal input and seed repeat, a different seed changes the stream', () => {
    const first = runStrategy(dice, { sides: 20, rolls: 12 }, { seed: 7 });
    const again = runStrategy(dice, { sides: 20, rolls: 12 }, { seed: 7 });
    const other = runStrategy(dice, { sides: 20, rolls: 12 }, { seed: 8 });
    assert.deepEqual(first, again);
    assert.notDeepEqual(first.output.rolls, other.output.rolls);
    assert.equal(first.seed, 7);
  });

  it('derives a stable seed from the input when none is given, independent of key order', () => {
    const a = runStrategy(dice, { sides: 6, rolls: 4 });
    const b = runStrategy(dice, { rolls: 4, sides: 6 });
    const c = runStrategy(dice, { sides: 6, rolls: 5 });
    assert.equal(a.seed, b.seed);
    assert.deepEqual(a.output, b.output);
    assert.notEqual(a.seed, c.seed);
    assert.equal(stableStringify({ b: 1, a: [undefined, { d: 2, c: 3 }] }), '{"a":[null,{"c":3,"d":2}],"b":1}');
  });

  it('normalizes seeds to unsigned 32-bit values and rejects non-finite seeds', () => {
    assert.equal(runStrategy(dice, { sides: 6, rolls: 1 }, { seed: -1 }).seed, 4294967295);
    for (const seed of [Number.NaN, Infinity]) assert.equal(failureOf(() => runStrategy(dice, { sides: 6, rolls: 1 }, { seed })).code, 'invalid-input');
  });

  it('rejects invalid input with the strategy message and the invalid-input code', () => {
    const error = failureOf(() => runStrategy(dice, { sides: 1, rolls: 3 }));
    assert.equal(error.code, 'invalid-input');
    assert.equal(error.message, 'Dice need at least 2 sides.');
    assert.equal(error.strategyId, 'dice-roller');
    assert.equal(failureOf(() => runStrategy(dice, null)).code, 'invalid-input');
  });

  it('turns a throwing parser into invalid-input and keeps the cause', () => {
    const strategy = defineStrategy<string, string>({ id: 'throws-on-parse', parseInput() { throw new Error('boom'); }, generate: x => x });
    const error = failureOf(() => runStrategy(strategy, 'x'));
    assert.equal(error.code, 'invalid-input');
    assert.equal((error.cause as Error).message, 'boom');
  });

  it('fails explicitly on invalid output instead of falling back', () => {
    const broken = defineStrategy<null, number[]>({
      id: 'always-empty', parseInput: () => valid(null), generate: () => [],
      validateOutput: output => (output.length ? null : 'No results were produced.'),
    });
    const error = failureOf(() => runStrategy(broken, null));
    assert.equal(error.code, 'invalid-output');
    assert.equal(error.message, 'No results were produced.');
  });

  it('reports generation errors with the generation-failed code', () => {
    const crashing = defineStrategy<null, null>({ id: 'crashing', parseInput: () => valid(null), generate() { throw new RangeError('out of ideas'); } });
    const error = failureOf(() => runStrategy(crashing, null));
    assert.equal(error.code, 'generation-failed');
    assert.equal(error.message, 'out of ideas');
    assert.ok(error.cause instanceof RangeError);
  });

  it('rejects malformed strategy definitions before running them', () => {
    for (const bad of [null, {}, { id: 'Bad Id', parseInput() {}, generate() {} }, { id: 'ok-id', generate() {} }, { id: 'ok-id', parseInput() {}, generate() {}, finalize: 3 }]) {
      assert.equal(failureOf(() => defineStrategy(bad as never)).code, 'invalid-strategy');
      assert.equal(failureOf(() => runStrategy(bad as never, {})).code, 'invalid-strategy');
    }
    const wrongParse = { id: 'wrong-parse', parseInput: () => 'nope', generate: () => 1 } as unknown as StrategyDefinition<unknown, number>;
    assert.equal(failureOf(() => runStrategy(wrongParse, {})).code, 'invalid-strategy');
    const wrongSeed = { id: 'wrong-seed', parseInput: () => valid(1), deriveSeed: () => Number.NaN, generate: () => 1 } as StrategyDefinition<number, number>;
    assert.equal(failureOf(() => runStrategy(wrongSeed, {})).code, 'invalid-strategy');
  });

  it('context.pick uses the seeded stream and rejects empty lists', () => {
    const chooser = defineStrategy<null, string>({ id: 'chooser', parseInput: () => valid(null), generate: (_i, c) => c.pick(['a', 'b', 'c', 'd']) });
    assert.equal(runStrategy(chooser, null, { seed: 3 }).output, runStrategy(chooser, null, { seed: 3 }).output);
    const empty = defineStrategy<null, string>({ id: 'empty-pick', parseInput: () => valid(null), generate: (_i, c) => c.pick([] as string[]) });
    assert.equal(failureOf(() => runStrategy(empty, null)).code, 'generation-failed');
  });
});

describe('strategy registry', () => {
  it('registers, lists and runs strategies by id', () => {
    const registry = createStrategyRegistry([dice]);
    assert.deepEqual(registry.list(), ['dice-roller']);
    assert.ok(registry.has('dice-roller'));
    assert.equal(registry.run<DiceOutput>('dice-roller', { sides: 4, rolls: 2 }, { seed: 1 }).output.rolls.length, 2);
  });

  it('rejects duplicates and unknown ids with distinct codes', () => {
    const registry = createStrategyRegistry([dice]);
    assert.equal(failureOf(() => registry.register(dice)).code, 'invalid-strategy');
    assert.equal(failureOf(() => registry.run('missing', {})).code, 'unknown-strategy');
    assert.equal(failureOf(() => registry.get('constructor')).code, 'unknown-strategy');
  });
});

describe('built-in strategies on the shared core', () => {
  const input = { text: 'What if humans never needed sleep?', mode: 'what-if', seed: 42, weirdness: 2 } as const;

  it('are two distinct strategies with the persisted mode values as ids', () => {
    assert.deepEqual(createBuiltInRegistry().list(), ['what-if', 'make-it-weird']);
    assert.equal(builtInStrategies['what-if'].id, 'what-if');
    assert.equal(builtInStrategies['make-it-weird'].id, 'make-it-weird');
  });

  it('generatePossibilities and the registry return identical results', () => {
    const viaLegacy = generatePossibilities(input);
    const viaRegistry = createBuiltInRegistry().run('what-if', input).output;
    assert.deepEqual(viaRegistry, viaLegacy);
    assert.equal(viaLegacy.seed, 42);
  });

  it('give each application its own output from the same input text', () => {
    const whatIf = generatePossibilities({ text: 'an umbrella', mode: 'what-if', seed: 5 });
    const weird = generatePossibilities({ text: 'an umbrella', mode: 'make-it-weird', seed: 5 });
    assert.ok(whatIf.possibilities.every(p => p.mode === 'what-if'));
    assert.ok(weird.possibilities.every(p => p.mode === 'make-it-weird'));
    assert.notDeepEqual(whatIf.possibilities.map(p => p.title), weird.possibilities.map(p => p.title));
  });

  it('keep the legacy error messages, in the legacy order', () => {
    assert.throws(() => generatePossibilities({ text: 'abc', mode: 'what-if' }), /at least 5 characters/);
    assert.throws(() => generatePossibilities({ text: 'ab', mode: 'make-it-weird' }), /at least 3 characters/);
    assert.throws(() => generatePossibilities({ text: 'a long enough premise', mode: 'nonsense' as never }), /Choose an experience before generating\./);
    assert.throws(() => generatePossibilities({ text: 'short', mode: 'nonsense' as never, weirdness: 9 as never }), /Choose an experience before generating\./);
    assert.throws(() => generatePossibilities({ text: 'a long enough premise', mode: 'what-if', weirdness: 9 as never }), /Choose one of the three weirdness levels\./);
    assert.throws(() => generatePossibilities({ text: 'x'.repeat(501), mode: 'what-if' }), /under 500 characters/);
    assert.throws(() => generatePossibilities({ text: '__proto__ premise?', mode: '__proto__' as never }), /Choose an experience before generating\./);
  });

  it('report failures through StrategyError with a code', () => {
    const error = failureOf(() => createBuiltInRegistry().run('what-if', { text: 'abc', mode: 'what-if' }));
    assert.equal(error.code, 'invalid-input');
  });
});

describe('core import boundary', () => {
  const root = [process.cwd(), resolve(process.cwd(), '../packages/possibility-engine')].find(dir => existsSync(resolve(dir, 'core.ts')))!;
  const importsOf = (file: string) => [...readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*['"]([^'"]+)['"]/g)].map(match => match[1]!);
  const graph = (entry: string, seen = new Set<string>()): Set<string> => {
    if (seen.has(entry)) return seen;
    seen.add(entry);
    for (const specifier of importsOf(entry)) if (specifier.startsWith('.')) graph(resolve(dirname(entry), `${specifier}.ts`), seen);
    return seen;
  };

  it('core.ts reaches only random.ts and no platform, UI, storage or application module', () => {
    const files = [...graph(resolve(root, 'core.ts'))].map(file => file.slice(root.length + 1)).sort();
    assert.deepEqual(files, ['core.ts', 'random.ts']);
    for (const file of files) {
      const specifiers = importsOf(resolve(root, file));
      assert.ok(specifiers.every(s => s.startsWith('.')), `${file} imports a package: ${specifiers.join(', ')}`);
    }
  });
});
