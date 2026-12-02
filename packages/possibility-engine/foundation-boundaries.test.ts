import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, it } from 'node:test';

// Each reusable module may reach only these local files, and never a package or platform API.
const ALLOWED: Record<string, string[]> = {
  'core.ts': ['random.ts'],
  'graph.ts': ['core.ts', 'random.ts'],
  'pipeline.ts': ['core.ts', 'random.ts'],
  'persistence.ts': ['core.ts', 'random.ts'],
  'session-graph.ts': ['core.ts', 'facility-types.ts', 'graph.ts', 'random.ts', 'types.ts'],
};

describe('foundation import boundaries', () => {
  const root = [process.cwd(), resolve(process.cwd(), '../packages/possibility-engine')].find(dir => existsSync(resolve(dir, 'core.ts')))!;
  const importsOf = (file: string) => [...readFileSync(file, 'utf8').matchAll(/^(?:import|export)\s[^;'"]*?from\s*['"]([^'"]+)['"]/gm)].map(match => match[1]!);
  const reachable = (entry: string, seen = new Set<string>()): Set<string> => {
    if (seen.has(entry)) return seen;
    seen.add(entry);
    for (const specifier of importsOf(entry)) if (specifier.startsWith('.')) reachable(resolve(dirname(entry), `${specifier}.ts`), seen);
    return seen;
  };

  for (const [entry, allowed] of Object.entries(ALLOWED)) {
    it(`${entry} reaches only ${allowed.join(', ')}`, () => {
      const files = [...reachable(resolve(root, entry))].map(file => file.slice(root.length + 1)).sort();
      assert.deepEqual(files, [...new Set([entry, ...allowed])].filter(file => files.includes(file)).sort());
      for (const file of files) assert.ok(importsOf(resolve(root, file)).every(s => s.startsWith('.')), `${file} imports a package`);
    });
  }

  it('none of them touches browser storage, timers for generation, or non-seeded randomness', () => {
    for (const entry of ['graph.ts', 'pipeline.ts', 'session-graph.ts']) {
      const source = readFileSync(resolve(root, entry), 'utf8');
      assert.doesNotMatch(source, /localStorage|sessionStorage|Math\.random|Date\.now|new Date\(/, entry);
    }
  });
});
