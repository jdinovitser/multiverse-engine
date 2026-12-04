import { useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { Swords, Save, BookOpen, Trash2, X } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import { SCENARIOS, MATCHUP_SECTIONS, type Matchup, type MatchupInput } from '../lib/models';
import { generateMatchup, matchupToStory } from '../lib/engine';
import { upsertItem } from '../lib/storage';
import { useSeo, PageHeader, Field, TextInput, Select, Notice, EmptyState, NavLinkBtn, errMsg, fmtDate } from '../components/kit';
import { CreationBar } from '../components/creation-bar';

const LABELS: Record<(typeof MATCHUP_SECTIONS)[number], string> = {
  setup: 'The setup', personalities: 'The personalities', advantages: 'The advantages', vulnerabilities: 'The vulnerabilities',
  strategy: 'The strategy', twist: 'The unexpected twist', turningPoint: 'The turning point', conclusion: 'The conclusion', verdict: 'The verdict',
};

function Report({ m }: { m: Matchup }) {
  return (
    <div className="space-y-3">
      <header className="panel panel-ink halftone p-6 text-center">
        <p className="eyebrow">{m.scenario}{m.environment ? ` · ${m.environment}` : ''}</p>
        <h2 className="display mt-3 text-3xl font-extrabold md:text-5xl">{m.leftName} <span style={{ color: 'hsl(var(--orange))' }}>vs</span> {m.rightName}</h2>
        {m.title && <p className="mt-2 text-muted-foreground">{m.title}</p>}
      </header>
      {MATCHUP_SECTIONS.map((k, i) => (
        <section key={k} className="panel rise p-5" style={{ animationDelay: `${i * 50}ms` }} data-testid={`report-${k}`}>
          <h3 className="display flex items-baseline gap-3 text-xl font-bold"><span className="eyebrow" style={{ color: 'hsl(var(--violet))' }}>{String(i + 1).padStart(2, '0')}</span>{LABELS[k]}</h3>
          <p className="prose-lab mt-2">{m.report[k]}</p>
        </section>
      ))}
    </div>
  );
}

export default function Matchups() {
  useSeo('Who would win?', 'Narrative matchups between your saved characters or teams. Not a fighting game: a story about what happens when they meet.');
  const { data, commit } = useLab();
  const [, navigate] = useLocation();
  const [input, setInput] = useState<MatchupInput>({ participantType: 'characters', leftId: '', rightId: '', scenario: SCENARIOS[0], environment: '' });
  const [preview, setPreview] = useState<Matchup | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const pool = input.participantType === 'characters' ? data.characters : data.teams;
  const enough = pool.length >= 2;

  const generate = () => {
    if (!input.leftId || !input.rightId || input.leftId === input.rightId) return setErr('Choose two different participants.');
    try {
      setPreview(generateMatchup(input, data.characters, data.teams, data.universe.relationships)); setErr(null); setViewing(null); setOk(null);
      requestAnimationFrame(() => previewRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' }));
    }
    catch (e) { setErr(errMsg(e)); }
  };
  const saveReport = () => { if (!preview) return; if (commit((d) => ({ ...d, matchups: upsertItem(d.matchups, preview) }))) setOk('Matchup report saved.'); else setErr('Saving failed. The report is still on screen.'); };
  const saveStory = (m: Matchup) => {
    let story;
    try { story = matchupToStory(m); } catch (e) { return setErr(errMsg(e)); }
    const s = story;
    if (commit((d) => ({ ...d, matchups: upsertItem(d.matchups, m), stories: upsertItem(d.stories, s) }))) navigate(`/stories/${s.id}`);
    else setErr('Saving failed. The report is still on screen.');
  };
  const del = (m: Matchup) => { if (!window.confirm(`Delete the matchup "${m.leftName} vs ${m.rightName}"? Stories made from it are kept.`)) return; if (commit((d) => ({ ...d, matchups: d.matchups.filter((x) => x.id !== m.id) }))) { setViewing(null); setOk('Matchup deleted.'); } else setErr('Delete failed. The matchup is still saved.'); };
  const shown = preview ?? data.matchups.find((m) => m.id === viewing) ?? null;
  const isSaved = !!shown && data.matchups.some((m) => m.id === shown.id);

  return (
    <div className="creation-workspace">
      <PageHeader eyebrow="Who would win?" title="Two sides. One encounter.">
        Not a fighting game. Pick two characters or two teams, a scenario and a place, and the lab writes what happens, from first glance to verdict.
      </PageHeader>
      <div className="grid gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="space-y-6">
          <form id="encounter-form" className="panel space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); generate(); }} aria-label="Matchup setup">
            <div role="radiogroup" aria-label="Participant type" className="grid grid-cols-2 gap-1 rounded-lg border border-border p-1">
              {(['characters', 'teams'] as const).map((t) => (
                <button type="button" role="radio" aria-checked={input.participantType === t} key={t} onClick={() => { setInput({ ...input, participantType: t, leftId: '', rightId: '' }); setErr(null); }}
                  className={`rounded-md py-2 text-sm font-semibold capitalize ${input.participantType === t ? 'bg-[hsl(268_50%_30%)]' : 'text-muted-foreground'}`} data-testid={`toggle-${t}`}>{t}</button>
              ))}
            </div>
            {!enough ? (
              <Notice kind="info">You need at least two saved {input.participantType}. {input.participantType === 'characters' ? 'Create another character first.' : 'Build another team first.'}</Notice>
            ) : (<>
              <Field label="First side" id="m-left"><Select id="m-left" value={input.leftId} onChange={(e) => setInput({ ...input, leftId: e.target.value })} data-testid="select-left"><option value="">Choose...</option>{pool.map((p) => <option key={p.id} value={p.id} disabled={p.id === input.rightId}>{p.name}</option>)}</Select></Field>
              <Field label="Second side" id="m-right"><Select id="m-right" value={input.rightId} onChange={(e) => setInput({ ...input, rightId: e.target.value })} data-testid="select-right"><option value="">Choose...</option>{pool.map((p) => <option key={p.id} value={p.id} disabled={p.id === input.leftId}>{p.name}</option>)}</Select></Field>
              <Field label="Scenario" id="m-scen"><Select id="m-scen" value={input.scenario} onChange={(e) => setInput({ ...input, scenario: e.target.value })} data-testid="select-scenario">{SCENARIOS.map((s) => <option key={s}>{s}</option>)}</Select></Field>
              <Field label="Environment (optional)" id="m-env"><TextInput id="m-env" value={input.environment} onChange={(e) => setInput({ ...input, environment: e.target.value })} placeholder="A flooded library at midnight" /></Field>
              {err && <Notice>{err}</Notice>}
              <button type="submit" className="btn btn-primary w-full" data-testid="button-generate-matchup"><Swords className="h-4 w-4" />{preview ? 'Recreate encounter preview' : 'Create encounter'}</button>
            </>)}
            {!enough && <NavLinkBtn href={input.participantType === 'characters' ? '/create' : '/teams'}>{input.participantType === 'characters' ? 'Create a character' : 'Go to Team Builder'}</NavLinkBtn>}
          </form>
          <section aria-label="Saved matchups">
            <h2 className="eyebrow mb-3">{data.matchups.length} saved matchups</h2>
            <ul className="space-y-2">{data.matchups.map((m) => (
              <li key={m.id}><button className={`panel w-full p-3 text-left ${viewing === m.id && !preview ? 'border-[hsl(22_88%_56%)]' : ''}`} onClick={() => { setViewing(m.id); setPreview(null); }} data-testid={`button-matchup-${m.id}`}>
                <p className="font-semibold">{m.leftName} vs {m.rightName}</p><p className="text-xs text-muted-foreground">{m.scenario} · {fmtDate(m.createdAt)}</p></button></li>))}</ul>
          </section>
        </aside>
        <div ref={previewRef} className="scroll-mt-28" aria-live="polite">
          {ok && <div className="mb-4"><Notice kind="ok">{ok}</Notice></div>}
          {shown ? (
            <div className="rise">
              <div className="mb-4 flex flex-wrap gap-2">
                {preview && !isSaved && <button className="btn btn-primary" onClick={saveReport} data-testid="button-save-matchup"><Save className="h-4 w-4" />Save report</button>}
                <button className="btn btn-violet" onClick={() => saveStory(shown)} data-testid="button-save-as-story"><BookOpen className="h-4 w-4" />Save as story</button>
                {preview && <button className="btn btn-ghost" onClick={() => setPreview(null)}><X className="h-4 w-4" />Discard</button>}
                {isSaved && !preview && <button className="btn btn-danger ml-auto" onClick={() => del(shown)} data-testid="button-delete-matchup"><Trash2 className="h-4 w-4" />Delete</button>}
              </div>
              {preview && !isSaved && <p className="mb-3 text-sm text-muted-foreground">Unsaved report. Save it, turn it into a story, or write a new one.</p>}
              {err && <div className="mb-4"><Notice>{err}</Notice></div>}
              <Report m={shown} />
            </div>
          ) : (
            <EmptyState title="The arena is quiet" art={<Swords className="h-12 w-12" style={{ color: 'hsl(var(--orange))' }} />}>
              Some encounters end in friendship, some in a negotiation, some in a deeply embarrassing misunderstanding. Choose two sides to find out.
            </EmptyState>
          )}
        </div>
      </div>
      {enough && <CreationBar form="encounter-form" label={preview ? 'Recreate encounter preview' : 'Create encounter'} error={err} />}
    </div>
  );
}
