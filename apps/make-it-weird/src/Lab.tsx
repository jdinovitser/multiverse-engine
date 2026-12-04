import './styles/weird.css';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, Bookmark, DoorOpen, FlaskConical, Plus, Repeat, Share2, Sparkles, Zap } from 'lucide-react';
import { usePageMeta, type Possibility } from '@workspace/creative-platform-react/lib/engine';
import { DEFAULT_EXPERIMENT_SETTINGS, EXPERIMENT_TYPES, createLabSession, addLabRun, makeExperimentStranger, surpriseExperiment, portalPremiseFor, type ExperimentSettings } from '@workspace/creative-platform-react/lib/facility';
import { useExploration } from '@workspace/creative-platform-react/hooks/use-exploration';
import { SaveState } from '@workspace/creative-platform-react/components/save-state';
import { SessionToolbar } from '@workspace/creative-platform-react/components/session-toolbar';
import { LabMachine } from './components/lab-machine';
import { LevelPicker } from './components/level-picker';
import { shareOrDownload, reducedMotion } from '@workspace/creative-platform-react/lib/share';
import '@workspace/creative-platform-react/styles/facility.css';

const CHAOS_NAMES: [string, string, string] = ['Calm', 'Bubbling', 'Unstable'];
const DIAL_NAMES: [string, string, string] = ['Low', 'Medium', 'High'];
const EXAMPLES = ['a toaster', 'a library', 'a lighthouse keeper', 'a bedtime story'];

const isSettings = (s: unknown): s is ExperimentSettings => !!s && typeof s === 'object' && 'type' in s && 'chaos' in s;
const shareText = (p: Possibility) => [
  `${p.title}`, p.experiment ? `Classification: ${p.experiment.classification}` : '', '', p.description, '',
  `What changed: ${p.changed}`, `Twist: ${p.twist}`,
  p.features.length ? `\nNotes:\n${p.features.map((f) => `- ${f}`).join('\n')}` : '',
  p.experiment ? `\nObservation: ${p.experiment.observation}` : '',
  `\nFrom the Mad Scientist Lab, Multiverse Engine. Made by a built-in local generator; fiction, not science.`,
].filter((x) => x !== '').join('\n');

