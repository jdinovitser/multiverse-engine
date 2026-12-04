import './styles/weird.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { Bookmark, ChevronRight, Columns2, Plus, Star, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@workspace/creative-platform-react/components/ui/alert-dialog';
import { addToSession, WEIRD_LEVELS, usePageMeta, type Possibility, type ExplorationSession } from '@workspace/creative-platform-react/lib/engine';
import { readPrefs } from '@workspace/creative-platform-react/lib/prefs';
import { useExploration } from '@workspace/creative-platform-react/hooks/use-exploration';
import { WeirdObject, WEIRD_SHOWCASE } from './components/weird-objects';
import { SaveState } from '@workspace/creative-platform-react/components/save-state';
import { SeedInput } from './components/seed-input';
import { SessionToolbar } from '@workspace/creative-platform-react/components/session-toolbar';
import { BranchMap } from '@workspace/creative-platform-react/components/branch-map';
import { ComparePanel } from '@workspace/creative-platform-react/components/compare-panel';
import { SelectedIdea, firstSentence, opLabel } from './components/weird/selected-idea';

const EXAMPLES = ['a coffee mug', 'an umbrella', 'a houseplant'];
const SIMPLE_LEVELS = [
  { name: 'A little', note: 'Small changes' },
  { name: 'Very weird', note: 'Big surprises' },
  { name: 'Wild', note: 'No rules' },
];

