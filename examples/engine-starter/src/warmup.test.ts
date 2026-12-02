import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createStrategyRegistry, runStrategy, StrategyError } from '@workspace/possibility-engine/core';
import { builtInStrategies } from '@workspace/possibility-engine';
import { createWarmup, warmupStrategy } from './warmup';

describe('writing-warmup consumer', () => {
  it('returns typed, complete exercises for a valid theme', () => {
    const { output, strategyId } = createWarmup({ theme: 'lighthouse', count: 3, minutes: 5 }, 1);
    assert.equal(strategyId, 'writing-warmup');
    assert.equal(output.theme, 'lighthouse');
    assert.equal(output.exercises.length, 3);
    for (const exercise of output.exercises) {
      assert.match(exercise.prompt, /lighthouse/);
      assert.ok(exercise.constraint.length > 0);
      assert.equal(exercise.minutes, 5);
    }
    assert.equal(new Set(output.exercises.map(e => e.prompt)).size, 3);
  });

  it('is reproducible: the same theme and seed give identical results, another seed does not', () => {
    const a = createWarmup({ theme: 'old bridge' }, 99);
    assert.deepEqual(createWarmup({ theme: 'old bridge' }, 99), a);
    assert.notDeepEqual(createWarmup({ theme: 'old bridge' }, 100).output, a.output);
  });

  it('derives the same seed from equal input when no seed is supplied', () => {
    assert.deepEqual(createWarmup({ theme: '  old   bridge ' }), createWarmup({ theme: 'old bridge' }));
  });

  it('applies defaults and normalizes the theme', () => {
    const { output } = createWarmup({ theme: '  Moon \n garden ' }, 4);
    assert.equal(output.theme, 'Moon garden');
    assert.equal(output.exercises.length, 3);
    assert.equal(output.exercises[0]!.minutes, 10);
  });

  it('rejects bad input with an explicit invalid-input error', () => {
    for (const input of [undefined, null, 'x', {}, { theme: 5 }, { theme: 'a' }, { theme: '1234' }, { theme: 'ok', count: 0 }, { theme: 'ok', count: 2.5 }, { theme: 'ok', minutes: 7 }, { theme: 'x'.repeat(81) }]) {
      assert.throws(() => createWarmup(input), (error: unknown) => error instanceof StrategyError && error.code === 'invalid-input');
    }
  });

  it('runs beside the built-in strategies in one registry without touching them', () => {
    const registry = createStrategyRegistry([builtInStrategies['what-if'], builtInStrategies['make-it-weird'], warmupStrategy]);
    assert.deepEqual(registry.list(), ['what-if', 'make-it-weird', 'writing-warmup']);
    const direct = runStrategy(warmupStrategy, { theme: 'harbor' }, { seed: 11 });
    assert.deepEqual(registry.run('writing-warmup', { theme: 'harbor' }, { seed: 11 }), direct);
    assert.equal(registry.run<{ possibilities: unknown[] }>('what-if', { text: 'What if tides paused?', mode: 'what-if', seed: 3 }).output.possibilities.length, 3);
  });
});
