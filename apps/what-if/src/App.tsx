import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link } from 'wouter';
import { CornerDownRight, DoorOpen, FlaskConical, GitBranch, RotateCcw, Shuffle, Sparkles } from 'lucide-react';
import { CATEGORIES, usePageMeta, branchFromPossibility, type CategoryKey, type Possibility, type ExplorationSession } from '@workspace/creative-platform-react/lib/engine';
import { createPortalSession, getPortalWorld, recordWorldDiscovery, changePortalRule, PORTAL_EXAMPLES, type PortalWorld, type DiscoveryKind } from '@workspace/creative-platform-react/lib/facility';
import { useExploration } from '@workspace/creative-platform-react/hooks/use-exploration';
import { WorldPlate } from '@workspace/creative-platform-react/components/world-plate';
import { SaveState } from '@workspace/creative-platform-react/components/save-state';
import { PossibilityCard } from './components/possibility-card';
import { SessionToolbar } from '@workspace/creative-platform-react/components/session-toolbar';
import { BranchMap } from '@workspace/creative-platform-react/components/branch-map';
import { ComparePanel } from '@workspace/creative-platform-react/components/compare-panel';
import { ListenButton } from '@workspace/creative-platform-react/components/storyteller/listen-button';
import { DimensionalPortal } from './components/dimensional-portal';
import { WorldExpedition } from './components/world-expedition';
import { reducedMotion } from '@workspace/creative-platform-react/lib/share';
import '@workspace/creative-platform-react/styles/facility.css';
import './styles/portal-chamber.css';
import { continueCausally, type CausalContinuation } from './causal';
import { MultiverseMap } from './MultiverseMap';
import { CausalPanel } from './CausalPanel';
import { BranchCompare } from './BranchCompare';

const EXAMPLES = PORTAL_EXAMPLES;
const RANDOM_QUESTIONS = [
  ...PORTAL_EXAMPLES,
  'What if clouds were alive?',
  'What if library books could rewrite themselves?',
];
const pick = (list: string[], avoid: string) => {
  const opts = list.filter((x) => x !== avoid);
  return opts[Math.floor(Math.random() * opts.length)] ?? list[0];
};
const safeWorld = (p: Possibility): PortalWorld | null => { try { return getPortalWorld(p); } catch { return null; } };

