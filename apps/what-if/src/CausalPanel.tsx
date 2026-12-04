import { useMemo, useState } from 'react';
import { ArrowLeft, GitBranch, Network, Sparkles } from 'lucide-react';
import type { ExplorationSession, Possibility } from '@workspace/creative-platform-react/lib/engine';
import { CAUSAL_CATEGORIES, explainPossibility } from './causal';
import { childrenOf, sessionToGraph } from '@workspace/creative-platform-react/lib/engine';

const STATUS_NOTE: Record<string, string> = {
  origin: 'Original world',
  recorded: 'Cause recorded',
  reconstructed: 'Older branch',
  incomplete: 'History incomplete',
};

/**
 * Why the selected world exists and where it can go next. Every line shown is read
 * from the saved session; generated story text is labeled as fiction.
 */
export function CausalPanel({ session, world, onSelect, onBranch, onShowMap }: {
  session: ExplorationSession;
  world: Possibility;
  onSelect: (id: string) => void;
  onBranch: (category: string, decision?: string) => void;
  onShowMap?: () => void;
}) {
  const explanation = useMemo(() => explainPossibility(session, world.id), [session, world.id]);
  const children = useMemo(() => {
    const { graph } = sessionToGraph(session);
    const titles = new Map(session.possibilities.map(p => [p.id, p.title]));
    return childrenOf(graph, world.id).map(id => ({ id, title: titles.get(id) ?? id }));
  }, [session, world.id]);
  const [category, setCategory] = useState(CAUSAL_CATEGORIES[1]!.key);
  const [custom, setCustom] = useState('');
  const customId = `causal-custom-${world.id}`;

  if (!explanation) return <p role="alert" className="f-alert mt-8" data-testid="text-causal-missing">This world could not be found in the exploration.</p>;
  const customValue = custom.replace(/\s+/g, ' ').trim();

  return (
    <section className="mv-cause f-panel mt-8" aria-labelledby="cause-h" data-testid="section-causal-panel">
      <div className="mv-cause__grid">
        <div>
          <p className="ch-eyebrow">How this world came to be</p>
          <h2 id="cause-h" className="mt-2 font-display text-3xl md:text-4xl">{explanation.title}</h2>
          <p className={`mv-badge mv-badge--${explanation.status} mt-3`} data-testid="text-causal-status">{STATUS_NOTE[explanation.status]}</p>

          {explanation.parents.length > 0 && (
            <p className="mt-4 text-sm" data-testid="text-causal-parents">
              Branched from{' '}
              {explanation.parents.map((parent, i) => (
                <span key={parent.id}>
                  {i > 0 && ' and '}
                  {parent.present
                    ? <button type="button" className="mv-link" onClick={() => onSelect(parent.id)} data-testid={`button-causal-parent-${parent.id}`}><ArrowLeft size={12} aria-hidden /> {parent.title}</button>
                    : <span className="f-muted">{parent.title}</span>}
                </span>
              ))}
            </p>
          )}

          <dl className="mv-cause__facts mt-6">
            {explanation.trigger && <><dt>The divergence</dt><dd data-testid="text-causal-trigger">{explanation.trigger}</dd></>}
            {explanation.changed && <><dt>What changed</dt><dd data-testid="text-causal-changed">{explanation.changed}</dd></>}
            {explanation.because && <><dt>Why it differs</dt><dd data-testid="text-causal-because">{explanation.because}</dd></>}
            {explanation.driver && <><dt>{explanation.overridden.length ? 'Rule it replaced' : 'Built on, from the parent world'}</dt><dd className="mv-quote" data-testid="text-causal-driver">{explanation.driver}</dd></>}
            {explanation.outcome && <><dt>{explanation.status === 'origin' ? 'This world' : 'Right away'} <span className="f-muted">(story)</span></dt><dd className="font-display italic text-lg" data-testid="text-causal-outcome">{explanation.outcome}</dd></>}
            {explanation.longTerm && <><dt>Years later <span className="f-muted">(story)</span></dt><dd className="font-display italic text-lg" data-testid="text-causal-long-term">{explanation.longTerm}</dd></>}
          </dl>
          {onShowMap && <button type="button" className="mv-link mt-4 text-sm" onClick={onShowMap} data-testid="button-show-map"><Network size={13} aria-hidden /> See where this sits in your multiverse</button>}
          <p className="mt-4 text-xs f-muted" data-testid="text-causal-note">{explanation.note} Worlds are imaginative fiction from local templates; the causes listed are your choices, not predictions.</p>
        </div>

        <aside className="space-y-6">
          {explanation.facts.length > 0 && (
            <div>
              <p className="ch-eyebrow">Still true here</p>
              <ul className="mv-cause__list mt-3" data-testid="list-causal-facts">
                {explanation.facts.map(fact => <li key={fact}>{fact}</li>)}
              </ul>
              {explanation.overridden.map(o => <p key={o.after} className="mt-2 text-sm f-muted"><span className="line-through">{o.before}</span> → {o.after}</p>)}
            </div>
          )}
          {explanation.raises.length > 0 && (
            <div>
              <p className="ch-eyebrow">Questions it raises</p>
              <ul className="mt-3 space-y-1.5 text-sm italic font-display">{explanation.raises.map(q => <li key={q}>{q}</li>)}</ul>
            </div>
          )}
          {children.length > 0 && (
            <div>
              <p className="ch-eyebrow">Branches from here</p>
              <ul className="mt-3 space-y-1.5">
                {children.map(child => <li key={child.id}><button type="button" className="mv-link" onClick={() => onSelect(child.id)} data-testid={`button-causal-child-${child.id}`}><GitBranch size={12} aria-hidden /> {child.title}</button></li>)}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <div className="mv-cause__branch mt-8" data-testid="section-branch-from-here">
        <h3 className="font-display text-2xl">Open a new door from this world</h3>
        <p className="mt-1 text-sm f-muted">This world stays as it is. A choice opens a new branch that inherits what is still true here.</p>
        {world.decisions.length > 0 && (
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {world.decisions.map((decision, i) => (
              <li key={decision}>
                <button type="button" className="mv-choice" onClick={() => onBranch(category, decision)} data-testid={`button-causal-decision-${i}`}>
                  <span className="mv-choice__n" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  <span>{decision}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-sm">
            <span className="block ch-eyebrow mb-1.5">Part of the world</span>
            <select className="mv-select" value={category} onChange={e => setCategory(e.target.value)} data-testid="select-causal-category">
              {CAUSAL_CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </label>
          <button type="button" className="f-btn" onClick={() => onBranch(category)} data-testid="button-causal-explore"><Sparkles size={15} aria-hidden /> Explore what follows</button>
        </div>
        <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); if (customValue) { onBranch(category, customValue); setCustom(''); } }}>
          <label htmlFor={customId} className="text-sm flex-1 min-w-[14rem]">
            <span className="block ch-eyebrow mb-1.5">Or change something yourself</span>
            <input id={customId} className="mv-input" maxLength={300} value={custom} onChange={e => setCustom(e.target.value)} placeholder="Ban the new system for one year" data-testid="input-causal-decision" />
          </label>
          <button type="submit" className="f-btn f-btn--hot" disabled={!customValue} data-testid="button-causal-custom"><GitBranch size={15} aria-hidden /> Branch with this change</button>
        </form>
      </div>
    </section>
  );
}
