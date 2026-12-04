import { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
import { BookOpen, ChevronDown, Download, Save, Sparkles, Trash2, Wand2 } from 'lucide-react';
import '../components/comic-book.css';
import { useLab } from '../hooks/use-lab';
import { ART_STYLES, emptyComicInput, type ComicBook, type ComicInput, type ArtStyle } from '../lib/comic-models';
import { STORY_TYPES } from '../lib/models';
import { createComic, comicFromStory } from '../lib/comic-engine';
import { upsertItem, download } from '../lib/storage';
import { useSeo, PageHeader, Field, TextInput, TextArea, Select, Notice, EmptyState, errMsg, fmtDate, slug, useUnsavedWarning } from '../components/kit';
import { ComicCover, ComicPageView, styleName } from '../components/comic-book';
import { PanelArt } from '../components/comic-art';
import { sampleBook, samplePanels } from '../components/comic-sample';
import { PageStepper } from '../components/comic-page-stepper';
import { ComicCastPicker } from '../components/comic-cast-picker';
import { initialComicCastSelection, selectedComicCastIds } from '../lib/comic-selection';
import { CreationBar } from '../components/creation-bar';

export function StylePicker({ value, onChange }: { value: ArtStyle; onChange: (s: ArtStyle) => void }) {
  return (
    <div role="radiogroup" aria-label="Art style" className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="select-style">
      {ART_STYLES.map(s => {
        const on = s.id === value;
        return (
          <button key={s.id} type="button" role="radio" aria-checked={on} onClick={() => onChange(s.id)} data-testid={`style-${s.id}`}
            className={`group overflow-hidden rounded-xl border text-left transition-transform hover:-translate-y-0.5 ${on ? 'border-[hsl(var(--orange))] ring-2 ring-[hsl(var(--orange)/.45)]' : 'border-border'}`}>
            <div className="aspect-[4/3] w-full overflow-hidden bg-black/20"><PanelArt book={{ cast: sampleBook().cast, artStyle: s.id }} panel={samplePanels[2]} label={`${s.name} sample`} /></div>
            <div className="p-2.5"><p className="text-sm font-semibold leading-tight">{s.name}</p><p className="mt-0.5 text-xs leading-snug text-muted-foreground">{s.description}</p></div>
          </button>
        );
      })}
    </div>
  );
}

export default function Comics() {
  useSeo('Comic Studio', 'Turn an odd idea or a saved story into a comic book you can read, revise and keep.');
  const { data, commit } = useLab();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const story = data.stories.find(s => s.id === params.get('story')) ?? null;
  const missingStory = params.get('story') && !story;
  const [input, setInput] = useState<ComicInput>(() => ({ ...emptyComicInput(), ...initialComicCastSelection(params.get('character'), params.get('team'), data.characters, data.teams) }));
  const [preview, setPreview] = useState<ComicBook | null>(null);
  const [previewKey, setPreviewKey] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const seed = useRef(1);
  const previewRef = useRef<HTMLDivElement>(null);
  useUnsavedWarning(Boolean(preview));
  const key = JSON.stringify([input, story?.id]);
  const stale = preview !== null && key !== previewKey;
  const set = <K extends keyof ComicInput>(k: K, v: ComicInput[K]) => setInput(i => ({ ...i, [k]: v }));

  const generate = () => {
    if (preview && !window.confirm('Replace the unsaved preview with a new draw? The current preview will be discarded.')) return;
    setErr(null);
    try {
      const s = seed.current++;
      const book = story ? comicFromStory(story, { artStyle: input.artStyle, pageCount: input.pageCount }, data.characters, data.universe.relationships, s)
        : createComic(input, data.characters, data.teams, data.universe.relationships, s);
      setPreview(book); setPreviewKey(key);
      requestAnimationFrame(() => previewRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
    } catch (e) { setErr(errMsg(e)); }
  };
  const save = () => {
    if (!preview) return;
    if (commit(d => ({ ...d, comics: upsertItem(d.comics, preview) }))) { const id = preview.id; setPreview(null); navigate(`/comics/${id}`); }
    else setErr('The comic was not saved. Your preview is still here; export it as HTML or JSON before leaving.');
  };
  const exportPreview = async () => {
    if (!preview) return;
    try { const { exportComicHtml } = await import('../lib/comic-export'); download(await exportComicHtml(preview), `${slug(preview.title)}.html`, 'text/html'); }
    catch (e) { setErr(errMsg(e)); }
  };
  const del = (b: ComicBook) => {
    if (!window.confirm(`Delete the comic "${b.title}"? Its source story and characters are not affected.`)) return;
    if (!commit(d => ({ ...d, comics: d.comics.filter(x => x.id !== b.id) }))) setErr('Delete failed. The comic is still saved.');
  };
  const library = useMemo(() => [...data.comics].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [data.comics]);
  const selectedCount = selectedComicCastIds(input.characterIds, input.teamIds, data.teams).length;
  const noCast = !story && !input.starterCast && selectedCount === 0;
  const tooMany = !story && selectedCount > 8;

  return (
    <div className="creation-workspace">
      <PageHeader eyebrow="Comic Studio" title={story ? <>Turn <span style={{ color: 'hsl(var(--orange))' }}>{story.title}</span> into a comic</> : <>Make a comic <span style={{ color: 'hsl(var(--orange))' }}>tonight</span>.</>}>
        One odd idea in, a drawn and lettered comic book out: cover, pages, panels, speech balloons. Artwork is drawn locally in your browser—no AI image requests, paid image services, or per-redraw image charges.
      </PageHeader>
      {missingStory && <div className="mb-6"><Notice kind="info">That story is no longer saved. You can still start a fresh comic below.</Notice></div>}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,.65fr)]">
        <form id="comic-form" className="panel panel-ink space-y-6 p-5 md:p-7" onSubmit={e => { e.preventDefault(); generate(); }} data-testid="form-create-comic">
          {story ? (
            <div className="rounded-lg border border-border p-4 text-sm"><p className="eyebrow">Source story</p><p className="mt-1 font-semibold">{story.title}</p><p className="text-muted-foreground">{story.chapters.length} chapter{story.chapters.length === 1 ? '' : 's'}. Your story stays exactly as it is; the comic is a separate book.</p><p className="mt-2">Cast: {story.cast.map(c => c.name).join(', ')}.</p><p className="mt-1 text-muted-foreground">This adaptation keeps the story's original cast. <Link href="/comics" className="underline">Start a new comic</Link> to choose different characters or teams.</p></div>
          ) : (<>
            <Field label="Comic title" id="c-title"><TextInput id="c-title" value={input.title} onChange={e => set('title', e.target.value)} placeholder="The Dream Librarians" data-testid="input-comic-title" /></Field>
            <Field label="What happens?" id="c-concept" hint="A sentence or two. Who, where, and what goes wrong."><TextArea id="c-concept" rows={3} value={input.concept} onChange={e => set('concept', e.target.value)} placeholder="A shy monster who files lost dreams finds one that belongs to tomorrow." data-testid="input-comic-concept" /></Field>
          </>)}
          {!story && <ComicCastPicker characters={data.characters} teams={data.teams} value={input} onChange={selection => setInput(i => ({ ...i, ...selection }))} />}
          <div><p className="field-label">Art style</p><StylePicker value={input.artStyle} onChange={s => set('artStyle', s)} /></div>
          <Field label="Length" id="c-pages"><PageStepper id="c-pages" value={input.pageCount} onChange={n => set('pageCount', n)} testid="input-comic-pages" /></Field>
          {!story && (
            <div className="rounded-xl border border-border">
              <button type="button" className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold" aria-expanded={more} onClick={() => setMore(m => !m)} data-testid="button-more-options">
                Genre, tone, setting and direction <ChevronDown className={`h-4 w-4 transition-transform ${more ? 'rotate-180' : ''}`} />
              </button>
              {more && (
                <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2">
                  <Field label="Genre" id="c-genre"><Select id="c-genre" value={input.genre} onChange={e => set('genre', e.target.value)} data-testid="select-genre">{STORY_TYPES.map(g => <option key={g}>{g}</option>)}</Select></Field>
                  <Field label="Tone" id="c-tone"><TextInput id="c-tone" value={input.tone} onChange={e => set('tone', e.target.value)} data-testid="input-tone" /></Field>
                  <Field label="Setting" id="c-setting"><TextInput id="c-setting" value={input.setting} onChange={e => set('setting', e.target.value)} placeholder="A library that only opens at midnight" data-testid="input-setting" /></Field>
                  <Field label="Story direction" id="c-dir"><TextInput id="c-dir" value={input.direction} onChange={e => set('direction', e.target.value)} placeholder="Ends with an unlikely truce" data-testid="input-direction" /></Field>
                </div>
              )}
            </div>
          )}
          {noCast && <Notice kind="info">Pick at least one saved character or team, or keep the starter cast on.</Notice>}
          {err && <Notice>{err}</Notice>}
          <button type="submit" className="btn btn-primary !min-h-12 w-full text-base sm:w-auto sm:!px-8" disabled={noCast || tooMany} data-testid="button-generate-comic"><Wand2 className="h-5 w-5" />{preview ? 'Recreate comic preview' : 'Create comic book'}</button>
        </form>
        <aside aria-label="Saved comics" data-testid="list-comics">
          <h2 className="eyebrow mb-3">{library.length} saved comic{library.length === 1 ? '' : 's'}</h2>
          {library.length === 0 ? (
            <div className="panel halftone p-5 text-sm text-muted-foreground"><BookOpen className="mb-2 h-5 w-5" />Your shelf is empty. The first comic you save will sit here, with a bookmark where you stopped reading.</div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-1 xl:grid-cols-2">{library.map(b => (
              <li key={b.id} className="group relative" data-testid={`card-comic-${b.id}`}>
                <Link href={`/comics/${b.id}`} className="block transition-transform group-hover:-translate-y-1" aria-label={`Read ${b.title}`}>
                  <div className={`cb-book cb-style-${b.artStyle} cb-mini pointer-events-none`}><ComicCover book={b} /></div>
                </Link>
                <div className="mt-2 flex items-start gap-1">
                  <div className="min-w-0 flex-1 text-xs text-muted-foreground"><p className="truncate font-semibold text-foreground">{b.title}</p>{b.pages.length} pages / {b.readingPosition ? `bookmark p.${b.readingPosition}` : 'unread'} / {fmtDate(b.updatedAt)}</div>
                  <button className="btn btn-ghost btn-sm !min-h-8 !px-2" aria-label={`Delete ${b.title}`} onClick={() => del(b)} data-testid={`button-delete-comic-${b.id}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </li>))}</ul>
          )}
        </aside>
      </div>

      {preview && (
        <section ref={previewRef} aria-labelledby="preview-title" className="mt-12 scroll-mt-24" data-testid="comic-preview">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="eyebrow" style={{ color: 'hsl(var(--orange))' }}>Unsaved preview</p><h2 id="preview-title" className="display mt-1 text-3xl font-extrabold md:text-4xl" data-testid="text-preview-title">{preview.title}</h2>
              <p className="text-sm text-muted-foreground">{preview.pages.length} pages / {styleName(preview.artStyle)} / cover and first page shown</p></div>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-primary" onClick={save} data-testid="button-save-comic"><Save className="h-4 w-4" />Save and read</button>
              <button className="btn" onClick={exportPreview} data-testid="button-export-preview"><Download className="h-4 w-4" />Export HTML</button>
              <button className="btn btn-ghost" onClick={() => { if (window.confirm('Discard this preview?')) setPreview(null); }} data-testid="button-discard-comic">Discard</button>
            </div>
          </div>
          {stale && <div className="mb-4"><Notice kind="info"><Sparkles className="mr-1 inline h-4 w-4" />You changed settings after this preview was drawn. It still shows the earlier settings. Draw again to apply them.</Notice></div>}
          <div className={`cb-book cb-style-${preview.artStyle} rise`}>
            <ComicCover book={preview} />
            <ComicPageView book={preview} page={preview.pages[0]} />
          </div>
        </section>
      )}
      {!preview && library.length === 0 && !story && (
        <div className="mt-12"><EmptyState title="Not sure what to make?" action={<Link href="/inspiration" className="btn" data-testid="link-ideas">Browse starting points</Link>}>Try: a retired villain opens a bakery, and the heroes keep ordering. Type it in, choose a style, press Create comic book.</EmptyState></div>
      )}
      <CreationBar form="comic-form" label={preview ? 'Recreate comic preview' : 'Create comic book'} disabled={noCast || tooMany} error={err}
        hint={noCast ? 'Choose a character or team, or turn on the starter cast.' : tooMany ? 'Choose up to eight characters, including team members.' : undefined} />
    </div>
  );
}
