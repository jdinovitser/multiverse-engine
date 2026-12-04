import { useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import { Star, Download, Wand2, Trash2, History, Pencil, Save, X, BookOpen, Users, Link2, ArrowLeft, RotateCcw } from 'lucide-react';
import { useLab } from '../hooks/use-lab';
import type { Character, DossierSection } from '../lib/models';
import { regenerateSection, makeWeirder, exportCharacter } from '../lib/engine';
import { putCharacter, restoreCharacter, removeCharacter, download } from '../lib/storage';
import { useSeo, Field, TextInput, TextArea, Notice, CategoryChip, EmptyState, NavLinkBtn, fmtTime, errMsg, slug, useUnsavedWarning } from '../components/kit';
import { DossierSections } from '../components/dossier';
import { Sigil } from '../components/sigil';

const ID_FIELDS: [keyof Character, string][] = [['name', 'Full name'], ['alias', 'Alias or title'], ['category', 'Character type'], ['species', 'Species'], ['age', 'Age'], ['home', 'Home dimension'], ['alignment', 'Alignment']];

export default function CharacterDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, commit } = useLab();
  const [, navigate] = useLocation();
  const c = data.characters.find((x) => x.id === id);
  useSeo(c ? c.name : 'Character not found', c ? `${c.name}: ${c.input.concept}` : 'This character could not be found.');
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Character | null>(null);
  const [msg, setMsg] = useState<{ kind: 'error' | 'ok'; t: string } | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  useUnsavedWarning(editing);

  if (!c) return <EmptyState title="This character is not in your universe" action={<NavLinkBtn href="/characters">Back to My Characters</NavLinkBtn>}>It may have been deleted, or the link came from another browser. Comic Lab only stores characters in the browser where you made them.</EmptyState>;

  const flash = (kind: 'error' | 'ok', t: string) => { setMsg({ kind, t }); if (kind === 'ok') setTimeout(() => setMsg(null), 3000); };
  const update = (fn: (cur: Character) => Character, reason: string, ok: string) => {
    let err: string | null = null;
    const res = commit((d) => {
      const cur = d.characters.find((x) => x.id === id);
      if (!cur) throw new Error('Character no longer exists.');
      try { return putCharacter(d, fn(cur), reason); } catch (e) { err = errMsg(e); throw e; }
    });
    if (res) flash('ok', ok); else flash('error', err ?? 'Not saved. Your edits are still on screen.');
    return res;
  };
  const onSaveSection = (k: DossierSection, t: string) => update((cur) => ({ ...cur, dossier: { ...cur.dossier, [k]: t } }), `Edited ${k}`, 'Section saved.');
  const onRegen = (k: DossierSection) => update((cur) => regenerateSection(cur, k, Date.now()), `Regenerated ${k}`, 'Section regenerated.');

  const rels = data.universe.relationships.filter((r) => r.fromId === c.id || r.toId === c.id);
  const teams = data.teams.filter((t) => t.members.some((m) => m.characterId === c.id));
  const stories = data.stories.filter((s) => s.characterIds.includes(c.id));
  const nameOf = (cid: string) => data.characters.find((x) => x.id === cid)?.name ?? 'Unknown';

  const del = () => {
    if (!window.confirm(`Delete ${c.name}?\n\nThey will be removed from teams and relationships. Stories and matchups keep their written text, but will no longer link to this character. This cannot be undone.`)) return;
    if (commit((d) => removeCharacter(d, c.id))) navigate('/characters'); else flash('error', 'Delete failed. Nothing was removed.');
  };

  return (
    <div>
      <Link href="/characters" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />My Characters</Link>
      <section className="panel panel-ink halftone rise mb-8 overflow-hidden p-6 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row">
          <Sigil name={c.name} category={c.category} size={150} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><CategoryChip category={c.category} /><span className="eyebrow">Version {c.history.length || 1}</span></div>
            <h1 className="display mt-3 break-words text-4xl font-extrabold md:text-6xl" data-testid="text-character-name">{c.name}</h1>
            <p className="mt-1 text-lg text-muted-foreground">{c.alias}</p>
            {c.quote && <blockquote className="prose-lab mt-4 border-l-2 border-[hsl(22_88%_56%)] pl-4 italic">"{c.quote}"</blockquote>}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 border-t border-border/60 pt-5">
          <button className="btn" aria-pressed={c.favorite} onClick={() => update((cur) => ({ ...cur, favorite: !cur.favorite }), c.favorite ? 'Removed from favorites' : 'Marked favorite', c.favorite ? 'Removed from favorites.' : 'Added to favorites.')} data-testid="button-favorite">
            <Star className="h-4 w-4" style={c.favorite ? { fill: 'hsl(var(--orange))', color: 'hsl(var(--orange))' } : undefined} />{c.favorite ? 'Favorited' : 'Favorite'}
          </button>
          <button className="btn btn-violet" onClick={() => update((cur) => makeWeirder(cur, Date.now()), 'Made weirder', 'Weirder now. The previous version is saved in history.')} data-testid="button-weirder"><Wand2 className="h-4 w-4" />Make it weirder</button>
          <button className="btn" onClick={() => { setDraft(c); setEditing(true); }} data-testid="button-edit-identity"><Pencil className="h-4 w-4" />Edit identity</button>
          <button className="btn" onClick={() => setShowHistory((s) => !s)} aria-expanded={showHistory} data-testid="button-history"><History className="h-4 w-4" />History ({c.history.length})</button>
          <button className="btn" onClick={() => download(exportCharacter(c), `${slug(c.name)}.txt`, 'text/plain')} data-testid="button-export"><Download className="h-4 w-4" />Export</button>
          <Link href={`/stories?character=${c.id}`} className="btn"><BookOpen className="h-4 w-4" />Write a story</Link>
          <Link href={`/comics?character=${encodeURIComponent(c.id)}`} className="btn btn-primary" data-testid="link-character-comic"><BookOpen className="h-4 w-4" />Make a comic</Link>
          <button className="btn btn-danger ml-auto" onClick={del} data-testid="button-delete"><Trash2 className="h-4 w-4" />Delete</button>
        </div>
        {msg && <div className="mt-4"><Notice kind={msg.kind}>{msg.t}</Notice></div>}
      </section>

      {showHistory && (
        <section className="panel rise mb-8 p-5" aria-label="Version history">
          <h2 className="display text-2xl font-bold">Version history</h2>
          <p className="mt-1 text-sm text-muted-foreground">Restoring a version keeps the current one in history too, so nothing is lost.</p>
          {c.history.length === 0 ? <p className="mt-4 text-muted-foreground">No earlier versions yet.</p> : (
            <ol className="mt-4 divide-y divide-border/60">
              {[...c.history].reverse().map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 py-3" data-testid={`row-revision-${r.id}`}>
                  <div className="flex-1"><p className="font-medium">{r.reason}</p><p className="eyebrow mt-0.5">{fmtTime(r.createdAt)} · {r.snapshot.name}</p></div>
                  <button className="btn btn-sm" onClick={() => {
                    if (!window.confirm(`Restore the version from ${fmtTime(r.createdAt)}?`)) return;
                    if (commit((d) => restoreCharacter(d, c.id, r.id))) flash('ok', 'Version restored.'); else flash('error', 'Restore failed.');
                  }}><RotateCcw className="h-4 w-4" />Restore</button>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          {editing && draft ? (
            <form className="panel rise mb-6 space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); const d = draft; if (!d.name.trim()) { flash('error', 'A name is required.'); return; } if (update((cur) => ({ ...cur, ...ID_FIELDS.reduce((o, [k]) => ({ ...o, [k]: d[k] }), {}), quote: d.quote, appearance: d.appearance }), 'Edited identity', 'Identity saved.')) setEditing(false); }}>
              <h2 className="display text-xl font-bold">Edit identity</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {ID_FIELDS.map(([k, label]) => <Field key={k} label={label} id={`id-${k}`}><TextInput id={`id-${k}`} value={String(draft[k])} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /></Field>)}
              </div>
              <Field label="Signature quote" id="id-quote"><TextInput id="id-quote" value={draft.quote} onChange={(e) => setDraft({ ...draft, quote: e.target.value })} /></Field>
              <Field label="Appearance" id="id-app"><TextArea id="id-app" value={draft.appearance} onChange={(e) => setDraft({ ...draft, appearance: e.target.value })} /></Field>
              <div className="flex gap-2"><button type="submit" className="btn btn-primary" data-testid="button-save-identity"><Save className="h-4 w-4" />Save identity</button><button type="button" className="btn" onClick={() => setEditing(false)}><X className="h-4 w-4" />Cancel</button></div>
            </form>
          ) : (
            <dl className="panel mb-6 grid grid-cols-2 gap-x-6 gap-y-4 p-5 md:grid-cols-4">
              {ID_FIELDS.slice(2).map(([k, label]) => <div key={k}><dt className="eyebrow">{label}</dt><dd className="mt-1">{String(c[k]) || 'Unknown'}</dd></div>)}
              <div className="col-span-2 md:col-span-4"><dt className="eyebrow">Appearance</dt><dd className="prose-lab mt-1 !text-base">{c.appearance || 'Undescribed'}</dd></div>
            </dl>
          )}
          <DossierSections key={c.updatedAt} character={c} onSave={onSaveSection} onRegenerate={onRegen} />
        </div>
        <aside className="space-y-4">
          <div className="panel p-5"><h2 className="eyebrow mb-3 flex items-center gap-2"><Link2 className="h-4 w-4" />Connections</h2>
            {rels.length ? <ul className="space-y-2 text-sm">{rels.map((r) => { const other = r.fromId === c.id ? r.toId : r.fromId; return <li key={r.id}><span className="text-muted-foreground">{r.type}:</span> <Link href={`/characters/${other}`} className="underline underline-offset-4">{nameOf(other)}</Link></li>; })}</ul> : <p className="text-sm text-muted-foreground">No relationships yet.</p>}
            <Link href="/universe" className="btn btn-sm mt-4 w-full">Connect in My Universe</Link></div>
          <div className="panel p-5"><h2 className="eyebrow mb-3 flex items-center gap-2"><Users className="h-4 w-4" />Teams</h2>
            {teams.length ? <ul className="space-y-1 text-sm">{teams.map((t) => <li key={t.id}><Link href={`/teams?team=${t.id}`} className="underline underline-offset-4">{t.name}</Link></li>)}</ul> : <p className="text-sm text-muted-foreground">Not on any team.</p>}</div>
          <div className="panel p-5"><h2 className="eyebrow mb-3 flex items-center gap-2"><BookOpen className="h-4 w-4" />Stories</h2>
            {stories.length ? <ul className="space-y-1 text-sm">{stories.map((s) => <li key={s.id}><Link href={`/stories/${s.id}`} className="underline underline-offset-4">{s.title}</Link></li>)}</ul> : <p className="text-sm text-muted-foreground">No stories yet.</p>}</div>
          <div className="panel p-5"><h2 className="eyebrow mb-2">Original concept</h2><p className="text-sm">{c.input.concept}</p></div>
        </aside>
      </div>
    </div>
  );
}
