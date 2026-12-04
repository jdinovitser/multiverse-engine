import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { STORAGE_KEY, validateLab } from './storage';
import { generateCharacter } from './character-engine';
import { emptyInput, newLab, now } from './models';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('Comic Lab keeps its original local-storage identity and independent package', () => {
  assert.equal(STORAGE_KEY, 'comic-lab:universe:v1');
  const app = JSON.parse(read('../../package.json'));
  const wrapper = JSON.parse(read('../../../../artifacts/comic-lab/package.json'));
  assert.equal(app.name, '@workspace/comic-lab-app');
  assert.equal(wrapper.name, '@workspace/comic-lab');
  assert.match(wrapper.scripts.dev, /@workspace\/comic-lab-app/);
  assert.match(wrapper.scripts.build, /build:app/);
  assert.ok(!app.scripts.build, 'Recursive builds must not build Comic Lab twice.');
});

test('the independent Comic Lab implementation does not import shared app state or a cosmetic engine adapter', () => {
  const scan = (directory: URL) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
      if (entry.isDirectory()) scan(url);
      else if (/\.(tsx?|css)$/.test(entry.name) && !entry.name.includes('.test.')) {
        const source = readFileSync(url, 'utf8');
        assert.doesNotMatch(source, /(?:from\s*|import\s*\(?\s*)['"][^'"]*(?:possibility-engine|creative-platform-react|api-client-react|\/artifacts\/|\/apps\/)/, url.pathname);
      }
    }
  };
  scan(new URL('../', import.meta.url));
});

test('valid reciprocal character relationships remain intact rather than becoming acyclic lineage', () => {
  const a = generateCharacter({ ...emptyInput(), name: 'Test Librarian', concept: 'A librarian guarding lost stories' }, 11);
  const b = generateCharacter({ ...emptyInput(), name: 'Test Archivist', concept: 'An archivist finding missing dreams' }, 22);
  const data = newLab();
  data.characters = [a, b];
  const stamp = now();
  data.universe.relationships = [
    { id: 'test-a-to-b', fromId: a.id, toId: b.id, type: 'Rival', description: 'Test reciprocal link one', createdAt: stamp, updatedAt: stamp },
    { id: 'test-b-to-a', fromId: b.id, toId: a.id, type: 'Ally', description: 'Test reciprocal link two', createdAt: stamp, updatedAt: stamp },
  ];
  const before = JSON.stringify(data);
  const validated = validateLab(data);
  assert.equal(validated.universe.relationships.length, 2);
  assert.deepEqual(validated.universe.relationships.map(r => [r.id, r.fromId, r.toId]),
    data.universe.relationships.map(r => [r.id, r.fromId, r.toId]));
  assert.equal(JSON.stringify(data), before, 'Validation must not rewrite records or snapshots.');
});

test('Comic Lab preserves the original serving output and documents the non-mutating adapter decision', () => {
  assert.match(read('../../vite.config.ts'), /artifacts\/comic-lab\/dist\/public/);
  const artifact = read('../../../../artifacts/comic-lab/.replit-artifact/artifact.toml');
  assert.match(artifact, /localPort = 18107/);
  assert.match(artifact, /\/comic-lab\//);
  const decision = read('../../../../docs/three-app-migration-validation.md');
  assert.match(decision, /Comic Lab compatibility decision/);
  assert.match(decision, /retain its independent domain engine/);
});
