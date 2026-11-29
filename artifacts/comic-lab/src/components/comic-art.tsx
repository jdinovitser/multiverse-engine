import { useId, type ReactNode } from 'react';
import type { ArtStyle, ComicBook, ComicCharacter, ComicPanel } from '../lib/comic-models';

/* Original vector illustration system. Each saved character becomes a reusable
   figure reference (silhouette, hair, colors, accessory); each art style changes
   palette, ink weight, texture, lighting and framing. Pure render: no browser globals. */

type Actor = ComicPanel['actors'][number];
interface StyleSpec { ink: string; w: number; texture: 'halftone' | 'grain' | 'screentone' | 'scan' | 'sparkle' | 'none'; light: string; lightOpacity: number; mono: boolean; }
export const STYLE_SPEC: Record<ArtStyle, StyleSpec> = {
  classic: { ink: '#1b1226', w: 3.4, texture: 'halftone', light: '#fff3c4', lightOpacity: .35, mono: false },
  graphic: { ink: '#1d1a22', w: 2.2, texture: 'grain', light: '#ffd9a8', lightOpacity: .28, mono: false },
  whimsy: { ink: '#5a4a6b', w: 1.8, texture: 'grain', light: '#fffbe9', lightOpacity: .45, mono: false },
  cartoon: { ink: '#22162e', w: 4.2, texture: 'none', light: '#ffffff', lightOpacity: .25, mono: false },
  manga: { ink: '#111014', w: 2.4, texture: 'screentone', light: '#ffffff', lightOpacity: .4, mono: true },
  noir: { ink: '#0a090c', w: 3, texture: 'grain', light: '#f2efe6', lightOpacity: .6, mono: true },
  fantasy: { ink: '#2a1838', w: 2.4, texture: 'sparkle', light: '#ffe6a0', lightOpacity: .45, mono: false },
  scifi: { ink: '#0b0f24', w: 2, texture: 'scan', light: '#5ff6ff', lightOpacity: .3, mono: false },
};

