import { memo, useId, useMemo, useState, type ReactElement } from 'react';
import { STATIC_ART, rng, worldSignature, type StaticArtKey } from '../lib/art';

function ridge(r: () => number, base: number, amp: number, w = 400, h = 300) {
  const steps = 14;
  const f1 = 1 + r() * 2.5, f2 = 3 + r() * 5, ph = r() * 6;
  let d = `M0 ${h} L0 ${base}`;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * w;
    const y = base - Math.abs(Math.sin((i / steps) * Math.PI * f1 + ph)) * amp - Math.sin((i / steps) * Math.PI * f2) * amp * 0.25;
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + ` L${w} ${h} Z`;
}

/** Seeded, original SVG landscape. Same seed, same world; different titles, different worlds. */
export const ProceduralWorld = memo(function ProceduralWorld({ seed, className = '', title }: { seed: string; className?: string; title?: string }) {
  const uid = useId().replace(/:/g, '');
  const { palette: p, biome, h } = useMemo(() => worldSignature(seed), [seed]);
  const r = rng(h);
  const sunX = 60 + r() * 280, sunY = 50 + r() * 60, sunR = 14 + r() * 26;
  const stars = Array.from({ length: 26 }, () => [r() * 400, r() * 150, r() * 1.1 + 0.2] as const);
  const doorX = 70 + r() * 260;
  const els: ReactElement[] = [];

  if (biome === 'drowned city') {
    for (let i = 0; i < 11; i++) {
      const w = 14 + r() * 26, x = r() * 380, top = 120 + r() * 80;
      els.push(<rect key={`t${i}`} x={x} y={top} width={w} height={220 - top} fill={i % 2 ? p.mid : p.far} />);
      for (let k = 0; k < 4; k++) if (r() > 0.45) els.push(<rect key={`w${i}${k}`} x={x + 3 + r() * (w - 8)} y={top + 6 + k * 12} width="3" height="5" fill={p.light} opacity={0.75} />);
    }
    els.push(<rect key="sea" x="0" y="215" width="400" height="85" fill={p.near} opacity={0.92} />);
    for (let i = 0; i < 9; i++) els.push(<rect key={`ref${i}`} x={r() * 380} y={222 + i * 8} width={20 + r() * 60} height="1.2" fill={p.glow} opacity={0.35} />);
  } else {
    els.push(<path key="r1" d={ridge(r, 175, 55)} fill={p.far} opacity={0.85} />);
    els.push(<path key="r2" d={ridge(r, 215, 45)} fill={p.mid} />);
  }

  if (biome === 'floating isles') {
    for (let i = 0; i < 4; i++) {
      const x = 30 + r() * 320, y = 70 + r() * 90, w = 30 + r() * 60;
      els.push(<g key={`i${i}`}><ellipse cx={x} cy={y} rx={w / 2} ry={5} fill={p.far} /><path d={`M${x - w / 2} ${y} L${x} ${y + w * 0.7} L${x + w / 2} ${y} Z`} fill={p.mid} /><circle cx={x - w / 6} cy={y - 5} r={w / 7} fill={p.near} opacity={0.8} /></g>);
    }
  }
  if (biome === 'arches') {
    for (let i = 0; i < 4; i++) {
      const x = r() * 340, w = 30 + r() * 50, top = 120 + r() * 60;
      els.push(<path key={`a${i}`} d={`M${x} 260 L${x} ${top} L${x + w} ${top} L${x + w} 260 L${x + w * 0.78} 260 L${x + w * 0.78} ${top + w * 0.5} A${w * 0.28} ${w * 0.28} 0 0 0 ${x + w * 0.22} ${top + w * 0.5} L${x + w * 0.22} 260 Z`} fill={p.mid} />);
    }
  }
  if (biome === 'canopy') {
    for (let i = 0; i < 16; i++) {
      const x = r() * 400, y = 190 + r() * 40, s = 10 + r() * 22;
      els.push(<g key={`c${i}`}><rect x={x - 1} y={y} width="2.5" height={60} fill={p.near} /><circle cx={x} cy={y} r={s} fill={i % 3 ? p.mid : p.far} /></g>);
      if (r() > 0.6) els.push(<circle key={`l${i}`} cx={x + s * 0.4} cy={y + s * 0.2} r="1.8" fill={p.glow} />);
    }
  }
  if (biome === 'crystal spires') {
    for (let i = 0; i < 9; i++) {
      const x = r() * 390, w = 8 + r() * 16, top = 90 + r() * 110;
      els.push(<path key={`s${i}`} d={`M${x} 260 L${x + w / 2} ${top} L${x + w} 260 Z`} fill={i % 2 ? p.far : p.glow} opacity={i % 2 ? 0.9 : 0.55} />);
    }
  }
  if (biome !== 'drowned city') els.push(<path key="r3" d={ridge(r, 255, 30)} fill={p.near} />);

  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={title ? `Procedural illustration of ${title}` : 'Procedural illustration'}>
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} /><stop offset="0.6" stopColor={p.sky[1]} /><stop offset="1" stopColor={p.sky[2]} />
        </linearGradient>
        <radialGradient id={`sun${uid}`}><stop offset="0" stopColor={p.light} /><stop offset="0.35" stopColor={p.glow} stopOpacity="0.6" /><stop offset="1" stopColor={p.glow} stopOpacity="0" /></radialGradient>
        <radialGradient id={`door${uid}`} cx="0.5" cy="0.7"><stop offset="0" stopColor={p.light} /><stop offset="1" stopColor={p.glow} /></radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#sky${uid})`} />
      {stars.map(([x, y, s], i) => <circle key={i} cx={x} cy={y} r={s} fill={p.light} opacity={0.55} />)}
      <circle cx={sunX} cy={sunY} r={sunR * 3} fill={`url(#sun${uid})`} />
      <circle cx={sunX} cy={sunY} r={sunR} fill={p.light} opacity={0.9} />
      {els}
      <g transform={`translate(${doorX} 232)`}>
        <ellipse cx="7" cy="20" rx="22" ry="4" fill={p.glow} opacity="0.35" />
        <path d="M0 20 V6 A7 7 0 0 1 14 6 V20 Z" fill={`url(#door${uid})`} />
      </g>
    </svg>
  );
});

