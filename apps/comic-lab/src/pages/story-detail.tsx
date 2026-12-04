import { useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import { ArrowLeft, Feather, Pencil, Save, X, Trash2, History, Plus, BookOpenCheck } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import type { Story, StoryChapter } from '../lib/models';
import { continueStory, editChapter } from '../lib/engine';
import { useSeo, Field, TextInput, TextArea, Notice, EmptyState, NavLinkBtn, errMsg, fmtTime, useUnsavedWarning } from '../components/kit';

function Chapter({ ch, n, onSave }: { ch: StoryChapter; n: number; onSave: (title: string, body: string) => boolean | string }) {
  const [edit, setEdit] = useState(false);
  const [t, setT] = useState(ch.title);
  const [b, setB] = useState(ch.body);
  const [hist, setHist] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <article className="panel p-5 md:p-8" id={`ch-${ch.id}`} data-testid={`chapter-${n}`}>
      <p className="eyebrow" style={{ color: 'hsl(var(--orange))' }}>Chapter {n}</p>
      {edit ? (
        <div className="mt-3 space-y-3">
          <Field label="Chapter title" id={`t-${ch.id}`}><TextInput id={`t-${ch.id}`} value={t} onChange={(e) => setT(e.target.value)} /></Field>
          <Field label="Chapter text" id={`b-${ch.id}`}><TextArea id={`b-${ch.id}`} rows={16} className="prose-lab !text-base" value={b} onChange={(e) => setB(e.target.value)} /></Field>
          {err && <Notice>{err}</Notice>}
          <div className="flex gap-2">
            <button className="btn btn-primary btn-sm" onClick={() => { if (!t.trim() || !b.trim()) return setErr('Title and text are both required.'); const r = onSave(t, b); if (r === true) { setEdit(false); setErr(null); } else setErr(typeof r === 'string' ? r : 'Not saved. Your edits are still here.'); }} data-testid={`button-save-chapter-${n}`}><Save className="h-4 w-4" />Save chapter</button>
            <button className="btn btn-sm" onClick={() => { setEdit(false); setT(ch.title); setB(ch.body); }}><X className="h-4 w-4" />Cancel</button>
          </div>
        </div>
      ) : (<>
        <h2 className="display mt-2 text-2xl font-bold md:text-3xl">{ch.title}</h2>
        <div className="prose-lab mt-4 max-w-[68ch]">{ch.body}</div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button className="btn btn-sm" onClick={() => { setT(ch.title); setB(ch.body); setEdit(true); }} data-testid={`button-edit-chapter-${n}`}><Pencil className="h-4 w-4" />Edit</button>
          {ch.history.length > 0 && <button className="btn btn-sm btn-ghost" aria-expanded={hist} onClick={() => setHist((h) => !h)}><History className="h-4 w-4" />Earlier versions ({ch.history.length})</button>}
        </div>
        {hist && <ol className="mt-4 space-y-3 border-l border-border pl-4">{[...ch.history].reverse().map((h) => (
          <li key={h.id}><p className="eyebrow">{fmtTime(h.createdAt)}</p><p className="font-semibold">{h.title}</p><details><summary className="cursor-pointer text-sm text-muted-foreground">Read this version</summary><p className="prose-lab mt-2 !text-base">{h.body}</p></details></li>))}</ol>}
      </>)}
    </article>
  );
}

