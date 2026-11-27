import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addToSession, combinePossibilities, createSession, generatePossibilities, mutatePossibility, validateInput, validateResult } from './index';

const inputs = [
  ['an umbrella', /umbrella/i], ['a coffee mug', /mug/i],
  ['a houseplant', /houseplant/i], ['the office printer', /printer/i],
] as const;

test('all showcased objects produce three concrete object inventions at every level', () => {
  for (const [text, object] of inputs) {
    for (const weirdness of [1, 2, 3] as const) {
      const result = generatePossibilities({ text, mode: 'make-it-weird', seed: 12, weirdness });
      assert.equal(result.possibilities.length, 3);
      assert.equal(new Set(result.possibilities.map(p => p.title)).size, 3);
      for (const p of result.possibilities) {
        assert.ok(validateResult(p));
        assert.match(p.title, object);
        assert.match(p.description, object);
        assert.equal(p.originalInput, text);
        assert.equal(p.weirdness, weirdness);
        assert.doesNotMatch(p.description, /participants|tasting room|bureau of misplaced|collective decision/i);
      }
    }
  }
});

test('short object names work without weakening Explore validation', () => {
  for (const text of ['mug', 'pen', 'shoe']) {
    assert.equal(validateInput(text, 'make-it-weird').valid, true);
    assert.equal(generatePossibilities({ text, mode: 'make-it-weird', seed: 1 }).possibilities.length, 3);
  }
  assert.equal(validateInput('mug', 'what-if').valid, false);
  assert.equal(validateInput('12', 'make-it-weird').valid, false);
});

test('unknown objects remain named in every result and disclose template limits', () => {
  const result = generatePossibilities({ text: 'a bicycle', mode: 'make-it-weird', seed: 17 });
  assert.match(result.notice!, /templates, not AI/);
  for (const p of result.possibilities) {
    assert.match(p.title, /bicycle/i);
    assert.match(p.description, /bicycle/i);
  }
});

test('seeded object ideas reproduce and levels materially change the invention', () => {
  const input = { text: 'an umbrella', mode: 'make-it-weird' as const, seed: 4, weirdness: 2 as const };
  assert.deepEqual(generatePossibilities(input), generatePossibilities(input));
  const low = generatePossibilities({ ...input, weirdness: 1 });
  const high = generatePossibilities({ ...input, weirdness: 3 });
  assert.notEqual(low.possibilities[0]!.description, high.possibilities[0]!.description);
  assert.match(low.possibilities[0]!.technology, /prototype/);
  assert.match(high.possibilities[0]!.technology, /impossible/);
  assert.ok(high.surprise > low.surprise);
});

test('every visible preset makes an object-specific version without rewriting its source', () => {
  const original = generatePossibilities({ text: 'an umbrella', mode: 'make-it-weird', seed: 2 }).possibilities[0]!;
  const before = JSON.stringify(original);
  for (const operation of ['Mutate it', 'Make it stranger', 'Make it practical', 'Add a twist', 'Change the world', 'Add a character', 'Flip the idea', 'Surprise me']) {
    const next = mutatePossibility({ possibility: original, operation, seed: 10 });
    assert.deepEqual(next.parentIds, [original.id]);
    assert.equal(next.originalInput, original.originalInput);
    assert.match(next.changed, /umbrella/i);
    assert.notEqual(next.description, original.description);
    assert.notEqual(next.id, original.id);
  }
  assert.equal(JSON.stringify(original), before);
});

test('supported custom changes work and unsupported changes fail without touching the idea', () => {
  const original = generatePossibilities({ text: 'a coffee mug', mode: 'make-it-weird', seed: 3 }).possibilities[0]!;
  const before = JSON.stringify(original);
  for (const operation of ['make it tiny', 'make it giant', 'make it fly', 'make it practical']) {
    const next = mutatePossibility({ possibility: original, operation, seed: 15 });
    assert.match(next.changed, /mug/);
    assert.notEqual(next.id, original.id);
  }
  assert.throws(() => mutatePossibility({ possibility: original, operation: 'predict my future', seed: 15 }), /built-in generator supports/);
  assert.equal(JSON.stringify(original), before);
});

test('combining ideas includes both selected features and retains both originals', () => {
  const session = createSession({ text: 'an umbrella', mode: 'make-it-weird', seed: 23 });
  const [first, second] = session.possibilities;
  const before = JSON.stringify(session);
  const combined = combinePossibilities({ first: first!, second: second!, seed: 5 });
  assert.match(combined.description, /umbrella/i);
  assert.ok(combined.description.includes(first!.features[0]!));
  assert.ok(combined.description.includes(second!.features[0]!));
  assert.deepEqual(combined.parentIds, [first!.id, second!.id]);
  const next = addToSession(session, combined, 'combined');
  assert.equal(next.possibilities.length, 4);
  assert.equal(next.selectedId, combined.id);
  assert.equal(JSON.stringify(session), before);
});
