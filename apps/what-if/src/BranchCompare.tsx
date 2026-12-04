import { useMemo, useState } from 'react';
import { Columns3, GitFork } from 'lucide-react';
import type { ExplorationSession } from '@workspace/creative-platform-react/lib/engine';
import { parentsOf, sessionToGraph, siblingsOf } from '@workspace/creative-platform-react/lib/engine';
import { compareWorlds } from './causal';

const MAX = 4;

/** Two sensible worlds to compare first: the selection and a sibling, else its parent, else the first two. */
export function defaultComparison(session: ExplorationSession, selectedId: string | null): string[] {
  const ids = session.possibilities.map(p => p.id);
  if (!selectedId || !ids.includes(selectedId)) return ids.slice(0, 2);
  const { graph } = sessionToGraph(session);
  const sibling = siblingsOf(graph, selectedId)[0];
  if (sibling) return [selectedId, sibling];
  const parent = parentsOf(graph, selectedId)[0];
  if (parent) return [parent, selectedId];
  return [selectedId, ...ids.filter(id => id !== selectedId)].slice(0, 2);
}

/**
 * Side-by-side timelines. Each column shows how a world diverged, what followed right
 * away and years later, and which facts are true only there. All text is saved data.
 */
export function BranchCompare({ session, selectedId, onSelect }: {
  session: ExplorationSession; selectedId: string | null; onSelect: (id: string) => void;
}) {
  const [picked, setPicked] = useState<string[] | null>(null);
  const known = new Set(session.possibilities.map(p => p.id));
  const kept = (picked ?? []).filter(id => known.has(id));
  const ids = kept.length >= 2 ? kept : defaultComparison(session, selectedId);
  const result = useMemo(() => {
    try { return { cmp: compareWorlds(session, ids), error: null }; }
    catch (e) { return { cmp: null, error: e instanceof Error ? e.message : 'These worlds could not be compared.' }; }
  }, [session, ids.join('|')]);
  const toggle = (id: string) => {
    const current = ids;
    if (current.includes(id)) { if (current.length > 2) setPicked(current.filter(x => x !== id)); return; }
    if (current.length < MAX) setPicked([...current, id]);
  };

  if (session.possibilities.length < 2) return null;
  return (
    <section className="mv-compare f-panel mt-8" aria-labelledby="cmp-timelines-h" data-testid="section-branch-compare">
      <p className="ch-eyebrow">Compare timelines</p>
      <h2 id="cmp-timelines-h" className="mt-2 font-display text-3xl md:text-4xl">Hold worlds side by side</h2>
      <p className="mt-1 text-sm f-muted">Choose two to four worlds. Each column shows where it split off and what followed.</p>

      <fieldset className="mt-4">
        <legend className="sr-only">Worlds to compare</legend>
        <div className="flex flex-wrap gap-1.5">
          {session.possibilities.map(p => {
            const on = ids.includes(p.id);
            const locked = on ? ids.length <= 2 : ids.length >= MAX;
            return (
              <button key={p.id} type="button" className="f-chip mv-pick" aria-pressed={on} aria-disabled={locked || undefined}
                title={locked ? (on ? 'Keep at least two worlds' : 'Compare up to four worlds') : undefined}
                onClick={() => toggle(p.id)} data-testid={`button-compare-pick-${p.id}`}>
                {p.title.length > 42 ? `${p.title.slice(0, 41)}…` : p.title}
              </button>
            );
          })}
        </div>
      </fieldset>

      {result.error && <p role="alert" className="f-alert mt-4" data-testid="text-compare-error">{result.error}</p>}
      {result.cmp && (
        <>
          <p className="mt-5 text-sm" data-testid="text-compare-origin">
            <GitFork size={14} className="inline mr-1" aria-hidden />
            {result.cmp.sharedOrigin
              ? <>These timelines meet at <button type="button" className="mv-link" onClick={() => onSelect(result.cmp!.sharedOrigin!.id)}>{result.cmp.sharedOrigin.title}</button>.</>
              : 'These worlds came through different doors and share no starting world.'}
          </p>
          {result.cmp.sharedFacts.length > 0 && (
            <details className="mt-2 text-sm">
              <summary className="cursor-pointer f-muted">True in all of them ({result.cmp.sharedFacts.length})</summary>
              <ul className="mv-cause__list mt-2">{result.cmp.sharedFacts.map(f => <li key={f}>{f}</li>)}</ul>
            </details>
          )}
          <div className="mv-compare__cols mt-5" data-testid="grid-compare">
            {result.cmp.worlds.map(w => (
              <article key={w.id} className={`mv-compare__col${w.id === selectedId ? ' is-selected' : ''}`} data-testid={`card-compare-${w.id}`}>
                <p className="mv-node__kind">{w.generations === 0 ? 'Original world' : `${w.generations} ${w.generations === 1 ? 'step' : 'steps'} from its door`}</p>
                <h3 className="mt-1 font-display text-xl leading-tight">{w.title}</h3>
                <dl className="mt-3 space-y-3 text-sm">
                  <div><dt className="mv-compare__dt">How it diverged</dt><dd>{w.divergence}</dd></div>
                  {w.immediate && <div><dt className="mv-compare__dt">Right away</dt><dd className="font-display italic">{w.immediate}</dd></div>}
                  <div><dt className="mv-compare__dt">Years later</dt><dd className={w.longTerm ? 'font-display italic' : 'f-muted'}>{w.longTerm || 'Not recorded for this world.'}</dd></div>
                  {w.onlyHere.length > 0 && <div><dt className="mv-compare__dt">Only true here</dt><dd><ul className="mv-cause__list">{w.onlyHere.map(f => <li key={f}>{f}</li>)}</ul></dd></div>}
                </dl>
                <button type="button" className="f-btn mt-4 w-full text-sm" onClick={() => onSelect(w.id)} disabled={w.id === selectedId} data-testid={`button-compare-open-${w.id}`}>
                  <Columns3 size={14} aria-hidden /> {w.id === selectedId ? 'You are here' : 'Step into this world'}
                </button>
              </article>
            ))}
          </div>
          <p className="mt-3 text-xs f-muted">Consequences are story text from local templates, recorded when each branch was made.</p>
        </>
      )}
    </section>
  );
}
