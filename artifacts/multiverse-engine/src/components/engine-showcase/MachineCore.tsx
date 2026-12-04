function gearPath(cx: number, cy: number, r: number, teeth: number) {
  const pts: string[] = [];
  const ri = r * 0.82;
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : ri;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

function Gear({ cx, cy, r, teeth, cls, tone = '#e4bc70' }: { cx: number; cy: number; r: number; teeth: number; cls: string; tone?: string }) {
  return (
    <g className={`mc-gear ${cls}`}>
      <path d={gearPath(cx, cy, r, teeth)} fill="#2a2040" stroke={tone} strokeWidth="2.5" />
      <circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke={tone} strokeWidth="1.5" opacity=".6" />
      {[0, 60, 120].map((d) => (
        <line key={d} x1={cx - r * 0.6} y1={cy} x2={cx + r * 0.6} y2={cy} stroke={tone} strokeWidth="3" transform={`rotate(${d} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.18} fill="#120b1f" stroke="#f4d99a" strokeWidth="2" />
    </g>
  );
}

/** Mechanical Possibility Engine: housing, glowing core, coils, gears, three equal output ports. */
export function MachineCore() {
  const ports = [
    { x: 110, c: '#e4bc70' },
    { x: 260, c: '#c8f53b' },
    { x: 410, c: '#ef8a55' },
  ];
  return (
    <svg viewBox="0 0 520 380" className="mc" aria-hidden focusable="false">
      <defs>
        <linearGradient id="mc-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a6c9c" /><stop offset=".45" stopColor="#3a3150" /><stop offset="1" stopColor="#1a1229" />
        </linearGradient>
        <linearGradient id="mc-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4d99a" /><stop offset=".5" stopColor="#e4bc70" /><stop offset="1" stopColor="#8a6630" />
        </linearGradient>
        <radialGradient id="mc-core">
          <stop offset="0" stopColor="#fff8e6" /><stop offset=".3" stopColor="#e4bc70" />
          <stop offset=".65" stopColor="#b06ee8" stopOpacity=".75" /><stop offset="1" stopColor="#593780" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mc-halo">
          <stop offset="0" stopColor="#c8f53b" stopOpacity=".35" /><stop offset="1" stopColor="#c8f53b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* side gears behind housing */}
      <Gear cx={92} cy={200} r={52} teeth={12} cls="mc-g-l" tone="#a77c3e" />
      <Gear cx={428} cy={200} r={52} teeth={12} cls="mc-g-r" tone="#a77c3e" />

      {/* coils + arc */}
      {[190, 330].map((x) => (
        <g key={x}>
          <rect x={x - 8} y={18} width="16" height="58" fill="url(#mc-brass)" stroke="#120b1f" />
          {[28, 38, 48, 58, 68].map((y) => <ellipse key={y} cx={x} cy={y} rx="14" ry="3.5" fill="none" stroke="#ef8a55" strokeWidth="2.4" />)}
          <circle cx={x} cy={14} r="11" fill="url(#mc-brass)" stroke="#120b1f" strokeWidth="2" />
        </g>
      ))}
      <polyline className="mc-arc" points="201,14 222,20 236,6 252,22 268,6 284,20 300,8 319,14" fill="none" stroke="#c8f53b" strokeWidth="3.5" strokeLinejoin="round" />
      <polyline className="mc-arc" points="201,14 222,20 236,6 252,22 268,6 284,20 300,8 319,14" fill="none" stroke="#fff8e6" strokeWidth="1" />

      {/* housing */}
      <rect x="140" y="72" width="240" height="236" rx="34" fill="url(#mc-metal)" stroke="#e4bc70" strokeWidth="3.5" />
      <rect x="152" y="84" width="216" height="212" rx="26" fill="none" stroke="#e4bc70" strokeWidth="1" strokeDasharray="2 7" opacity=".6" />
      {[100, 140, 180, 220, 260].map((y) => (
        <g key={y}><circle cx="158" cy={y} r="3.2" fill="#e4bc70" /><circle cx="362" cy={y} r="3.2" fill="#e4bc70" /></g>
      ))}

      {/* core window */}
      <circle cx="260" cy="180" r="84" fill="url(#mc-halo)" />
      <circle cx="260" cy="180" r="72" fill="#120b1f" stroke="#e4bc70" strokeWidth="3.5" />
      <circle className="mc-ring" cx="260" cy="180" r="62" fill="none" stroke="#c8f53b" strokeWidth="1.6" strokeDasharray="5 7" />
      <Gear cx={260} cy={180} r={46} teeth={14} cls="mc-g-c" />
      <circle className="mc-pulse" cx="260" cy="180" r="34" fill="url(#mc-core)" />
      <circle cx="260" cy="180" r="8" fill="#fff8e6" />

      {/* three equal output ports + drops */}
      <path d="M180 308V330H340V308" fill="none" stroke="#3a3150" strokeWidth="14" strokeLinejoin="round" />
      {ports.map((p) => (
        <g key={p.x}>
          <path d={`M260 330H${p.x}V380`} fill="none" stroke="#3a3150" strokeWidth="16" strokeLinejoin="round" />
          <path d={`M260 330H${p.x}V380`} fill="none" stroke={p.c} strokeWidth="9" strokeLinejoin="round" opacity=".8" />
          <path className="mc-flow" d={`M260 330H${p.x}V380`} fill="none" stroke="#fff8e6" strokeWidth="2.4" strokeDasharray="3 10" strokeLinecap="round" />
          <circle cx={p.x} cy={352} r="9" fill="#120b1f" stroke={p.c} strokeWidth="3" />
          <circle className="mc-lamp" cx={p.x} cy={352} r="3.5" fill={p.c} />
        </g>
      ))}
      <rect x="236" y="314" width="48" height="28" rx="8" fill="url(#mc-brass)" stroke="#120b1f" strokeWidth="2" />
    </svg>
  );
}

export default MachineCore;
