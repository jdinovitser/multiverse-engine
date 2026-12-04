/**
 * Staged generation with a recorded trace.
 *
 * A pipeline is an ordered list of stages over one JSON-serializable state. Each stage
 * receives its own seed, so a stage behaves the same whenever it runs in the same
 * position of the same pipeline with the same base seed. The trace stores every
 * stage's input and output, which allows replay, comparison and forking.
 * Imports only `./core` and `./random`.
 */
import { hash, pick, random } from './random';
import { stableStringify } from './core';

export interface StageContext {
  readonly pipelineId: string;
  readonly stageId: string;
  /** Position in this run (0-based). */
  readonly index: number;
  /** Seed for this stage only. */
  readonly seed: number;
  readonly rng: () => number;
  pick<T>(items: readonly T[]): T;
  hash(value: string): number;
}

export interface PipelineStage<State> {
  /** Unique within the pipeline. Lowercase kebab-case. */
  readonly id: string;
  readonly label?: string;
  /** Return the next state. Do not mutate the input and use only `context` for randomness. */
  apply(state: State, context: StageContext): State;
  /** Return a message when the produced state is unusable, otherwise null. */
  validate?(state: State): string | null;
}

export interface PipelineDefinition<State> {
  readonly id: string;
  readonly stages: readonly PipelineStage<State>[];
}

export interface StageRecord<State> {
  stageId: string;
  index: number;
  seed: number;
  input: State;
  output: State;
}

export interface PipelineTrace<State> {
  version: 1;
  /** Stable id derived from the pipeline, seed, stage list and initial state. */
  id: string;
  pipelineId: string;
  seed: number;
  initial: State;
  records: StageRecord<State>[];
  final: State;
  forkedFrom?: { traceId: string; stageId: string };
}

export interface PipelineRunOptions {
  seed: number;
  /** Run only these stages, in this order. Defaults to every stage in definition order. */
  stages?: readonly string[];
}

export type PipelineErrorCode = 'invalid-pipeline' | 'unknown-stage' | 'invalid-seed' | 'stage-failed' | 'invalid-stage-output' | 'invalid-trace';
export class PipelineError extends Error {
  constructor(readonly code: PipelineErrorCode, message: string, readonly stageId?: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'PipelineError';
  }
}

const STAGE_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const snapshot = <T>(value: T): T => {
  try {
    return JSON.parse(JSON.stringify(value, (_key, item: unknown) => {
      if (typeof item === 'undefined' || typeof item === 'function' || typeof item === 'symbol'
        || (typeof item === 'number' && !Number.isFinite(item))) {
        throw new TypeError('Pipeline state contains a value that JSON would discard or coerce.');
      }
      return item;
    })) as T;
  }
  catch (error) { throw new PipelineError('invalid-stage-output', 'Pipeline state must be JSON-serializable.', undefined, { cause: error }); }
};

export function assertPipeline<State>(definition: PipelineDefinition<State>): void {
  if (!definition || typeof definition.id !== 'string' || !STAGE_ID.test(definition.id)) throw new PipelineError('invalid-pipeline', 'A pipeline needs a lowercase kebab-case id.');
  if (!Array.isArray(definition.stages) || !definition.stages.length) throw new PipelineError('invalid-pipeline', `Pipeline ${definition.id} needs at least one stage.`);
  const seen = new Set<string>();
  for (const stage of definition.stages) {
    if (!stage || typeof stage.id !== 'string' || !STAGE_ID.test(stage.id)) throw new PipelineError('invalid-pipeline', `Pipeline ${definition.id} has a stage without a valid id.`);
    if (typeof stage.apply !== 'function') throw new PipelineError('invalid-pipeline', `Stage ${stage.id} needs an apply function.`, stage.id);
    if (stage.validate !== undefined && typeof stage.validate !== 'function') throw new PipelineError('invalid-pipeline', `Stage ${stage.id}: validate must be a function.`, stage.id);
    if (seen.has(stage.id)) throw new PipelineError('invalid-pipeline', `Pipeline ${definition.id} repeats stage ${stage.id}.`, stage.id);
    seen.add(stage.id);
  }
}

/** Seed used by the stage at `index`. Exposed so tests and UIs can show it. */
export const stageSeed = (baseSeed: number, pipelineId: string, stageId: string, index: number): number =>
  hash(`${baseSeed >>> 0}:${pipelineId}:${stageId}:${index}`);

function selectStages<State>(definition: PipelineDefinition<State>, ids?: readonly string[]): PipelineStage<State>[] {
  if (!ids) return [...definition.stages];
  if (!ids.length) throw new PipelineError('invalid-pipeline', 'Choose at least one stage to run.');
  if (new Set(ids).size !== ids.length) throw new PipelineError('invalid-pipeline', 'A stage may appear only once in a run.');
  return ids.map(id => {
    const stage = definition.stages.find(candidate => candidate.id === id);
    if (!stage) throw new PipelineError('unknown-stage', `Pipeline ${definition.id} has no stage "${id}".`, id);
    return stage;
  });
}

