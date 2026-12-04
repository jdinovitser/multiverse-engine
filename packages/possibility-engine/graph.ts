/**
 * Possibility graph: a typed, serializable directed acyclic graph that records how
 * results derive from one another.
 *
 * Graphs are plain data. Every function that changes a graph returns a new one and
 * rejects changes that would break its integrity. Imports only `./core` and `./random`.
 */
import { hash } from './random';
import { invalid, valid, type Validation } from './core';

export type EdgeKind = 'derives' | 'causes' | 'alternative' | 'combines';
export const EDGE_KINDS: readonly EdgeKind[] = ['derives', 'causes', 'alternative', 'combines'];

export interface GraphNode<Data = unknown> {
  id: string;
  data: Data;
  /** Id of the scenario this node ultimately belongs to, when it is not a root itself. */
  origin?: string;
}
export interface GraphEdge {
  id: string;
  /** Parent, cause or source. */
  from: string;
  /** Child, effect or result. */
  to: string;
  kind: EdgeKind;
  /** Human-readable reason, such as the decision that created the child. */
  label?: string;
}
export interface PossibilityGraph<Data = unknown> {
  version: 1;
  nodes: GraphNode<Data>[];
  edges: GraphEdge[];
}

export type GraphErrorCode = 'duplicate-node' | 'unknown-node' | 'self-loop' | 'cycle' | 'duplicate-edge' | 'invalid-graph';
export class GraphError extends Error {
  constructor(readonly code: GraphErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'GraphError';
  }
}

export interface GraphIssue {
  code: 'duplicate-node' | 'duplicate-edge' | 'dangling-edge' | 'self-loop' | 'cycle' | 'missing-origin' | 'bad-edge-kind';
  message: string;
  ids: string[];
}

export const createGraph = <Data = unknown>(): PossibilityGraph<Data> => ({ version: 1, nodes: [], edges: [] });
const edgeId = (from: string, to: string, kind: EdgeKind) => `e-${hash(`${from}>${to}:${kind}`).toString(36)}`;

function adjacency(graph: PossibilityGraph<unknown>, direction: 'out' | 'in') {
  const map = new Map<string, string[]>();
  for (const node of graph.nodes) map.set(node.id, []);
  for (const edge of graph.edges) {
    const [key, value] = direction === 'out' ? [edge.from, edge.to] : [edge.to, edge.from];
    map.get(key)?.push(value);
  }
  return map;
}
function reach(graph: PossibilityGraph<unknown>, start: string, direction: 'out' | 'in'): string[] {
  const next = adjacency(graph, direction);
  const seen = new Set<string>([start]);
  const order: string[] = [];
  const queue = [...(next.get(start) ?? [])];
  while (queue.length) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    order.push(id);
    queue.push(...(next.get(id) ?? []));
  }
  return order;
}
const requireNode = (graph: PossibilityGraph<unknown>, id: string) => {
  if (!graph.nodes.some(node => node.id === id)) throw new GraphError('unknown-node', `The graph has no node "${id}".`);
};

export function addGraphNode<Data>(graph: PossibilityGraph<Data>, node: GraphNode<Data>): PossibilityGraph<Data> {
  if (!node.id || typeof node.id !== 'string') throw new GraphError('invalid-graph', 'A node needs a non-empty string id.');
  if (graph.nodes.some(existing => existing.id === node.id)) throw new GraphError('duplicate-node', `Node "${node.id}" already exists.`);
  return { ...graph, nodes: [...graph.nodes, node] };
}

export function addGraphEdge<Data>(graph: PossibilityGraph<Data>, edge: { from: string; to: string; kind: EdgeKind; label?: string }): PossibilityGraph<Data> {
  if (!EDGE_KINDS.includes(edge.kind)) throw new GraphError('invalid-graph', `Unknown edge kind "${String(edge.kind)}".`);
  requireNode(graph, edge.from);
  requireNode(graph, edge.to);
  if (edge.from === edge.to) throw new GraphError('self-loop', `Node "${edge.from}" cannot lead to itself.`);
  if (graph.edges.some(existing => existing.from === edge.from && existing.to === edge.to && existing.kind === edge.kind)) {
    throw new GraphError('duplicate-edge', `A ${edge.kind} edge from "${edge.from}" to "${edge.to}" already exists.`);
  }
  if (reach(graph, edge.to, 'out').includes(edge.from)) throw new GraphError('cycle', `Linking "${edge.from}" to "${edge.to}" would create a cycle.`);
  const created: GraphEdge = { id: edgeId(edge.from, edge.to, edge.kind), from: edge.from, to: edge.to, kind: edge.kind, ...(edge.label ? { label: edge.label } : {}) };
  return { ...graph, edges: [...graph.edges, created] };
}

