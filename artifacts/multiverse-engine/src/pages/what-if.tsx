import { useMemo, useRef, type KeyboardEvent } from 'react';
import { CornerDownRight, GitBranch, RefreshCw, Sparkles } from 'lucide-react';
import { CATEGORIES, usePageMeta, continueExploration, branchFromPossibility, type CategoryKey, type Possibility, type ExplorationSession } from '@/lib/engine';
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

const EXAMPLES = [
  'What if humans never needed sleep?',
  'What if animals could talk?',
  'What if money was never invented?',
  'What if everyone could see the future?',
  'What if the oceans disappeared?',
  'What if Earth had two moons?',
  'What if people could never forget?',
];

export default function WhatIfPage() {
  usePageMeta('Explore: The What If? Experience', 'Name one change and step through three doors into alternate realities that took it seriously.');
  const ex = useExploration('what-if');
  const projectId = ex.projectId ?? null;
  const detailRef = useRef<HTMLDivElement>(null);

  const ui = ex.session?.uiState ?? {};
  const setUi = (patch: Partial<NonNullable<ExplorationSession['uiState']>>) => ex.update((cur) => ({ ...cur, uiState: { ...cur.uiState, ...patch } }));
  const activeCat: CategoryKey = CATEGORIES.some((c) => c.key === ui.activeCategory) ? (ui.activeCategory as CategoryKey) : 'dailyLife';

  const open = (id: string) => {
    ex.setSelectedId(id);
    requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  if (!ex.session) {
    return (
      <section className="mx-auto max-w-7xl px-5 pt-12 md:pt-20 pb-10 grid md:grid-cols-[1.25fr_1fr] gap-12 items-center">
        <div className="rise">
          <p className="kicker text-[hsl(var(--jade))]">Explore · The What If? Experience</p>
          <p className="mt-2 text-sm text-muted-foreground">Discover what could happen. Bring a hypothetical; follow its consequences through branching realities.</p>
          <h1 className="mt-4 text-5xl md:text-7xl leading-[0.95] tracking-tight">What if <em className="text-primary">this</em> had gone differently?</h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl">Name one change. Three doors appear, each opening onto a world that took it seriously.</p>
          {ex.loadError && <p role="alert" className="mt-6 text-destructive text-sm">{ex.loadError}</p>}
          <div className="mt-6"><SaveState ex={ex} /></div>
          <div className="mt-10">
            <SeedInput prompt="Your premise" placeholder="What if gravity took weekends off..." examples={EXAMPLES} cta="Open the possibilities" value={ex.draftText} onValueChange={ex.setDraftText} disabled={ex.loading} onSubmit={(t) => ex.start(t)} />
          </div>
        </div>
        <div className="w-full max-w-[18rem] md:max-w-[22rem] mx-auto"><Portal art="forest" label="A forest portal lit by lanterns" /><p className="mt-3 text-center plate-label !bg-transparent text-muted-foreground">Original plate · static artwork</p></div>
      </section>
    );
  }

  const s = ex.session;
  return (
    <div className="mx-auto max-w-7xl px-5 pt-10">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b pb-8">
        <div className="min-w-0">
          <button onClick={ex.reset} className="kicker text-muted-foreground hover:text-primary inline-flex items-center gap-2" data-testid="button-new-premise">
            <RefreshCw size={12} /> New premise
          </button>
          <h1 className="mt-3 text-3xl md:text-5xl italic leading-tight" data-testid="text-premise">"{s.input.text}"</h1>
          {ex.meta && (
            <p className="mt-3 text-sm text-muted-foreground">
              Read as <span className="text-foreground">{ex.meta.classification}</span>
              {ex.meta.keywords.length > 0 && <> · keyed on {ex.meta.keywords.slice(0, 5).join(', ')}</>}
            </p>
          )}
          {ex.meta?.notice && <p className="mt-2 text-sm text-primary">{ex.meta.notice}</p>}
        </div>
        <SessionToolbar ex={ex} />
      </header>

      <section aria-label="Three possible worlds" className="mt-10 grid gap-6 md:grid-cols-3">
        {ex.roots.map((p, i) => (
          <PossibilityCard key={p.id} p={p} index={i} variant="cinematic" active={p.id === ex.selectedId} favorite={s.favorites.includes(p.id)} onOpen={() => open(p.id)} onFavorite={() => ex.toggleFavorite(p.id)} />
        ))}
      </section>

      <div ref={detailRef} className="scroll-mt-20">
        {ex.selected ? (
          <WorldDetail key={ex.selected.id} p={ex.selected} projectId={projectId} onSave={ex.save} saved={ex.status === 'saved'} cat={activeCat} setCat={(c) => setUi({ activeCategory: c })} favorite={s.favorites.includes(ex.selected.id)} onFavorite={() => ex.toggleFavorite(ex.selected!.id)}
            onFollow={(cat, decision) => {
              ex.update((cur) => continueExploration(cur, ex.selected!.id, cat, decision));
              window.scrollTo({ top: detailRef.current?.offsetTop ?? 0, behavior: 'smooth' });
            }}
            onBranch={(cat) => {
              const next = branchFromPossibility({ possibility: ex.selected!, category: cat, seed: Date.now() });
              ex.add(next, `branched: ${cat}`);
            }}
          />
        ) : (
          <div className="mt-16 text-center py-16 border border-dashed rounded-2xl">
            <p className="font-display italic text-2xl">Choose a door.</p>
            <p className="mt-2 text-muted-foreground text-sm">Each world has ten rooms, a handful of decisions, and at least one twist.</p>
          </div>
        )}
      </div>

      <section className="mt-20" aria-labelledby="map-h">
        <div className="flex items-baseline justify-between">
          <h2 id="map-h" className="text-3xl">Branch map</h2>
          <span className="kicker text-muted-foreground">{s.possibilities.length} worlds · {s.history.length} steps</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Every door you opened, and where it led. Select a node to return to it.</p>
        <div className="mt-5"><BranchMap session={s} selectedId={ex.selectedId} onSelect={open} /></div>
      </section>

      <section className="mt-20" aria-labelledby="cmp-h">
        <h2 id="cmp-h" className="text-3xl">Hold two worlds side by side</h2>
        <div className="mt-6"><ComparePanel items={s.possibilities} value={ui.comparePair ?? [s.possibilities[0]?.id ?? '', s.possibilities[1]?.id ?? '']} onChange={(pair) => setUi({ comparePair: pair })} /></div>
      </section>
    </div>
  );
}

function WorldDetail({ p, projectId, onSave, saved, cat, setCat, favorite, onFavorite, onFollow, onBranch }: { p: Possibility; projectId: string | null; onSave: () => Promise<boolean>; saved: boolean; cat: CategoryKey; setCat: (c: CategoryKey) => void; favorite: boolean; onFavorite: () => void; onFollow: (c: CategoryKey, d?: string) => void; onBranch: (c: CategoryKey) => void }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + CATEGORIES.length) % CATEGORIES.length;
    setCat(CATEGORIES[n].key);
    tabs.current[n]?.focus();
  };
  const body = (p as unknown as Record<string, string>)[CATEGORIES.find((c) => c.key === cat)!.field];
  // Selecting a room runs the engine for a contextual discovery. Deterministic seed + memo, so no loops and no session writes.
  const discovery = useMemo(() => {
    try { return branchFromPossibility({ possibility: p, category: cat, seed: p.seed + cat.length * 7919 }); } catch { return null; }
  }, [p, cat]);

  return (
    <article className={`theme-${p.theme} mt-16 rise`} data-testid="section-world-detail">
      <WorldPlate p={p} projectId={projectId} className="mb-6 [&>div:first-child]:h-[38vh] [&>div:first-child]:min-h-[240px] [&>div:first-child]:rounded-3xl [&>div:first-child]:border" />
      <div className="relative overflow-hidden rounded-3xl border bg-card/50 p-6 md:p-12">
        <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl opacity-25" style={{ background: 'hsl(var(--tone))' }} />
        <div className="relative grid lg:grid-cols-[1fr_300px] gap-10">
          <div>
            <p className="kicker" style={{ color: 'hsl(var(--tone))' }}>{p.operation === 'generate' || !p.parentIds.length ? 'You are standing in' : `Reached by: ${p.operation}`}</p>
            <h2 className="mt-3 text-4xl md:text-6xl leading-[1]">{p.title}</h2>
            <p className="mt-3 text-xl font-display italic text-muted-foreground">{p.subtitle}</p>
            <div className="mt-6"><ListenButton p={p} projectId={projectId} onSave={onSave} saved={saved} /></div>
            <p className="mt-6 text-lg leading-relaxed max-w-2xl">{p.description}</p>
            <div className="mt-8 grid sm:grid-cols-2 gap-6">
              <div><p className="kicker text-muted-foreground">What changed</p><p className="mt-2 leading-relaxed">{p.changed}</p></div>
              <div className="border-l-2 pl-5" style={{ borderColor: 'hsl(var(--tone))' }}><p className="kicker" style={{ color: 'hsl(var(--tone))' }}>The twist</p><p className="mt-2 font-display italic text-lg leading-snug">{p.twist}</p></div>
            </div>
          </div>
          <aside className="space-y-6">
            <button onClick={onFavorite} aria-pressed={favorite} className="w-full py-2.5 rounded-full border text-sm hover:border-[hsl(var(--tone))]" data-testid="button-favorite-detail">
              {favorite ? 'In your favorites' : 'Keep as favorite'}
            </button>
            {p.features.length > 0 && (
              <div><p className="kicker text-muted-foreground">Notable here</p>
                <ul className="mt-3 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Sparkles size={14} className="mt-0.5 shrink-0" style={{ color: 'hsl(var(--tone))' }} />{f}</li>)}</ul>
              </div>
            )}
            {p.questions.length > 0 && (
              <div><p className="kicker text-muted-foreground">Open questions</p>
                <ul className="mt-3 space-y-2 text-sm italic font-display">{p.questions.map((q) => <li key={q}>{q}</li>)}</ul>
              </div>
            )}
          </aside>
        </div>
      </div>

      <div className="mt-10">
        <div role="tablist" aria-label="Explore this world" className="flex gap-1 overflow-x-auto pb-2 -mx-1 px-1">
          {CATEGORIES.map((c, i) => (
            <button key={c.key} ref={(el) => { tabs.current[i] = el; }} role="tab" aria-selected={cat === c.key} tabIndex={cat === c.key ? 0 : -1} onKeyDown={(e) => onKey(e, i)} onClick={() => setCat(c.key)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm transition-colors ${cat === c.key ? 'bg-[hsl(var(--tone))] text-primary-foreground' : 'text-muted-foreground hover:text-foreground border'}`} data-testid={`tab-${c.key}`}>
              {c.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="mt-6 grid lg:grid-cols-[1.3fr_1fr] gap-8">
          <div key={cat} className="rise">
            <p className="text-xl md:text-2xl font-display leading-relaxed">{body}</p>
            {discovery && (
              <div className="mt-6 rounded-2xl border p-5 bg-card/40" data-testid="panel-discovery">
                <p className="kicker" style={{ color: 'hsl(var(--tone))' }}>Discovered in {CATEGORIES.find((c) => c.key === cat)?.label.toLowerCase()}</p>
                <p className="mt-2 font-display text-xl">{discovery.title}</p>
                <p className="mt-2 text-muted-foreground leading-relaxed">{discovery.description}</p>
                <p className="mt-3 text-sm italic font-display">{discovery.twist}</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <button onClick={() => onFollow(cat)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm text-primary-foreground" style={{ background: 'hsl(var(--tone))' }} data-testid="button-go-deeper">
                <CornerDownRight size={15} /> Go deeper into {CATEGORIES.find((c) => c.key === cat)?.label.toLowerCase()}
              </button>
              <button onClick={() => onBranch(cat)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm border hover:border-[hsl(var(--tone))]" data-testid="button-branch">
                <GitBranch size={15} /> Branch a sibling world
              </button>
            </div>
          </div>
          <div>
            <p className="kicker text-muted-foreground">Decisions you could make here</p>
            <ul className="mt-3 space-y-2">
              {p.decisions.map((d, i) => (
                <li key={d}>
                  <button onClick={() => onFollow(cat, d)} className="group w-full text-left flex gap-3 items-start p-4 rounded-xl border hover:border-[hsl(var(--tone))] transition-colors" data-testid={`button-decision-${i}`}>
                    <span className="font-mono text-xs mt-1" style={{ color: 'hsl(var(--tone))' }}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1">{d}</span>
                    <CornerDownRight size={16} className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity mt-1" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}
