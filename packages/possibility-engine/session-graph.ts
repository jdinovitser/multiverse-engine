/**
 * Builds a possibility graph from an existing exploration session.
 *
 * Sessions already record lineage in `Possibility.parentIds` and `operation`. This
 * adapter only reads them, so saved sessions need no migration and are never changed.
 */
import type { ExplorationSession, Possibility } from './types';
import { addGraphEdge, addGraphNode, createGraph, GraphError, rootsOf, type EdgeKind, type PossibilityGraph } from './graph';

export interface SessionNodeData {
  title: string;
  operation: string;
  mode: Possibility['mode'];
  theme: string;
  favorite: boolean;
}

export interface Unresolved { id: string; reason: string }

export interface SessionGraph {
  graph: PossibilityGraph<SessionNodeData>;
  /** Lineage entries that could not be linked, such as a parent missing from the session. */
  unresolved: Unresolved[];
}

function edgeFor(child: Possibility, parentCount: number): { kind: EdgeKind; label: string } {
  const operation = child.operation ?? '';
  if (parentCount > 1) return { kind: 'combines', label: operation || 'Combine' };
  if (operation.startsWith('Decision:')) return { kind: 'causes', label: operation.slice('Decision:'.length).trim() };
  if (operation.startsWith('Explore ')) return { kind: 'causes', label: operation };
  return { kind: 'derives', label: operation };
}

export function sessionToGraph(session: Pick<ExplorationSession, 'possibilities' | 'favorites'>): SessionGraph {
  let graph = createGraph<SessionNodeData>();
  const unresolved: Unresolved[] = [];
  const favorites = new Set(session.favorites ?? []);
  for (const p of session.possibilities) {
    try {
      graph = addGraphNode(graph, { id: p.id, data: { title: p.title, operation: p.operation, mode: p.mode, theme: p.theme, favorite: favorites.has(p.id) } });
    } catch (error) {
      unresolved.push({ id: p.id, reason: error instanceof GraphError ? error.message : String(error) });
    }
  }
  const known = new Set(graph.nodes.map(node => node.id));
  for (const p of session.possibilities) {
    if (!known.has(p.id)) continue;
    const parents = [...new Set(p.parentIds ?? [])];
    const { kind, label } = edgeFor(p, parents.length);
    for (const parent of parents) {
      if (!known.has(parent)) { unresolved.push({ id: p.id, reason: `Parent "${parent}" is not in this session.` }); continue; }
      try { graph = addGraphEdge(graph, { from: parent, to: p.id, kind, label }); }
      catch (error) { unresolved.push({ id: p.id, reason: error instanceof GraphError ? error.message : String(error) }); }
    }
  }
  // Mark each non-root with the root it descends from (first-parent path), without changing node data.
  const roots = new Set(rootsOf(graph));
  const incoming = new Map<string, string>();
  for (const edge of graph.edges) if (!incoming.has(edge.to)) incoming.set(edge.to, edge.from);
  const originOf = (id: string): string => { const seen = new Set<string>(); let at = id; while (!roots.has(at) && incoming.has(at) && !seen.has(at)) { seen.add(at); at = incoming.get(at)!; } return at; };
  graph = { ...graph, nodes: graph.nodes.map(node => (roots.has(node.id) ? node : { ...node, origin: originOf(node.id) })) };
  return { graph, unresolved };
}
