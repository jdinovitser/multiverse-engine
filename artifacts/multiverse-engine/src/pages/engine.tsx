import { useMemo, useState } from 'react';
import { generatePossibilities, validateInput, type Mode, type PossibilitySet, usePageMeta } from '@workspace/creative-platform-react/lib/engine';
import { ScoreMeter } from '@workspace/creative-platform-react/components/score-meter';
import { PlatformArchitecture } from '../components/platform-architecture';
import { ProceduralWorld, StaticPlate } from '@workspace/creative-platform-react/components/world-art';

const STEPS = [
  ['Normalize', 'Your words are trimmed, cleaned, and checked locally. Generation makes no network request; saving is separate.'],
  ['Classify', 'Keywords are matched against a small built-in knowledge base of domains. Unknown topics get an honest notice and a generic treatment.'],
  ['Seed', 'A number fixes every random choice. Same input and seed, same worlds, every time.'],
  ['Compose', 'Hand-written templates and strategies assemble each world across seven dimensions.'],
  ['Score', 'Diversity measures how different the three results are from each other; surprise, how far they stray from the obvious.'],
];

export default function EnginePage() {
  usePageMeta('Platform and architecture', 'How What If? and Make It Weird share a local generator and server saves, while separately bundled Comic Lab uses its own local engines and browser-only collections.');
  const [text, setText] = useState('What if libraries were open only at night?');
  const [mode, setMode] = useState<Mode>('what-if');
  const [seed, setSeed] = useState(1729);
  const result = useMemo<{ set?: PossibilitySet; error?: string }>(() => {
    const v = validateInput(text);
    if (!v.valid) return { error: v.error };
    try { return { set: generatePossibilities({ text, mode, seed, weirdness: 2 }) }; } catch (e) { return { error: e instanceof Error ? e.message : 'Engine error' }; }
  }, [text, mode, seed]);

  return (
    <div className="mx-auto max-w-6xl px-5 pt-14">
      <p className="kicker text-primary">Possibility Engine · platform and architecture</p>
      <h1 className="mt-3 text-5xl md:text-7xl leading-[0.95]">There is no oracle. <em className="text-primary">Only a very particular machine.</em></h1>
      <p className="mt-6 max-w-2xl text-lg text-muted-foreground">Three creative apps, with local generation and different places to save. What If? and Make It Weird share Possibility Engine: structured templates, a domain dictionary, and seeded randomness. Comic Lab is a separately bundled writing studio with its own local character and narrative engines. None calls an AI model or learns from you.</p>

      <section className="mt-16 grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start" aria-labelledby="arch-h">
        <div>
          <h2 id="arch-h" className="text-3xl md:text-4xl">Three apps, two foundations</h2>
          <p className="mt-4 text-muted-foreground">What If? follows hypothetical ideas into consequences and branching realities. Make It Weird transforms ordinary things through mutations, combinations, and variations. They use different strategies within the same deterministic, seeded browser generator.</p>
          <p className="mt-4 text-sm text-muted-foreground">These two apps are routes in one frontend. They share server-backed saves in My Multiverse, an activity History, and The Storyteller for listening. Those are supporting tools, not additional apps.</p>
          <p className="mt-4 text-sm text-muted-foreground">Comic Lab opens at /comic-lab/ as a separate frontend bundle. It creates character dossiers, relationships, teams, encounters, and continuing stories using its own local rules. Its collection stays in this browser, separate from My Multiverse and the shared save server.</p>
        </div>
        <PlatformArchitecture />
      </section>

      <section className="mt-16" aria-labelledby="pipeline-h">
      <h2 id="pipeline-h" className="text-2xl">Inside the What If? and Make It Weird generator</h2>
      <p className="mt-2 text-sm text-muted-foreground">This pipeline and the live demo below describe Possibility Engine, not Comic Lab’s separate engines.</p>
      <ol className="mt-6 grid md:grid-cols-5 gap-px bg-border rounded-2xl overflow-hidden border">
        {STEPS.map(([t, d], i) => (
          <li key={t} className="bg-card p-5">
            <span className="font-mono text-xs text-primary">0{i + 1}</span>
            <h2 className="mt-2 text-xl">{t}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </li>
        ))}
      </ol>
      </section>

      <section className="mt-20 grid md:grid-cols-2 xl:grid-cols-3 gap-6" aria-label="Saving in each app and world pictures">
        <div className="rounded-2xl border bg-card/50 p-7">
          <p className="kicker text-[hsl(var(--jade))]">What If? + Make It Weird saves</p>
          <h2 className="mt-2 text-3xl">Kept on our server, recognised by a cookie</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground list-disc pl-5">
            <li>Each save becomes a numbered revision. Restoring an old one adds a new revision; nothing newer is erased.</li>
            <li>No account. A private, signed cookie identifies this browser. Clear cookies or switch browsers and we cannot find your worlds again.</li>
            <li>If two tabs edit the same world, the second save is refused rather than overwriting. You choose what to keep.</li>
            <li>Older browser-only saves stay in this browser until you import them from My Multiverse.</li>
            <li>Server saves require a connection. A local recovery draft is not a confirmed server save; check the save status.</li>
          </ul>
        </div>
        <div className="rounded-2xl border bg-card/50 p-7">
          <p className="kicker text-[hsl(var(--ember))]">Comic Lab collections</p>
          <h2 className="mt-2 text-3xl">Saved only in this browser</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground list-disc pl-5">
            <li>Characters, relationships, teams, and stories use Comic Lab’s own browser storage, not the shared save server.</li>
            <li>Clearing browser data loses the collection. Another browser or device will not have it; there is no account or automatic cross-device sync.</li>
            <li>Export work you want to keep outside this browser. Storage can be full or unavailable; a save error means the change was not saved.</li>
            <li>Comic Lab collections do not appear in My Multiverse or the shared History, and do not use The Storyteller.</li>
          </ul>
        </div>
        <div className="rounded-2xl border bg-card/50 overflow-hidden">
          <div className="grid grid-cols-2 h-40">
            <StaticPlate k="entrance" className="h-full" />
            <ProceduralWorld seed="engine-sample" className="h-full w-full" />
          </div>
          <div className="p-7">
            <p className="kicker text-[hsl(var(--brass))]">What If? + Make It Weird artwork</p>
            <h2 className="mt-2 text-3xl">Painted plates and seeded landscapes</h2>
            <p className="mt-3 text-sm text-muted-foreground">Four original paintings are static artwork, the same for everyone, and labelled as such. Every world also gets a procedural illustration drawn from its seed and title: palette, terrain and a small lit doorway. Nothing you do triggers paid image generation.</p>
          </div>
        </div>
      </section>

      <section className="mt-20 grid lg:grid-cols-[1fr_1.2fr] gap-10" aria-labelledby="lab-h">
        <div>
          <h2 id="lab-h" className="text-3xl">Watch it think</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try Possibility Engine’s two strategies. Change the input or the seed. Results update live and repeat exactly. This demo does not save your input or results.</p>
          <label className="block mt-6 kicker text-muted-foreground" htmlFor="eng-in">Input</label>
          <textarea id="eng-in" value={text} onChange={(e) => setText(e.target.value)} rows={3} className="mt-2 w-full rounded-xl border bg-card/60 p-3 font-display italic text-lg" data-testid="input-engine" />
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Mode">
            {(['what-if', 'make-it-weird'] as const).map((m) => (
              <button key={m} role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`px-4 py-2 rounded-full text-sm border ${mode === m ? 'bg-primary text-primary-foreground border-primary' : ''}`} data-testid={`button-mode-${m}`}>{m === 'what-if' ? 'What If? strategy' : 'Make It Weird strategy'}</button>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3">
            <label htmlFor="seed-n" className="kicker text-muted-foreground">Seed</label>
            <input id="seed-n" type="number" value={seed} onChange={(e) => setSeed(Number(e.target.value) || 0)} className="w-32 rounded-lg border bg-card/60 px-3 py-1.5 font-mono" data-testid="input-engine-seed" />
            <button onClick={() => setSeed(Date.now() % 100000)} className="px-3 py-1.5 rounded-lg border text-sm hover:border-primary" data-testid="button-reseed">New seed</button>
          </div>
        </div>
        <div className="rounded-2xl border bg-card/50 p-6" aria-live="polite">
          {result.error ? <p role="alert" className="text-destructive">{result.error}</p> : result.set && (
            <>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="kicker text-muted-foreground">Classification</p><p className="mt-1 text-lg font-display" data-testid="text-classification">{result.set.classification}</p></div>
                <div><p className="kicker text-muted-foreground">Seed used</p><p className="mt-1 font-mono">{result.set.seed}</p></div>
              </div>
              <p className="mt-4 kicker text-muted-foreground">Keywords</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{result.set.keywords.length ? result.set.keywords.map((k) => <span key={k} className="font-mono text-xs px-2 py-1 rounded border">{k}</span>) : <span className="text-sm text-muted-foreground">none recognised</span>}</div>
              {result.set.notice && <p className="mt-4 text-sm text-primary border-l-2 border-primary pl-3">{result.set.notice}</p>}
              <div className="mt-6 space-y-2"><ScoreMeter label="Diversity" value={result.set.diversity} /><ScoreMeter label="Surprise" value={result.set.surprise} /></div>
              <ul className="mt-6 space-y-3">
                {result.set.possibilities.map((p) => (
                  <li key={p.id} className={`theme-${p.theme} border-l-2 pl-3`} style={{ borderColor: 'hsl(var(--tone))' }}>
                    <p className="font-display text-lg">{p.title}</p>
                    <p className="text-sm text-muted-foreground">{p.twist}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      <section className="mt-20 grid md:grid-cols-2 gap-8">
        <div><h2 className="text-2xl">What it is good at</h2><p className="mt-2 text-muted-foreground">Fast, local, repeatable prompts for imagination. Exploring consequences in structured categories. Keeping branches in your saved What If? and Make It Weird projects.</p></div>
        <div><h2 className="text-2xl">What it cannot do</h2><p className="mt-2 text-muted-foreground">Understand nuance like a language model. Know facts outside its dictionary. Some phrasing will repeat across inputs, because it is written, not learned.</p></div>
      </section>
    </div>
  );
}
