import { useEffect, useRef, useState } from 'react';
import { Bookmark, Columns2, FlaskConical, Merge, RefreshCw, Shuffle, Star, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { LAB_OPERATIONS, WEIRD_LEVELS, combinePossibilities, levelName, mutatePossibility, usePageMeta, type Possibility, type ExplorationSession } from '@/lib/engine';
import { readPrefs } from '@/lib/prefs';
import { useExploration } from '@/hooks/use-exploration';
import { Portal } from '@/components/portal';
import { WorldPlate } from '@/components/world-plate';
import { SaveState } from '@/components/save-state';
import { SeedInput } from '@/components/seed-input';
import { PossibilityCard } from '@/components/possibility-card';
import { SessionToolbar } from '@/components/session-toolbar';
import { BranchMap } from '@/components/branch-map';
import { ComparePanel } from '@/components/compare-panel';
import { ListenButton } from '@/components/storyteller/listen-button';

const EXAMPLES = ['an umbrella', 'a tax return', 'Tuesday afternoons', 'a houseplant', 'the office printer'];

export default function MakeItWeirdPage() {
  usePageMeta('Create: The Make It Weird Experience', 'Bring something ordinary to the eccentric laboratory: three weirdness levels, lab mutations, and spliced ideas.');
  const ex = useExploration('make-it-weird');
  const projectId = ex.projectId ?? null;
  const [removing, setRemoving] = useState<Possibility | null>(null);
  const ui = ex.session?.uiState ?? {};
  const setUi = (patch: Partial<NonNullable<ExplorationSession['uiState']>>) => ex.update((cur) => ({ ...cur, uiState: { ...cur.uiState, ...patch } }));
  const setPair = (pair: [string, string]) => setUi({ comparePair: pair });
  const cmpRef = useRef<HTMLElement>(null);
  const descendantsOf = (id: string) => {
    const all = ex.session?.possibilities ?? [];
    const out = new Set<string>([id]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const p of all) if (!out.has(p.id) && p.parentIds.some((x) => out.has(x))) { out.add(p.id); grew = true; }
    }
    return out;
  };
  const doomed = removing ? descendantsOf(removing.id) : new Set<string>();
  const confirmRemove = () => {
    if (!removing) return;
    const gone = descendantsOf(removing.id);
    ex.update((cur) => {
      const remaining = cur.possibilities.filter((p) => !gone.has(p.id));
      if (remaining.length === 0) throw new Error('A session needs at least one specimen. Start a new specimen instead.');
      return { ...cur, possibilities: remaining, favorites: cur.favorites.filter((f) => !gone.has(f)), selectedId: cur.selectedId && gone.has(cur.selectedId) ? undefined : cur.selectedId, updatedAt: new Date().toISOString() };
    }, ex.selectedId && gone.has(ex.selectedId) ? null : undefined);
    setRemoving(null);
  };
  const [level, setLevel] = useState<1 | 2 | 3>(() => readPrefs().defaultWeirdness);
  const restoredLevel = useRef(false);
  useEffect(() => {
    if (restoredLevel.current || ex.loading) return;
    restoredLevel.current = true;
    const w = ex.draftWeirdness;
    if (w === 1 || w === 2 || w === 3) setLevel(w);
  }, [ex.loading, ex.draftWeirdness]);
  const benchRef = useRef<HTMLDivElement>(null);

  const open = (id: string) => {
    ex.setSelectedId(id);
    requestAnimationFrame(() => benchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const levelPicker = (
    <fieldset className="mt-6">
      <legend className="kicker text-muted-foreground">Weirdness dial</legend>
      <div role="radiogroup" className="mt-3 grid grid-cols-3 gap-2 max-w-lg">
        {WEIRD_LEVELS.map((w) => (
          <button type="button" role="radio" aria-checked={level === w.level} key={w.level} onClick={() => { setLevel(w.level); ex.setDraftWeirdness(w.level); }}
            className={`text-left p-3 rounded-xl border-2 border-border transition-transform ${level === w.level ? 'bg-primary text-primary-foreground -rotate-1 shadow-[4px_4px_0_hsl(var(--border))]' : 'bg-card hover:-translate-y-0.5'}`} data-testid={`button-level-${w.level}`}>
            <span className="font-mono text-xs">0{w.level}</span>
            <span className="block font-display text-lg leading-tight">{w.name}</span>
            <span className="block text-xs opacity-75">{w.note}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );

  if (!ex.session) {
    return (
      <section className="mx-auto max-w-7xl px-5 pt-12 md:pt-20 pb-10 grid md:grid-cols-[1.25fr_1fr] gap-12 items-center">
        <div className="rise">
          <p className="kicker text-primary">Create · The Make It Weird Experience</p>
          <p className="mt-2 text-sm text-muted-foreground">Transform what exists into something unexpected. Bring an ordinary thing; mutate, splice and escalate it.</p>
          <h1 className="mt-4 text-5xl md:text-7xl leading-[0.92] tracking-tight">Bring us something <span className="inline-block bg-secondary px-3 -rotate-2 border-2 border-border">ordinary.</span> We will make it weird.</h1>
          {ex.loadError && <p role="alert" className="mt-6 text-destructive text-sm">{ex.loadError}</p>}
          <div className="mt-6"><SaveState ex={ex} lab /></div>
          <div className="mt-10">
            <SeedInput lab prompt="Specimen for the bench" placeholder="a coffee mug, a commute, a birthday..." examples={EXAMPLES} cta="Make it weird" value={ex.draftText} onValueChange={ex.setDraftText} disabled={ex.loading} onSubmit={(t) => ex.start(t, level)}>
              {levelPicker}
            </SeedInput>
          </div>
        </div>
        <div className="w-full max-w-[18rem] md:max-w-[22rem] mx-auto"><Portal art="lab" label="A workshop doorway full of specimens" /><p className="mt-3 text-center plate-label !bg-transparent text-muted-foreground">Original plate · static artwork</p></div>
      </section>
    );
  }

  const s = ex.session;
  const sel = ex.selected;
  return (
    <div className="mx-auto max-w-7xl px-5 pt-10">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b-2 pb-8">
        <div className="min-w-0">
          <button onClick={ex.reset} className="kicker text-muted-foreground hover:text-primary inline-flex items-center gap-2" data-testid="button-new-specimen"><RefreshCw size={12} /> New specimen</button>
          <h1 className="mt-3 text-3xl md:text-5xl leading-tight" data-testid="text-specimen">
            {s.input.text} <span className="align-middle inline-block text-sm font-mono bg-primary text-primary-foreground px-2 py-1 rotate-2 border-2 border-border">LVL {s.input.weirdness ?? 1} {levelName(s.input.weirdness ?? 1).toUpperCase()}</span>
          </h1>
          {ex.meta?.notice && <p className="mt-2 text-sm text-accent">{ex.meta.notice}</p>}
        </div>
        <SessionToolbar ex={ex} lab />
      </header>

      <section aria-label="Three weird ideas" className="mt-12 grid gap-8 md:grid-cols-3">
        {ex.roots.map((p, i) => (
          <PossibilityCard key={p.id} p={p} index={i} variant="lab" active={p.id === ex.selectedId} favorite={s.favorites.includes(p.id)} onOpen={() => open(p.id)} onFavorite={() => ex.toggleFavorite(p.id)} />
        ))}
      </section>

      <div ref={benchRef} className="scroll-mt-20">
        {sel ? <Bench key={sel.id} p={sel} projectId={projectId} onSave={ex.save} saved={ex.status === 'saved'} custom={ui.customMutation ?? ''} setCustom={(v) => setUi({ customMutation: v })} partnerId={ui.partnerId} setPartner={(v) => setUi({ partnerId: v })} all={s.possibilities} favorite={s.favorites.includes(sel.id)} onFavorite={() => ex.toggleFavorite(sel.id)} onResult={ex.add} onError={ex.setError} /> : (
          <div className="mt-16 lab-card bg-card rounded-2xl p-12 text-center">
            <FlaskConical className="mx-auto" />
            <p className="mt-3 font-display text-2xl">Pick a specimen to put it on the bench.</p>
          </div>
        )}
      </div>

      <section className="mt-20" aria-labelledby="gal-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="gal-h" className="text-3xl">Specimen gallery <span className="font-mono text-base text-muted-foreground">({s.possibilities.length})</span></h2>
          <button onClick={() => { void ex.save(); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 border-border bg-card text-sm hover:bg-secondary" data-testid="button-gallery-save"><Bookmark size={14} /> {(ex.status as string) === 'saved' ? 'Saved' : 'Save gallery'}</button>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {s.possibilities.map((p, i) => (
            <li key={p.id} className="relative group">
              <button onClick={() => setRemoving(p)} aria-label={`Remove ${p.title}`} className="absolute -top-2 -right-2 z-10 p-1.5 rounded-full border-2 border-border bg-card hover:bg-destructive hover:text-destructive-foreground opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity" data-testid={`button-remove-${p.id}`}><Trash2 size={13} /></button>
              <button onClick={() => open(p.id)} className={`theme-${p.theme} lab-card w-full h-full text-left rounded-xl bg-card p-4 ${p.id === ex.selectedId ? 'ring-4 ring-accent' : ''}`} style={{ transform: `rotate(${((i * 37) % 5) - 2}deg)` }} data-testid={`button-gallery-${p.id}`}>
                <span className="block h-2 w-10 rounded-full" style={{ background: 'hsl(var(--tone))' }} />
                <span className="mt-3 block font-display text-lg leading-tight">{p.title}</span>
                <span className="mt-1 block kicker !text-[0.58rem] text-muted-foreground">{p.operation}</span>
                <span className="mt-3 block text-xs text-accent">{p.id === ex.selectedId ? 'On the bench' : 'Develop on the bench'}</span>
              </button>
              <div className="mt-2 flex gap-1.5">
                <button onClick={() => ex.toggleFavorite(p.id)} aria-pressed={s.favorites.includes(p.id)} aria-label={s.favorites.includes(p.id) ? `Unfavorite ${p.title}` : `Favorite ${p.title}`} className="p-1.5 rounded-full border-2 border-border bg-card hover:bg-secondary" data-testid={`button-gallery-favorite-${p.id}`}><Star size={13} className={s.favorites.includes(p.id) ? 'fill-primary text-primary' : ''} /></button>
                <button disabled={s.possibilities.length < 2} onClick={() => { const other = ex.selectedId && ex.selectedId !== p.id ? ex.selectedId : s.possibilities.find((o) => o.id !== p.id)!.id; setPair([other, p.id]); requestAnimationFrame(() => cmpRef.current?.scrollIntoView({ behavior: 'smooth' })); }} className="inline-flex items-center gap-1 px-2.5 rounded-full border-2 border-border bg-card text-xs hover:bg-secondary disabled:opacity-40" data-testid={`button-gallery-compare-${p.id}`}><Columns2 size={12} /> Compare</button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent className="lab">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Remove "{removing?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              {doomed.size > 1 ? `It has ${doomed.size - 1} descendant specimen${doomed.size > 2 ? 's' : ''} made from it. They will be removed too, so no lineage is left dangling.` : 'It has no descendants. Only this specimen will be removed.'} Save afterwards to make the change permanent.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemove} className="bg-destructive text-destructive-foreground" data-testid="button-confirm-remove">Remove {doomed.size > 1 ? `${doomed.size} specimens` : 'specimen'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <section className="mt-20" aria-labelledby="lin-h">
        <h2 id="lin-h" className="text-3xl">Lineage</h2>
        <div className="mt-5"><BranchMap session={s} selectedId={ex.selectedId} onSelect={open} lab /></div>
      </section>

      <section ref={cmpRef} className="mt-20 scroll-mt-20" aria-labelledby="cmp-h">
        <h2 id="cmp-h" className="text-3xl">Compare two specimens</h2>
        <div className="mt-6"><ComparePanel items={s.possibilities} value={ui.comparePair ?? [s.possibilities[0]?.id ?? '', s.possibilities[1]?.id ?? '']} onChange={setPair} lab /></div>
      </section>
    </div>
  );
}

function Bench({ p, projectId, onSave, saved, custom, setCustom, partnerId, setPartner, all, favorite, onFavorite, onResult, onError }: { p: Possibility; projectId: string | null; onSave: () => Promise<boolean>; saved: boolean; custom: string; setCustom: (v: string) => void; partnerId?: string; setPartner: (v: string) => void; all: Possibility[]; favorite: boolean; onFavorite: () => void; onResult: (p: Possibility, a: string) => void; onError: (e: string | null) => void }) {
  const others = all.filter((o) => o.id !== p.id);
  const partner = others.some((o) => o.id === partnerId) ? partnerId! : others[0]?.id ?? '';
  const run = (fn: () => Possibility, action: string) => {
    try { onResult(fn(), action); } catch (e) { onError(e instanceof Error ? e.message : 'The experiment fizzled.'); }
  };
  const mutate = (op: string) => run(() => mutatePossibility({ possibility: p, operation: op, seed: Date.now() }), `mutated: ${op}`);
  const second = others.find((o) => o.id === partner);

  return (
    <article className={`theme-${p.theme} mt-16 grid lg:grid-cols-[1.2fr_1fr] gap-8 rise`} data-testid="section-bench">
      <div className="lab-card bg-card rounded-2xl p-6 md:p-10">
        <WorldPlate p={p} projectId={projectId} className="-mx-2 -mt-2 mb-6 [&>div:first-child]:aspect-[16/9] [&>div:first-child]:rounded-xl [&>div:first-child]:border-2 [&>div:first-child]:border-border" />
        <p className="kicker text-accent">On the bench · {p.operation}</p>
        <h2 className="mt-3 text-4xl md:text-5xl leading-none">{p.title}</h2>
        <p className="mt-3 font-display italic text-xl text-muted-foreground">{p.subtitle}</p>
        <div className="mt-5"><ListenButton p={p} projectId={projectId} onSave={onSave} saved={saved} variant="lab" /></div>
        <p className="mt-6 text-lg leading-relaxed">{p.description}</p>
        <div className="mt-6 p-5 rounded-xl border-2 border-border bg-secondary -rotate-[0.6deg]">
          <p className="kicker">The twist</p>
          <p className="mt-1 font-display text-xl leading-snug">{p.twist}</p>
        </div>
        {p.features.length > 0 && <ul className="mt-6 grid sm:grid-cols-2 gap-2 text-sm">{p.features.map((f) => <li key={f} className="border-2 border-border rounded-lg px-3 py-2 bg-background">{f}</li>)}</ul>}
        {p.questions.length > 0 && <ul className="mt-6 space-y-1 font-display italic">{p.questions.map((q) => <li key={q}>{q}</li>)}</ul>}
        <button onClick={onFavorite} aria-pressed={favorite} className="mt-6 px-4 py-2 rounded-full border-2 border-border text-sm hover:bg-secondary" data-testid="button-favorite-bench">{favorite ? 'Pinned to favorites' : 'Pin to favorites'}</button>
      </div>
      <div className="space-y-8">
        <section aria-labelledby="mut-h">
          <h3 id="mut-h" className="text-2xl inline-flex items-center gap-2"><Shuffle size={20} /> Lab mutations</h3>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {LAB_OPERATIONS.map((op, i) => (
              <button key={op} onClick={() => mutate(op)} className="text-left text-sm p-3 rounded-xl border-2 border-border bg-card hover:bg-primary hover:text-primary-foreground hover:-rotate-1 active:scale-95 transition-all" data-testid={`button-mutate-${i}`}>{op}</button>
            ))}
          </div>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (custom.trim()) { mutate(custom.trim()); setCustom(''); } }}>
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Invent your own procedure" aria-label="Custom mutation" className="flex-1 min-w-0 rounded-xl border-2 border-border bg-card px-3 py-2 text-sm" data-testid="input-custom-mutation" />
            <button type="submit" disabled={!custom.trim()} className="px-4 rounded-xl border-2 border-border bg-accent text-accent-foreground text-sm disabled:opacity-40" data-testid="button-custom-mutation">Apply</button>
          </form>
        </section>
        <section aria-labelledby="cmb-h" className="lab-card bg-card rounded-2xl p-5">
          <h3 id="cmb-h" className="text-2xl inline-flex items-center gap-2"><Merge size={20} /> Splice two specimens</h3>
          {others.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">You need a second specimen in the gallery first.</p> : (
            <>
              <label className="block mt-4 kicker text-muted-foreground" htmlFor="partner">Splice with</label>
              <select id="partner" value={partner} onChange={(e) => setPartner(e.target.value)} className="mt-2 w-full rounded-lg border-2 border-border bg-background px-3 py-2 text-sm" data-testid="select-combine">
                {others.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </select>
              <button disabled={!second} onClick={() => second && run(() => combinePossibilities({ first: p, second, seed: Date.now() }), `combined with ${second.title}`)} className="mt-3 w-full py-2.5 rounded-xl border-2 border-border bg-primary text-primary-foreground font-medium active:scale-[0.98]" data-testid="button-combine">
                Splice them
              </button>
            </>
          )}
        </section>
      </div>
    </article>
  );
}
