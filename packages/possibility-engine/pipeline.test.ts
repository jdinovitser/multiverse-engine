import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { defineStrategy, runStrategy, valid } from './core';
import {
  assertPipeline, forkPipeline, PipelineError, replayTrace, runPipeline, stageSeed,
  type PipelineDefinition, type PipelineErrorCode,
} from './pipeline';

interface Invention { object: string; notes: string[]; size: number }
const stage = (id: string, apply: PipelineDefinition<Invention>['stages'][number]['apply'], validate?: (s: Invention) => string | null) => ({ id, apply, validate });
const lab: PipelineDefinition<Invention> = {
  id: 'mini-lab',
  stages: [
    stage('exaggerate', (s, c) => ({ ...s, size: s.size * (2 + Math.floor(c.rng() * 3)), notes: [...s.notes, `Made the ${s.object} huge`] })),
    stage('reverse', (s, c) => ({ ...s, notes: [...s.notes, `Reversed it: ${c.pick(['inside out', 'upside down', 'backwards'])}`] })),
    stage('synthesize', (s, c) => ({ ...s, notes: [...s.notes, `Final: ${s.object} ${c.hash(s.notes.join('|')).toString(36)}`] }), s => (s.notes.length ? null : 'No notes.')),
  ],
};
const start: Invention = { object: 'umbrella', notes: [], size: 1 };
const codeOf = (fn: () => unknown): PipelineErrorCode => {
  try { fn(); } catch (error) { assert.ok(error instanceof PipelineError, String(error)); return error.code; }
  throw new assert.AssertionError({ message: 'Expected a PipelineError.' });
};

