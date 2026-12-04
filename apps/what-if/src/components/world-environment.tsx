import type { ReactNode } from 'react';

/** Original, static SVG "world window" per authored portal profile. No remote assets, no motion. */
type Scene = { label: string; sky: [string, string]; art: ReactNode };

const C = { cyan: 'hsl(186 100% 56%)', purple: 'hsl(274 92% 68%)', green: 'hsl(108 100% 60%)', ink: 'hsl(210 40% 94%)', mid: 'hsl(230 48% 7%)', steel: 'hsl(226 12% 22%)', warm: 'hsl(36 100% 64%)' };
const ground = (fill = 'hsl(230 40% 11%)') => <path d="M0 250 Q200 230 400 244 T800 238 V300 H0Z" fill={fill} />;
const stars = (n = 40, seed = 7) => Array.from({ length: n }, (_, i) => {
  const x = (i * 197 + seed * 31) % 800, y = (i * 83 + seed * 17) % 170;
  return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 1.6 : 0.9} fill={C.ink} opacity={0.35 + (i % 4) * 0.15} />;
});

const SCENES: Record<string, Scene> = {
  'sky-ocean': { label: 'An ocean held suspended in the sky above dry land, with fish and boats visible inside the floating water', sky: ['hsl(210 60% 22%)', 'hsl(200 60% 40%)'], art: <>
    <path d="M60 40 Q400 -10 740 40 Q770 110 700 130 Q560 150 400 140 Q240 150 100 130 Q30 110 60 40Z" fill="hsl(195 90% 45% / .85)" stroke={C.cyan} strokeWidth="2" />
    <path d="M80 60 Q240 48 400 58 T720 56" stroke={C.ink} strokeOpacity=".5" strokeWidth="2" fill="none" />
    <path d="M90 90 Q250 80 410 92 T710 86" stroke={C.ink} strokeOpacity=".25" strokeWidth="2" fill="none" />
    {[[200, 100], [480, 80], [610, 112]].map(([x, y], i) => <path key={i} d={`M${x} ${y} q12 -8 24 0 q-12 8 -24 0z M${x + 24} ${y} l8 -6 v12z`} fill={C.warm} />)}
    <path d="M330 52 l40 0 l-6 10 h-28z M350 52 v-18 l14 12z" fill={C.ink} />
    {[150, 300, 520, 660].map((x, i) => <path key={x} d={`M${x} ${138 + i % 2 * 4} q-3 30 0 ${50 + i * 8}`} stroke={C.cyan} strokeOpacity=".6" strokeDasharray="3 7" strokeWidth="2" fill="none" />)}
    {ground('hsl(36 40% 22%)')}
    <path d="M0 262 Q200 254 400 262 T800 258" stroke="hsl(36 50% 40%)" strokeWidth="2" fill="none" />
    {[120, 420, 690].map((x) => <path key={x} d={`M${x} 250 l18 -26 l18 26z`} fill="hsl(36 30% 16%)" />)}
  </> },
  dinosaurs: { label: 'Long-necked dinosaurs walking between tall city towers at dusk', sky: ['hsl(270 50% 18%)', 'hsl(20 70% 45%)'], art: <>
    <circle cx="640" cy="160" r="46" fill={C.warm} opacity=".8" />
    {[[60, 90], [140, 130], [520, 70], [600, 120], [700, 100]].map(([x, h], i) => <rect key={i} x={x} y={250 - h} width="44" height={h} fill="hsl(230 40% 12%)" />)}
    <path d="M220 250 q10 -50 60 -52 q30 -2 50 -40 q14 -60 40 -70 q14 -2 10 10 q-20 10 -26 70 q-4 40 -20 60 q40 4 60 22 h-24 l-6 -12 l-6 12 h-20 l-4 -14 l-10 14z" fill="hsl(150 40% 14%)" />
    <path d="M410 250 q6 -30 40 -32 q18 0 30 -26 q8 -36 24 -40 q8 0 6 6 q-12 8 -16 42 q-2 24 -12 36 q24 2 36 14z" fill="hsl(150 40% 18%)" />
    {[100, 560, 620].map((x) => <rect key={x} x={x} y="180" width="6" height="8" fill={C.warm} />)}
    {ground()}
  </> },
  stars: { label: 'Stars connected by glowing lines of signal above a person listening on a hill', sky: ['hsl(240 60% 6%)', 'hsl(260 50% 20%)'], art: <>
    {stars(70, 3)}
    {[[120, 60, 260, 40], [260, 40, 380, 90], [380, 90, 560, 50], [560, 50, 690, 100]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={C.cyan} strokeOpacity=".6" strokeDasharray="4 6" />)}
    {[[120, 60], [260, 40], [380, 90], [560, 50], [690, 100]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="10" fill={C.cyan} opacity=".15" /><circle cx={x} cy={y} r="3.5" fill={C.ink} /></g>)}
    {[0, 1, 2].map((i) => <path key={i} d={`M${385 - i * 14} ${200 - i * 14} a${20 + i * 14} ${20 + i * 14} 0 0 1 ${30 + i * 28} 0`} stroke={C.purple} strokeOpacity={0.7 - i * 0.2} strokeWidth="2" fill="none" />)}
    {ground()}
    <path d="M300 250 Q400 200 500 250Z" fill="hsl(230 40% 14%)" /><circle cx="400" cy="210" r="6" fill={C.ink} /><rect x="397" y="216" width="6" height="16" fill={C.ink} />
  </> },
  dreams: { label: 'Floating islands, an upside-down house and a staircase into the sky, like a dream made solid', sky: ['hsl(280 50% 20%)', 'hsl(320 50% 40%)'], art: <>
    {stars(20, 9)}
    <path d="M140 120 h120 l-20 30 h-80z" fill="hsl(270 40% 22%)" /><path d="M170 120 v-30 l30 -20 l30 20 v30z" fill={C.purple} />
    <path d="M540 70 h120 l-20 -24 h-80z" fill="hsl(270 40% 22%)" /><path d="M570 70 v30 l30 20 l30 -20 v-30z" fill={C.cyan} opacity=".8" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={300 + i * 22} y={230 - i * 18} width="26" height="6" fill={C.ink} opacity={0.9 - i * 0.07} />)}
    <circle cx="420" cy="70" r="26" fill="none" stroke={C.ink} strokeWidth="2" /><circle cx="430" cy="64" r="22" fill="hsl(280 50% 20%)" />
    {ground('hsl(280 30% 12%)')}
  </> },
  'personal-time': { label: 'People on a street each surrounded by their own clock showing a different time', sky: ['hsl(220 40% 16%)', 'hsl(190 40% 32%)'], art: <>
    {[[150, 4, 2], [330, 9, 6], [500, 1, 8], [660, 7, 11]].map(([x, h, m], i) => {
      const ha = (h * 30 - 90) * Math.PI / 180, ma = (m * 30 - 90) * Math.PI / 180;
      return <g key={i}>
        <circle cx={x} cy="110" r="44" fill="hsl(230 48% 9%)" stroke={i % 2 ? C.cyan : C.purple} strokeWidth="3" />
        {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={x + 36 * Math.cos(k * Math.PI / 6)} cy={110 + 36 * Math.sin(k * Math.PI / 6)} r="1.6" fill={C.ink} />)}
        <line x1={x} y1="110" x2={x + 20 * Math.cos(ha)} y2={110 + 20 * Math.sin(ha)} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
        <line x1={x} y1="110" x2={x + 30 * Math.cos(ma)} y2={110 + 30 * Math.sin(ma)} stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
        <circle cx={x} cy="214" r="7" fill={C.ink} /><rect x={x - 5} y="221" width="10" height="26" rx="4" fill={C.ink} />
      </g>;
    })}
    {ground()}
  </> },
  'animal-cities': { label: 'A city of nests, burrows and tree towers built and lived in by animals', sky: ['hsl(200 50% 22%)', 'hsl(90 30% 36%)'], art: <>
    <rect x="120" y="70" width="18" height="180" fill="hsl(30 30% 18%)" /><circle cx="129" cy="70" r="56" fill="hsl(120 40% 20%)" />
    {[[100, 70], [150, 50], [130, 100]].map(([x, y]) => <g key={`${x}${y}`}><rect x={x} y={y} width="22" height="16" rx="4" fill="hsl(30 50% 30%)" /><rect x={x + 7} y={y + 5} width="8" height="8" fill={C.warm} /></g>)}
    <path d="M300 250 q60 -110 120 0z" fill="hsl(30 30% 22%)" /><path d="M345 250 q15 -30 30 0z" fill={C.mid} />
    <path d="M520 250 v-120 l40 -30 l40 30 v120z" fill="hsl(30 40% 24%)" />
    {[150, 180, 210].map((y) => [535, 570].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="7" fill={C.warm} />))}
    <path d="M660 140 q20 -14 40 0 q-20 6 -40 0z M690 150 q16 -10 30 0" stroke={C.ink} strokeWidth="2" fill="none" />
    <path d="M240 248 q6 -12 14 -10 q6 -10 12 0 q4 6 -4 10z" fill={C.warm} />
    {ground('hsl(100 25% 14%)')}
  </> },
  'missing-moon': { label: 'A night sky with an empty ring where the Moon used to be, over a calm low sea', sky: ['hsl(235 60% 5%)', 'hsl(225 50% 16%)'], art: <>
    {stars(80, 5)}
    <circle cx="560" cy="80" r="40" fill="none" stroke={C.ink} strokeOpacity=".35" strokeDasharray="4 8" strokeWidth="2" />
    <path d="M0 220 H800 V300 H0Z" fill="hsl(225 50% 10%)" />
    <path d="M0 226 q100 -3 200 0 t200 0 t200 0 t200 0" stroke={C.cyan} strokeOpacity=".3" fill="none" />
    <path d="M120 222 l10 -60 l10 60z" fill="hsl(230 30% 14%)" /><circle cx="130" cy="160" r="5" fill={C.warm} />
    <path d="M120 222 l-80 70 h180z" fill={C.warm} opacity=".08" />
  </> },
  'memory-market': { label: 'A night market where glowing jars of memories hang from stalls', sky: ['hsl(270 40% 12%)', 'hsl(300 30% 24%)'], art: <>
    <path d="M40 60 Q400 110 760 60" stroke={C.ink} strokeOpacity=".4" fill="none" />
    {Array.from({ length: 9 }, (_, i) => { const x = 80 + i * 80, y = 60 + 50 * Math.sin((i / 8) * Math.PI) * 0.5 + 10; return <g key={i}><line x1={x} y1={y - 10} x2={x} y2={y} stroke={C.ink} strokeOpacity=".4" /><circle cx={x} cy={y + 6} r="8" fill={[C.cyan, C.purple, C.green, C.warm][i % 4]} opacity=".85" /></g>; })}
    {[100, 330, 560].map((x, i) => <g key={x}>
      <path d={`M${x} 140 h160 l-14 -26 h-132z`} fill={i === 1 ? C.purple : 'hsl(274 40% 30%)'} />
      <rect x={x + 10} y="140" width="140" height="80" fill="hsl(270 30% 14%)" />
      {[0, 1, 2, 3].map((k) => <g key={k}><rect x={x + 22 + k * 32} y="170" width="18" height="26" rx="5" fill="hsl(230 48% 9%)" stroke={C.ink} strokeOpacity=".5" /><circle cx={x + 31 + k * 32} cy="186" r="5" fill={[C.cyan, C.green, C.warm, C.purple][(k + i) % 4]} /></g>)}
    </g>)}
    {ground('hsl(270 30% 9%)')}
  </> },
  'living-clouds': { label: 'Clouds with gentle faces drifting low over hills, watching the land', sky: ['hsl(205 60% 40%)', 'hsl(190 50% 70%)'], art: <>
    {[[180, 80, 1], [480, 60, 1.3], [680, 120, 0.9]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-70 20 a30 30 0 0 1 20 -40 a40 40 0 0 1 70 -6 a30 30 0 0 1 50 26 a22 22 0 0 1 -6 20z" fill={C.ink} />
      <circle cx="-12" cy="2" r="3.5" fill={C.mid} /><circle cx="16" cy="2" r="3.5" fill={C.mid} />
      <path d="M-6 12 q8 6 16 0" stroke={C.mid} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>)}
    <path d="M0 240 Q180 190 360 236 T800 220 V300 H0Z" fill="hsl(150 40% 26%)" />
    {ground('hsl(150 40% 18%)')}
  </> },
  'rewriting-books': { label: 'A tall library whose open books send loose words and letters drifting upward', sky: ['hsl(30 30% 14%)', 'hsl(274 30% 24%)'], art: <>
    {[60, 640].map((x) => <g key={x}><rect x={x} y="40" width="100" height="210" fill="hsl(25 35% 16%)" />
      {[70, 120, 170, 220].map((y) => <g key={y}><rect x={x + 6} y={y} width="88" height="4" fill="hsl(25 40% 28%)" />{Array.from({ length: 8 }, (_, k) => <rect key={k} x={x + 10 + k * 10} y={y - 26 + (k % 3) * 3} width="7" height={26 - (k % 3) * 3} fill={[C.purple, C.cyan, C.warm, C.green][(k + y) % 4]} opacity=".75" />)}</g>)}
    </g>)}
    <path d="M330 220 q70 -20 70 0 q0 -20 70 0 v16 q-70 -16 -70 4 q0 -20 -70 -4z" fill={C.ink} />
    {['a', 'W', 'r', 'i', 't', 'e', '?', 'g'].map((ch, i) => <text key={i} x={360 + (i % 4) * 26 + (i > 3 ? 12 : 0)} y={190 - i * 18} fill={i % 2 ? C.cyan : C.ink} opacity={1 - i * 0.1} fontFamily="Instrument Serif, serif" fontSize={22 - i} transform={`rotate(${(i % 3 - 1) * 12} ${360 + (i % 4) * 26} ${190 - i * 18})`}>{ch}</text>)}
    {ground('hsl(25 30% 10%)')}
  </> },
};

