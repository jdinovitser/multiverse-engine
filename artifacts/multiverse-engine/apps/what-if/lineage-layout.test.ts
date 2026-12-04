import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createPortalSession } from '../../../../packages/possibility-engine/facility';
import { continueCausally } from '../../../../packages/possibility-engine/causal';
import { layoutMultiverse, MAP_METRICS, neighborOf } from './lineage-layout';
import type { ExplorationSession } from '../../../../packages/possibility-engine/types';

function explored() {
  let s = createPortalSession({ text: 'What if dinosaurs never went extinct?', mode: 'what-if', seed: 42 });
  const root = s.possibilities[0]!.id;
  let r = continueCausally(s, root, 'society', 'Protect the shared routes and records'); s = r.session; const a = r.branchId;
  r = continueCausally(s, a, 'technology'); s = r.session; const b = r.branchId;
  r = continueCausally(s, root, 'culture'); s = r.session; const c = r.branchId;
  return { s, root, a, b, c };
}

describe('multiverse map layout', () => {
  it('places original worlds in the first column and each branch to the right of its parent', () => {
    const { s, root, a, b, c } = explored();
    const layout = layoutMultiverse(s, b);
    const at = (id: string) => layout.nodes.find(n => n.id === id)!;
    assert.equal(layout.nodes.length, 6);
    assert.deepEqual(layout.nodes.filter(n => n.kind === 'origin').map(n => n.numeral).sort(), ['I', 'II', 'III']);
    assert.equal(at(root).depth, 0);
    assert.equal(at(a).depth, 1);
    assert.equal(at(c).depth, 1);
    assert.equal(at(b).depth, 2);
    assert.ok(at(b).x > at(a).x && at(a).x > at(root).x);
    assert.equal(at(a).kind, 'decision');
    assert.equal(at(b).kind, 'branch');
    assert.equal(at(b).numeral, 'I', 'descendants carry the numeral of their original world');
    assert.equal(at(root).childCount, 2);
    assert.equal(layout.width, MAP_METRICS.padX * 2 + 2 * MAP_METRICS.column);
  });

  it('highlights the path from the original world to the selection', () => {
    const { s, root, a, b, c } = explored();
    const layout = layoutMultiverse(s, b);
    assert.deepEqual(layout.path, [root, a, b]);
    assert.deepEqual(layout.nodes.filter(n => n.onPath).map(n => n.id).sort(), [root, a, b].sort());
    assert.equal(layout.nodes.find(n => n.id === c)!.onPath, false);
    assert.equal(layout.nodes.filter(n => n.selected).length, 1);
    assert.deepEqual(layout.edges.filter(e => e.onPath).map(e => [e.from, e.to]).sort(), [[root, a], [a, b]].sort());
    assert.ok(layout.edges.every(e => e.d.startsWith('M')));
  });

  it('lists worlds in reading order: each original world followed by its descendants', () => {
    const { s, root, a, b, c } = explored();
    const order = layoutMultiverse(s, null).order;
    assert.deepEqual(order.slice(0, 4), [root, a, b, c]);
    assert.equal(order.length, 6);
    assert.deepEqual(layoutMultiverse(s, null).path, []);
  });

  it('moves between related worlds with the keyboard', () => {
    const { s, root, a, b } = explored();
    const layout = layoutMultiverse(s, b);
    assert.equal(neighborOf(layout, b, 'ArrowLeft'), a);
    assert.equal(neighborOf(layout, a, 'ArrowLeft'), root);
    assert.equal(neighborOf(layout, root, 'ArrowLeft'), null);
    assert.equal(neighborOf(layout, a, 'ArrowRight'), b);
    assert.equal(neighborOf(layout, b, 'ArrowRight'), null);
    assert.equal(neighborOf(layout, b, 'Home'), root);
    const firstColumn = layout.nodes.filter(n => n.depth === 0).sort((x, y) => x.row - y.row).map(n => n.id);
    assert.equal(neighborOf(layout, firstColumn[0]!, 'ArrowDown'), firstColumn[1]);
    assert.equal(neighborOf(layout, firstColumn[0]!, 'ArrowUp'), null);
    assert.equal(neighborOf(layout, 'missing', 'ArrowLeft'), null);
  });

  it('draws damaged saved lineage as far as it can and reports the rest', () => {
    const { s, root, a } = explored();
    const damaged: ExplorationSession = { ...s, possibilities: s.possibilities.filter(p => p.id !== a) };
    const layout = layoutMultiverse(damaged, root);
    assert.equal(layout.nodes.length, 5);
    assert.equal(layout.unresolved.length, 1);
    assert.match(layout.unresolved[0]!.reason, /not in this session/);
    const empty = layoutMultiverse({ possibilities: [], favorites: [] }, null);
    assert.deepEqual([empty.nodes, empty.edges, empty.order], [[], [], []]);
  });

  it('ignores a selection that is not in the session', () => {
    const { s } = explored();
    const layout = layoutMultiverse(s, 'gone');
    assert.deepEqual(layout.path, []);
    assert.ok(layout.nodes.every(n => !n.selected && !n.onPath));
  });
});
