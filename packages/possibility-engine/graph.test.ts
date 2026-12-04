import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addGraphEdge, addGraphNode, ancestorsOf, assertValidGraph, childrenOf, createGraph, depthOf, descendantsOf, GraphError,
  leavesOf, lineageOf, parentsOf, parseGraph, pathBetween, rootsOf, siblingsOf, validateGraph,
  type GraphErrorCode, type PossibilityGraph,
} from './graph';

const build = (): PossibilityGraph<string> => {
  let g = createGraph<string>();
  for (const id of ['root', 'a', 'b', 'c', 'd']) g = addGraphNode(g, { id, data: id.toUpperCase() });
  g = addGraphEdge(g, { from: 'root', to: 'a', kind: 'causes', label: 'Decision one' });
  g = addGraphEdge(g, { from: 'root', to: 'b', kind: 'alternative' });
  g = addGraphEdge(g, { from: 'a', to: 'c', kind: 'derives' });
  g = addGraphEdge(g, { from: 'b', to: 'd', kind: 'derives' });
  g = addGraphEdge(g, { from: 'c', to: 'd', kind: 'combines' });
  return g;
};
const codeOf = (fn: () => unknown): GraphErrorCode => {
  try { fn(); } catch (error) { assert.ok(error instanceof GraphError); return error.code; }
  throw new assert.AssertionError({ message: 'Expected a GraphError.' });
};

describe('possibility graph', () => {
  it('walks parents, children, ancestors and descendants in a stable order', () => {
    const g = build();
    assert.deepEqual(parentsOf(g, 'd'), ['b', 'c']);
    assert.deepEqual(childrenOf(g, 'root'), ['a', 'b']);
    assert.deepEqual(ancestorsOf(g, 'd'), ['b', 'c', 'root', 'a']);
    assert.deepEqual(descendantsOf(g, 'root'), ['a', 'b', 'c', 'd']);
    assert.deepEqual(rootsOf(g), ['root']);
    assert.deepEqual(leavesOf(g), ['d']);
    assert.deepEqual(siblingsOf(g, 'a'), ['b']);
    assert.deepEqual(siblingsOf(g, 'root'), []);
  });

  it('finds shortest paths, lineage and depth', () => {
    const g = build();
    assert.deepEqual(pathBetween(g, 'root', 'd'), ['root', 'b', 'd']);
    assert.equal(pathBetween(g, 'd', 'root'), null);
    assert.deepEqual(pathBetween(g, 'a', 'a'), ['a']);
    assert.deepEqual(lineageOf(g, 'c'), ['root', 'a', 'c']);
    assert.equal(depthOf(g, 'd'), 2);
    assert.equal(depthOf(g, 'root'), 0);
  });

  it('rejects duplicate nodes, unknown nodes, self-loops, duplicates and cycles', () => {
    const g = build();
    assert.equal(codeOf(() => addGraphNode(g, { id: 'a', data: 'x' })), 'duplicate-node');
    assert.equal(codeOf(() => addGraphNode(g, { id: '', data: 'x' })), 'invalid-graph');
    assert.equal(codeOf(() => addGraphEdge(g, { from: 'a', to: 'zzz', kind: 'derives' })), 'unknown-node');
    assert.equal(codeOf(() => addGraphEdge(g, { from: 'a', to: 'a', kind: 'derives' })), 'self-loop');
    assert.equal(codeOf(() => addGraphEdge(g, { from: 'root', to: 'a', kind: 'causes' })), 'duplicate-edge');
    assert.equal(codeOf(() => addGraphEdge(g, { from: 'd', to: 'root', kind: 'derives' })), 'cycle');
    assert.equal(codeOf(() => addGraphEdge(g, { from: 'a', to: 'b', kind: 'nonsense' as never })), 'invalid-graph');
  });

  it('does not change the graph it was given and gives equal edges equal ids', () => {
    const before = createGraph<string>();
    const withNode = addGraphNode(before, { id: 'x', data: 'X' });
    assert.equal(before.nodes.length, 0);
    assert.equal(withNode.nodes.length, 1);
    const one = build(), two = build();
    assert.deepEqual(one.edges.map(e => e.id), two.edges.map(e => e.id));
    assert.equal(new Set(one.edges.map(e => e.id)).size, one.edges.length);
  });

  it('validates a good graph and reports every problem in a damaged one', () => {
    assert.deepEqual(validateGraph(build()), []);
    assert.doesNotThrow(() => assertValidGraph(build()));
    const damaged = {
      version: 1 as const,
      nodes: [{ id: 'a', data: 1 }, { id: 'a', data: 2 }, { id: 'b', data: 3, origin: 'gone' }],
      edges: [
        { id: 'e1', from: 'a', to: 'ghost', kind: 'derives' as const },
        { id: 'e2', from: 'b', to: 'b', kind: 'derives' as const },
        { id: 'e3', from: 'a', to: 'b', kind: 'derives' as const },
        { id: 'e4', from: 'a', to: 'b', kind: 'derives' as const },
        { id: 'e5', from: 'b', to: 'a', kind: 'causes' as const },
      ],
    };
    const codes = validateGraph(damaged).map(issue => issue.code).sort();
    assert.deepEqual(codes, ['cycle', 'dangling-edge', 'duplicate-edge', 'duplicate-node', 'missing-origin', 'self-loop']);
    assert.equal(codeOf(() => assertValidGraph(damaged)), 'cycle');
  });

  it('returns a validation error when a node data decoder throws', () => {
    const result = parseGraph(build(), () => { throw new SyntaxError('invalid payload'); });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /Node "root".*invalid payload/);
  });

  it('parses untrusted JSON without throwing and runs a data validator', () => {
    const round = parseGraph<string>(JSON.parse(JSON.stringify(build())));
    assert.ok(round.ok);
    assert.deepEqual(round.ok && round.value, build());
    for (const bad of [null, 'x', { version: 2 }, { version: 1, nodes: {}, edges: [] }, { version: 1, nodes: [{ data: 1 }], edges: [] },
      { version: 1, nodes: [{ id: 'a', data: 1 }], edges: [{ id: 'e', from: 'a', to: 'a', kind: 'derives' }] },
      { version: 1, nodes: [{ id: 'a', data: 1 }], edges: [{ id: 'e', from: 'a', to: 'b', kind: 'wrong' }] }]) {
      const result = parseGraph(bad);
      assert.equal(result.ok, false);
    }
    const strict = parseGraph<string>({ version: 1, nodes: [{ id: 'a', data: 5 }], edges: [] }, data => (typeof data === 'string' ? { ok: true, value: data } : { ok: false, error: 'data must be text' }));
    assert.deepEqual(strict, { ok: false, error: 'Node "a": data must be text' });
  });
});