export default function StoryDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, commit } = useLab();
  const [, navigate] = useLocation();
  const s = data.stories.find((x) => x.id === id);
  useSeo(s ? s.title : 'Story not found', s ? `${s.type} in ${s.chapters.length} chapters.` : 'This story could not be found.');
  const [ins, setIns] = useState('');
  const [next, setNext] = useState<StoryChapter | null>(null);
  const [nextStory, setNextStory] = useState<Story | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [title, setTitle] = useState<string | null>(null);
  useUnsavedWarning(!!next);
  if (!s) return <EmptyState title="This story is not here" action={<NavLinkBtn href="/stories">Back to Story Studio</NavLinkBtn>}>It may have been deleted, or it was written in a different browser.</EmptyState>;

  const draftNext = () => {
    try { const ns = continueStory(s, ins, Date.now()); setNextStory(ns); setNext(ns.chapters[ns.chapters.length - 1]); setErr(null); setOk(null); } catch (e) { setErr(errMsg(e)); }
  };
  const append = () => {
    if (!next || !nextStory) return;
    const ch = next, cont = nextStory.continuity;
    const done = commit((d) => ({ ...d, stories: d.stories.map((x) => x.id === s.id ? { ...x, chapters: [...x.chapters, ch], continuity: cont, updatedAt: new Date().toISOString() } : x) }));
    if (done) { setNext(null); setNextStory(null); setIns(''); setOk('Chapter added. Earlier chapters are unchanged.'); } else setErr('Saving failed. The new chapter draft is still here.');
  };
  const saveChapter = (chId: string) => (t: string, b: string) => {
    let msg: string | null = null;
    const done = commit((d) => ({ ...d, stories: d.stories.map((x) => { if (x.id !== s.id) return x; try { return editChapter(x, chId, t, b); } catch (e) { msg = errMsg(e); throw e; } }) }));
    return done ? true : (msg ?? false);
  };
  const people = s.characterIds.map((cid) => data.characters.find((c) => c.id === cid)).filter(Boolean);
  const teams = s.teamIds.map((tid) => data.teams.find((t) => t.id === tid)).filter(Boolean);

  return (
    <div>
      <Link href="/stories" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Story Studio</Link>
      <header className="panel panel-ink halftone rise mb-8 p-6 md:p-8">
        <p className="eyebrow">{s.type}{s.tone ? ` · ${s.tone}` : ''} · {s.length}{s.setting ? ` · ${s.setting}` : ''}</p>
        {title !== null ? (
          <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; if (commit((d) => ({ ...d, stories: d.stories.map((x) => x.id === s.id ? { ...x, title, updatedAt: new Date().toISOString() } : x) }))) setTitle(null); else setErr('Rename failed. Your new title is still in the field.'); }}>
            <label htmlFor="st-title" className="sr-only">Story title</label><TextInput id="st-title" className="max-w-lg" value={title} onChange={(e) => setTitle(e.target.value)} />
            <button className="btn btn-primary btn-sm" type="submit"><Save className="h-4 w-4" />Save</button><button className="btn btn-sm" type="button" onClick={() => setTitle(null)}>Cancel</button>
          </form>
        ) : <h1 className="display mt-3 text-4xl font-extrabold md:text-6xl" data-testid="text-story-title">{s.title}</h1>}
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {people.map((c) => c && <Link key={c.id} href={`/characters/${c.id}`} className="chip">{c.name}</Link>)}
          {teams.map((t) => t && <Link key={t.id} href={`/teams?team=${t.id}`} className="chip" style={{ ['--c' as string]: '22 88% 60%' }}>{t.name}</Link>)}
          {!people.length && s.cast.length > 0 && <span className="text-muted-foreground">Cast: {s.cast.map((c) => c.name).join(', ')} (no longer linked)</span>}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button className="btn btn-sm" onClick={() => setTitle(s.title)}><Pencil className="h-4 w-4" />Rename</button>
          <a href="#continue" className="btn btn-sm btn-violet"><Feather className="h-4 w-4" />Continue story</a>
          <Link href={`/comics?story=${s.id}`} className="btn btn-sm btn-primary" data-testid="link-convert-comic"><BookOpenCheck className="h-4 w-4" />Convert to comic</Link>
          <button className="btn btn-sm btn-danger ml-auto" onClick={() => { if (!window.confirm(`Delete "${s.title}" and all its chapters? Nothing else is affected.`)) return; if (commit((d) => ({ ...d, stories: d.stories.filter((x) => x.id !== s.id) }))) navigate('/stories'); else setErr('Delete failed. The story is still saved.'); }} data-testid="button-delete-story"><Trash2 className="h-4 w-4" />Delete story</button>
        </div>
      </header>
      {s.chapters.length > 1 && <nav aria-label="Chapters" className="mb-6 flex flex-wrap gap-2">{s.chapters.map((c, i) => <a key={c.id} href={`#ch-${c.id}`} className="chip">Ch. {i + 1}</a>)}</nav>}
      <div className="space-y-6">{s.chapters.map((ch, i) => <Chapter key={ch.id + ch.updatedAt} ch={ch} n={i + 1} onSave={saveChapter(ch.id)} />)}</div>

      <section id="continue" className="panel mt-10 scroll-mt-24 p-5 md:p-8" aria-labelledby="cont-h">
        <h2 id="cont-h" className="display text-2xl font-bold">Write the next chapter</h2>
        <p className="mt-1 text-sm text-muted-foreground">The new chapter is added after chapter {s.chapters.length}. Earlier chapters are never replaced. Directions are matched against keywords and curated templates, so treat the draft as a starting point to edit.</p>
        <div className="mt-4"><Field label="Direction for the next chapter (optional)" id="c-ins"><TextArea id="c-ins" rows={3} value={ins} onChange={(e) => setIns(e.target.value)} placeholder="Introduce a mysterious new character..." data-testid="input-continue" /></Field></div>
        {err && <div className="mt-3"><Notice>{err}</Notice></div>}
        {ok && <div className="mt-3"><Notice kind="ok">{ok}</Notice></div>}
        <button className="btn btn-violet mt-4" onClick={draftNext} data-testid="button-continue"><Feather className="h-4 w-4" />{next ? 'Draft a different next chapter' : 'Draft next chapter'}</button>
        {next && (
          <div className="rise mt-6 rounded-xl border border-dashed border-[hsl(268_60%_60%/.5)] p-5" aria-live="polite">
            <p className="eyebrow">Preview, not saved · Chapter {s.chapters.length + 1}</p>
            <Field label="Title" id="n-title"><TextInput id="n-title" value={next.title} onChange={(e) => setNext({ ...next, title: e.target.value })} /></Field>
            <div className="mt-3"><Field label="Text" id="n-body"><TextArea id="n-body" rows={14} className="prose-lab !text-base" value={next.body} onChange={(e) => setNext({ ...next, body: e.target.value })} /></Field></div>
            <div className="mt-4 flex gap-2"><button className="btn btn-primary" disabled={!next.title.trim() || !next.body.trim()} onClick={append} data-testid="button-append-chapter"><Plus className="h-4 w-4" />Add chapter to story</button><button className="btn btn-ghost" onClick={() => { setNext(null); setNextStory(null); }}><X className="h-4 w-4" />Discard</button></div>
          </div>
        )}
      </section>
    </div>
  );
}
