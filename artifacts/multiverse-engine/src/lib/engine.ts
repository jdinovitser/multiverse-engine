import { useEffect } from 'react';
export * from '../../../../packages/possibility-engine';
export { Door } from '../../../../packages/door-experience';
export type { DoorTheme } from '../../../../packages/door-experience';
import type { Possibility } from '../../../../packages/possibility-engine';

export const CATEGORIES = [
  { key: 'dailyLife', label: 'Daily life', field: 'dailyLife' },
  { key: 'society', label: 'Society', field: 'society' },
  { key: 'politics', label: 'Politics', field: 'society' },
  { key: 'technology', label: 'Technology', field: 'technology' },
  { key: 'science', label: 'Science', field: 'technology' },
  { key: 'culture', label: 'Culture', field: 'culture' },
  { key: 'economy', label: 'Economy', field: 'economy' },
  { key: 'relationships', label: 'Relationships', field: 'relationships' },
  { key: 'environment', label: 'Environment', field: 'environment' },
  { key: 'consequences', label: 'Unexpected consequences', field: 'twist' },
] as const;
export type CategoryKey = (typeof CATEGORIES)[number]['key'];

export const LAB_OPERATIONS = [
  'Mutate it',
  'Make it stranger',
  'Make it practical',
  'Add a twist',
  'Change the world',
  'Add a character',
  'Flip the idea',
  'Surprise me',
];

export const WEIRD_LEVELS = [
  { level: 1 as const, name: 'Slightly strange', note: 'Plausible, slightly tilted' },
  { level: 2 as const, name: 'Delightfully weird', note: 'Rules start bending' },
  { level: 3 as const, name: 'Completely unhinged', note: 'Physics optional' },
];

export function levelName(l: number) {
  return WEIRD_LEVELS.find((w) => w.level === l)?.name ?? 'Slightly strange';
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

function wrap(text: string, max: number, lines: number) {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max) {
      out.push(cur.trim());
      cur = w;
      if (out.length === lines) break;
    } else cur += ' ' + w;
  }
  if (out.length < lines && cur.trim()) out.push(cur.trim());
  if (out.length === lines && words.join(' ').length > out.join(' ').length) out[lines - 1] += '...';
  return out;
}

const TONE: Record<string, string> = { amber: '#ffcf5c', teal: '#3fd6c2', violet: '#c79bff' };

export function conceptSvg(p: Possibility) {
  const tone = TONE[p.theme] ?? TONE.amber;
  const isWeird = p.mode === 'make-it-weird';
  const bg = isWeird ? '#f6eedc' : '#16102a';
  const fg = isWeird ? '#1d1733' : '#f6ead4';
  const title = wrap(p.title, 28, 2);
  const input = wrap(`"${p.originalInput}"`, 52, 2);
  const twist = wrap(p.twist, 52, 4);
  const desc = wrap(p.description, 56, 4);
  let y = 0;
  const t = (lines: string[], x: number, start: number, lh: number, attrs: string) =>
    lines.map((l, i) => { y = start + i * lh; return `<text x="${x}" y="${y}" ${attrs}>${esc(l)}</text>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
<rect width="800" height="1000" fill="${bg}"/>
<rect x="24" y="24" width="752" height="952" fill="none" stroke="${tone}" stroke-width="2"/>
<text x="60" y="90" font-family="monospace" font-size="16" letter-spacing="5" fill="${tone}">MULTIVERSE ENGINE</text>
<text x="740" y="90" text-anchor="end" font-family="monospace" font-size="14" letter-spacing="3" fill="${fg}" opacity="0.7">${isWeird ? 'MAKE IT WEIRD / LEVEL ' + p.weirdness + ' ' + levelName(p.weirdness).toUpperCase() : 'WHAT IF?'}</text>
<g transform="translate(560 130)"><path d="M14 180 V60 A46 46 0 0 1 106 60 V180 Z" fill="${tone}"/><path d="M14 180 V60 A46 46 0 0 1 106 60 V180 Z" fill="${isWeird ? '#f7efe0' : '#231a3a'}" stroke="${fg}" stroke-width="2" transform="skewY(8) scale(0.55 1) translate(10 -8)"/></g>
${t(title, 60, 200, 54, `font-family="Georgia, serif" font-size="46" font-style="italic" fill="${fg}"`)}
${t(input, 60, y + 60, 26, `font-family="monospace" font-size="17" fill="${fg}" opacity="0.75"`)}
${t(desc, 60, y + 70, 30, `font-family="Georgia, serif" font-size="21" fill="${fg}"`)}
<text x="60" y="${y + 80}" font-family="monospace" font-size="14" letter-spacing="4" fill="${tone}">THE TWIST</text>
${t(twist, 60, y + 120, 32, `font-family="Georgia, serif" font-size="23" font-style="italic" fill="${fg}"`)}
<line x1="60" y1="900" x2="740" y2="900" stroke="${fg}" opacity="0.3"/>
<text x="60" y="940" font-family="monospace" font-size="13" fill="${fg}" opacity="0.7">seed ${p.seed} · diversity ${p.score.diversity} · surprise ${p.score.surprise} · ${esc(p.operation)}</text>
</svg>`;
}

export function downloadSvg(p: Possibility) {
  const blob = new Blob([conceptSvg(p)], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `multiverse-${p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.svg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function timeAgo(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 1000;
  if (d < 60) return 'just now';
  if (d < 3600) return `${Math.floor(d / 60)}m ago`;
  if (d < 86400) return `${Math.floor(d / 3600)}h ago`;
  return new Date(iso).toLocaleDateString();
}

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | Possibility Engine`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