export type ArtKind = 'ai' | 'static' | 'procedural';
const KIND_LABEL: Record<ArtKind, string> = { ai: 'Saved image for this world', static: 'Original plate · static artwork', procedural: 'Procedural illustration' };

/** Shows a real image if one is ready, otherwise the seeded procedural world. Never a broken placeholder. */
export function WorldArt({ seed, title, src, kind = src ? 'ai' : 'procedural', className = '', imgClassName = '', showLabel = false, alt }: {
  seed: string; title?: string; src?: string | null; kind?: ArtKind; className?: string; imgClassName?: string; showLabel?: boolean; alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  const useImg = !!src && !failed;
  const effective: ArtKind = useImg ? kind : 'procedural';
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {useImg ? (
        <img src={src!} alt={alt ?? (title ? `Artwork for ${title}` : 'Artwork')} loading="lazy" decoding="async" onError={() => setFailed(true)} className={`h-full w-full object-cover ${imgClassName}`} />
      ) : (
        <ProceduralWorld seed={seed} title={title} className={`h-full w-full ${imgClassName}`} />
      )}
      {showLabel && <span className="plate-label absolute left-2 bottom-2 z-[2]" data-testid="text-art-kind">{KIND_LABEL[effective]}</span>}
    </div>
  );
}

export function StaticPlate({ k, className = '', imgClassName = '', showLabel = true }: { k: StaticArtKey; className?: string; imgClassName?: string; showLabel?: boolean }) {
  const a = STATIC_ART[k];
  return <WorldArt seed={`plate-${k}`} title={a.title} src={a.url} kind="static" className={className} imgClassName={imgClassName} showLabel={showLabel} alt={`${a.title}, original static artwork`} />;
}
