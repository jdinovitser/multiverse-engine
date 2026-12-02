import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { generatePossibilities } from './index';
import { createPortalSession } from './facility';

// Captured before application extraction. Do not regenerate to conceal drift.
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
test('existing What If generation stays byte-compatible at a fixed seed', () => {
  assert.equal(digest(generatePossibilities({ text: 'What if humans never needed sleep?', mode: 'what-if', seed: 42, weirdness: 2 })),
    '00d43e327d4535e33a85ebe6620fd13b11859fb24f05a8fd2aced17dbecd33ce');
});
test('existing Make It Weird generation stays byte-compatible at a fixed seed', () => {
  assert.equal(digest(generatePossibilities({ text: 'an umbrella', mode: 'make-it-weird', seed: 42, weirdness: 2 })),
    'a3e4b3ad1bdaca42688b0f285d484858fde22dbcc262d6cbc43b34183125981d');
});
test('existing portal rules, descriptions and world records stay byte-compatible', () => {
  assert.equal(digest(createPortalSession({ text: 'What if the ocean floated above the clouds?', mode: 'what-if', seed: 42, weirdness: 2 }).possibilities),
    'a66e15846a724aa2b4ea388988fac2dc0faa96cc07298557d20ec2f74d80f264');
});
