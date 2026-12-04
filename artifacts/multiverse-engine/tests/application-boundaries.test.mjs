import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const repository = resolve(root, '../..');
const shared = resolve(repository, 'lib/creative-platform-react/src');
function sourceFile(base) {
  return [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, resolve(base, 'index.ts'), resolve(base, 'index.tsx')]
    .find(path => existsSync(path) && statSync(path).isFile());
}
function dependencies(entry, seen = new Set()) {
  const file = sourceFile(entry);
  assert.ok(file, `Missing application dependency: ${entry}`);
  if (seen.has(file)) return seen;
  seen.add(file);
  const source = readFileSync(file, 'utf8');
  // Includes literal dynamic imports and export-from barrels, not only the first file.
  for (const { fileName: specifier } of ts.preProcessFile(source, true, true).importedFiles) {
    if (/\.(css|svg|png|jpg|gif)(\?|$)/.test(specifier)) continue;
    const path = specifier.startsWith('@workspace/creative-platform-react/')
      ? resolve(shared, specifier.slice('@workspace/creative-platform-react/'.length))
      : specifier.startsWith('@workspace/possibility-engine')
      ? resolve(repository, 'packages/possibility-engine', specifier.split('/').slice(2).join('/') || 'index')
      : specifier === '@workspace/door-experience'
      ? resolve(repository, 'packages/door-experience/index.tsx')
      : specifier.startsWith('@/') ? resolve(root, 'src', specifier.slice(2))
      : specifier.startsWith('.') ? resolve(dirname(file), specifier) : null;
    if (path) dependencies(path, seen);
  }
  return seen;
}

for (const [name, other] of [['what-if', 'make-it-weird'], ['make-it-weird', 'what-if']]) {
  test(`${name} has a real independent entry graph, not the collection router`, () => {
    const files = dependencies(resolve(root, 'apps', name, 'main.tsx'));
    assert.ok(files.has(resolve(repository, 'apps', name, 'src/App.tsx')));
    assert.ok(files.size > 30, 'Inspect transitive shared modules, not a facade.');
    assert.ok(!files.has(resolve(root, 'src/App.tsx')));
    assert.ok(!files.has(resolve(root, 'src/main.tsx')));
    assert.ok(![...files].some(file => file.startsWith(resolve(repository, 'apps', other) + sep)));
    assert.ok(files.has(resolve(root, '../../packages/possibility-engine/index.ts')));
    assert.ok(files.has(resolve(root, '../../packages/possibility-engine/core.ts')), 'The shared strategy core must be part of this application\'s graph.');
  });
  test(`${name} owns its HTML and bootstrap and is emitted by the same build`, () => {
    const html = readFileSync(resolve(root, 'apps', name, 'index.html'), 'utf8');
    assert.match(html, /<script type="module" src="\.\/main\.tsx"><\/script>/);
    const canonical = readFileSync(resolve(repository, 'apps', name, 'index.html'), 'utf8');
    assert.match(canonical, /<script type="module" src="\.\/src\/main\.tsx"><\/script>/);
    const compatibility = readFileSync(resolve(root, 'apps', name, 'main.tsx'), 'utf8');
    assert.ok(compatibility.includes(`import '../../../../apps/${name}/src/main'`));
    assert.match(html, name === 'what-if' ? /<title>What If\?/ : /<title>Make It Weird/);
    const emitted = readFileSync(resolve(root, 'dist/public/apps', name, 'index.html'), 'utf8');
    assert.match(emitted, /type="module".+\/assets\/.+\.js/);
    assert.doesNotMatch(emitted, /\/src\/main\.tsx/);
    const manifest = JSON.parse(readFileSync(resolve(root, 'dist/public/.vite/manifest.json'), 'utf8'));
    assert.equal(manifest[`apps/${name}/index.html`]?.isEntry, true);
  });
}

test('canonical compatibility entries point to the actual app roots, not copies', () => {
  for (const [page, target] of [['what-if', 'what-if/App'], ['make-it-weird', 'make-it-weird/App'], ['mad-scientist-lab', 'make-it-weird/Lab']]) {
    const source = readFileSync(resolve(root, 'src/pages', `${page}.tsx`), 'utf8');
    const [app, module] = target.split('/');
    assert.ok(source.includes(`export { default } from '../../../../apps/${app}/src/${module}'`));
    assert.doesNotMatch(source, /useExploration/);
  }
});

test('deployment location and browser storage identifiers remain compatible', () => {
  const manifest = readFileSync(resolve(root, '.replit-artifact/artifact.toml'), 'utf8');
  assert.match(manifest, /publicDir = "artifacts\/multiverse-engine\/dist\/public"/);
  assert.match(manifest, /localPort = 19149/);
  const sync = readFileSync(resolve(shared, 'lib/project-sync.ts'), 'utf8');
  assert.ok(sync.includes('`multiverse-engine:recovery:${id}`'));
  assert.ok(sync.includes('`multiverse-engine:active:${mode}`'));
  const types = readFileSync(resolve(root, '../../packages/possibility-engine/types.ts'), 'utf8');
  assert.match(types, /type Mode = 'what-if' \| 'make-it-weird'/);
});
