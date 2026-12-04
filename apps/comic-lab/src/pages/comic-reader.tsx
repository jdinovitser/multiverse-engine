import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Download, FileJson, Layers, Plus, Printer, Trash2, Undo2 } from 'lucide-react';
import '../components/comic-book.css';
import { useLab } from '../hooks/use-lab';
import { ART_STYLES, type ComicBook, type ArtStyle, type PanelPatch } from '../lib/comic-models';
import { setReadingPosition, getPageAt, revisePanel, regeneratePanel, changeArtStyle, continueComic } from '../lib/comic-engine';
import { download } from '../lib/storage';
import { useSeo, Field, TextInput, Select, Notice, EmptyState, NavLinkBtn, errMsg, slug } from '../components/kit';
import { ComicCover, ComicPageView, ComicCredits, styleName } from '../components/comic-book';
import { PanelEditor } from '../components/comic-panel-editor';
import { PageStepper } from '../components/comic-page-stepper';

export default function ComicReader() {
  const { id } = useParams<{ id: string }>();
  const { data, commit } = useLab();
  const [, navigate] = useLocation();
  const book = data.comics.find(c => c.id === id) ?? null;
  useSeo(book ? book.title : 'Comic not found', book ? `A ${book.pages.length}-page comic in ${styleName(book.artStyle)} style.` : 'This comic could not be found.');
  const [pos, setPos] = useState(() => book?.readingPosition ?? 0);
  const [all, setAll] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [dir, setDir] = useState('');
  const [more, setMore] = useState(2);
  const topRef = useRef<HTMLDivElement>(null);

  /** Apply an engine transform to the LATEST saved copy of this book inside one commit. */
  const apply = useCallback((fn: (b: ComicBook) => ComicBook, ok?: string): boolean => {
    let failure: unknown = null;
    const saved = commit(d => ({ ...d, comics: d.comics.map(x => {
      if (x.id !== id) return x;
      try { return fn(x); } catch (e) { failure = e; throw e; }
    }) }));
    if (saved) { if (ok) setMsg({ kind: 'ok', text: ok }); else setMsg(null); }
    else setMsg({ kind: 'error', text: failure ? errMsg(failure) : 'That change was not saved. Your comic is unchanged; export a copy if storage is full.' });
    return saved;
  }, [commit, id]);

  const total = book?.pages.length ?? 0;
  const go = useCallback((p: number) => {
    const next = Math.max(0, Math.min(total, p));
    setPos(next); setAll(false);
    apply(b => setReadingPosition(b, next));
    topRef.current?.scrollIntoView({ block: 'start' });
  }, [apply, total]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editing || all || (e.target instanceof HTMLElement && e.target.closest('input,textarea,select,button,a'))) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); if (pos < total) go(pos + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (pos > 0) go(pos - 1); }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [go, pos, editing, all, total]);

  if (!book) return <EmptyState title="This comic is not on the shelf" action={<NavLinkBtn href="/comics" primary>Open Comic Studio</NavLinkBtn>}>It may have been deleted, or it was made in a different browser.</EmptyState>;

  const page = pos > 0 ? getPageAt(book, pos) : null;
  const panel = editing ? book.pages.flatMap(p => p.panels).find(p => p.id === editing) ?? null : null;
  const source = book.source ? data.stories.find(s => s.id === book.source!.storyId) : null;
  const redraw = (pid: string) => apply(b => regeneratePanel(b, pid), 'Panel redrawn with a new pose and camera. All words were kept.');
  const save = (patch: PanelPatch) => apply(b => revisePanel(b, editing!, patch), 'Panel saved. The previous version is in its history.');
  const exportHtml = async () => {
    try { const { exportComicHtml } = await import('../lib/comic-export'); download(await exportComicHtml(book), `${slug(book.title)}.html`, 'text/html'); }
    catch (e) { setMsg({ kind: 'error', text: errMsg(e) }); }
  };
  const addPages = () => {
    const before = total;
    if (apply(b => setReadingPosition(continueComic(b, dir, more), b.pages.length + 1), `${more} new pages added after page ${before}. Earlier pages are unchanged.`)) { setDir(''); setPos(before + 1); setAll(false); }
  };
  const remove = () => {
    if (!window.confirm(`Delete the comic "${book.title}"? Only this comic is removed. Stories and characters stay.`)) return;
    if (commit(d => ({ ...d, comics: d.comics.filter(x => x.id !== book.id) }))) navigate('/comics');
    else setMsg({ kind: 'error', text: 'Delete failed. The comic is still saved.' });
  };
  const label = pos === 0 ? 'Cover' : `Page ${pos} of ${total}`;

  return (
    <div ref={topRef} className="comic-reader-screen scroll-mt-24">
      <Link href="/comics" className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground" data-testid="link-back-comics"><ArrowLeft className="h-4 w-4" />Comic Studio</Link>
      <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="eyebrow" style={{ color: 'hsl(var(--orange))' }}>Issue {book.issue} / {styleName(book.artStyle)} / {total} pages</p>
          <h1 className="display mt-2 text-4xl font-extrabold md:text-5xl" data-testid="text-comic-title">{book.title}</h1>
          {book.source && <p className="mt-2 text-sm text-muted-foreground">Adapted from {source ? <Link href={`/stories/${source.id}`} className="underline underline-offset-4" data-testid="link-source-story">{source.title}</Link> : 'a story that is no longer saved'}.</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-sm" onClick={exportHtml} data-testid="button-export-html"><Download className="h-4 w-4" />HTML book</button>
          <button className="btn btn-sm" onClick={() => download(JSON.stringify(book, null, 2), `${slug(book.title)}.json`, 'application/json')} data-testid="button-export-json"><FileJson className="h-4 w-4" />JSON</button>
          <button className="btn btn-sm" onClick={() => { setAll(true); requestAnimationFrame(() => window.print()); }} data-testid="button-print"><Printer className="h-4 w-4" />Print</button>
          <button className="btn btn-sm btn-danger" onClick={remove} data-testid="button-delete-comic"><Trash2 className="h-4 w-4" />Delete</button>
        </div>
      </header>

      <nav aria-label="Comic pages" className="sticky top-[7.5rem] z-30 mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-[hsl(262_26%_7%/.9)] p-2 backdrop-blur">
        <button className="btn btn-sm" onClick={() => go(pos - 1)} disabled={all || pos === 0} data-testid="button-reader-previous"><ChevronLeft className="h-4 w-4" />Previous</button>
        <span className="min-w-[7.5rem] text-center font-mono text-sm" role="status" aria-live="polite" data-testid="text-reader-position">{all ? `All ${total} pages` : label}</span>
        <button className="btn btn-sm btn-primary" onClick={() => go(pos + 1)} disabled={all || pos >= total} data-testid="button-reader-next">Next<ChevronRight className="h-4 w-4" /></button>
        <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <button className="btn btn-sm btn-ghost" onClick={() => go(0)} disabled={!all && pos === 0} data-testid="button-reader-cover"><Undo2 className="h-4 w-4" />Cover</button>
        <button className="btn btn-sm btn-ghost" aria-pressed={all} onClick={() => setAll(a => !a)} data-testid="button-reader-all">{all ? <BookOpen className="h-4 w-4" /> : <Layers className="h-4 w-4" />}{all ? 'Page by page' : 'Whole comic'}</button>
        <label htmlFor="r-style" className="sr-only">Art style</label>
        <Select id="r-style" className="!ml-auto !w-auto !py-1.5 text-sm" value={book.artStyle} onChange={e => apply(b => changeArtStyle(b, e.target.value as ArtStyle), `Redrawn in ${styleName(e.target.value)}. Words and panels are unchanged.`)} data-testid="select-reader-style">
          {ART_STYLES.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </Select>
      </nav>
      {msg && <div className="mb-5"><Notice kind={msg.kind}>{msg.text}</Notice></div>}

      <div className={`comic-print-book cb-book cb-style-${book.artStyle}`} data-testid="comic-reader">
        {all ? (<>
          <ComicCover book={book} />
          {book.pages.map(p => <ComicPageView key={p.id} book={book} page={p} onEditPanel={setEditing} onRedrawPanel={redraw} />)}
        </>) : pos === 0 ? <div key="cover" className="rise"><ComicCover book={book} /></div>
          : page ? <div key={page.id} className="rise"><ComicPageView book={book} page={page} onEditPanel={setEditing} onRedrawPanel={redraw} /></div>
          : <Notice>This page is missing. <button className="underline" onClick={() => go(0)}>Return to the cover</button></Notice>}
        {!all && pos === total && <p className="text-center font-mono text-sm text-muted-foreground">End of issue {book.issue}. Add pages below to keep going.</p>}
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <section className="panel panel-ink p-5 md:p-6" aria-labelledby="cont" data-testid="section-continue">
          <h2 id="cont" className="display text-2xl font-bold">What happens next?</h2>
          <p className="mt-1 text-sm text-muted-foreground">New pages are added after page {total}. Nothing already drawn or lettered changes.</p>
          <div className="mt-4 space-y-4">
            <Field label="Direction (optional)" id="r-dir"><TextInput id="r-dir" value={dir} onChange={e => setDir(e.target.value)} placeholder="The jar cracks open in the town square" data-testid="input-continue-direction" /></Field>
            <Field label="New pages" id="r-more"><PageStepper id="r-more" value={more} onChange={setMore} testid="input-continue-pages" cover={false} /></Field>
            <button className="btn btn-primary" onClick={addPages} disabled={total + more > 60} data-testid="button-continue-comic"><Plus className="h-4 w-4" />Add {more} pages</button>
            {total + more > 60 && <p className="text-sm text-muted-foreground">A comic can hold up to 60 pages.</p>}
          </div>
        </section>
        <div className={`cb-book cb-style-${book.artStyle}`}><ComicCredits book={book} /></div>
      </div>

      {panel && <PanelEditor key={panel.id + panel.history.length + panel.generation} book={book} panel={panel} onSave={save} onRedraw={() => redraw(panel.id)} onClose={() => setEditing(null)} />}
    </div>
  );
}