/* ---------- color treatment ---------- */
function toHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16); const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
}
const hsl = (h: number, s: number, l: number) => `hsl(${Math.round(h)} ${Math.max(0, Math.min(100, s)).toFixed(0)}% ${Math.max(0, Math.min(100, l)).toFixed(0)}%)`;
export function tint(hex: string, style: ArtStyle, shade = 0): string {
  const [h, s, l] = toHsl(/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#888888');
  const L = l + shade;
  switch (style) {
    case 'manga': return hsl(0, 0, L > 55 ? 96 : L > 35 ? 62 : 22);
    case 'noir': return hsl(240, 6, L * .55 + 6);
    case 'whimsy': return hsl(h, s * .55, L * .45 + 50);
    case 'graphic': return hsl(h, s * .45, L * .8 + 4);
    case 'cartoon': return hsl(h, Math.min(95, s * 1.25 + 10), L * .7 + 22);
    case 'fantasy': return hsl(h + 8, Math.min(90, s * 1.1 + 12), L * .85);
    case 'scifi': return hsl((h + 40) % 360, Math.min(100, s + 30), L * .7 + 8);
    default: return hsl(h, Math.min(100, s * 1.15 + 8), L);
  }
}

/* ---------- deterministic variation ---------- */
export function hashOf(text: string): number { let h = 2166136261; for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

const SCENES: Record<string, { sky: [string, string]; ground: string; mid: string; accent: string }> = {
  city: { sky: ['#3d5bd9', '#f3a35b'], ground: '#4b4256', mid: '#2d2a4a', accent: '#ffd25e' },
  forest: { sky: ['#5fa7a0', '#e9e2a6'], ground: '#3f6b3a', mid: '#25503a', accent: '#f2c14e' },
  library: { sky: ['#6b3f2e', '#b9774a'], ground: '#4a2c22', mid: '#7a3b2c', accent: '#e7c06a' },
  laboratory: { sky: ['#2f6e7c', '#b6e4de'], ground: '#3a4752', mid: '#1f3a48', accent: '#9cff6b' },
  space: { sky: ['#0c0b2a', '#3a1d5c'], ground: '#5a5376', mid: '#29245a', accent: '#ff8a3d' },
  castle: { sky: ['#5a3f8c', '#f19a6b'], ground: '#5b5244', mid: '#6d6680', accent: '#ffcf70' },
  street: { sky: ['#e0794c', '#f6d38b'], ground: '#3b3a46', mid: '#7a4b5c', accent: '#ffe27a' },
  interior: { sky: ['#a46a5e', '#e8c39c'], ground: '#6b4a3b', mid: '#c48a6a', accent: '#5cc2d6' },
};

function Background({ kind, W, H, horizon, style, seed, skyId }: { kind: string; W: number; H: number; horizon: number; style: ArtStyle; seed: number; skyId: string }) {
  const p = SCENES[kind] ?? SCENES.interior; const t = (c: string, s = 0) => tint(c, style, s);
  const ink = STYLE_SPEC[style].ink; const iw = STYLE_SPEC[style].w * .45; const out: ReactNode[] = [];
  const r = (i: number) => ((seed >> (i % 24)) & 7) / 7;
  if (kind === 'city' || kind === 'street') {
    for (let i = 0; i < 9; i++) { const bw = W / 8 + r(i) * 18, bh = 50 + r(i + 3) * (H * .35), x = i * W / 8 - 12;
      out.push(<rect key={`b${i}`} x={x} y={horizon - bh} width={bw} height={bh} fill={t(p.mid, (i % 3) * 6)} stroke={ink} strokeWidth={iw} />);
      for (let j = 0; j < 4; j++) out.push(<rect key={`w${i}-${j}`} x={x + 8 + (j % 2) * (bw / 2 - 4)} y={horizon - bh + 12 + Math.floor(j / 2) * 22} width={7} height={10} fill={t(p.accent, (i + j) % 2 ? 0 : -25)} />); }
    if (kind === 'street') { out.push(<polygon key="road" points={`${W * .35},${horizon} ${W * .65},${horizon} ${W},${H} 0,${H}`} fill={t(p.ground, -6)} />,
      <line key="lane" x1={W / 2} y1={horizon} x2={W / 2} y2={H} stroke={t(p.accent)} strokeWidth={4} strokeDasharray="14 12" />,
      <g key="lamp" stroke={ink} strokeWidth={iw * 2}><line x1={W * .1} y1={horizon + 20} x2={W * .1} y2={horizon - 90} /><circle cx={W * .1 + 10} cy={horizon - 90} r={7} fill={t(p.accent)} /></g>); }
  } else if (kind === 'forest') {
    for (let i = 0; i < 8; i++) { const x = i * W / 7 - 10 + r(i) * 14, h = 90 + r(i + 5) * 70;
      out.push(<g key={`t${i}`}><rect x={x - 5} y={horizon - 30} width={10} height={34} fill={t('#5b3a24')} stroke={ink} strokeWidth={iw} />
        <polygon points={`${x},${horizon - h} ${x - 34},${horizon - 26} ${x + 34},${horizon - 26}`} fill={t(p.mid, (i % 2) * 8)} stroke={ink} strokeWidth={iw} /></g>); }
  } else if (kind === 'library') {
    for (let s = 0; s < 4; s++) { const y = 18 + s * (horizon - 20) / 4; out.push(<rect key={`s${s}`} x={0} y={y + (horizon - 20) / 4 - 6} width={W} height={6} fill={t('#3a2018')} />);
      for (let b = 0; b < 22; b++) { const bh = 24 + ((seed >> ((b + s) % 20)) & 7) * 2; out.push(<rect key={`k${s}-${b}`} x={b * W / 22 + 1} y={y + (horizon - 20) / 4 - 6 - bh} width={W / 22 - 3} height={bh} fill={t(['#a2402e', '#2f5d8a', '#c9a44a', '#3e7a4f', '#6a3f7a'][(b + s) % 5])} stroke={ink} strokeWidth={iw * .6} />); } }
  } else if (kind === 'laboratory') {
    out.push(<rect key="bench" x={0} y={horizon - 24} width={W} height={24} fill={t('#6d7a86')} stroke={ink} strokeWidth={iw} />);
    for (let i = 0; i < 5; i++) { const x = 30 + i * W / 5; out.push(<g key={`f${i}`} stroke={ink} strokeWidth={iw}><path d={`M${x - 6} ${horizon - 70}h12v18l14 26h-40l14-26z`} fill={t(p.accent, i % 2 ? 10 : -10)} opacity={.9} /><rect x={x - 7} y={horizon - 76} width={14} height={6} fill={t('#dde')} /></g>); }
    out.push(<path key="pipe" d={`M0 40H${W * .7}V${horizon - 80}`} fill="none" stroke={t('#9aa8b4')} strokeWidth={9} />);
  } else if (kind === 'space') {
    for (let i = 0; i < 40; i++) out.push(<circle key={`st${i}`} cx={(hashOf(`${seed}x${i}`) % W)} cy={(hashOf(`${seed}y${i}`) % Math.round(horizon))} r={i % 7 ? 1.1 : 2.2} fill="#fff8e0" />);
    out.push(<circle key="planet" cx={W * .78} cy={H * .22} r={H * .14} fill={t(p.accent)} stroke={ink} strokeWidth={iw * 1.5} />,
      <ellipse key="ring" cx={W * .78} cy={H * .22} rx={H * .24} ry={H * .04} fill="none" stroke={t('#ffd6a0')} strokeWidth={3} />);
  } else if (kind === 'castle') {
    const towers = [W * .12, W * .5, W * .86];
    out.push(<rect key="wall" x={W * .08} y={horizon - 70} width={W * .84} height={70} fill={t(p.mid)} stroke={ink} strokeWidth={iw} />);
    towers.forEach((x, i) => out.push(<g key={`tw${i}`} stroke={ink} strokeWidth={iw} fill={t(p.mid, 8)}><rect x={x - 22} y={horizon - 150 + i % 2 * 20} width={44} height={150 - i % 2 * 20} />
      <polygon points={`${x - 28},${horizon - 150 + i % 2 * 20} ${x},${horizon - 200 + i % 2 * 20} ${x + 28},${horizon - 150 + i % 2 * 20}`} fill={t('#8c2f4a')} /><rect x={x - 5} y={horizon - 120} width={10} height={16} fill={t(p.accent)} /></g>));
  } else {
    out.push(<rect key="wall" x={0} y={0} width={W} height={horizon} fill={t(p.mid)} />,
      <g key="win" stroke={ink} strokeWidth={iw * 1.4}><rect x={W * .62} y={H * .12} width={W * .24} height={H * .3} fill={t(p.accent, 10)} /><line x1={W * .74} y1={H * .12} x2={W * .74} y2={H * .42} /></g>,
      <rect key="frame" x={W * .14} y={H * .16} width={W * .16} height={H * .18} fill={t('#e8d9b0')} stroke={ink} strokeWidth={iw * 1.4} />);
    for (let i = 0; i < 8; i++) out.push(<line key={`fl${i}`} x1={i * W / 7} y1={horizon} x2={i * W / 7 - 40 + i * 12} y2={H} stroke={ink} strokeWidth={iw * .5} opacity={.4} />);
  }
  return <g>{kind !== 'interior' && kind !== 'library' && <rect width={W} height={horizon} fill={`url(#${skyId})`} />}{kind === 'library' && <rect width={W} height={horizon} fill={t(p.sky[0])} />}
    <rect y={horizon} width={W} height={H - horizon} fill={t(p.ground)} />{out}<line x1={0} y1={horizon} x2={W} y2={horizon} stroke={ink} strokeWidth={iw} /></g>;
}

/* ---------- character figure (feet at 0,0; ~150 units tall, facing right) ---------- */
const ARMS: Record<string, [string, string]> = {
  stand: ['M-13 -108 L-18 -78', 'M13 -108 L18 -78'], walk: ['M-13 -108 L-24 -82', 'M13 -108 L22 -84'],
  run: ['M-13 -108 L-28 -96 L-36 -110', 'M13 -108 L26 -100 L36 -88'], reach: ['M-13 -108 L-20 -80', 'M13 -108 L32 -130 L44 -146'],
  point: ['M-13 -108 L-18 -80', 'M13 -108 L54 -112'], guard: ['M-13 -108 L4 -96 L14 -118', 'M13 -108 L28 -98 L30 -122'],
};
const LEGS: Record<string, [string, string]> = {
  stand: ['M-7 -70 L-9 0', 'M7 -70 L9 0'], walk: ['M-7 -70 L-18 0', 'M7 -70 L16 0'], run: ['M-7 -70 L-30 -6', 'M7 -70 L20 -34 L36 -10'],
  reach: ['M-7 -70 L-12 0', 'M7 -70 L14 0'], point: ['M-7 -70 L-10 0', 'M7 -70 L18 0'], guard: ['M-7 -70 L-20 0', 'M7 -70 L20 0'],
};
function Face({ expr, ink, y = -132, robot }: { expr: string; ink: string; y?: number; robot?: boolean }) {
  const e = { stroke: ink, strokeWidth: 1.8, fill: 'none', strokeLinecap: 'round' as const };
  const eyes = expr === 'surprised' ? <><circle cx={-5} cy={y - 2} r={3.2} fill="#fff" stroke={ink} strokeWidth={1.4} /><circle cx={7} cy={y - 2} r={3.2} fill="#fff" stroke={ink} strokeWidth={1.4} /><circle cx={-5} cy={y - 2} r={1.2} fill={ink} /><circle cx={7} cy={y - 2} r={1.2} fill={ink} /></>
    : expr === 'happy' ? <><path d={`M-8 ${y - 1}q3 -4 6 0`} {...e} /><path d={`M4 ${y - 1}q3 -4 6 0`} {...e} /></>
    : <><circle cx={-5} cy={y - 2} r={robot ? 2.6 : 1.9} fill={robot ? '#7ff' : ink} /><circle cx={7} cy={y - 2} r={robot ? 2.6 : 1.9} fill={robot ? '#7ff' : ink} /></>;
  const brows: Record<string, string> = { angry: `M-9 ${y - 9}l7 3M11 ${y - 9}l-7 3`, worried: `M-9 ${y - 6}l7 -3M11 ${y - 6}l-7 -3`, determined: `M-9 ${y - 8}h7M4 ${y - 8}h7`, surprised: `M-9 ${y - 10}q4 -3 7 0M4 ${y - 10}q4 -3 7 0` };
  const mouth: Record<string, string> = { happy: `M-5 ${y + 6}q6 6 12 0`, worried: `M-3 ${y + 8}q4 -3 8 0`, angry: `M-5 ${y + 9}q6 -5 12 0`, determined: `M-4 ${y + 7}h10`, neutral: `M-3 ${y + 7}h7` };
  return <g>{eyes}{brows[expr] && <path d={brows[expr]} {...e} />}{expr === 'surprised' ? <ellipse cx={1} cy={y + 8} rx={3} ry={4} fill={ink} /> : <path d={mouth[expr] ?? mouth.neutral} {...e} />}</g>;
}

export function Figure({ char, actor, style, x, y, scale, flip }: { char: ComicCharacter; actor: Actor; style: ArtStyle; x: number; y: number; scale: number; flip: boolean }) {
  const s = STYLE_SPEC[style]; const ink = s.ink; const w = s.w / Math.max(.8, scale * .7);
  const skin = tint(char.skinColor, style), hair = tint(char.hairColor, style), suit = tint(char.costumeColor, style), acc = tint(char.accentColor, style), suitDark = tint(char.costumeColor, style, -14);
  const [aB, aF] = ARMS[actor.action] ?? ARMS.stand; const [lB, lF] = LEGS[actor.action] ?? LEGS.stand;
  const lean = actor.action === 'run' ? 10 : actor.action === 'walk' ? 3 : 0;
  const line = { stroke: ink, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const limb = (d: string, c: string, k: string) => <g key={k}><path d={d} fill="none" {...line} strokeWidth={w + 8} stroke={ink} /><path d={d} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g>;
  const sil = char.silhouette; const headY = sil === 'monster' ? -128 : -132; const hr = sil === 'monster' ? 19 : 16;
  const body = sil === 'robot' ? <rect x={-17} y={-114} width={34} height={46} rx={4} fill={suit} {...line} />
    : sil === 'monster' ? <path d="M-24 -110 Q-34 -84 -20 -66 H20 Q34 -84 24 -110 Q0 -122 -24 -110Z" fill={suit} {...line} />
    : sil === 'spirit' ? <path d="M-15 -112 Q-22 -60 -8 -30 Q0 -8 14 -2 Q4 -30 16 -70 Q18 -100 15 -112 Q0 -120 -15 -112Z" fill={suit} opacity={.88} {...line} />
    : <path d="M-15 -114 Q-18 -90 -12 -68 H12 Q18 -90 15 -114 Q0 -120 -15 -114Z" fill={suit} {...line} />;
  const head = sil === 'robot' ? <rect x={-15} y={headY - 15} width={30} height={28} rx={5} fill={tint('#b8c2cc', style)} {...line} /> : <circle cx={0} cy={headY} r={hr} fill={sil === 'spirit' ? tint(char.skinColor, style, 12) : skin} {...line} />;
  const hairShape = sil === 'robot' || char.hairStyle === 'bald' ? null
    : char.hairStyle === 'long' ? <path d={`M-17 ${headY + 2} Q-20 ${headY - 22} 0 ${headY - 19} Q20 ${headY - 22} 17 ${headY + 2} L19 ${headY + 26} L10 ${headY + 22} L10 ${headY - 8} Q0 ${headY - 13} -10 ${headY - 8} L-10 ${headY + 22} L-19 ${headY + 26}Z`} fill={hair} {...line} />
    : char.hairStyle === 'wavy' ? <path d={`M-17 ${headY - 2} q-2 -10 6 -14 q4 -8 11 -4 q7 -6 12 2 q8 2 5 14 q-5 -6 -9 -4 q-4 -5 -9 -1 q-5 -5 -9 0 q-4 -2 -7 7z`} fill={hair} {...line} />
    : <path d={`M-16 ${headY - 3} Q-14 ${headY - 20} 0 ${headY - 18} Q15 ${headY - 19} 16 ${headY - 4} Q6 ${headY - 11} -16 ${headY - 3}Z`} fill={hair} {...line} />;
  const accessory: Record<string, ReactNode> = {
    cape: <path d="M-15 -112 Q-34 -60 -30 -24 L-4 -40 L8 -112Z" fill={acc} {...line} />,
    hat: <g><rect x={-20} y={headY - 18} width={40} height={5} rx={2} fill={acc} {...line} /><rect x={-11} y={headY - 34} width={22} height={17} rx={2} fill={acc} {...line} /></g>,
    glasses: <g fill="none" {...line} strokeWidth={w * .8}><circle cx={-5} cy={headY - 2} r={5} /><circle cx={8} cy={headY - 2} r={5} /><path d={`M0 ${headY - 2}h3`} /></g>,
    horns: <g fill={acc} {...line}><path d={`M-10 ${headY - 12} L-16 ${headY - 30} L-3 ${headY - 15}Z`} /><path d={`M10 ${headY - 12} L16 ${headY - 30} L3 ${headY - 15}Z`} /></g>,
    scarf: <g fill={acc} {...line}><rect x={-14} y={headY + 12} width={28} height={8} rx={3} /><path d={`M-10 ${headY + 18} l-16 22 l8 3 l12 -20z`} /></g>,
    none: null,
  };
  const behind = char.accessory === 'cape'; const fl = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * fl} ${scale})`} data-character={char.id}>
      <ellipse cx={0} cy={2} rx={26} ry={5} fill={ink} opacity={.25} />
      <g transform={`rotate(${lean} 0 -70)`}>
        {behind && accessory.cape}
        {sil !== 'spirit' && limb(lB, suitDark, 'lb')}{limb(aB, sil === 'robot' ? tint('#9aa6b2', style) : suitDark, 'ab')}
        {sil !== 'spirit' && limb(lF, suit, 'lf')}
        {body}
        <path d="M-12 -72 H12" stroke={acc} strokeWidth={5} />
        {sil === 'robot' && <g {...line}><line x1={0} y1={headY - 15} x2={0} y2={headY - 26} /><circle cx={0} cy={headY - 28} r={3} fill={acc} /></g>}
        {sil === 'monster' && char.accessory !== 'horns' && <g fill={acc} {...line}><path d={`M-12 ${headY - 14} l-4 -12 l9 8z`} /><path d={`M12 ${headY - 14} l4 -12 l-9 8z`} /></g>}
        {head}{hairShape}
        <Face expr={actor.expression} ink={ink} y={headY} robot={sil === 'robot'} />
        {!behind && accessory[char.accessory]}
        {limb(aF, sil === 'robot' ? tint('#9aa6b2', style) : suit, 'af')}
      </g>
    </g>
  );
}

function Prop({ kind, x, y, s, style }: { kind: string; x: number; y: number; s: number; style: ArtStyle }) {
  const ink = STYLE_SPEC[style].ink; const t = (c: string) => tint(c, style); const L = { stroke: ink, strokeWidth: 2 };
  const art: Record<string, ReactNode> = {
    jar: <g {...L}><rect x={-12} y={-30} width={24} height={30} rx={6} fill={t('#9fd8ff')} opacity={.85} /><rect x={-13} y={-36} width={26} height={7} fill={t('#c9894a')} /><circle cx={0} cy={-14} r={5} fill={t('#ffe36e')} /></g>,
    book: <g {...L}><path d="M-22 -4 L0 -10 L22 -4 L22 -28 L0 -34 L-22 -28Z" fill={t('#f3e7c8')} /><line x1={0} y1={-10} x2={0} y2={-34} /></g>,
    clock: <g {...L}><circle cx={0} cy={-20} r={18} fill={t('#f1d27a')} /><path d="M0 -20 V-32 M0 -20 H9" fill="none" /></g>,
    key: <g {...L} fill={t('#e7b93c')}><circle cx={-12} cy={-16} r={8} /><rect x={-4} y={-19} width={26} height={6} /><rect x={16} y={-13} width={4} height={8} /></g>,
    crystal: <g {...L}><polygon points="0,-44 13,-22 0,0 -13,-22" fill={t('#8be8ff')} /><line x1={0} y1={-44} x2={0} y2={0} opacity={.5} /></g>,
    portal: <g {...L}><ellipse cx={0} cy={-55} rx={30} ry={55} fill={t('#6d3ad6')} /><ellipse cx={0} cy={-55} rx={18} ry={40} fill={t('#ff9b4a')} opacity={.8} /></g>,
    map: <g {...L}><path d="M-24 -30 L-8 -34 L8 -28 L24 -32 V0 L8 4 L-8 -2 L-24 2Z" fill={t('#ecd9a6')} /><path d="M-16 -18 q10 -8 20 2 t14 -4" fill="none" stroke={t('#c0392b')} strokeDasharray="3 3" /></g>,
  };
  return art[kind] ? <g transform={`translate(${x} ${y}) scale(${s})`}>{art[kind]}</g> : null;
}

function Texture({ style, W, H, uid }: { style: ArtStyle; W: number; H: number; uid: string }) {
  const tx = STYLE_SPEC[style].texture;
  if (tx === 'halftone') return <rect width={W} height={H} fill={`url(#${uid}-dots)`} opacity={.5} />;
  if (tx === 'screentone') return <rect width={W} height={H} fill={`url(#${uid}-tone)`} opacity={.55} />;
  if (tx === 'grain') return <rect width={W} height={H} filter={`url(#${uid}-grain)`} opacity={style === 'noir' ? .3 : .2} />;
  if (tx === 'scan') return <rect width={W} height={H} fill={`url(#${uid}-scan)`} opacity={.5} />;
  if (tx === 'sparkle') return <g fill="#fff6c8">{Array.from({ length: 14 }, (_, i) => <path key={i} transform={`translate(${(hashOf(uid + i) % W)} ${(hashOf(i + uid) % H)})`} d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2Z" opacity={.75} />)}</g>;
  return null;
}

/** Horizontal position (0..1) of each present actor, in actor order. Shared with balloon tails. */
export function actorFractions(panel: ComicPanel, castIds: string[], cover?: boolean): number[] {
  const known = new Set(castIds); const actors = panel.actors.filter(a => known.has(a.characterId)); const n = actors.length;
  const seed = hashOf(`${panel.id}:${panel.generation}`); const cam = cover ? 'wide' : panel.camera;
  const spread = cam === 'close-up' ? .72 : .64; const swap = seed % 3 === 0 && n > 1;
  return actors.map((_, i) => { const k = swap ? n - 1 - i : i; return .5 + (n > 1 ? (k / (n - 1) - .5) * spread : (seed % 2 ? -1 : 1) * .06); });
}

export interface ArtProps { book: Pick<ComicBook, 'cast' | 'artStyle'>; panel: ComicPanel; width?: number; height?: number; cover?: boolean; label?: string }
export function PanelArt({ book, panel, width = 400, height = 300, cover, label }: ArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, ''); const W = width, H = height; const style = book.artStyle; const spec = STYLE_SPEC[style];
  const seed = hashOf(`${panel.id}:${panel.generation}`);
  const cam = cover ? 'wide' : panel.camera;
  const horizon = cam === 'low-angle' ? H * .82 : cam === 'close-up' ? H * .6 : H * (.6 + (seed % 5) * .012);
  const scale = cam === 'close-up' ? H / 125 : cam === 'medium' ? H / 210 : cam === 'low-angle' ? H / 200 : cover ? H / 290 : H / 270;
  const ground = cam === 'close-up' ? H * .45 + 132 * scale : cam === 'medium' ? H + 40 * scale : cam === 'low-angle' ? H - 6 : H * (cover ? .9 : .92);
  const cast = new Map(book.cast.map(c => [c.id, c]));
  const actors = panel.actors.filter(a => cast.has(a.characterId)); const n = actors.length;
  const xs = actorFractions(panel, [...cast.keys()], cover).map(f => f * W);
  const lightX = W * (.2 + (seed % 7) / 10), lightY = H * .1;
  const sky = SCENES[panel.background] ?? SCENES.interior;
  const desc = label ?? `${panel.scene} ${actors.map(a => `${cast.get(a.characterId)!.name} looks ${a.expression}, ${a.action === 'stand' ? 'standing' : a.action + 'ing'}.`).join(' ')}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={desc} className="cb-svg" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={tint(sky.sky[0], style)} /><stop offset="1" stopColor={tint(sky.sky[1], style)} /></linearGradient>
        <radialGradient id={`${uid}-light`} cx={lightX / W} cy={lightY / H} r={style === 'noir' ? .55 : .8}><stop offset="0" stopColor={spec.light} stopOpacity={spec.lightOpacity} /><stop offset="1" stopColor={style === 'noir' ? '#000' : spec.light} stopOpacity={style === 'noir' ? .7 : 0} /></radialGradient>
        <pattern id={`${uid}-dots`} width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill={spec.ink} opacity=".35" /></pattern>
        <pattern id={`${uid}-tone`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.4" height="4" fill="#111" opacity=".5" /></pattern>
        <pattern id={`${uid}-scan`} width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#00e5ff" opacity=".25" /></pattern>
        <filter id={`${uid}-grain`}><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <Background kind={panel.background} W={W} H={H} horizon={horizon} style={style} seed={seed} skyId={`${uid}-sky`} />
      {style === 'manga' && panel.actors.some(a => a.action === 'run' || a.expression === 'surprised') && <g stroke="#111" strokeWidth=".9" opacity=".55">{Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return <line key={i} x1={W / 2 + Math.cos(a) * W * .75} y1={H / 2 + Math.sin(a) * H * .75} x2={W / 2 + Math.cos(a) * W * .38} y2={H / 2 + Math.sin(a) * H * .38} />; })}</g>}
      {panel.prop !== 'none' && <Prop kind={panel.prop} x={cam === 'close-up' ? W * .86 : W * (n > 1 ? .5 : .78)} y={cam === 'close-up' ? H * .95 : ground - 2} s={cam === 'close-up' ? 1.6 : Math.max(.8, scale * (cover ? 1.2 : .9))} style={style} />}
      {actors.map((a, i) => { const idx = i; return <Figure key={a.characterId} char={cast.get(a.characterId)!} actor={a} style={style} x={xs[idx]} y={ground + (cover ? (i % 2) * 8 : 0)} scale={scale * (cover && i === 0 ? 1.12 : 1)} flip={n > 1 ? xs[idx] > W / 2 : seed % 2 === 1} />; })}
      <rect width={W} height={H} fill={`url(#${uid}-light)`} style={{ mixBlendMode: style === 'noir' ? 'multiply' : 'screen' }} />
      <Texture style={style} W={W} H={H} uid={uid} />
      {style === 'fantasy' && <rect x={5} y={5} width={W - 10} height={H - 10} fill="none" stroke="#d9b45a" strokeWidth={2} strokeDasharray="10 4 2 4" />}
    </svg>
  );
}

/** Bust portrait used in cast credits and libraries. */
export function CharacterPortrait({ char, style, size = 72 }: { char: ComicCharacter; style: ArtStyle; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${char.name}: ${char.appearance || char.category}`} className="cb-portrait">
      <rect width="100" height="100" fill={tint(char.accentColor, style, 18)} />
      <Figure char={char} actor={{ characterId: char.id, expression: 'determined', action: 'stand' }} style={style} x={50} y={250} scale={1.4} flip={false} />
    </svg>
  );
}