describe('pipeline', () => {
  it('records the input, seed and output of every stage', () => {
    const trace = runPipeline(lab, start, { seed: 7 });
    assert.deepEqual(trace.records.map(r => r.stageId), ['exaggerate', 'reverse', 'synthesize']);
    assert.deepEqual(trace.records[0]!.input, start);
    assert.deepEqual(trace.records[1]!.input, trace.records[0]!.output);
    assert.deepEqual(trace.final, trace.records[2]!.output);
    assert.equal(trace.records[1]!.seed, stageSeed(7, 'mini-lab', 'reverse', 1));
    assert.equal(trace.pipelineId, 'mini-lab');
    assert.deepEqual(start, { object: 'umbrella', notes: [], size: 1 });
  });

  it('is deterministic: equal seed and input give equal traces, another seed does not', () => {
    const a = runPipeline(lab, start, { seed: 7 });
    assert.deepEqual(runPipeline(lab, start, { seed: 7 }), a);
    const b = runPipeline(lab, start, { seed: 8 });
    assert.notEqual(a.id, b.id);
    const finals = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(seed => JSON.stringify(runPipeline(lab, start, { seed }).final)));
    assert.ok(finals.size > 1, 'different seeds should produce different results');
    assert.notEqual(runPipeline(lab, { ...start, object: 'mug' }, { seed: 7 }).id, a.id);
  });

  it('runs a chosen subset of stages in the chosen order with position-based seeds', () => {
    const trace = runPipeline(lab, start, { seed: 7, stages: ['synthesize', 'reverse'] });
    assert.deepEqual(trace.records.map(r => r.stageId), ['synthesize', 'reverse']);
    assert.equal(trace.records[0]!.seed, stageSeed(7, 'mini-lab', 'synthesize', 0));
    assert.equal(codeOf(() => runPipeline(lab, start, { seed: 7, stages: ['nope'] })), 'unknown-stage');
    assert.equal(codeOf(() => runPipeline(lab, start, { seed: 7, stages: [] })), 'invalid-pipeline');
  });

  it('does not let earlier RNG consumption change a later stage seed or result', () => {
    const definition = (draws: number): PipelineDefinition<number> => ({
      id: 'independent-stages',
      stages: [
        { id: 'consume', apply: (value, context) => { for (let i = 0; i < draws; i++) context.rng(); return value; } },
        { id: 'sample', apply: (_value, context) => context.rng() },
      ],
    });
    assert.deepEqual(runPipeline(definition(1), 0, { seed: 42 }), runPipeline(definition(1000), 0, { seed: 42 }));
  });

  it('rejects repeated stage ids in a selected stage list', () => {
    assert.equal(codeOf(() => runPipeline(lab, start, { seed: 7, stages: ['reverse', 'reverse'] })), 'invalid-pipeline');
  });

  it('rejects initial states and stage outputs that JSON would silently discard or coerce', () => {
    const identity: PipelineDefinition<unknown> = { id: 'json-only', stages: [{ id: 'identity', apply: state => state }] };
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    for (const bad of [undefined, () => 1, Symbol('value'), NaN, Infinity, { value: undefined }, [undefined], { value: () => 1 }, circular, 10n]) {
      assert.equal(codeOf(() => runPipeline(identity, bad, { seed: 1 })), 'invalid-stage-output');
      const badOutput = { ...identity, stages: [{ id: 'bad-output', apply: () => bad }] };
      assert.equal(codeOf(() => runPipeline(badOutput, {}, { seed: 1 })), 'invalid-stage-output');
    }
    assert.equal(runPipeline(identity, null, { seed: 1 }).final, null);
  });

  it('reports invalid pipelines, seeds, stage failures and unusable output', () => {
    assert.equal(codeOf(() => assertPipeline({ id: 'Bad', stages: lab.stages })), 'invalid-pipeline');
    assert.equal(codeOf(() => assertPipeline({ id: 'empty', stages: [] })), 'invalid-pipeline');
    assert.equal(codeOf(() => assertPipeline({ id: 'dup', stages: [lab.stages[0]!, lab.stages[0]!] })), 'invalid-pipeline');
    assert.equal(codeOf(() => runPipeline(lab, start, { seed: Number.NaN })), 'invalid-seed');
    const crashing: PipelineDefinition<Invention> = { id: 'crash', stages: [stage('boom', () => { throw new Error('kaboom'); })] };
    const failure = (() => { try { runPipeline(crashing, start, { seed: 1 }); } catch (e) { return e as PipelineError; } throw new Error('no failure'); })();
    assert.equal(failure.code, 'stage-failed');
    assert.equal(failure.stageId, 'boom');
    assert.match(failure.message, /kaboom/);
    const unusable: PipelineDefinition<Invention> = { id: 'unusable', stages: [stage('empty-notes', s => s, s => (s.notes.length ? null : 'No notes.'))] };
    assert.equal(codeOf(() => runPipeline(unusable, start, { seed: 1 })), 'invalid-stage-output');
    const circular: PipelineDefinition<Record<string, unknown>> = { id: 'circular', stages: [{ id: 'loop', apply: () => { const o: Record<string, unknown> = {}; o.self = o; return o; } }] };
    assert.equal(codeOf(() => runPipeline(circular, {}, { seed: 1 })), 'invalid-stage-output');
  });

  it('keeps stage input immutable for later records', () => {
    const mutating: PipelineDefinition<Invention> = { id: 'mutating', stages: [stage('push', s => { s.notes.push('x'); return s; }), stage('push-again', s => { s.notes.push('y'); return s; })] };
    const trace = runPipeline(mutating, start, { seed: 1 });
    assert.deepEqual(trace.records[0]!.input.notes, []);
    assert.deepEqual(trace.records[1]!.input.notes, ['x']);
    assert.deepEqual(trace.final.notes, ['x', 'y']);
  });

  it('replays a stored trace and names the stage where a tampered trace diverges', () => {
    const stored = JSON.parse(JSON.stringify(runPipeline(lab, start, { seed: 21 })));
    assert.deepEqual(replayTrace(lab, stored).matches, true);
    stored.records[1].output.notes.push('forged');
    const result = replayTrace(lab, stored);
    assert.equal(result.matches, false);
    assert.equal(result.divergedAt, 'reverse');
    assert.equal(codeOf(() => replayTrace({ ...lab, id: 'other-lab' }, stored)), 'invalid-trace');
  });

  it('rejects foreign and malformed traces before replay or fork', () => {
    const parent = runPipeline(lab, start, { seed: 5 });
    const invalid = [
      null,
      { ...parent, version: 2 },
      { ...parent, pipelineId: 'another-pipeline' },
      { ...parent, records: [] },
      { ...parent, records: [null] },
      { ...parent, records: [{ ...parent.records[0], index: 99 }, ...parent.records.slice(1)] },
    ];
    for (const trace of invalid) {
      assert.equal(codeOf(() => replayTrace(lab, trace as never)), 'invalid-trace');
      assert.equal(codeOf(() => forkPipeline(lab, trace as never, 'exaggerate', { seed: 1 })), 'invalid-trace');
    }
  });

  it('forks from a recorded stage without changing the parent trace', () => {
    const parent = runPipeline(lab, start, { seed: 5 });
    const frozen = JSON.stringify(parent);
    const fork = forkPipeline(lab, parent, 'exaggerate', { seed: 99 });
    assert.equal(JSON.stringify(parent), frozen);
    assert.deepEqual(fork.initial, parent.records[0]!.output);
    assert.deepEqual(fork.records.map(r => r.stageId), ['reverse', 'synthesize']);
    assert.deepEqual(fork.forkedFrom, { traceId: parent.id, stageId: 'exaggerate' });
    assert.notEqual(fork.id, parent.id);
    assert.equal(replayTrace(lab, fork).matches, true);
    const custom = forkPipeline(lab, parent, 'reverse', { seed: 2, stages: ['exaggerate', 'synthesize'] });
    assert.deepEqual(custom.records.map(r => r.stageId), ['exaggerate', 'synthesize']);
    assert.equal(codeOf(() => forkPipeline(lab, parent, 'synthesize', { seed: 1 })), 'invalid-pipeline');
    assert.equal(codeOf(() => forkPipeline(lab, parent, 'ghost', { seed: 1 })), 'unknown-stage');
  });

  it('runs inside a strategy using the strategy seed', () => {
    const staged = defineStrategy<string, Invention>({
      id: 'staged-lab',
      parseInput: raw => valid(String(raw)),
      generate: (object, context) => runPipeline(lab, { object, notes: [], size: 1 }, { seed: context.seed }).final,
    });
    const first = runStrategy(staged, 'kettle', { seed: 3 });
    assert.deepEqual(runStrategy(staged, 'kettle', { seed: 3 }), first);
    assert.deepEqual(first.output, runPipeline(lab, { object: 'kettle', notes: [], size: 1 }, { seed: 3 }).final);
  });
});