export default function WhatIfPage() {
  usePageMeta('Explore: The What If? Portal', 'Ask one What If question, open the portal, and explore a whole alternate world with its own rules.');
  const ex = useExploration('what-if');
  const projectId = ex.projectId ?? null;
  const detailRef = useRef<HTMLDivElement>(null);
  const [activating, setActivating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ui = ex.session?.uiState ?? {};
  const setUi = (patch: Partial<NonNullable<ExplorationSession['uiState']>>) => ex.update((cur) => ({ ...cur, uiState: { ...cur.uiState, ...patch } }));
  const activeCat: CategoryKey = CATEGORIES.some((c) => c.key === ui.activeCategory) ? (ui.activeCategory as CategoryKey) : 'dailyLife';

  const focusWorld = () => requestAnimationFrame(() => {
    detailRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    (document.getElementById('world-name') as HTMLElement | null)?.focus({ preventScroll: true });
  });
  const open = (id: string) => { ex.setSelectedId(id); focusWorld(); };
  const showMap = () => requestAnimationFrame(() => {
    const map = document.getElementById('your-multiverse');
    map?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    map?.focus({ preventScroll: true });
  });

  const launch = (text: string) => {
    setFormError(null);
    if (!text.trim()) { setFormError('Type a What If question first, or press Surprise Me.'); return; }
    if (activating) return;
    const go = () => {
      const err = ex.startWith(text, createPortalSession);
      setActivating(false);
      if (err) setFormError(err); else focusWorld();
    };
    if (reducedMotion()) { go(); return; }
    setActivating(true);
    timer.current = window.setTimeout(go, 650);
  };
  const surprise = () => pick(RANDOM_QUESTIONS, ex.draftText);
  const asQuestion = (s: string) => (/^what if/i.test(s.trim()) ? s : pick(RANDOM_QUESTIONS, ex.draftText));

  if (!ex.session) {
    const submit = (e: FormEvent) => { e.preventDefault(); launch(ex.draftText); };
    return (
      <div className="facility facility-portal chamber min-h-[100dvh]">
        <section className="ch-foyer mx-auto max-w-7xl px-5 pt-8 md:pt-16 pb-16 grid md:grid-cols-[1.15fr_1fr] gap-8 md:gap-12 items-center">
          <div className="ch-enter order-1">
            <p className="ch-eyebrow" data-testid="label-portal-room">Portal Chamber · What If?</p>
            <h1 className="f-title mt-4 text-[2.9rem] leading-[.95] md:text-7xl">Ask one question <span className="ch-glow-word">at the threshold.</span></h1>
            <p className="mt-4 text-base md:text-lg f-muted max-w-xl">Change one thing about reality. The gate parts onto three alternate worlds, each with its own rules, people and secrets you can explore.</p>
            {ex.loadError && <p role="alert" className="mt-5 f-alert" data-testid="text-load-error">{ex.loadError}</p>}
            {(ex.loading || ex.status !== 'unsaved') && <div className="mt-4"><SaveState ex={ex} /></div>}
            <form onSubmit={submit} className="mt-6 f-panel ch-altar ch-enter ch-enter-2" noValidate>
              <label htmlFor="whatif-q" className="ch-eyebrow">Your What If question</label>
              <input id="whatif-q" className="ch-inscribe mt-3" maxLength={500} placeholder="What if gravity took weekends off?" value={ex.draftText} onChange={(e) => { ex.setDraftText(e.target.value); setFormError(null); }} disabled={ex.loading || activating} aria-invalid={!!formError} aria-describedby={formError ? 'whatif-err' : undefined} data-testid="input-what-if" />
              <div className="ch-inscribe-line" aria-hidden />
              {formError && <p id="whatif-err" role="alert" className="mt-3 f-alert" data-testid="text-form-error">{formError}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="submit" className="f-btn f-btn--hot" disabled={ex.loading || activating} data-testid="button-open-portal"><DoorOpen size={16} /> {activating ? 'Opening…' : 'Open the portal'}</button>
                <button type="button" className="f-btn" disabled={ex.loading || activating} onClick={() => { ex.setDraftText(asQuestion(surprise())); setFormError(null); }} data-testid="button-surprise-me"><Sparkles size={16} /> Surprise Me</button>
                <button type="button" className="f-btn f-btn--purple" disabled={ex.loading || activating} onClick={() => { const q = asQuestion(surprise()); ex.setDraftText(q); launch(q); }} data-testid="button-random-reality"><Shuffle size={16} /> Explore a random reality</button>
              </div>
              <p className="mt-5 text-[.65rem] uppercase tracking-[.28em] f-muted font-mono">Or choose a question</p>
              <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Example questions">
                {EXAMPLES.map((q) => <button key={q} type="button" className="f-chip" disabled={ex.loading || activating} onClick={() => ex.setDraftText(q)} data-testid={`button-example-${EXAMPLES.indexOf(q)}`}>{q}</button>)}
              </div>
            </form>
            <p className="mt-4 text-xs f-muted">Worlds are written on your device by a built-in local generator. They are imaginative fiction, not predictions.</p>
            <p className="mt-2 text-sm"><Link href="/lab" className="underline text-[hsl(var(--f-green))]" data-testid="link-to-lab"><FlaskConical size={14} className="inline mr-1" />Visit the Mad Scientist Lab next door</Link></p>
          </div>
          <div className="ch-gateway w-full max-w-[15rem] md:max-w-[28rem] mx-auto order-2 ch-enter ch-enter-3" role="img" aria-label={activating ? 'The portal is opening' : 'A carved stone gate with a starlit vortex inside'}>
            <DimensionalPortal active={activating} />
            <p className="sr-only" role="status">{activating ? 'Opening the portal…' : ''}</p>
          </div>
        </section>
      </div>
    );
  }

  const s = ex.session;
  const sel = ex.selected;
  const world = sel ? safeWorld(sel) : null;
  const parent = sel && world?.lineage ? s.possibilities.find((x) => x.id === world.lineage!.parentId) : undefined;

  const discover = (kind: DiscoveryKind) => {
    if (!sel) return;
    const id = sel.id;
    let newestId: string | undefined;
    ex.update((cur) => {
      const next = recordWorldDiscovery(cur, id, kind, Date.now());
      newestId = next.uiState?.activeDiscoveryId;
      return next;
    });
    if(newestId)setNotice(`New ${kind} added to this world. Check the save indicator for server confirmation.`);
  };
  const changeRule = (changeId: string) => {
    if (!sel) return;
    try {
      const child = changePortalRule(sel, changeId, Date.now());
      ex.add(child, 'changed one rule');
      setNotice('A new world opened with one rule changed. The original world is still saved in your map.');
      focusWorld();
    } catch (e) { ex.setError(e instanceof Error ? e.message : 'That rule could not be changed.'); }
  };
  // Every new branch records its cause and uses the world's domain. The parent is never changed.
  const branchFrom = (parentId: string, category: string, decision?: string, seed?: number) => {
    const outcome: { result?: CausalContinuation } = {};
    ex.update((cur) => { outcome.result = continueCausally(cur, parentId, category, decision, seed); return outcome.result.session; });
    if (!outcome.result) return;
    setNotice(outcome.result.existing ? 'You already opened this branch, so it is selected again. Nothing was duplicated.' : 'A new branch opened. The world it came from is unchanged and still in your map.');
    focusWorld();
  };

  return (
    <div className="facility facility-portal chamber min-h-[100dvh]">
      <div className="mx-auto max-w-7xl px-5 pt-6 md:pt-8 pb-16">
        <header className="ch-lintel ch-enter flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="ch-lintel__art" aria-hidden><DimensionalPortal still /></div>
          <div className="min-w-0 relative">
            <p className="ch-eyebrow">The gate answered</p>
            <h1 className="mt-3 text-3xl md:text-5xl italic font-display leading-tight max-w-4xl" data-testid="text-premise"><span className="ch-quote-mark">"</span>{s.input.text}<span className="ch-quote-mark">"</span></h1>
            <div className="mt-3"><SaveState ex={ex} /></div>
            {ex.error && <p role="alert" className="mt-3 f-alert" data-testid="text-world-error">{ex.error}</p>}
            {notice && <p role="status" className="mt-3 text-sm text-[hsl(var(--f-cyan))]" data-testid="text-world-notice">{notice}</p>}
          </div>
          <div className="relative flex flex-wrap gap-2">
            <button type="button" className="f-btn" onClick={() => { setNotice(null); ex.reset(); }} data-testid="button-new-premise"><RotateCcw size={15} /> New What If</button>
          </div>
        </header>

        <section aria-label="Three possible worlds" className="mt-10 ch-enter ch-enter-2">
          <div className="ch-seam mb-6" aria-hidden />
          <h2 className="text-3xl md:text-4xl font-display">{sel ? 'Other worlds through this portal' : 'Choose a world to step into'}</h2>
          <p className="text-sm f-muted mt-1">Your worlds and discoveries stay together. Check the save indicator before leaving.</p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {ex.roots.map((p, i) => (
              <div key={p.id} className="ch-world-slot" data-numeral={['I','II','III','IV','V'][i] ?? String(i + 1)}><PossibilityCard p={p} index={i} variant="cinematic" active={p.id === ex.selectedId} favorite={s.favorites.includes(p.id)} onOpen={() => open(p.id)} onFavorite={() => ex.toggleFavorite(p.id)} /></div>
            ))}
          </div>
          <div className="mt-10"><MultiverseMap session={s} selectedId={ex.selectedId} onSelect={open} /></div>
          {s.possibilities.some(p => p.portalWorld?.lineage) && (
            <div className="mt-6 f-panel p-5" data-testid="section-changed-worlds">
              <h3 className="font-display text-2xl">Worlds you changed</h3>
              <p className="mt-1 text-sm f-muted">Revisit a rule-change branch. The original worlds above remain intact.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {s.possibilities.filter(p => p.portalWorld?.lineage).map(p => <button key={p.id} type="button" className="f-btn text-left whitespace-normal" aria-pressed={p.id === ex.selectedId} onClick={() => open(p.id)} data-testid={`button-revisit-world-${p.id}`}>{p.title}</button>)}
              </div>
            </div>
          )}
        </section>

        <div ref={detailRef} className="scroll-mt-20">
          {sel ? (
            <>
              {world ? (
                <WorldExpedition key={sel.id} world={world} activeDiscoveryId={ui.activeDiscoveryId}
                  onDiscover={discover} onSelectDiscovery={(id) => setUi({ activeDiscoveryId: id })} onChangeRule={changeRule}
                  onReturn={() => { setNotice(null); ex.setSelectedId(null); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })); }}
                  onNewWhatIf={() => { setNotice(null); ex.reset(); }}
                  parentTitle={parent?.title} onOpenParent={parent ? () => open(parent.id) : undefined} />
              ) : (
                <p role="alert" className="mt-10 f-alert">This world's details could not be read. The classic view below still works.</p>
              )}
              <CausalPanel session={s} world={sel} onSelect={open} onShowMap={showMap} onBranch={(category, decision) => branchFrom(sel.id, category, decision)} />
              <BranchCompare session={s} selectedId={ex.selectedId} onSelect={open} />
              <details className="mt-10 f-panel p-5" data-testid="details-classic-tools">
                <summary className="cursor-pointer font-semibold">Classic tools: rooms, decisions, listen and branch</summary>
                <WorldDetail key={sel.id} p={sel} projectId={projectId} onSave={ex.save} saved={ex.status === 'saved'} cat={activeCat} setCat={(c) => setUi({ activeCategory: c })} favorite={s.favorites.includes(sel.id)} onFavorite={() => ex.toggleFavorite(sel.id)}
                  onFollow={(cat, decision) => branchFrom(sel.id, cat, decision)}
                  onBranch={(cat) => branchFrom(sel.id, cat, undefined, Date.now())} />
              </details>
            </>
          ) : (
            <div className="mt-12 grid md:grid-cols-[220px_1fr] gap-8 items-center f-panel p-8 ch-enter ch-enter-3">
              <div className="w-36 md:w-48 mx-auto" aria-hidden><DimensionalPortal /></div>
              <div>
                <p className="ch-eyebrow">Threshold held open</p>
                <p className="mt-3 font-display italic text-3xl md:text-4xl">The gate is open. <span className="ch-glow-word">Choose your world.</span></p>
                <p className="mt-2 f-muted">Choose one of the worlds above to step inside. Everything you discover is saved with it.</p>
              </div>
            </div>
          )}
        </div>

        <details className="mt-12 f-panel p-5" data-testid="details-world-tools">
          <summary className="cursor-pointer font-semibold">More tools: map, compare, history, save and share</summary>
          <div className="mt-4"><SessionToolbar ex={ex} /></div>
          <section className="mt-8" aria-labelledby="map-h">
            <div className="flex items-baseline justify-between">
              <h2 id="map-h" className="text-2xl">World map</h2>
              <span className="kicker f-muted">{s.possibilities.length} worlds · {s.history.length} steps</span>
            </div>
            <p className="mt-1 text-sm f-muted">Every world you opened, and where it led. Select one to return to it.</p>
            <div className="mt-4"><BranchMap session={s} selectedId={ex.selectedId} onSelect={open} /></div>
          </section>
          <section className="mt-8" aria-labelledby="cmp-h">
            <h2 id="cmp-h" className="text-2xl">Hold two worlds side by side</h2>
            <div className="mt-4"><ComparePanel items={s.possibilities} value={ui.comparePair ?? [s.possibilities[0]?.id ?? '', s.possibilities[1]?.id ?? '']} onChange={(pair) => setUi({ comparePair: pair })} /></div>
          </section>
        </details>
      </div>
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