/** Direct parents, in edge order. */
export const parentsOf = (graph: PossibilityGraph<unknown>, id: string): string[] => adjacency(graph, 'in').get(id) ?? [];
/** Direct children, in edge order. */
export const childrenOf = (graph: PossibilityGraph<unknown>, id: string): string[] => adjacency(graph, 'out').get(id) ?? [];
/** Every node this one descends from, nearest first. */
export const ancestorsOf = (graph: PossibilityGraph<unknown>, id: string): string[] => reach(graph, id, 'in');
/** Every node that descends from this one, nearest first. */
export const descendantsOf = (graph: PossibilityGraph<unknown>, id: string): string[] => reach(graph, id, 'out');
export const rootsOf = (graph: PossibilityGraph<unknown>): string[] => graph.nodes.filter(node => !graph.edges.some(edge => edge.to === node.id)).map(node => node.id);
export const leavesOf = (graph: PossibilityGraph<unknown>): string[] => graph.nodes.filter(node => !graph.edges.some(edge => edge.from === node.id)).map(node => node.id);
/** Other children of this node's parents. Alternatives from one decision appear here. */
export function siblingsOf(graph: PossibilityGraph<unknown>, id: string): string[] {
  const siblings = new Set<string>();
  for (const parent of parentsOf(graph, id)) for (const child of childrenOf(graph, parent)) if (child !== id) siblings.add(child);
  return [...siblings];
}
/** Shortest parent-to-child path from `from` to `to`, or null. Includes both ends. */
export function pathBetween(graph: PossibilityGraph<unknown>, from: string, to: string): string[] | null {
  requireNode(graph, from);
  requireNode(graph, to);
  const next = adjacency(graph, 'out');
  const previous = new Map<string, string>();
  const queue = [from];
  const seen = new Set([from]);
  while (queue.length) {
    const id = queue.shift()!;
    if (id === to) {
      const path = [to];
      while (path[0] !== from) path.unshift(previous.get(path[0]!)!);
      return path;
    }
    for (const child of next.get(id) ?? []) if (!seen.has(child)) { seen.add(child); previous.set(child, id); queue.push(child); }
  }
  return null;
}
/** Path from a root to this node following first parents. Useful for breadcrumbs. */
export function lineageOf(graph: PossibilityGraph<unknown>, id: string): string[] {
  requireNode(graph, id);
  const path = [id];
  for (let parent = parentsOf(graph, id)[0]; parent !== undefined && !path.includes(parent); parent = parentsOf(graph, parent)[0]) path.unshift(parent);
  return path;
}
/** Number of edges from the nearest root. */
export function depthOf(graph: PossibilityGraph<unknown>, id: string): number {
  requireNode(graph, id);
  const roots = new Set(rootsOf(graph));
  let best = Infinity;
  for (const root of roots) { const path = root === id ? [id] : pathBetween(graph, root, id); if (path) best = Math.min(best, path.length - 1); }
  return best === Infinity ? 0 : best;
}

