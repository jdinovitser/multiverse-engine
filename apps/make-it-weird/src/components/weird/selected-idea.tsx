import { forwardRef, useState } from 'react';
import { Merge, Shuffle, Sparkles, Star, Wand2 } from 'lucide-react';
import { LAB_OPERATIONS, combinePossibilities, mutatePossibility, type Possibility } from '@workspace/creative-platform-react/lib/engine';
import { WorldPlate } from '@workspace/creative-platform-react/components/world-plate';
import { ListenButton } from '@workspace/creative-platform-react/components/storyteller/listen-button';

/** Plain-language labels for the engine operation strings (strings sent to the engine are unchanged). */
const OP_LABELS: Record<string, string> = {
  'Mutate it': 'Small random change',
  'Make it stranger': 'Make it stranger',
  'Make it practical': 'Make it more useful',
  'Add a twist': 'Add a surprise',
  'Change the world': 'Put it somewhere new',
  'Add a character': 'Give it a personality',
  'Flip the idea': 'Do the opposite',
  'Surprise me': 'Surprise me',
};
export function opLabel(op: string): string {
  if (OP_LABELS[op]) return OP_LABELS[op];
  if (/^mutated: /i.test(op)) return opLabel(op.replace(/^mutated: /i, ''));
  if (/^combined with /i.test(op)) return op.replace(/^combined with /i, 'Combined with ');
  return op;
}
export function firstSentence(text: string) {
  const m = text.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : text).trim();
}

const QUICK = ['Make it practical', 'Make it stranger', 'Add a twist', 'Surprise me'];

interface Props {
  p: Possibility;
  projectId: string | null;
  onSave: () => Promise<boolean>;
  saved: boolean;
  custom: string;
  setCustom: (v: string) => void;
  partnerId?: string;
  setPartner: (v: string) => void;
  all: Possibility[];
  favorite: boolean;
  onFavorite: () => void;
  onResult: (p: Possibility, action: string, clearCustom?: boolean) => void;
  onError: (e: string | null) => void;
  added: string | null;
}

