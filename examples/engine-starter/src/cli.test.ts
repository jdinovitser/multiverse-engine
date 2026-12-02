import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { main } from './cli';

const capture = (argv: string[]) => {
  const lines: string[] = [];
  const code = main(argv, line => lines.push(line));
  return { code, text: lines.join('\n') };
};

describe('writing-warmup CLI', () => {
  it('prints a reproducible warm-up', () => {
    const first = capture(['--theme', 'lighthouse', '--seed', '42']);
    assert.equal(first.code, 0);
    assert.match(first.text, /Writing warm-up: lighthouse \(strategy writing-warmup, seed 42\)/);
    assert.equal(capture(['--theme', 'lighthouse', '--seed', '42']).text, first.text);
  });

  it('emits parseable JSON with --json', () => {
    const { code, text } = capture(['--theme', 'harbor', '--count', '2', '--seed', '7', '--json']);
    assert.equal(code, 0);
    const run = JSON.parse(text);
    assert.equal(run.strategyId, 'writing-warmup');
    assert.equal(run.seed, 7);
    assert.equal(run.output.exercises.length, 2);
  });

  it('reports validation errors with exit code 1 and usage mistakes with exit code 2', () => {
    assert.equal(capture(['--theme', 'x']).code, 1);
    assert.match(capture(['--theme', 'ok', '--count', '9']).text, /1 to 5 exercises/);
    assert.equal(capture(['--theme']).code, 2);
    assert.equal(capture(['--bogus', '1']).code, 2);
    assert.equal(capture(['--theme', 'ok', '--seed', 'abc']).code, 2);
  });

  it('runs as a real process from the package directory, reusing the test loader', () => {
    const output = execFileSync(process.execPath, [...process.execArgv, 'src/cli.ts', '--theme', 'lighthouse', '--seed', '42'], { encoding: 'utf8' });
    assert.match(output, /Writing warm-up: lighthouse/);
  });
});

describe('consumer boundary', () => {
  it('imports only public package entries, never engine internals, apps or services', () => {
    for (const file of ['src/warmup.ts', 'src/cli.ts']) {
      const specifiers = [...readFileSync(file, 'utf8').matchAll(/from\s+'([^']+)'/g)].map(match => match[1]!);
      for (const specifier of specifiers) {
        const allowed = specifier.startsWith('./') || specifier.startsWith('node:') || specifier === '@workspace/possibility-engine/core';
        assert.ok(allowed, `${file} imports ${specifier}`);
      }
    }
    const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
    assert.deepEqual(Object.keys(manifest.dependencies), ['@workspace/possibility-engine']);
  });
});