function execute<State>(definition: PipelineDefinition<State>, initial: State, stages: PipelineStage<State>[], seed: number, forkedFrom?: PipelineTrace<State>['forkedFrom']): PipelineTrace<State> {
  if (typeof seed !== 'number' || !Number.isFinite(seed)) throw new PipelineError('invalid-seed', 'The seed must be a finite number.');
  const baseSeed = seed >>> 0;
  const start = snapshot(initial);
  let state = start;
  const records: StageRecord<State>[] = [];
  stages.forEach((stage, index) => {
    const stageSeedValue = stageSeed(baseSeed, definition.id, stage.id, index);
    const rng = random(stageSeedValue);
    const context: StageContext = { pipelineId: definition.id, stageId: stage.id, index, seed: stageSeedValue, rng, hash, pick: items => {
      if (!items.length) throw new Error('Cannot pick from an empty list.');
      return pick(items, rng);
    } };
    const input = snapshot(state);
    let output: State;
    try { output = snapshot(stage.apply(snapshot(state), context)); }
    catch (error) {
      if (error instanceof PipelineError) throw error;
      throw new PipelineError('stage-failed', `Stage ${stage.id} failed: ${error instanceof Error ? error.message : String(error)}`, stage.id, { cause: error });
    }
    const problem = stage.validate?.(output);
    if (problem) throw new PipelineError('invalid-stage-output', `Stage ${stage.id} produced an unusable result: ${problem}`, stage.id);
    records.push({ stageId: stage.id, index, seed: stageSeedValue, input, output });
    state = output;
  });
  const id = `t-${hash(stableStringify({ p: definition.id, s: baseSeed, st: stages.map(s => s.id), i: start, f: forkedFrom ?? null })).toString(36)}`;
  return { version: 1, id, pipelineId: definition.id, seed: baseSeed, initial: start, records, final: state, ...(forkedFrom ? { forkedFrom } : {}) };
}

/** Run a pipeline. Equal definition, initial state, seed and stage list give an equal trace. */
export function runPipeline<State>(definition: PipelineDefinition<State>, initial: State, options: PipelineRunOptions): PipelineTrace<State> {
  assertPipeline(definition);
  return execute(definition, initial, selectStages(definition, options.stages), options.seed);
}

export interface ReplayResult { matches: boolean; divergedAt?: string; reason?: string; trace: PipelineTrace<unknown> }

function assertTrace<State>(definition: PipelineDefinition<State>, trace: PipelineTrace<State>): void {
  if (!trace || trace.version !== 1 || trace.pipelineId !== definition.id
    || typeof trace.id !== 'string' || !trace.id
    || !Array.isArray(trace.records) || !trace.records.length
    || trace.records.some((record, index) => !record || typeof record.stageId !== 'string' || record.index !== index)) {
    throw new PipelineError('invalid-trace', `A valid recorded trace from pipeline ${definition.id} is required.`);
  }
}

/**
 * Re-run a stored trace from its initial state, seed and stage ids and compare every
 * stage output. Use it to confirm a saved experiment is intact and still reproducible.
 */
export function replayTrace<State>(definition: PipelineDefinition<State>, stored: PipelineTrace<State>): ReplayResult {
  assertPipeline(definition);
  assertTrace(definition, stored);
  const fresh = execute(definition, stored.initial, selectStages(definition, stored.records.map(r => r.stageId)), stored.seed, stored.forkedFrom);
  for (const [index, record] of fresh.records.entries()) {
    const saved = stored.records[index];
    if (!saved || saved.seed !== record.seed || stableStringify(saved.output) !== stableStringify(record.output) || stableStringify(saved.input) !== stableStringify(record.input)) {
      return { matches: false, divergedAt: record.stageId, reason: `Stage ${record.stageId} no longer reproduces its saved result.`, trace: fresh };
    }
  }
  if (stableStringify(stored.final) !== stableStringify(fresh.final)) return { matches: false, divergedAt: fresh.records.at(-1)?.stageId, reason: 'The saved final result differs.', trace: fresh };
  return { matches: true, trace: fresh };
}

/**
 * Start a new run from the output of one recorded stage. The parent trace is not
 * changed. By default the stages after `fromStageId` run again with a new seed.
 */
export function forkPipeline<State>(definition: PipelineDefinition<State>, parent: PipelineTrace<State>, fromStageId: string, options: PipelineRunOptions): PipelineTrace<State> {
  assertPipeline(definition);
  assertTrace(definition, parent);
  const record = parent.records.find(candidate => candidate.stageId === fromStageId);
  if (!record) throw new PipelineError('unknown-stage', `The trace has no stage "${fromStageId}" to fork from.`, fromStageId);
  const remaining = options.stages ?? parent.records.slice(record.index + 1).map(r => r.stageId);
  if (!remaining.length) throw new PipelineError('invalid-pipeline', 'There are no stages left after this point. Choose stages to run.', fromStageId);
  return execute(definition, record.output, selectStages(definition, remaining), options.seed, { traceId: parent.id, stageId: fromStageId });
}
