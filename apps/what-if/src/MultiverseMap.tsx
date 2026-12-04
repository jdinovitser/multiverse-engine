import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { GitMerge, Home, List, Network, Star } from 'lucide-react';
import type { ExplorationSession } from '@workspace/creative-platform-react/lib/engine';
import { layoutMultiverse, MAP_METRICS, neighborOf, type MapKey, type MapNode } from './lineage-layout';
import './multiverse-map.css';

const KIND_LABEL: Record<MapNode['kind'], string> = {
  origin: 'Original world', branch: 'Explored branch', decision: 'Decision branch', rule: 'Changed rule', combination: 'Combined worlds',
};
const KEYS = new Set<string>(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home']);

/**
 * The multiverse map: every world in this exploration as a portal, joined by the
 * choices that created it. Lineage comes from the shared engine (`sessionToGraph`).
 */
export function MultiverseMap({ session, selectedId, onSelect }: {
  session: ExplorationSession; selectedId: string | null; onSelect: (id: string) => void;
}) {
  const layout = useMemo(() => layoutMultiverse(session, selectedId), [session, selectedId]);
  const [view, setView] = useState<'map' | 'list'>('map');
  const buttons = useRef(new Map<string, HTMLButtonElement | null>());
  const byId = useMemo(() => new Map(layout.nodes.map(n => [n.id, n])), [layout]);
  const focusTarget = selectedId && byId.has(selectedId) ? selectedId : layout.order[0];

  const onKey = (event: KeyboardEvent, id: string) => {
    if (!KEYS.has(event.key)) return;
    const next = neighborOf(layout, id, event.key as MapKey);
    event.preventDefault();
    if (next) buttons.current.get(next)?.focus();
  };

  if (!layout.nodes.length) {
    return <p className="mv-empty f-panel p-6" data-testid="text-map-empty">No worlds yet. Open the portal to begin your multiverse.</p>;
  }
  const branches = layout.nodes.length - layout.nodes.filter(n => n.kind === 'origin').length;
  const origin = layout.path[0];

  return (
    <section id="your-multiverse" tabIndex={-1} className="mv f-panel scroll-mt-20" aria-labelledby="mv-title" data-testid="section-multiverse-map">
      <header className="mv-head">
        <div>
          <p className="ch-eyebrow">Your multiverse</p>
          <h2 id="mv-title" className="mt-2 font-display text-3xl md:text-4xl">Every door you opened</h2>
          <p className="mt-1 text-sm f-muted">{layout.nodes.length} worlds · {branches} {branches === 1 ? 'branch' : 'branches'}. Each thread is a choice you made.</p>
        </div>
        <div className="mv-toggle" role="group" aria-label="Map view">
          <button type="button" className="f-chip" aria-pressed={view === 'map'} onClick={() => setView('map')} data-testid="button-map-view"><Network size={14} aria-hidden /> Map</button>
          <button type="button" className="f-chip" aria-pressed={view === 'list'} onClick={() => setView('list')} data-testid="button-list-view"><List size={14} aria-hidden /> List</button>
        </div>
      </header>

      {layout.path.length > 1 && (
        <nav className="mv-trail" aria-label="Path to the selected world" data-testid="nav-lineage-trail">
          <ol>
            {layout.path.map((id, i) => {
              const node = byId.get(id)!;
              const last = i === layout.path.length - 1;
              return (
                <li key={id}>
                  {last ? <span aria-current="location" className="mv-trail__here">{node.title}</span>
                    : <button type="button" className="mv-trail__step" onClick={() => onSelect(id)} data-testid={`button-trail-${id}`}>{i === 0 && <Home size={12} aria-hidden />} {node.title}</button>}
                </li>
              );
            })}
          </ol>
          {origin && origin !== selectedId && <button type="button" className="f-btn mv-trail__home" onClick={() => onSelect(origin)} data-testid="button-return-origin"><Home size={14} aria-hidden /> Back to the original world</button>}
        </nav>
      )}

      {layout.unresolved.length > 0 && (
        <p role="status" className="f-note mt-3" data-testid="text-map-unresolved">
          {layout.unresolved.length === 1 ? 'One link' : `${layout.unresolved.length} links`} in this saved history could not be drawn, for example because a parent world is missing. The worlds themselves are unchanged.
        </p>
      )}

      {view === 'map' ? (
        <div className="mv-stage" data-testid="multiverse-map">
          <div className="mv-canvas" style={{ width: layout.width, height: layout.height }} role="tree" aria-label="Multiverse map. Use arrow keys: left for the parent, right for a branch, up and down within a column, Home for the original world.">
            <svg className="mv-threads" width={layout.width} height={layout.height} aria-hidden focusable="false">
              <defs>
                <linearGradient id="mv-thread" x1="0" x2="1"><stop offset="0" stopColor="hsl(var(--f-purple))" /><stop offset="1" stopColor="hsl(var(--f-cyan))" /></linearGradient>
              </defs>
              {layout.edges.map(e => (
                <path key={e.id} d={e.d} className={`mv-thread mv-thread--${e.kind}${e.onPath ? ' is-path' : ''}`} />
              ))}
            </svg>
            {layout.nodes.map(node => (
              <button
                key={node.id}
                ref={el => { buttons.current.set(node.id, el); }}
                type="button"
                role="treeitem"
                aria-selected={node.selected}
                aria-level={node.depth + 1}
                aria-label={`${node.title}. ${KIND_LABEL[node.kind]}${node.kind === 'origin' ? '' : `: ${node.label}`}.${node.childCount ? ` ${node.childCount} ${node.childCount === 1 ? 'branch' : 'branches'}.` : ''}${node.favorite ? ' Favorite.' : ''}`}
                tabIndex={node.id === focusTarget ? 0 : -1}
                onClick={() => onSelect(node.id)}
                onKeyDown={e => onKey(e, node.id)}
                className={`mv-node mv-node--${node.kind} theme-${node.theme}${node.selected ? ' is-selected' : ''}${node.onPath ? ' is-path' : ''}`}
                style={{ left: node.x, top: node.y, width: MAP_METRICS.node }}
                data-testid={`node-world-${node.id}`}
              >
                <span className="mv-node__portal" aria-hidden>{node.kind === 'combination' ? <GitMerge size={14} /> : node.kind === 'origin' ? node.numeral : ''}</span>
                <span className="mv-node__text">
                  <span className="mv-node__kind">{node.kind === 'origin' ? `Door ${node.numeral}` : KIND_LABEL[node.kind]}</span>
                  <span className="mv-node__title">{node.title}</span>
                </span>
                {node.favorite && <Star size={12} className="mv-node__fav" aria-hidden />}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ol className="mv-list" data-testid="multiverse-list">
          {layout.order.map(id => {
            const node = byId.get(id)!;
            return (
              <li key={id} style={{ paddingLeft: `${Math.min(node.depth, 6) * 1.1}rem` }}>
                <button type="button" className={`mv-list__item${node.selected ? ' is-selected' : ''}`} aria-current={node.selected ? 'true' : undefined} onClick={() => onSelect(id)} data-testid={`button-list-world-${id}`}>
                  <span className="mv-node__kind">{node.kind === 'origin' ? `Door ${node.numeral}` : KIND_LABEL[node.kind]}</span>
                  <span className="mv-list__title">{node.title}</span>
                  {node.kind !== 'origin' && <span className="mv-list__via f-muted">{node.label}</span>}
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
