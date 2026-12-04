import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ComicBookDocument, ComicPageView, ComicPanelView, describeReference } from '../components/comic-book';
import { PanelArt, STYLE_SPEC, tint } from '../components/comic-art';
import { sampleBook } from '../components/comic-sample';
import { createComic, revisePanel, changeArtStyle } from './comic-engine';
import { emptyComicInput, validateComic, ART_STYLES, BACKGROUNDS, CAMERAS, EXPRESSIONS, ACTIONS } from './comic-models';
import { comicHtmlDocument } from './comic-export';

const book = () => createComic({ ...emptyComicInput(), title: 'Midnight <script>alert(1)</script>', concept: 'Two friends return a lost dream jar.', setting: 'The Library' }, [], []);
const css = readFileSync(new URL('../components/comic-book.css', import.meta.url), 'utf8');

describe('Real comic rendering and portable exports', () => {
  it('keeps every comic interaction local, with no image API, network client or integration credentials', () => {
    const root = fileURLToPath(new URL('../', import.meta.url));
    const roots = ['lib/comic-engine.ts', 'lib/comic-export.ts', 'components/comic-book.tsx', 'pages/comics.tsx', 'pages/comic-reader.tsx'];
    // react-dom is the already-installed browser renderer; createPortal mounts
    // the local Create control outside route transforms. It adds no provider or network client.
    const allowed = new Set(['react', 'react-dom', 'react-dom/server', 'wouter', 'lucide-react', 'zod', 'clsx', 'tailwind-merge']);
    const seen = new Set<string>();
    const audit = (path: string) => {
      if (seen.has(path)) return;
      seen.add(path);
      const source = readFileSync(path, 'utf8');
      assert.ok(!/\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\s*\(|\bnew\s+Image\s*\(/.test(source), `Network interaction introduced in ${path}`);
      assert.ok(!/\b(?:AI_INTEGRATIONS_[A-Z_]+|OPENAI_API_KEY|ANTHROPIC_API_KEY)\b/.test(source), `AI integration credential introduced in ${path}`);
      const imports = /^\s*import\s+(?:type\s+)?(?:[\w$*{},\s]+\s+from\s*)?['"]([^'"]+)['"]|^\s*export\s+(?:type\s+)?[\w$*{},\s]+\s+from\s*['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]/gm;
      for (const match of source.matchAll(imports)) {
        const specifier = (match[1] || match[2] || match[3])!.split('?')[0]!;
        if (!specifier.startsWith('.') && !specifier.startsWith('@/')) {
          assert.ok(allowed.has(specifier), `Review the cost/network boundary before adding ${specifier}`);
          continue;
        }
        const base = specifier.startsWith('@/') ? resolve(root, specifier.slice(2)) : resolve(dirname(path), specifier);
        const found = [base, `${base}.ts`, `${base}.tsx`].find(p => existsSync(p));
        assert.ok(found, `Local comic dependency missing: ${specifier}`);
        audit(found);
      }
    };
    roots.forEach(path => audit(resolve(root, path)));
    assert.ok(seen.size > 10, 'The guard must inspect shared dependencies, not just the entry files.');
    assert.ok(!/@import|https?:\/\//.test(css), 'Shared HTML must not fetch artwork or styles remotely.');
  });
  it('renders a proper cover, every page, real scene SVGs, caption boxes and attributed balloons', () => {
    const b = book(); const html = renderToStaticMarkup(createElement(ComicBookDocument, { book: b }));
    assert.ok(html.includes('Comic Lab Press'));
    assert.ok(html.includes('cb-cover-title'));
    assert.equal((html.match(/data-testid="page-\d+"/g) || []).length, b.pages.length);
    assert.equal((html.match(/data-panel=/g) || []).length, b.pages.reduce((n, p) => n + p.panels.length, 0));
    assert.ok((html.match(/<svg/g) || []).length > b.pages.length);
    for (const token of ['cb-caption', 'cb-balloon', 'cb-speech', 'cb-thought', 'cb-shout', 'cb-speaker', 'cb-tail']) assert.ok(html.includes(token), token);
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(!html.includes('<script>'));
    assert.ok(!html.includes('<img'));
    assert.ok(!html.includes('<button'));
  });
  it('renders every art direction with materially different ink, texture and color treatment', () => {
    const b = book(); const colors = new Set<string>(); const treatments = new Set<string>();
    for (const style of ART_STYLES) {
      const changed = changeArtStyle(b, style.id);
      const html = renderToStaticMarkup(createElement(ComicPageView, { book: changed, page: changed.pages[0]! }));
      assert.ok(html.includes(STYLE_SPEC[style.id].ink));
      colors.add(tint('#c54445', style.id));
      treatments.add(JSON.stringify(STYLE_SPEC[style.id]));
    }
    assert.ok(colors.size >= 6);
    assert.equal(treatments.size, 8);
    assert.match(tint('#c54445', 'noir'), /^hsl\(240 6%/);
    assert.ok(tint('#c54445', 'manga').includes('0%'));
  });
  it('renders all backgrounds, framings, expressions and actions without remote images or errors', () => {
    const b = book(); const p = b.pages[0]!.panels[0]!;
    const variants = new Set<string>();
    for (const [n, background] of BACKGROUNDS.entries()) {
      const panel = { ...p, background, camera: CAMERAS[n % CAMERAS.length]!, actors: p.actors.map((a, i) => ({ ...a, expression: EXPRESSIONS[(n + i) % EXPRESSIONS.length]!, action: ACTIONS[(n + i) % ACTIONS.length]! })) };
      const html = renderToStaticMarkup(createElement(PanelArt, { book: b, panel }));
      assert.ok(html.includes('role="img"'));
      assert.ok(!html.includes('https://'));
      assert.ok(!html.includes('NaN'));
      variants.add(html);
    }
    assert.equal(variants.size, 8);
  });
  it('keeps dialogue and narration available when artwork falls back and offers a redraw control', () => {
    const b = book(); const panel = b.pages[0]!.panels[0]!;
    const changed = revisePanel(b, panel.id, { artStatus: 'fallback', narration: 'Keep the story readable.' });
    const html = renderToStaticMarkup(createElement(ComicPanelView, { book: changed, panel: changed.pages[0]!.panels[0]!, onRedrawPanel: () => {} }));
    assert.ok(html.includes('Scene description'));
    assert.ok(html.includes('Keep the story readable.'));
    assert.ok(html.includes(panel.dialogue[0]!.text));
    assert.ok(html.includes('Draw again'));
    assert.ok(!html.includes('<svg'));
  });
  it('lays out arbitrarily long authored dialogue as multiple normal-sized balloons without dropping words', () => {
    const b = book(); const p = b.pages[0]!.panels[0]!;
    const text = 'The silver jar is safe and the story continues. '.repeat(30).trim();
    const changed = revisePanel(b, p.id, { dialogue: [{ ...p.dialogue[0]!, text }] });
    const html = renderToStaticMarkup(createElement(ComicPageView, { book: changed, page: changed.pages[0]! }));
    assert.ok((html.match(new RegExp(`data-speaker="${p.dialogue[0]!.characterId}"`, 'g')) || []).length > 5);
    assert.ok(css.includes('font:500 1.08rem/1.45'));
    assert.ok(css.includes('overflow-wrap:anywhere'));
    assert.ok(!html.includes('font-size:'));
  });
  it('creates unique SVG definition identifiers across full books and keeps sample fixtures valid', () => {
    assert.equal(validateComic(sampleBook()).pages.length, 2);
    const html = renderToStaticMarkup(createElement(ComicBookDocument, { book: book() }));
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    const targets = [...html.matchAll(/url\(#([^)]+)\)/g)].map(m => m[1]);
    assert.ok(targets.every(id => ids.includes(id)));
    assert.ok(!describeReference({ ...book().cast[0]!, accessory: 'glasses' }).includes('a glasses'));
    assert.ok(!describeReference({ ...book().cast[0]!, accessory: 'horns' }).includes('a horns'));
  });
  it('exports a complete script-free offline book with its styles and ordered page markup', () => {
    const b = book();
    const markup = renderToStaticMarkup(createElement(ComicBookDocument, { book: b }));
    const html = comicHtmlDocument(b.title, markup, css);
    assert.ok(html.includes('.cb-book{'));
    assert.ok(html.includes('cb-layout-cinematic'));
    assert.ok(html.includes('cb-layout-dramatic'));
    assert.ok(html.indexOf('data-testid="page-1"') < html.indexOf('data-testid="page-2"'));
    assert.ok(html.includes('@media print'));
    assert.ok(!html.includes('src='));
    assert.ok(!html.includes('<script'));
  });
});
