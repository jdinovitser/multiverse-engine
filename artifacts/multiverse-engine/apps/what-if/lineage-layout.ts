/**
 * Layout for the What If? multiverse map. Pure and framework-free so it can be tested
 * without a browser. All lineage logic comes from the shared engine graph modules.
 */
import type { ExplorationSession } from '../../../../packages/possibility-engine/types';
import { ancestorsOf, childrenOf, lineageOf, parentsOf, rootsOf, type EdgeKind } from '../../../../packages/possibility-engine/graph';
import { sessionToGraph, type Unresolved } from '../../../../packages/possibility-engine/session-graph';

export type MapNodeKind = 'origin' | 'branch' | 'decision' | 'rule' | 'combination';

export interface MapNode {
  id: string;
  title: string;
  label: string;
  kind: MapNodeKind;
  theme: string;
  depth: number;
  row: number;
  x: number;
  y: number;
  favorite: boolean;
  selected: boolean;
  /** On the path from an original world to the selected world. */
  onPath: boolean;
  /** Roman numeral of the original world this node descends from. */
  numeral: string;
  childCount: number;
}

export interface MapEdge {
  id: string;
  from: string;
  to: string;
  kind: EdgeKind;
  label: string;
  d: string;
  onPath: boolean;
}

export interface MultiverseLayout {
  nodes: MapNode[];
  edges: MapEdge[];
  width: number;
  height: number;
  /** Original world to selected world, following first parents. Empty when nothing is selected. */
  path: string[];
  /** Nodes in reading order: each original world, then its descendants depth-first. */
  order: string[];
  unresolved: Unresolved[];
}

export const MAP_METRICS = { column: 232, row: 104, padX: 96, padY: 64, node: 176 } as const;
const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function kindOf(operation: string, parents: number, hasRuleLineage: boolean): MapNodeKind {
  if (!parents) return 'origin';
  if (parents > 1) return 'combination';
  if (hasRuleLineage || operation.startsWith('Changed one rule')) return 'rule';
  if (operation.startsWith('Decision:')) return 'decision';
  return 'branch';
}

export function layoutMultiverse(session: Pick<ExplorationSession, 'possibilities' | 'favorites'>, selectedId: string | null): MultiverseLayout {
  const { graph, unresolved } = sessionToGraph(session);
  const byId = new Map(session.possibilities.map(p => [p.id, p]));
  const roots = rootsOf(graph);

  // Longest-path layering: a node sits one column to the right of its deepest parent.
  const depth = new Map<string, number>();
  const pending = new Map(graph.nodes.map(n => [n.id, parentsOf(graph, n.id).length]));
  const queue = graph.nodes.filter(n => pending.get(n.id) === 0).map(n => n.id);
  for (const id of queue) depth.set(id, 0);
  while (queue.length) {
    const id = queue.shift()!;
    for (const child of childrenOf(graph, id)) {
      depth.set(child, Math.max(depth.get(child) ?? 0, depth.get(id)! + 1));
      pending.set(child, pending.get(child)! - 1);
      if (pending.get(child) === 0) queue.push(child);
    }
  }

  // Reading order: depth-first from each original world, children in creation order.
  const order: string[] = [];
  const visit = (id: string) => { if (order.includes(id)) return; order.push(id); childrenOf(graph, id).forEach(visit); };
  roots.forEach(visit);
  graph.nodes.forEach(n => visit(n.id));

  // Rows follow reading order within each column, so a branch sits near its parent.
  const columns = new Map<number, string[]>();
  for (const id of order) { const d = depth.get(id) ?? 0; columns.set(d, [...(columns.get(d) ?? []), id]); }
  const tallest = Math.max(1, ...[...columns.values()].map(c => c.length));
  const row = new Map<string, number>();
  columns.forEach(ids => ids.forEach((id, i) => row.set(id, i + (tallest - ids.length) / 2)));

  const numeralOf = new Map<string, string>();
  roots.forEach((id, i) => numeralOf.set(id, NUMERALS[i] ?? String(i + 1)));
  const rootFor = (id: string) => graph.nodes.find(n => n.id === id)?.origin ?? id;

  const path = selectedId && byId.has(selectedId) ? lineageOf(graph, selectedId) : [];
  const highlighted = new Set(selectedId && byId.has(selectedId) ? [selectedId, ...ancestorsOf(graph, selectedId)] : []);
  const { column, row: rowH, padX, padY } = MAP_METRICS;
  const at = (id: string) => ({ x: padX + (depth.get(id) ?? 0) * column, y: padY + (row.get(id) ?? 0) * rowH });

  const nodes: MapNode[] = graph.nodes.map(n => {
    const p = byId.get(n.id)!;
    const parents = parentsOf(graph, n.id).length;
    const { x, y } = at(n.id);
    return {
      id: n.id, title: p.title, label: p.operation || 'Original world', kind: kindOf(p.operation ?? '', parents, !!p.portalWorld?.lineage),
      theme: p.theme, depth: depth.get(n.id) ?? 0, row: row.get(n.id) ?? 0, x, y,
      favorite: n.data.favorite, selected: n.id === selectedId, onPath: highlighted.has(n.id),
      numeral: numeralOf.get(rootFor(n.id)) ?? '', childCount: childrenOf(graph, n.id).length,
    };
  });
  const edges: MapEdge[] = graph.edges.map(e => {
    const a = at(e.from), b = at(e.to);
    const mid = (a.x + b.x) / 2;
    return { id: e.id, from: e.from, to: e.to, kind: e.kind, label: e.label ?? '', d: `M${a.x} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`, onPath: highlighted.has(e.from) && highlighted.has(e.to) };
  });
  const maxDepth = Math.max(0, ...depth.values());
  return { nodes, edges, width: padX * 2 + maxDepth * column, height: padY * 2 + (tallest - 1) * rowH, path, order, unresolved };
}

export type MapKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home';

/** Keyboard movement on the map: left to the parent, right to the first child, up and down within a column, Home to the original world. */
export function neighborOf(layout: MultiverseLayout, id: string, key: MapKey): string | null {
  const node = layout.nodes.find(n => n.id === id);
  if (!node) return null;
  if (key === 'Home') return layout.path[0] && layout.path.includes(id) ? layout.path[0] : layout.order.find(other => layout.nodes.find(n => n.id === other)?.numeral === node.numeral) ?? null;
  if (key === 'ArrowLeft') return layout.edges.find(e => e.to === id)?.from ?? null;
  if (key === 'ArrowRight') return layout.edges.find(e => e.from === id)?.to ?? null;
  const column = layout.nodes.filter(n => n.depth === node.depth).sort((a, b) => a.row - b.row);
  const index = column.findIndex(n => n.id === id);
  return column[index + (key === 'ArrowDown' ? 1 : -1)]?.id ?? null;
}