export const SelectedIdea = forwardRef<HTMLHeadingElement, Props>(function SelectedIdea({ p, projectId, onSave, saved, custom, setCustom, partnerId, setPartner, all, favorite, onFavorite, onResult, onError, added }, headingRef) {
  const [changeError, setChangeError] = useState<string | null>(null);
  const others = all.filter((o) => o.id !== p.id);
  const partner = others.some((o) => o.id === partnerId) ? partnerId! : others[0]?.id ?? '';
  const second = others.find((o) => o.id === partner);
  const run = (fn: () => Possibility, action: string, clearCustom = false): boolean => {
    try { const next = fn(); setChangeError(null); onError(null); onResult(next, action, clearCustom); return true; } catch (e) { const msg = e instanceof Error ? e.message : 'That change did not work. Try another one.'; setChangeError(msg); onError(msg); return false; }
  };
  const mutate = (op: string, clearCustom = false): boolean => run(() => mutatePossibility({ possibility: p, operation: op, seed: Date.now() }), `mutated: ${op}`, clearCustom);
  const opBtn = (op: string) => {
    const i = LAB_OPERATIONS.indexOf(op);
    return (
      <button key={op} type="button" onClick={() => mutate(op)} className="text-left text-sm font-medium px-3 py-2.5 rounded-xl border-2 border-border bg-card hover:border-primary hover:bg-primary hover:text-primary-foreground active:scale-[0.97] transition-all" data-testid={`button-mutate-${i}`}>
        {opLabel(op)}
      </button>
    );
  };

  return (
    <article className={`theme-${p.theme} rounded-3xl border-2 border-primary/70 bg-card p-5 md:p-8`} data-testid="section-bench" aria-labelledby="selected-title">
      {added && <p role="status" className="mb-5 rounded-xl border-2 border-primary bg-primary/10 px-4 py-3 text-sm" data-testid="text-idea-added">New idea created: "{added}". It is shown here. The idea you changed is still in Your ideas.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center rounded-full bg-primary text-primary-foreground px-3 py-1 text-xs font-bold uppercase tracking-wider">Selected idea</span>
        <button type="button" onClick={onFavorite} aria-pressed={favorite} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-border text-sm hover:border-primary" data-testid="button-favorite-bench">
          <Star size={14} className={favorite ? 'fill-primary text-primary' : ''} /> {favorite ? 'Favorite' : 'Add to favorites'}
        </button>
      </div>
      <h2 id="selected-title" ref={headingRef} tabIndex={-1} className="mt-4 text-3xl md:text-4xl leading-tight focus:outline-none">{p.title}</h2>
      {p.subtitle && <p className="mt-2 text-lg text-muted-foreground">{p.subtitle}</p>}
      <p className="mt-4 text-base md:text-lg leading-relaxed max-w-3xl">{p.description}</p>
      {p.twist && <p className="mt-4 rounded-xl bg-secondary/15 border-l-4 border-secondary px-4 py-3 text-sm md:text-base"><span className="font-semibold">The catch: </span>{p.twist}</p>}

      <section className="mt-7 border-t-2 border-border pt-6" aria-labelledby="change-h">
        <h3 id="change-h" className="text-xl inline-flex items-center gap-2"><Shuffle size={18} /> Change this idea</h3>
        <p className="mt-1 text-sm text-muted-foreground">Each button makes a new version. This idea stays saved.</p>
        <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2">{QUICK.map(opBtn)}</div>
        {changeError && <p role="alert" className="mt-3 rounded-xl border-2 border-destructive/70 px-3 py-2 text-sm text-destructive" data-testid="text-change-error">{changeError}</p>}
      </section>

      <details className="mt-5 rounded-2xl border-2 border-border bg-background/40 p-4" data-testid="details-more-changes">
        <summary className="cursor-pointer font-semibold inline-flex items-center gap-2"><Wand2 size={16} /> More ways to change it</summary>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">{LAB_OPERATIONS.filter((o) => !QUICK.includes(o)).map(opBtn)}</div>
        <form className="mt-4" onSubmit={(e) => { e.preventDefault(); if (custom.trim()) mutate(custom.trim(), true); }}>
          <label htmlFor="custom-change" className="text-sm font-semibold">Describe your own change</label>
          <p id="custom-hint" className="text-xs text-muted-foreground">Try: make it tiny, make it giant, make it fly, make it practical.</p>
          <div className="mt-2 flex gap-2">
            <input id="custom-change" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="make it tiny" aria-describedby="custom-hint" className="flex-1 min-w-0 rounded-xl border-2 border-border bg-card px-3 py-2 text-sm" data-testid="input-custom-mutation" />
            <button type="submit" disabled={!custom.trim()} className="px-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-40" data-testid="button-custom-mutation">Make it</button>
          </div>
        </form>
        <div className="mt-5 border-t-2 border-border pt-4">
          <p className="text-sm font-semibold inline-flex items-center gap-2"><Merge size={15} /> Combine with another idea</p>
          {others.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">You need at least two ideas to combine.</p> : (
            <div className="mt-2 flex flex-col sm:flex-row gap-2">
              <label htmlFor="partner" className="sr-only">Idea to combine with</label>
              <select id="partner" value={partner} onChange={(e) => setPartner(e.target.value)} className="flex-1 min-w-0 rounded-xl border-2 border-border bg-card px-3 py-2 text-sm" data-testid="select-combine">
                {others.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </select>
              <button type="button" disabled={!second} onClick={() => second && run(() => combinePossibilities({ first: p, second, seed: Date.now() }), `combined with ${second.title}`)} className="px-4 py-2 rounded-xl border-2 border-border bg-card text-sm font-semibold hover:border-primary disabled:opacity-40" data-testid="button-combine">Combine</button>
            </div>
          )}
        </div>
      </details>

      <details className="mt-3 rounded-2xl border-2 border-border bg-background/40 p-4" data-testid="details-listen">
        <summary className="cursor-pointer font-semibold inline-flex items-center gap-2"><Sparkles size={16} /> Picture and read-aloud story</summary>
        <div className="mt-4"><ListenButton p={p} projectId={projectId} onSave={onSave} saved={saved} variant="lab" /></div>
        <WorldPlate p={p} projectId={projectId} className="mt-4 [&>div:first-child]:aspect-[16/9] [&>div:first-child]:rounded-xl" />
        <p className="mt-4 text-xs text-muted-foreground">Made by: {opLabel(p.operation)}</p>
        {p.features.length > 0 && <ul className="mt-3 space-y-2 text-sm text-muted-foreground">{p.features.map((f, i) => <li key={i}>{f}</li>)}</ul>}
      </details>
    </article>
  );
});