export default function MakeItWeirdPage() {
  usePageMeta('Create: Make It Weird', 'Type an ordinary object, choose how weird, and get 3 invention ideas you can change and save.');
  const ex = useExploration('make-it-weird');
  const projectId = ex.projectId ?? null;
  const [removing, setRemoving] = useState<Possibility | null>(null);
  const ui = ex.session?.uiState ?? {};
  const setUi = (patch: Partial<NonNullable<ExplorationSession['uiState']>>) => ex.update((cur) => ({ ...cur, uiState: { ...cur.uiState, ...patch } }));
  const setPair = (pair: [string, string]) => setUi({ comparePair: pair });
  const cmpRef = useRef<HTMLElement>(null);
  const advancedRef = useRef<HTMLDetailsElement>(null);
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
      if (remaining.length === 0) throw new Error('You need to keep at least one idea. Use Start over instead.');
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
  const [added, setAdded] = useState<string | null>(null);

  const selHeadRef = useRef<HTMLHeadingElement>(null);
  const reveal = () => requestAnimationFrame(() => {
    benchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    selHeadRef.current?.focus({ preventScroll: true });
  });
  const open = (id: string) => {
    setAdded(null);
    ex.setSelectedId(id);
    reveal();
  };
  const onIdeaCreated = (idea: Possibility, action: string, clearCustom = false) => {
    // Adding a version and clearing its input must be one session update.
    // Two updates from the same render would let the older snapshot erase the version.
    if (clearCustom) {
      ex.update(current => {
        const next = addToSession(current, idea, action);
        return { ...next, uiState: { ...next.uiState, customMutation: '' } };
      });
    } else {
      ex.add(idea, action);
    }
    setAdded(idea.title);
    reveal();
  };

  const levelPicker = (
    <fieldset>
      <legend className="text-lg font-semibold">How weird?</legend>
      <div role="radiogroup" className="mt-3 grid grid-cols-3 gap-2 max-w-xl">
        {WEIRD_LEVELS.map((w) => (
          <button type="button" role="radio" aria-checked={level === w.level} key={w.level} onClick={() => { setLevel(w.level); ex.setDraftWeirdness(w.level); }}
            className={`weird-level text-left p-2.5 sm:p-3 rounded-xl border-2 transition-transform ${level === w.level ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-foreground hover:-translate-y-0.5 hover:border-primary/60'}`} data-testid={`button-level-${w.level}`}>
            <span className="block font-semibold text-sm sm:text-base leading-tight">{SIMPLE_LEVELS[w.level - 1].name}</span>
            <span className={`block text-xs ${level === w.level ? 'opacity-85' : 'text-muted-foreground'}`}>{SIMPLE_LEVELS[w.level - 1].note}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );

  if (!ex.session) {
    return (
      <div className="mx-auto max-w-2xl px-5 pt-6 md:pt-12 pb-10">
        <span className="weird-tag" data-testid="label-create-app">App 2 · Create</span>
        <h1 className="weird-hero-title mt-3 text-[2rem] sm:text-5xl">Make an ordinary object <span className="weird-acid">weird</span></h1>
        <p className="mt-2 text-muted-foreground">Type an object, choose how weird, and get 3 invention ideas for it.</p>
        <p className="mt-1 text-xs text-muted-foreground">Ideas are made on your device by a built-in rule-based generator.</p>
        <p className="mt-3 text-sm"><Link href="/lab" className="underline underline-offset-4 hover:text-primary" data-testid="link-optional-lab">Want more experimental controls? Try the optional Mad Scientist Lab.</Link></p>
        {ex.loadError && <p role="alert" className="mt-3 text-destructive text-sm">{ex.loadError}</p>}
        {(ex.loading || ex.draftText.trim() || ex.status !== 'unsaved' || ex.error) && <div className="mt-3"><SaveState ex={ex} lab /></div>}
        <div className="mt-5 rounded-3xl border-2 border-border bg-card/70 p-4 sm:p-6">
          <SeedInput lab stepped prompt="Type an everyday object" placeholder="For example: a coffee mug" examples={EXAMPLES} cta="Create 3 ideas" value={ex.draftText} onValueChange={ex.setDraftText} disabled={ex.loading} onSubmit={(t) => ex.start(t, level)}>
            {levelPicker}
          </SeedInput>
        </div>
        <details className="mt-6 rounded-2xl border-2 border-border bg-card/50 p-4" data-testid="details-examples">
          <summary className="cursor-pointer font-semibold">What kind of ideas will I get?</summary>
          <p className="mt-2 text-sm text-muted-foreground">Inventions built from your object. These hand-drawn pictures are examples only, not previews of your results.</p>
          <ul className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {WEIRD_SHOWCASE.map((w) => (
              <li key={w.kind} className="rounded-xl border-2 border-border bg-card p-2" data-testid={`button-showcase-${w.kind}`}>
                <WeirdObject kind={w.kind} title={`Example illustration: ${w.caption}`} className="w-full aspect-square rounded-lg bg-[hsl(264_40%_5%)]" />
                <p className="mt-2 text-xs font-medium leading-snug">{w.caption}</p>
              </li>
            ))}
          </ul>
        </details>
      </div>
    );
  }

  const s = ex.session;
  const sel = ex.selected;
  const openCompare = (id: string) => {
    const other = ex.selectedId && ex.selectedId !== id ? ex.selectedId : s.possibilities.find((o) => o.id !== id)!.id;
    setPair([other, id]);
    if (advancedRef.current) advancedRef.current.open = true;
    requestAnimationFrame(() => requestAnimationFrame(() => cmpRef.current?.scrollIntoView({ behavior: 'smooth' })));
  };
  const rootIds = new Set(ex.roots.map((r) => r.id));
  const hasOlderIdeas = ex.roots.some(p => /participatory reinvention|story-driven experiment|unexpected social ritual/i.test(p.subtitle));
  return (
    <div className="mx-auto max-w-5xl px-5 pt-6 md:pt-10 pb-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-border pb-5">
        <div className="min-w-0">
          <span className="weird-tag">App 2 · Create</span>
          <p className="mt-3 text-sm text-muted-foreground">Your ideas for</p>
          <h1 className="mt-1 text-3xl md:text-4xl leading-tight" data-testid="text-specimen">{s.input.text}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Weirdness: {SIMPLE_LEVELS[(s.input.weirdness ?? 1) - 1]?.name ?? 'A little'}</p>
          <div className="mt-3"><SaveState ex={ex} lab compact /></div>
          {ex.error && <p role="alert" className="mt-2 text-sm text-destructive" data-testid="text-idea-error">{ex.error}</p>}
          {ex.meta?.notice && <p className="mt-2 text-sm text-accent">{ex.meta.notice}</p>}
        </div>
        <button type="button" onClick={ex.reset} className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 font-semibold" data-testid="button-new-specimen"><Plus size={16} /> Start with a new object</button>
      </header>
      {hasOlderIdeas && <div role="status" className="mt-5 rounded-2xl border-2 border-primary/50 bg-primary/10 p-4">
        <p className="font-semibold">These ideas were made with the earlier generator.</p>
        <p className="mt-1 text-sm">The improved generator makes inventions about your actual object. Start with a new object to try it; these existing ideas won’t be replaced.</p>
        <button type="button" onClick={ex.reset} className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Try the improved generator</button>
      </div>}

      <section className="mt-7" aria-labelledby="choose-h">
        <h2 id="choose-h" className="text-2xl">Choose an idea</h2>
        <p className="mt-1 text-sm text-muted-foreground">Here are {ex.roots.length} ideas for {s.input.text}. Choose one to see it in full and change it.</p>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {ex.roots.map((p, i) => {
            const active = p.id === ex.selectedId;
            return (
              <li key={p.id} className={`rounded-2xl border-2 p-4 flex flex-col ${active ? 'border-primary bg-primary/10' : 'border-border bg-card'}`} data-testid={`card-possibility-${p.id}`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-muted-foreground">Idea {i + 1}</span>
                  <button type="button" onClick={() => ex.toggleFavorite(p.id)} aria-pressed={s.favorites.includes(p.id)} aria-label={s.favorites.includes(p.id) ? `Remove ${p.title} from favorites` : `Add ${p.title} to favorites`} className="-m-1 p-1.5 rounded-full hover:bg-muted" data-testid={`button-favorite-${p.id}`}><Star size={15} className={s.favorites.includes(p.id) ? 'fill-primary text-primary' : 'text-muted-foreground'} /></button>
                </div>
                <h3 className="mt-1 text-lg leading-snug">{p.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground flex-1">{firstSentence(p.description)}</p>
                <button type="button" onClick={() => open(p.id)} aria-pressed={active} className={`mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold border-2 ${active ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary'}`} data-testid={`button-open-${p.id}`}>
                  {active ? 'Selected' : <>Choose this idea <ChevronRight size={15} /></>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div ref={benchRef} className="mt-8 scroll-mt-20">
        {sel ? <SelectedIdea key={sel.id} ref={selHeadRef} p={sel} projectId={projectId} onSave={ex.save} saved={ex.status === 'saved'} custom={ui.customMutation ?? ''} setCustom={(v) => setUi({ customMutation: v })} partnerId={ui.partnerId} setPartner={(v) => setUi({ partnerId: v })} all={s.possibilities} favorite={s.favorites.includes(sel.id)} onFavorite={() => ex.toggleFavorite(sel.id)} onResult={onIdeaCreated} onError={ex.setError} added={added} /> : (
          <div className="rounded-2xl border-2 border-dashed border-border p-8 text-center">
            <p className="font-semibold">No idea selected yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">Choose one of the ideas above to see it in full and change it.</p>
          </div>
        )}
      </div>

      <details className="mt-8 rounded-2xl border-2 border-border bg-card p-4 md:p-5" open={s.possibilities.length > ex.roots.length} data-testid="details-your-ideas">
        <summary className="cursor-pointer font-semibold text-lg">Your ideas ({s.possibilities.length}) <span className="text-sm font-normal text-muted-foreground">originals and new versions</span></summary>
        <div className="mt-3 flex justify-end">
          <button onClick={() => { void ex.save(); }} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-2 border-border bg-card text-sm hover:border-primary" data-testid="button-gallery-save"><Bookmark size={14} /> {(ex.status as string) === 'saved' ? 'Saved' : 'Save now'}</button>
        </div>
        <ul className="mt-3 divide-y-2 divide-border">
          {s.possibilities.map((p) => {
            const active = p.id === ex.selectedId;
            return (
              <li key={p.id} className="py-3 flex flex-wrap items-center gap-2">
                <button onClick={() => open(p.id)} className={`flex-1 min-w-[12rem] text-left rounded-lg px-2 py-1 ${active ? 'bg-primary/10' : 'hover:bg-muted'}`} data-testid={`button-gallery-${p.id}`}>
                  <span className="block font-semibold leading-snug">{p.title}{active && <span className="ml-2 text-xs text-primary">Selected</span>}</span>
                  <span className="block text-xs text-muted-foreground">{rootIds.has(p.id) ? 'Original idea' : opLabel(p.operation)}</span>
                </button>
                <button onClick={() => ex.toggleFavorite(p.id)} aria-pressed={s.favorites.includes(p.id)} aria-label={s.favorites.includes(p.id) ? `Unfavorite ${p.title}` : `Favorite ${p.title}`} className="p-1.5 rounded-full border-2 border-border hover:border-primary" data-testid={`button-gallery-favorite-${p.id}`}><Star size={13} className={s.favorites.includes(p.id) ? 'fill-primary text-primary' : ''} /></button>
                <button disabled={s.possibilities.length < 2} onClick={() => openCompare(p.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 border-border text-xs hover:border-primary disabled:opacity-40" data-testid={`button-gallery-compare-${p.id}`}><Columns2 size={12} /> Compare</button>
                <button onClick={() => setRemoving(p)} aria-label={`Remove ${p.title}`} className="p-1.5 rounded-full border-2 border-border hover:bg-destructive hover:text-destructive-foreground" data-testid={`button-remove-${p.id}`}><Trash2 size={13} /></button>
              </li>
            );
          })}
        </ul>
      </details>

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent className="lab">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Remove "{removing?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              {doomed.size > 1 ? `This also removes ${doomed.size - 1} idea${doomed.size > 2 ? 's' : ''} created from it.` : 'Only this idea will be removed.'} This change is saved automatically.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemove} className="bg-destructive text-destructive-foreground" data-testid="button-confirm-remove">Remove {doomed.size > 1 ? `${doomed.size} ideas` : 'idea'}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <details ref={advancedRef} className="mt-3 rounded-2xl border-2 border-border bg-card p-4 md:p-5" data-testid="details-idea-tools">
        <summary className="cursor-pointer font-semibold text-lg">More tools: compare, history, restore points, share</summary>
        <div className="mt-4"><SessionToolbar ex={ex} lab /></div>
        <section ref={cmpRef} className="mt-8 scroll-mt-20" aria-labelledby="cmp-h">
          <h2 id="cmp-h" className="text-2xl">Compare two ideas</h2>
          <div className="mt-4"><ComparePanel items={s.possibilities} value={ui.comparePair ?? [s.possibilities[0]?.id ?? '', s.possibilities[1]?.id ?? '']} onChange={setPair} lab /></div>
        </section>
        <section className="mt-8" aria-labelledby="lin-h">
          <h2 id="lin-h" className="text-2xl">Idea history</h2>
          <p className="mt-1 text-sm text-muted-foreground">How each idea grew from the ones before it. Select one to open it.</p>
          <div className="mt-4"><BranchMap session={s} selectedId={ex.selectedId} onSelect={open} lab /></div>
        </section>
      </details>
    </div>
  );
}