const NEUTRAL: Scene = { label: 'A neutral horizon seen through the portal window', sky: ['hsl(232 50% 10%)', 'hsl(250 40% 24%)'], art: <>
  {stars(36, 11)}
  <path d="M0 250 Q200 236 400 246 T800 240" stroke={C.cyan} strokeOpacity=".5" fill="none" />
  {ground()}
</> };

export function WorldEnvironment({ profile, name }: { profile: string; name: string }) {
  const scene = SCENES[profile] ?? NEUTRAL;
  const gid = `we-sky-${(profile || 'neutral').replace(/[^a-z0-9-]/gi, '')}`;
  return (
    <figure className="relative -mx-6 -mt-6 md:-mx-10 md:-mt-10 mb-8 overflow-hidden" data-testid="img-world-environment" data-profile={SCENES[profile] ? profile : 'neutral'}>
      <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" className="block w-full h-[200px] sm:h-[260px] md:h-[320px]" role="img" aria-label={`${name}: ${scene.label}`}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={scene.sky[0]} /><stop offset="1" stopColor={scene.sky[1]} /></linearGradient>
        </defs>
        <rect width="800" height="300" fill={`url(#${gid})`} />
        {scene.art}
      </svg>
      {/* portal window vignette + rim */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(120% 90% at 50% 40%, transparent 55%, hsl(230 48% 7% / .85) 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-16" style={{ background: 'linear-gradient(transparent, hsl(230 48% 7% / .9))' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ boxShadow: 'inset 0 0 0 1px hsl(186 100% 56% / .35)' }} />
      <figcaption className="absolute left-4 bottom-3 f-tag text-[hsl(var(--f-ink))]">{SCENES[profile] ? 'View through the portal' : 'Portal view · no illustration for this premise'}</figcaption>
    </figure>
  );
}