export default function MadScientistLabPage() {
  usePageMeta('Make It Weird: Mad Scientist Lab', 'Put any object or idea into the machine, set the chaos, and see three classified results.');
  const ex = useExploration('make-it-weird');
  const s = ex.session;
  const isLab = !!s && s.possibilities.some((p) => !!p.experiment);
  const stored = s?.uiState?.labSettings ?? ex.draftLabSettings;
  const [settings, setSettings] = useState<ExperimentSettings>(DEFAULT_EXPERIMENT_SETTINGS);
  const [prompt, setPrompt] = useState('');
  const [running, setRunning] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lastRunCount, setLastRunCount] = useState(0);
  const inited = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Restore saved settings/prompt once after load; never regenerate.
  useEffect(() => {
    if (inited.current || ex.loading) return;
    inited.current = true;
    if (isSettings(stored)) setSettings(stored);
    setPrompt(s?.uiState?.labPrompt ?? s?.input.text ?? ex.draftText);
  }, [ex.loading, stored, s, ex.draftText]);

  const text = s ? prompt : ex.draftText;
  const setText = (v: string) => {
    setFormError(null);
    if (s) {
      setPrompt(v);
      ex.update(cur => ({ ...cur, uiState: { ...cur.uiState, labPrompt: v } }));
    } else ex.setLabDraft(v, settings);
  };
  const persistPrompt = () => { if (s && isLab && prompt !== (s.uiState?.labPrompt ?? '')) ex.update((cur) => ({ ...cur, uiState: { ...cur.uiState, labPrompt: prompt } })); };
  const changeSettings = (patch: Partial<ExperimentSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    if (s && isLab) ex.update((cur) => ({ ...cur, uiState: { ...cur.uiState, labSettings: next } }));
    else if (!s) ex.setDraftLabSettings(next);
  };

  const reveal = () => requestAnimationFrame(() => {
    resultsRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    resultsRef.current?.focus({ preventScroll: true });
  });

  const run = (t: string, cfg: ExperimentSettings = settings) => {
    setFormError(null); setNotice(null);
    if (!t.trim()) { setFormError('Type an object or idea to put in the machine, or press Surprise Me.'); return; }
    if (running) return;
    const go = () => {
      setRunning(false);
      setSettings(cfg);
      if (s && isLab) {
        const before = s.possibilities.length;
        ex.update((cur) => {
          const next = addLabRun(cur, t, cfg, Date.now());
          return { ...next, uiState: { ...next.uiState, labPrompt: t, labSettings: cfg } };
        });
        setLastRunCount(before);
      } else {
        const err = ex.startWith(t, (input) => createLabSession(input, cfg), cfg.chaos);
        if (err) { setFormError(err); return; }
        setLastRunCount(0);
      }
      reveal();
    };
    if (reducedMotion()) { go(); return; }
    setRunning(true);
    timer.current = window.setTimeout(go, 750);
  };
  const surprise = () => {
    try { setText(surpriseExperiment(Date.now(), text)); }
    catch (e) { setFormError(e instanceof Error ? e.message : 'Surprise Me failed. Type your own idea.'); }
  };

  // Results: latest run = experiments added after lastRunCount (or newest 3 root experiments).
  const experiments = (s?.possibilities ?? []).filter((p) => !!p.experiment);
  const runRoots = experiments.filter((p) => !p.parentIds.length);
  const latest = lastRunCount > 0 ? runRoots.filter((p) => s!.possibilities.indexOf(p) >= lastRunCount).slice(-3) : [];
  const current = latest.length ? latest : runRoots.slice(-3);
  const earlier = experiments.filter((p) => !current.includes(p));
  const sel = ex.selected && ex.selected.experiment ? ex.selected : null;

  const stranger = (p: Possibility) => {
    try { const child = makeExperimentStranger(p, Date.now()); ex.add(child, 'mutated: stranger'); setNotice(`"${child.title}" was added. The original is still saved.`); reveal(); }
    catch (e) { ex.setError(e instanceof Error ? e.message : 'Could not make it stranger.'); }
  };
  const saveDiscovery = async (p: Possibility) => {
    if (!s!.favorites.includes(p.id)) ex.toggleFavorite(p.id);
    setNotice('Saving…');
    const ok = await ex.save();
    setNotice(ok ? `"${p.title}" is marked as a discovery and saved.` : 'Not saved yet. Your work is kept on this device; check the save status above and try again.');
  };
  const share = async (p: Possibility) => setNotice(await shareOrDownload(p.title, shareText(p), p.title));
  const portalHref = (p: Possibility) => {
    try { return `/explore?inspiration=${encodeURIComponent(portalPremiseFor(p).slice(0, 500))}`; } catch { return `/explore?inspiration=${encodeURIComponent(`What if ${p.title} were real?`)}`; }
  };

  const typeMeta = EXPERIMENT_TYPES.find((t) => t.id === settings.type);

  return (
    <div className="facility facility-lab min-h-[100dvh]">
      <div className="mx-auto max-w-6xl px-5 pt-6 md:pt-10 pb-16">
        <Link href="/create" className="inline-flex items-center gap-1.5 text-sm f-muted hover:text-[hsl(var(--f-green))]" data-testid="link-back-create"><ArrowLeft size={14} /> Back to the simple creator</Link>

        <section className="mt-4 grid md:grid-cols-[1.15fr_1fr] gap-8 items-center">
          <div className="f-reveal">
            <p className="f-tag f-hot" data-testid="label-lab-room">Make It Weird · Mad Scientist Lab</p>
            <h1 className="f-title mt-3 text-[2.6rem] sm:text-6xl">Put something in the <span className="text-[hsl(var(--f-green))]">machine.</span></h1>
            <p className="mt-4 f-muted max-w-lg">Type any object or idea, pick what to make and how much chaos, then run the experiment. You get three named results you can push further.</p>
          </div>
          <div className="max-w-[11rem] sm:max-w-sm w-full mx-auto" role="img" aria-label={running ? 'The lab machine is running' : 'A lab bench with beakers, tubes and a spark coil'}><LabMachine active={running} /></div>
        </section>

        {ex.loadError && <p role="alert" className="mt-5 f-alert" data-testid="text-load-error">{ex.loadError}</p>}
        {(ex.loading || ex.status !== 'unsaved') && <div className="mt-4"><SaveState ex={ex} lab compact /></div>}

        {s && !isLab ? (
          <div className="mt-8 f-panel p-6" role="status" data-testid="panel-not-lab">
            <p className="font-semibold text-lg">Your current Make It Weird project was made in the simple creator.</p>
            <p className="mt-1 text-sm f-muted">The lab won't change it. Keep working on it there, or start a separate lab notebook. Check the save indicator above before leaving this device.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/create" className="f-btn" data-testid="link-open-create">Open it in the simple creator</Link>
              <button type="button" className="f-btn f-btn--hot" onClick={() => { inited.current = true; ex.reset(); }} data-testid="button-fresh-lab">Start a fresh lab session</button>
            </div>
          </div>
        ) : (
          <form className="mt-8 f-panel p-5 md:p-6" noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); persistPrompt(); run(text); }}>
            <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
              <div>
                <label htmlFor="lab-input" className="text-sm font-semibold">Object or idea</label>
                <input id="lab-input" className="f-input mt-2" maxLength={500} placeholder="For example: a toaster" value={text} onChange={(e) => setText(e.target.value)} onBlur={persistPrompt} disabled={ex.loading || running} aria-invalid={!!formError} aria-describedby={formError ? 'lab-err' : undefined} data-testid="input-lab-concept" />
                <div className="mt-2 flex flex-wrap gap-1.5">{EXAMPLES.map((x, i) => <button key={x} type="button" className="f-chip" disabled={ex.loading || running} onClick={() => setText(x)} data-testid={`button-lab-example-${i}`}>{x}</button>)}</div>
                <fieldset className="mt-5">
                  <legend className="text-sm font-semibold">What should it become?</legend>
                  <div role="radiogroup" className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {EXPERIMENT_TYPES.map((t) => (
                      <button key={t.id} type="button" role="radio" aria-checked={settings.type === t.id} onClick={() => changeSettings({ type: t.id })} className={`rounded-lg border-2 px-3 py-2 text-left text-sm transition-colors ${settings.type === t.id ? 'border-[hsl(var(--f-green))] bg-[hsl(var(--f-green)/.12)]' : 'border-[hsl(var(--f-steel))] f-muted hover:text-[hsl(var(--f-ink))]'}`} data-testid={`radio-type-${t.id}`}>
                        <span className="block font-semibold">{t.label}</span>
                      </button>
                    ))}
                  </div>
                  {typeMeta && <p className="mt-2 text-xs f-muted" data-testid="text-type-description">{typeMeta.description}</p>}
                </fieldset>
              </div>
              <div className="space-y-4">
                <LevelPicker id="chaos" label="Chaos" hint="How far the result drifts from the original." value={settings.chaos} onChange={(v) => changeSettings({ chaos: v })} names={CHAOS_NAMES} />
                <details className="rounded-lg border-2 p-3" style={{ borderColor: 'hsl(var(--f-steel))' }} data-testid="details-lab-dials">
                  <summary className="cursor-pointer text-sm font-semibold">More dials (optional)</summary>
                  <div className="mt-3 space-y-4">
                    <LevelPicker id="imagination" label="Imagination" hint="How many invented details appear." value={settings.imagination} onChange={(v) => changeSettings({ imagination: v })} names={DIAL_NAMES} />
                    <LevelPicker id="distortion" label="Distortion" hint="How much the shape or form changes." value={settings.distortion} onChange={(v) => changeSettings({ distortion: v })} names={DIAL_NAMES} />
                    <LevelPicker id="unexpectedness" label="Surprise" hint="How unexpected the twist is." value={settings.unexpectedness} onChange={(v) => changeSettings({ unexpectedness: v })} names={DIAL_NAMES} />
                  </div>
                </details>
              </div>
            </div>
            {formError && <p id="lab-err" role="alert" className="mt-4 f-alert" data-testid="text-lab-error">{formError}</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="submit" className="f-btn f-btn--hot" disabled={ex.loading || running} data-testid="button-run-experiment"><Zap size={16} /> {running ? 'Running…' : 'Run experiment'}</button>
              <button type="button" className="f-btn" disabled={ex.loading || running} onClick={surprise} data-testid="button-lab-surprise"><Sparkles size={16} /> Surprise Me</button>
              {s && <button type="button" className="f-btn" disabled={running} onClick={() => { inited.current = true; setPrompt(''); ex.reset(); }} data-testid="button-new-lab-session"><Plus size={16} /> New lab session</button>}
            </div>
            <p role="status" className="sr-only">{running ? 'Experiment running' : ''}</p>
            <p className="mt-3 text-xs f-muted">Results are written on your device by a built-in local generator. Imaginative fiction, not science.</p>
          </form>
        )}

        {s && isLab && (
          <>
            {ex.error && <p role="alert" className="mt-6 f-alert" data-testid="text-lab-action-error">{ex.error}</p>}
            {notice && <p role="status" className="mt-6 text-sm text-[hsl(var(--f-green))]" data-testid="text-lab-notice">{notice}</p>}
            <section className="mt-10" aria-labelledby="results-h">
              <h2 id="results-h" ref={resultsRef} tabIndex={-1} className="f-title text-3xl md:text-4xl scroll-mt-20">Experiment results</h2>
              <p className="mt-1 text-sm f-muted">Source: <span className="text-[hsl(var(--f-ink))]" data-testid="text-lab-source">{current[0]?.originalInput ?? s.input.text}</span></p>
              <ul className="mt-5 grid gap-4 md:grid-cols-3">
                {current.map((p, i) => {
                  const on = p.id === ex.selectedId;
                  return (
                    <li key={p.id} className={`f-reveal ${i === 1 ? 'f-reveal-1' : i === 2 ? 'f-reveal-2' : ''}`}>
                      <button type="button" onClick={() => { ex.setSelectedId(p.id); }} aria-pressed={on} className={`w-full h-full text-left rounded-lg border-2 p-4 transition-transform hover:-translate-y-0.5 ${on ? 'border-[hsl(var(--f-green))] bg-[hsl(var(--f-green)/.08)]' : 'border-[hsl(var(--f-steel))] bg-[hsl(var(--f-midnight)/.7)]'}`} data-testid={`card-experiment-${p.id}`}>
                        <span className="f-tag f-purple">{p.experiment?.classification}</span>
                        <span className="block mt-2 text-xl font-bold leading-snug">{p.title}</span>
                        <span className="block mt-2 text-sm f-muted line-clamp-3">{p.description}</span>
                        <span className="block mt-3 text-xs font-semibold text-[hsl(var(--f-green))]">{on ? 'Open below' : 'Open result'}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {sel ? (
              <article key={sel.id} className="mt-8 f-panel p-6 md:p-8 f-reveal" data-testid="section-experiment-detail">
                <p className="f-tag f-purple" data-testid="text-classification">{sel.experiment!.classification}</p>
                <h3 className="f-title mt-2 text-3xl md:text-5xl" data-testid="text-experiment-title">{sel.title}</h3>
                <p className="mt-2 text-sm f-muted">Made from <span className="text-[hsl(var(--f-ink))]">{sel.originalInput}</span> · {EXPERIMENT_TYPES.find((t) => t.id === sel.experiment!.settings.type)?.label} · chaos {CHAOS_NAMES[sel.experiment!.settings.chaos - 1].toLowerCase()}</p>
                <p className="mt-5 text-lg leading-relaxed max-w-3xl" data-testid="text-experiment-description">{sel.description}</p>
                <div className="mt-6 grid md:grid-cols-2 gap-6">
                  <div><p className="f-tag f-hot">What changed</p><p className="mt-2 leading-relaxed">{sel.changed}</p></div>
                  <div className="border-l-2 pl-4" style={{ borderColor: 'hsl(var(--f-purple))' }}><p className="f-tag f-purple">The twist</p><p className="mt-2 leading-relaxed font-semibold">{sel.twist}</p></div>
                </div>
                {sel.features.length > 0 && <ul className="mt-6 grid sm:grid-cols-2 gap-2">{sel.features.map((f) => <li key={f} className="flex gap-2 text-sm"><FlaskConical size={14} className="mt-0.5 shrink-0 text-[hsl(var(--f-green))]" />{f}</li>)}</ul>}
                <details className="mt-6 text-sm"><summary className="cursor-pointer font-semibold">Lab notes</summary>
                  <dl className="mt-3 grid sm:grid-cols-3 gap-4 f-muted">
                    <div><dt className="font-semibold text-[hsl(var(--f-ink))]">Method</dt><dd>{sel.experiment!.method}</dd></div>
                    <div><dt className="font-semibold text-[hsl(var(--f-ink))]">Observation</dt><dd>{sel.experiment!.observation}</dd></div>
                    <div><dt className="font-semibold text-[hsl(var(--f-ink))]">Safety note</dt><dd>{sel.experiment!.safetyNote}</dd></div>
                  </dl>
                </details>
                <div className="mt-7 flex flex-wrap gap-2">
                  <button type="button" className="f-btn f-btn--hot" disabled={running} onClick={() => run(sel.originalInput || s.input.text, sel.experiment!.settings)} data-testid="button-run-again"><Repeat size={15} /> Run again</button>
                  <button type="button" className="f-btn f-btn--purple" disabled={running || (sel.experiment!.settings.chaos === 3 && sel.experiment!.settings.unexpectedness === 3)} onClick={() => stranger(sel)} data-testid="button-make-stranger"><Zap size={15} />{sel.experiment!.settings.chaos === 3 && sel.experiment!.settings.unexpectedness === 3 ? 'Maximum strangeness' : 'Make it stranger'}</button>
                  <Link href={portalHref(sel)} className="f-btn" data-testid="link-open-portal"><DoorOpen size={15} /> Open a portal</Link>
                  <button type="button" className="f-btn" onClick={() => { void saveDiscovery(sel); }} aria-pressed={s.favorites.includes(sel.id)} data-testid="button-save-discovery"><Bookmark size={15} /> {s.favorites.includes(sel.id) ? 'Saved discovery' : 'Save discovery'}</button>
                  <button type="button" className="f-btn" onClick={() => { void share(sel); }} data-testid="button-share-experiment"><Share2 size={15} /> Share</button>
                </div>
              </article>
            ) : (
              <div className="mt-8 rounded-lg border-2 border-dashed p-8 text-center" style={{ borderColor: 'hsl(var(--f-steel))' }}>
                <FlaskConical className="mx-auto text-[hsl(var(--f-green))]" />
                <p className="mt-2 font-semibold">Pick a result to open it.</p>
              </div>
            )}

            {earlier.length > 0 && (
              <details className="mt-8 f-panel p-5" data-testid="details-prior-discoveries">
                <summary className="cursor-pointer font-semibold">Earlier results ({earlier.length})</summary>
                <ul className="mt-3 divide-y" style={{ borderColor: 'hsl(var(--f-steel))' }}>
                  {[...earlier].reverse().map((p) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => { ex.setSelectedId(p.id); }} className="w-full text-left py-2.5 px-2 rounded hover:bg-[hsl(var(--f-steel)/.4)]" data-testid={`button-prior-${p.id}`}>
                        <span className="block font-semibold">{p.title}{s.favorites.includes(p.id) && <span className="ml-2 text-xs text-[hsl(var(--f-green))]">Saved</span>}</span>
                        <span className="block text-xs f-muted">{p.experiment?.classification} · from {p.originalInput}{p.parentIds.length ? ' · made stranger' : ''}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <details className="mt-3 f-panel p-5" data-testid="details-lab-tools">
              <summary className="cursor-pointer font-semibold">More tools: history, restore points, export</summary>
              <div className="mt-4"><SessionToolbar ex={ex} lab /></div>
            </details>
          </>
        )}
      </div>
    </div>
  );
}

