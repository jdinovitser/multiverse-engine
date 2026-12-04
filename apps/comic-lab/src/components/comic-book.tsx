import type { ReactNode } from 'react';
import type { ComicBook, ComicPage, ComicPanel, ComicCharacter } from '../lib/comic-models';
import { ART_STYLES } from '../lib/comic-models';
import { splitBubbleText } from '../lib/comic-text';
import { PanelArt, CharacterPortrait, actorFractions } from './comic-art';

/* Markup uses only .cb-* classes from comic-book.css so the exported HTML is self-contained.
   No CSS import here: the page entries and the export module bring the stylesheet. */

export const styleName = (id: string) => ART_STYLES.find(s => s.id === id)?.name ?? id;

function Balloons({ book, panel }: { book: ComicBook; panel: ComicPanel }) {
  const castIds = book.cast.map(c => c.id);
  const present = panel.actors.filter(a => castIds.includes(a.characterId));
  const xs = actorFractions(panel, castIds);
  const byId = new Map(book.cast.map(c => [c.id, c]));
  if (!panel.dialogue.length) return null;
  return (
    <div className="cb-balloons">
      {panel.dialogue.flatMap(d => {
        const who = byId.get(d.characterId); const idx = present.findIndex(a => a.characterId === d.characterId);
        const f = idx >= 0 ? xs[idx] : .5; const side = f < .42 ? 'left' : f > .58 ? 'right' : 'center';
        const parts = splitBubbleText(d.text, 160);
        return parts.map((part, i) => (
          <div key={`${d.id}-${i}`} className={`cb-balloon cb-${d.kind} cb-side-${side}`} style={{ ['--tail' as string]: `${Math.round(Math.min(.85, Math.max(.15, f)) * 100)}%` }} data-speaker={d.characterId}>
            {i === 0 && <span className="cb-speaker">{who?.name ?? 'Unknown'}{d.kind === 'thought' ? ' thinks' : d.kind === 'shout' ? ' shouts' : ''}</span>}
            <p>{part}{i < parts.length - 1 ? ' ...' : ''}</p>
            {i === parts.length - 1 && <span className="cb-tail" aria-hidden="true" />}
          </div>
        ));
      })}
    </div>
  );
}

export function PanelFallback({ book, panel }: { book: ComicBook; panel: ComicPanel }) {
  const byId = new Map(book.cast.map(c => [c.id, c]));
  return (
    <div className="cb-fallback" role="note">
      <strong>Scene description</strong>
      <p>{panel.scene}</p>
      {panel.composition && <p><em>Composition:</em> {panel.composition}</p>}
      <p><em>Setting:</em> {panel.setting || panel.background}, {panel.camera} shot{panel.prop !== 'none' ? `, with a ${panel.prop}` : ''}.</p>
      <p><em>In frame:</em> {panel.actors.map(a => `${byId.get(a.characterId)?.name ?? 'Someone'} (${a.expression}, ${a.action})`).join('; ')}</p>
    </div>
  );
}

export interface PanelViewProps { book: ComicBook; panel: ComicPanel; onEditPanel?: (id: string) => void; onRedrawPanel?: (id: string) => void }
export function ComicPanelView({ book, panel, onEditPanel, onRedrawPanel }: PanelViewProps) {
  const fallback = panel.artStatus === 'fallback';
  return (
    <figure className={`cb-panel cb-cam-${panel.camera}`} data-panel={panel.id} data-testid={`panel-${panel.id}`}>
      <span className="cb-num" aria-label={`Panel ${panel.order}`}>{panel.order}</span>
      {(panel.narration || panel.dialogue.length > 0) && (
        <div className="cb-text">
          {panel.narration && <p className="cb-caption">{panel.narration}</p>}
          <Balloons book={book} panel={panel} />
        </div>
      )}
      <div className="cb-art">
        {fallback ? <PanelFallback book={book} panel={panel} /> : <PanelArt book={book} panel={panel} />}
        {panel.soundEffect && !fallback && <span className="cb-sfx" aria-hidden="true">{panel.soundEffect}</span>}
      </div>
      {panel.soundEffect && <span className="cb-sr">Sound: {panel.soundEffect}</span>}
      {(onEditPanel || onRedrawPanel) && (
        <div className="cb-tools">
          {onRedrawPanel && <button type="button" className="cb-tool" onClick={() => onRedrawPanel(panel.id)} data-testid={`button-redraw-${panel.id}`}>{fallback ? 'Draw again' : 'Redraw'}</button>}
          {onEditPanel && <button type="button" className="cb-tool cb-tool-main" onClick={() => onEditPanel(panel.id)} data-testid={`button-edit-panel-${panel.id}`}>Edit panel {panel.order}</button>}
        </div>
      )}
    </figure>
  );
}

