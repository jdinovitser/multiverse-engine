import { validateComic, type ComicBook } from './comic-models';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}
/** Pure document builder; markup must come from React's escaped static renderer. */
export function comicHtmlDocument(title: string, markup: string, css: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'">
<title>${escapeHtml(title)} — Comic Lab</title>
<style>html{color-scheme:light}body{margin:0;padding:24px;background:#171421;color:#171421;font-family:Arial,sans-serif}*{box-sizing:border-box}svg{max-width:100%}button{display:none}a{color:inherit}${css}
@media print{body{background:white;padding:0}.cb-cover,.cb-page{break-after:page;box-shadow:none!important;max-width:100%!important}.cb-panel{break-inside:avoid}}
</style></head><body>${markup}</body></html>`;
}

/** Export is deliberately deferred: neither the renderer nor server markup code loads at startup. */
export async function exportComicHtml(comic: ComicBook): Promise<string> {
  const book = validateComic(comic);
  const [{ renderToStaticMarkup }, { createElement }, { ComicBookDocument }, { default: css }] = await Promise.all([
    import('react-dom/server'),
    import('react'),
    import('../components/comic-book'),
    import('../components/comic-book.css?inline'),
  ]);
  return comicHtmlDocument(book.title, renderToStaticMarkup(createElement(ComicBookDocument, { book })), css);
}
