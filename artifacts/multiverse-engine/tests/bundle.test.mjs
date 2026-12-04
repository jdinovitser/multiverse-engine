import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { test } from 'node:test';

// Run a production build with --manifest first (see docs/frontend-bundles.md).
const output = new URL('../dist/public/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('.vite/manifest.json', output), 'utf8'));
const pages = ['what-if', 'make-it-weird', 'multiverse', 'history', 'engine']
  .map((name) => `src/pages/${name}.tsx`);
const player = '../../lib/creative-platform-react/src/components/storyteller/story-session.tsx';

function staticClosure(key, seen = new Set()) {
  if (seen.has(key)) return seen;
  assert.ok(manifest[key], `Missing manifest entry: ${key}`);
  seen.add(key);
  for (const dependency of manifest[key].imports ?? []) staticClosure(dependency, seen);
  return seen;
}

test('creative screens and Storyteller are separate dynamic entries, not startup dependencies', () => {
  const startup = staticClosure('index.html');
  // Shared providers may own deferred imports after a multi-entry build.
  const deferred = new Set([...startup].flatMap(key => manifest[key].dynamicImports ?? []));
  const files = new Set();
  for (const key of [...pages, player]) {
    assert.equal(manifest[key]?.isDynamicEntry, true, `${key} must stay lazy`);
    assert.ok(deferred.has(key), `${key} must remain reachable as a deferred feature`);
    assert.ok(!startup.has(key), `${key} leaked into startup`);
    files.add(manifest[key].file);
  }
  assert.equal(files.size, pages.length + 1, 'Keep independent feature entry chunks');
});

test('visiting one screen does not load another screen or the speech runtime', () => {
  for (const page of pages) {
    const dependencies = staticClosure(page);
    assert.ok(!dependencies.has(player), `${page} eagerly loads Storyteller`);
    for (const other of pages.filter((key) => key !== page)) {
      assert.ok(!dependencies.has(other), `${page} eagerly loads ${other}`);
    }
  }
});

test('startup JavaScript remains below 450 KB, including shared static dependencies', async () => {
  const sizes = await Promise.all([...staticClosure('index.html')]
    .map((key) => stat(new URL(manifest[key].file, output))));
  const bytes = sizes.reduce((sum, file) => sum + file.size, 0);
  assert.ok(bytes < 450_000, `Startup grew to ${bytes} bytes; baseline was 603,660`);
});

test('all manifest imports resolve to emitted files', async () => {
  for (const [key, chunk] of Object.entries(manifest)) {
    await stat(new URL(chunk.file, output));
    for (const dependency of [...(chunk.imports ?? []), ...(chunk.dynamicImports ?? [])]) {
      assert.ok(manifest[dependency], `${key} references a missing chunk: ${dependency}`);
    }
  }
});