export function ComicPageView({ book, page, onEditPanel, onRedrawPanel }: { book: ComicBook; page: ComicPage; onEditPanel?: (panelId: string) => void; onRedrawPanel?: (panelId: string) => void }) {
  return (
    <section className={`cb-page cb-layout-${page.layout}`} aria-label={`Page ${page.order}${page.title ? `: ${page.title}` : ''}`} data-testid={`page-${page.order}`}>
      <header className="cb-page-head"><span>{page.title}</span><span>Page {page.order}</span></header>
      <div className="cb-grid">
        {page.panels.map(p => <ComicPanelView key={p.id} book={book} panel={p} onEditPanel={onEditPanel} onRedrawPanel={onRedrawPanel} />)}
      </div>
    </section>
  );
}

export function ComicCover({ book }: { book: ComicBook }) {
  return (
    <section className="cb-cover" aria-label={`Cover: ${book.title}`} data-testid="comic-cover">
      <div className="cb-cover-art">
        {book.cover.scene.artStatus === 'fallback' ? <PanelFallback book={book} panel={book.cover.scene} /> : <PanelArt book={book} panel={book.cover.scene} width={300} height={420} cover />}
      </div>
      <header className="cb-mast">
        <span className="cb-imprint">Comic Lab Press</span>
        <span className="cb-issue">No. {book.issue}</span>
      </header>
      <h1 className="cb-cover-title">{book.title}</h1>
      <div className="cb-cover-foot">
        {book.cover.tagline && <p className="cb-tagline">{book.cover.tagline}</p>}
        {book.cover.caption && <p className="cb-cover-caption">{book.cover.caption}</p>}
        <p className="cb-starring">Starring {book.cast.map(c => c.name).join(' / ')}</p>
        <span className="cb-badge">{styleName(book.artStyle)}</span>
      </div>
    </section>
  );
}

export function describeReference(c: ComicCharacter): string {
  const hair = c.hairStyle === 'bald' ? 'no hair' : `${c.hairStyle} hair`;
  const accessory = ['glasses', 'horns'].includes(c.accessory) ? c.accessory : `a ${c.accessory}`;
  return `Drawn as a ${c.silhouette} silhouette with ${hair}${c.accessory !== 'none' ? ` and ${accessory}` : ''}, using their saved colors.`;
}

export function ComicCredits({ book, children }: { book: ComicBook; children?: ReactNode }) {
  return (
    <section className="cb-credits" aria-label="Cast and visual references">
      <h2>Cast and visual references</h2>
      {(book.teamNames || []).length > 0 && <p className="cb-credits-note"><strong>Teams:</strong> {book.teamNames.join(', ')}</p>}
      <p className="cb-credits-note">Every figure is an original vector illustration built from these references. Appearance notes are interpreted into shape, color, hair and accessory choices; fine details in the text are not drawn literally.</p>
      <ul>
        {book.cast.map(c => (
          <li key={c.id} data-testid={`credit-${c.id}`}>
            <CharacterPortrait char={c} style={book.artStyle} size={76} />
            <div>
              <strong>{c.name}</strong> <span className="cb-credit-cat">{c.category}{c.sourceId ? '' : ' / book-only cast'}</span>
              {c.appearance && <p>{c.appearance}</p>}
              <p className="cb-credit-ref">{describeReference(c)}</p>
              <details>
                <summary>Character facts used</summary>
                <p><strong>Abilities:</strong> {c.powers || 'No special ability specified.'}</p>
                <p><strong>Limitations:</strong> {c.weakness || 'No special limitation specified.'}</p>
                {c.relationships.length > 0 && <p><strong>Team roles and relationships:</strong> {c.relationships.join(' ')}</p>}
              </details>
            </div>
          </li>
        ))}
      </ul>
      {children}
    </section>
  );
}

export function ComicBookDocument({ book }: { book: ComicBook }) {
  return (
    <article className={`cb-book cb-style-${book.artStyle} cb-document`} lang="en">
      <ComicCover book={book} />
      {book.pages.map(p => <ComicPageView key={p.id} book={book} page={p} />)}
      <ComicCredits book={book}>
        <p className="cb-credits-note">{book.pages.length} pages / {book.pages.reduce((n, p) => n + p.panels.length, 0)} panels / {styleName(book.artStyle)}. Made with Comic Lab, a local comic engine that uses templates and rules, not an AI service.</p>
      </ComicCredits>
    </article>
  );
}
