import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, it } from 'node:test';
import ts from 'typescript';

// Each reusable module may reach only these local files, and never a package or platform API.
const ALLOWED: Record<string, string[]> = {
  'core.ts': ['random.ts'],
  'graph.ts': ['core.ts', 'random.ts'],
  'pipeline.ts': ['core.ts', 'random.ts'],
  'persistence.ts': ['core.ts', 'random.ts'],
  'session-graph.ts': ['core.ts', 'facility-types.ts', 'graph.ts', 'random.ts', 'types.ts'],
};

// Use the existing TypeScript toolchain so non-"from" forms cannot bypass the guard.
const importsIn = (source: string): string[] => {
  const imports: string[] = [];
  const literal = (value: ts.Node | undefined) => {
    if (!value || !ts.isStringLiteralLike(value)) throw new Error('Foundation imports must use a static string literal.');
    imports.push(value.text);
  };
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) literal(node.moduleSpecifier);
    else if (ts.isExportDeclaration(node) && node.moduleSpecifier) literal(node.moduleSpecifier);
    else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) literal(node.argument.literal);
    else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) literal(node.moduleReference.expression);
    else if (ts.isCallExpression(node)
      && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
      literal(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('foundation.ts', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS));
  return imports;
};

describe('foundation import boundaries', () => {
  const root = [process.cwd(), resolve(process.cwd(), '../packages/possibility-engine')].find(dir => existsSync(resolve(dir, 'core.ts')))!;
  const importsOf = (file: string) => importsIn(readFileSync(file, 'utf8'));
  const reachable = (entry: string, seen = new Set<string>()): Set<string> => {
    if (seen.has(entry)) return seen;
    seen.add(entry);
    for (const specifier of importsOf(entry)) if (specifier.startsWith('.')) reachable(resolve(dirname(entry), `${specifier}.ts`), seen);
    return seen;
  };

  it('detects side-effect, dynamic, CommonJS and type-only imports as well as re-exports', () => {
    for (const source of [
      'import "node:fs";',
      'const load = () => import("node:fs");',
      'const fs = require("node:fs");',
      'import fs = require("node:fs");',
      'import type { Stats } from "node:fs";',
      'type Stats = import("node:fs").Stats;',
      'export * from "node:fs";',
    ]) assert.deepEqual(importsIn(source), ['node:fs']);
    assert.throws(() => importsIn('const load = (name: string) => import(name);'), /static|literal/i);
    assert.deepEqual(importsIn('const text = \'import "node:fs";\'; // import("node:fs")'), []);
  });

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