/** Reports every integrity problem instead of stopping at the first. An empty list means valid. */
export function validateGraph(graph: PossibilityGraph<unknown>): GraphIssue[] {
  const issues: GraphIssue[] = [];
  const ids = new Set<string>();
  for (const node of graph.nodes) {
    if (ids.has(node.id)) issues.push({ code: 'duplicate-node', message: `Node "${node.id}" appears more than once.`, ids: [node.id] });
    ids.add(node.id);
  }
  for (const node of graph.nodes) if (node.origin !== undefined && !ids.has(node.origin)) issues.push({ code: 'missing-origin', message: `Node "${node.id}" names a missing origin "${node.origin}".`, ids: [node.id, node.origin] });
  const seen = new Set<string>();
  for (const edge of graph.edges) {
    const key = `${edge.from}>${edge.to}:${edge.kind}`;
    if (!EDGE_KINDS.includes(edge.kind)) issues.push({ code: 'bad-edge-kind', message: `Edge "${edge.id}" has unknown kind "${String(edge.kind)}".`, ids: [edge.id] });
    if (seen.has(key)) issues.push({ code: 'duplicate-edge', message: `Edge ${key} appears more than once.`, ids: [edge.from, edge.to] });
    seen.add(key);
    if (!ids.has(edge.from) || !ids.has(edge.to)) issues.push({ code: 'dangling-edge', message: `Edge "${edge.id}" refers to a missing node.`, ids: [edge.from, edge.to] });
    if (edge.from === edge.to) issues.push({ code: 'self-loop', message: `Node "${edge.from}" leads to itself.`, ids: [edge.from] });
  }
  // Kahn's algorithm over the well-formed edges: whatever cannot be ordered is in a cycle.
  const indegree = new Map([...ids].map(id => [id, 0]));
  const out = new Map([...ids].map(id => [id, [] as string[]]));
  for (const edge of graph.edges) if (ids.has(edge.from) && ids.has(edge.to) && edge.from !== edge.to) { indegree.set(edge.to, indegree.get(edge.to)! + 1); out.get(edge.from)!.push(edge.to); }
  const queue = [...indegree].filter(([, count]) => count === 0).map(([id]) => id);
  let ordered = 0;
  while (queue.length) {
    const id = queue.shift()!;
    ordered++;
    for (const child of out.get(id)!) { indegree.set(child, indegree.get(child)! - 1); if (indegree.get(child) === 0) queue.push(child); }
  }
  if (ordered < ids.size) issues.push({ code: 'cycle', message: 'The graph contains a cycle.', ids: [...indegree].filter(([, count]) => count > 0).map(([id]) => id) });
  return issues;
}

export function assertValidGraph(graph: PossibilityGraph<unknown>): void {
  const issues = validateGraph(graph);
  if (issues.length) throw new GraphError(issues.some(i => i.code === 'cycle') ? 'cycle' : 'invalid-graph', issues.map(i => i.message).join(' '));
}

/** Parse untrusted JSON (for example a saved record). Never throws; returns the reason on failure. */
export function parseGraph<Data = unknown>(raw: unknown, parseData?: (data: unknown) => Validation<Data>): Validation<PossibilityGraph<Data>> {
  if (!raw || typeof raw !== 'object') return invalid('A graph must be an object.');
  const candidate = raw as Partial<PossibilityGraph<unknown>>;
  if (candidate.version !== 1) return invalid('Unsupported graph version.');
  if (!Array.isArray(candidate.nodes) || !Array.isArray(candidate.edges)) return invalid('A graph needs nodes and edges lists.');
  const nodes: GraphNode<Data>[] = [];
  for (const node of candidate.nodes as Partial<GraphNode<unknown>>[]) {
    if (!node || typeof node !== 'object' || typeof node.id !== 'string' || !node.id) return invalid('Every node needs a string id.');
    if (node.origin !== undefined && typeof node.origin !== 'string') return invalid(`Node "${node.id}" has an invalid origin.`);
    let data: Validation<Data>;
    try {
      data = parseData ? parseData(node.data) : (valid(node.data) as Validation<Data>);
    } catch (error) {
      return invalid(`Node "${node.id}": ${error instanceof Error ? error.message : 'The data decoder failed.'}`);
    }
    if (!data.ok) return invalid(`Node "${node.id}": ${data.error}`);
    nodes.push({ id: node.id, data: data.value, ...(node.origin !== undefined ? { origin: node.origin } : {}) });
  }
  const edges: GraphEdge[] = [];
  for (const edge of candidate.edges as Partial<GraphEdge>[]) {
    if (!edge || typeof edge !== 'object' || typeof edge.id !== 'string' || typeof edge.from !== 'string' || typeof edge.to !== 'string') return invalid('Every edge needs string id, from and to values.');
    if (!EDGE_KINDS.includes(edge.kind as EdgeKind)) return invalid(`Edge "${edge.id}" has an unknown kind.`);
    if (edge.label !== undefined && typeof edge.label !== 'string') return invalid(`Edge "${edge.id}" has an invalid label.`);
    edges.push({ id: edge.id, from: edge.from, to: edge.to, kind: edge.kind as EdgeKind, ...(edge.label !== undefined ? { label: edge.label } : {}) });
  }
  const graph: PossibilityGraph<Data> = { version: 1, nodes, edges };
  const issues = validateGraph(graph);
  return issues.length ? invalid(issues[0]!.message) : valid(graph);
}
