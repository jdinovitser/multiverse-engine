import { useRef, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { Feather, Save, Trash2, X, BookOpenCheck } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import { STORY_TYPES, type Story, type StoryInput } from '../lib/models';
import { generateStory } from '../lib/engine';
import { upsertItem } from '../lib/storage';
import { useSeo, PageHeader, Field, TextInput, TextArea, Select, Notice, EmptyState, NavLinkBtn, errMsg, fmtDate, useUnsavedWarning } from '../components/kit';
import { CreationBar } from '../components/creation-bar';

const PROMPTS = ['What happens next?', 'Introduce a new enemy.', 'Write the story of how these two characters first met.', 'Reveal a secret from their past.', 'Create an unexpected redemption arc.', 'Write the first chapter of their adventure.', 'Introduce a mysterious new character.', 'What happens when these two teams collide?', 'Create a new challenge for this character.', 'Write an alternate version of their origin.', 'Give this character a surprising new ally.'];

export default function Stories() {
  useSeo('Story studio', 'Write chaptered stories starring your saved characters and teams, and continue them whenever you return.');
  const { data, commit } = useLab();
  const [, navigate] = useLocation();
  const qs = new URLSearchParams(window.location.search);
  const [input, setInput] = useState<StoryInput>(() => ({ title: '', type: STORY_TYPES[1], tone: '', setting: '', length: 'Medium', instructions: '',
    characterIds: qs.get('character') ? [qs.get('character')!] : [], teamIds: qs.get('team') ? [qs.get('team')!] : [] }));
  const [preview, setPreview] = useState<Story | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const previewRef = useRef<HTMLElement>(null);
  useUnsavedWarning(!!preview);
  const tog = (k: 'characterIds' | 'teamIds', id: string) => setInput((p) => ({ ...p, [k]: p[k].includes(id) ? p[k].filter((x) => x !== id) : [...p[k], id] }));
  const generate = () => {
    if (!input.title.trim()) return setErr('Give the story a title.');
    const teamHasMembers = data.teams.some((t) => input.teamIds.includes(t.id) && t.members.length > 0);
    if (!input.characterIds.length && !teamHasMembers) return setErr('Choose at least one character, or a team that has members.');
    try {
      setPreview(generateStory(input, data.characters, data.teams, data.universe.relationships, Date.now())); setErr(null);
      requestAnimationFrame(() => previewRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' }));
    } catch (e) { setErr(errMsg(e)); }
  };
  const save = () => { if (!preview) return; const s = preview; if (commit((d) => ({ ...d, stories: upsertItem(d.stories, s) }))) { setPreview(null); navigate(`/stories/${s.id}`); } else setErr('Saving failed. The draft is still here.'); };
  const del = (s: Story) => { if (!window.confirm(`Delete "${s.title}" and all its chapters? Characters, teams and other stories are not affected.`)) return; if (!commit((d) => ({ ...d, stories: d.stories.filter((x) => x.id !== s.id) }))) setErr('Delete failed. The story is still saved.'); };

  return (
    <div className="creation-workspace">
      <PageHeader eyebrow="Story studio" title="Continue the adventure.">Choose who is involved, set the tone, and get a first chapter. Come back any time to write the next. Chapters are assembled from curated templates using your cast's dossiers. Special instructions are only matched against recognised keywords; they are not read the way a person would read them.</PageHeader>
      {data.characters.length === 0 ? (
        <EmptyState title="Stories need a cast" action={<NavLinkBtn href="/create" primary>Create a character</NavLinkBtn>}>Save a character first, then return here to write their story.</EmptyState>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <form id="story-form" className="panel space-y-5 p-5 md:p-6" onSubmit={(e) => { e.preventDefault(); generate(); }} aria-label="New story">
              <Field label="Story title (required)" id="s-title"><TextInput id="s-title" value={input.title} onChange={(e) => setInput({ ...input, title: e.target.value })} data-testid="input-story-title" /></Field>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Story type" id="s-type"><Select id="s-type" value={input.type} onChange={(e) => setInput({ ...input, type: e.target.value })} data-testid="select-story-type">{STORY_TYPES.map((t) => <option key={t}>{t}</option>)}</Select></Field>
                <Field label="Tone" id="s-tone"><TextInput id="s-tone" value={input.tone} onChange={(e) => setInput({ ...input, tone: e.target.value })} placeholder="Wry, eerie, tender" /></Field>
                <Field label="Length" id="s-len"><Select id="s-len" value={input.length} onChange={(e) => setInput({ ...input, length: e.target.value as StoryInput['length'] })}><option>Short</option><option>Medium</option><option>Long</option></Select></Field>
              </div>
              <Field label="Setting" id="s-set"><TextInput id="s-set" value={input.setting} onChange={(e) => setInput({ ...input, setting: e.target.value })} placeholder="A carnival that only opens during eclipses" /></Field>
              <fieldset><legend className="field-label">Characters involved</legend>
                <div className="flex flex-wrap gap-2">{data.characters.map((c) => <label key={c.id} className={`btn btn-sm cursor-pointer ${input.characterIds.includes(c.id) ? 'btn-violet' : ''}`}><input type="checkbox" className="sr-only" checked={input.characterIds.includes(c.id)} onChange={() => tog('characterIds', c.id)} data-testid={`checkbox-char-${c.id}`} />{c.name}</label>)}</div></fieldset>
              {data.teams.length > 0 && <fieldset><legend className="field-label">Teams involved</legend>
                <div className="flex flex-wrap gap-2">{data.teams.map((t) => <label key={t.id} className={`btn btn-sm cursor-pointer ${input.teamIds.includes(t.id) ? 'btn-violet' : ''}`}><input type="checkbox" className="sr-only" checked={input.teamIds.includes(t.id)} onChange={() => tog('teamIds', t.id)} />{t.name}</label>)}</div></fieldset>}
              <Field label="Special instructions" id="s-ins"><TextArea id="s-ins" rows={3} value={input.instructions} onChange={(e) => setInput({ ...input, instructions: e.target.value })} data-testid="input-instructions" /></Field>
              <div><p className="field-label">Need a prompt?</p><div className="flex flex-wrap gap-1.5">{PROMPTS.map((p) => <button type="button" key={p} className="chip cursor-pointer hover:bg-[hsl(268_50%_30%/.4)]" onClick={() => setInput({ ...input, instructions: p })}>{p}</button>)}</div></div>
              {err && <Notice>{err}</Notice>}
              <button type="submit" className="btn btn-primary" data-testid="button-generate-story"><Feather className="h-4 w-4" />{preview ? 'Recreate story preview' : 'Create story'}</button>
            </form>
            {preview && (
              <article ref={previewRef} className="panel panel-ink rise mt-8 scroll-mt-28 p-6 md:p-8" aria-live="polite">
                <p className="eyebrow">Unsaved draft · {preview.type}</p>
                <h2 className="display mt-2 text-3xl font-extrabold">{preview.title}</h2>
                {preview.chapters.map((ch) => <div key={ch.id} className="mt-6"><h3 className="display text-xl font-bold">{ch.title}</h3><p className="prose-lab mt-3">{ch.body}</p></div>)}
                <div className="mt-8 flex gap-2"><button className="btn btn-primary" onClick={save} data-testid="button-save-story"><Save className="h-4 w-4" />Save story</button><button className="btn btn-ghost" onClick={() => setPreview(null)}><X className="h-4 w-4" />Discard draft</button></div>
              </article>
            )}
          </div>
          <aside aria-label="Saved stories">
            <h2 className="eyebrow mb-3">{data.stories.length} saved stories</h2>
            {data.stories.length === 0 ? <p className="text-sm text-muted-foreground">Saved stories appear here.</p> : (
              <ul className="space-y-2">{[...data.stories].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((s) => (
                <li key={s.id} className="panel flex items-start gap-2 p-4" data-testid={`card-story-${s.id}`}>
                  <div className="min-w-0 flex-1"><Link href={`/stories/${s.id}`} className="display font-bold hover:underline">{s.title}</Link>
                    <p className="text-xs text-muted-foreground">{s.type} · {s.chapters.length} chapter{s.chapters.length === 1 ? '' : 's'} · {fmtDate(s.updatedAt)}</p></div>
                  <Link href={`/comics?story=${s.id}`} className="btn btn-ghost btn-sm" aria-label={`Convert ${s.title} to a comic`} title="Convert to comic" data-testid={`link-convert-comic-${s.id}`}><BookOpenCheck className="h-4 w-4" /></Link>
                  <button className="btn btn-ghost btn-sm" aria-label={`Delete ${s.title}`} onClick={() => del(s)}><Trash2 className="h-4 w-4" /></button></li>))}</ul>
            )}
          </aside>
        </div>
      )}
      {data.characters.length > 0 && <CreationBar form="story-form" label={preview ? 'Recreate story preview' : 'Create story'} error={err} />}
    </div>
  );
}
