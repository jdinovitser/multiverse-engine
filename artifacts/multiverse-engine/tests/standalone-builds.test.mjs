import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('../../../', import.meta.url));

for (const app of ['what-if', 'make-it-weird']) {
  test(`${app} builds its own entry without the platform or sibling application`, () => {
    const dist = resolve(root, 'apps', app, 'dist');
    const manifest = JSON.parse(readFileSync(resolve(dist, '.vite/manifest.json'), 'utf8'));
    const entries = Object.values(manifest).filter(chunk => chunk.isEntry);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].src, 'index.html');
    const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
    assert.match(html, new RegExp(app === 'what-if' ? 'What If\\?' : 'Make It Weird'));
    assert.ok(existsSync(resolve(dist, 'favicon.svg')));
    for (const chunk of Object.values(manifest)) {
      assert.ok(existsSync(resolve(dist, chunk.file)), `Missing output: ${chunk.file}`);
      for (const dependency of [...(chunk.imports ?? []), ...(chunk.dynamicImports ?? [])]) {
        assert.ok(manifest[dependency], `Unresolved manifest import: ${dependency}`);
      }
      assert.doesNotMatch(chunk.src ?? '', /collection|pages\/home|pages\/judges-guide/);
      if (app === 'what-if') assert.doesNotMatch(chunk.src ?? '', /make-it-weird|pages\/create|\/Lab\.tsx/);
      else assert.doesNotMatch(chunk.src ?? '', /what-if|pages\/explore|WhatIfCausalPanel/);
    }
    const script = JSON.parse(readFileSync(resolve(root, 'apps', app, 'package.json'), 'utf8')).scripts['build:app'];
    assert.ok(script.includes(`STANDALONE_APP=${app}`));
  });
}
