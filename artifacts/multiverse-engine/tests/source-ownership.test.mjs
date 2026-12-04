import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const read = path => readFileSync(resolve(root, path), 'utf8');
const files = path => readdirSync(resolve(root, path), { withFileTypes: true })
  .flatMap(entry => entry.isDirectory() ? files(`${path}/${entry.name}`) : [`${path}/${entry.name}`]);

test('every approved moved source has one canonical owner, never a legacy copy', () => {
  // The manifest contains no embedded line breaks, including quoted CSV notes.
  const rows = read('docs/migrations/three-app-move-manifest.csv').trim().split(/\r?\n/).slice(1);
  let moved = 0;
  const compatibility = new Set([
    'artifacts/comic-lab/package.json',
    'artifacts/multiverse-engine/src/index.css',
    ...['what-if', 'make-it-weird'].flatMap(app =>
      [`artifacts/multiverse-engine/apps/${app}/index.html`, `artifacts/multiverse-engine/apps/${app}/main.tsx`]),
  ]);
  const destinations = new Set();
  for (const row of rows) {
    const [action, source, destination] = [...row.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)]
      .map(match => (match[1] ?? match[2]).replace(/""/g, '"'));
    assert.ok(!destinations.has(destination), `Duplicate destination: ${destination}`);
    destinations.add(destination);
    assert.ok(existsSync(resolve(root, destination)), `Missing canonical source: ${destination}`);
    if (action === 'move') {
      moved++;
      if (!compatibility.has(source)) assert.ok(!existsSync(resolve(root, source)), `Legacy copy: ${source}`);
    }
  }
  assert.equal(moved, 230);
  assert.equal(destinations.size, 286);
});

test('shared React runtime never imports an application or the platform host', () => {
  for (const file of files('lib/creative-platform-react/src').filter(p => /\.(tsx?|css)$/.test(p))) {
    const source = read(file);
    assert.doesNotMatch(source, /(?:from\s*|import\s*\(?\s*|@import\s*)['"][^'"]*(?:\/apps\/|\/artifacts\/|@workspace\/(?:what-if|make-it-weird|comic-lab))/);
  }
  const manifest = JSON.parse(read('lib/creative-platform-react/package.json'));
  assert.ok(!manifest.exports['.'], 'Use narrow modules, not an eager UI barrel.');
  for (const dependency of Object.keys(manifest.dependencies)) {
    assert.ok(!/what-if|make-it-weird|comic-lab/.test(dependency));
  }
});

test('Tailwind scans canonical application, host and shared component sources', () => {
  const css = read('lib/creative-platform-react/src/styles/base.css');
  for (const path of ['apps/what-if/src', 'apps/make-it-weird/src', 'artifacts/multiverse-engine/src']) {
    assert.ok(css.includes(path), `Missing Tailwind source: ${path}`);
  }
  assert.doesNotMatch(css, /@import[^;]*weird\.css/);
  for (const page of ['App', 'Lab']) {
    assert.ok(read(`apps/make-it-weird/src/${page}.tsx`).includes("import './styles/weird.css'"));
  }
});

test('mechanical artwork stays static while document CSS retains pausable motion', () => {
  const component = read('artifacts/multiverse-engine/src/components/engine-showcase/MachineCore.tsx');
  const art = read('artifacts/multiverse-engine/public/images/engine-machine-parts.svg');
  const css = read('artifacts/multiverse-engine/src/components/engine-showcase/engine-showcase.css');
  assert.match(component, /<use /);
  assert.match(component, /import\.meta\.env\.BASE_URL/);
  assert.doesNotMatch(component, /gearPath|<path|<circle/);
  for (const feature of ['mc-metal', 'mc-brass', 'mc-core', 'mc-g-l', 'mc-g-r', 'mc-flow']) assert.ok(art.includes(feature));
  assert.match(css, /animation-play-state: running/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
