import '@workspace/creative-platform-react/styles/facility.css';

/** Original SVG apparatus: Tesla coil, coiled tubing, beakers. Decorative only. */
export function LabMachine({ active, className = '' }: { active: boolean; className?: string }) {
  return (
    <div className={`lab-shake ${active ? 'is-active' : ''} ${className}`} aria-hidden>
      <svg viewBox="0 0 320 240" className={`lab-machine ${active ? 'is-active' : 'is-idle'}`}>
        <defs>
          <linearGradient id="lm-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="hsl(108 100% 62%)" /><stop offset="1" stopColor="hsl(140 90% 35%)" /></linearGradient>
          <linearGradient id="lm-purple" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="hsl(274 92% 72%)" /><stop offset="1" stopColor="hsl(274 70% 40%)" /></linearGradient>
          <linearGradient id="lm-cyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="hsl(186 100% 62%)" /><stop offset="1" stopColor="hsl(200 90% 38%)" /></linearGradient>
        </defs>
        {/* bench */}
        <rect x="6" y="206" width="308" height="12" rx="3" fill="hsl(226 12% 22%)" />
        <rect x="20" y="218" width="10" height="20" fill="hsl(226 12% 18%)" /><rect x="290" y="218" width="10" height="20" fill="hsl(226 12% 18%)" />
        {/* tesla coil */}
        <rect x="236" y="186" width="56" height="20" rx="3" fill="hsl(226 14% 16%)" stroke="hsl(226 12% 34%)" strokeWidth="2" />
        <circle className="lamp" cx="250" cy="196" r="4" fill="hsl(226 12% 34%)" />
        <rect x="256" y="96" width="16" height="90" fill="hsl(226 14% 18%)" />
        <path className="coil" d="M256 104h16M256 114h16M256 124h16M256 134h16M256 144h16M256 154h16M256 164h16M256 174h16" stroke="hsl(32 80% 55%)" strokeWidth="3" />
        <ellipse cx="264" cy="84" rx="26" ry="12" fill="hsl(226 12% 30%)" stroke="hsl(226 12% 46%)" strokeWidth="2" />
        <path className="spark" d="M264 72l-8-16 10 2-6-18 16 22-10-2 8 14z" fill="hsl(186 100% 70%)" />
        <path className="spark" d="M240 80l-22-10 8 8-16 2" stroke="hsl(274 92% 75%)" strokeWidth="2.5" fill="none" />
        <path className="spark" d="M288 80l20-12-6 10 14 0" stroke="hsl(108 100% 65%)" strokeWidth="2.5" fill="none" />
        {/* tubes linking flasks */}
        <path className="flow" d="M70 120 C70 60, 140 60, 140 112" stroke="hsl(108 100% 60%)" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path className="flow" d="M160 112 C160 50, 228 40, 254 92" stroke="hsl(186 100% 56%)" strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* round flask */}
        <path d="M60 100h20v26c22 8 30 26 30 40a40 40 0 0 1-80 0c0-14 8-32 30-40z" fill="hsl(230 48% 9% / .9)" stroke="hsl(210 40% 90% / .7)" strokeWidth="2.5" />
        <path className="liquid" d="M34 168a36 36 0 0 0 72 0c0-6-2-10-4-14H38c-2 4-4 8-4 14z" fill="url(#lm-green)" />
        <circle className="bubble b1" cx="60" cy="176" r="3" fill="hsl(108 100% 85%)" />
        <circle className="bubble b2" cx="76" cy="182" r="2.5" fill="hsl(108 100% 85%)" />
        <circle className="bubble b3" cx="68" cy="170" r="2" fill="hsl(108 100% 85%)" />
        {/* conical beaker */}
        <path d="M138 104h24v30l30 66h-84l30-66z" fill="hsl(230 48% 9% / .9)" stroke="hsl(210 40% 90% / .7)" strokeWidth="2.5" />
        <path className="liquid" d="M126 162h48l17 36h-82z" fill="url(#lm-purple)" />
        <circle className="bubble b2" cx="146" cy="186" r="3" fill="hsl(274 100% 88%)" />
        <circle className="bubble b3" cx="156" cy="180" r="2" fill="hsl(274 100% 88%)" />
        {/* test tube rack */}
        <rect x="194" y="176" width="38" height="8" rx="2" fill="hsl(226 12% 30%)" />
        {[200, 212, 224].map((x, i) => (
          <g key={x}>
            <rect x={x - 4} y={146} width="8" height="56" rx="4" fill="hsl(230 48% 9% / .9)" stroke="hsl(210 40% 90% / .6)" strokeWidth="1.5" />
            <rect className="liquid" x={x - 3} y={176 - i * 8} width="6" height={25 + i * 8} rx="3" fill={i === 1 ? 'url(#lm-cyan)' : i === 0 ? 'url(#lm-green)' : 'url(#lm-purple)'} />
          </g>
        ))}
        {/* gauge */}
        <circle cx="300" cy="30" r="0" />
        <g transform="translate(26 26)">
          <circle r="18" fill="hsl(226 14% 16%)" stroke="hsl(226 12% 40%)" strokeWidth="2" />
          <path d="M-12 6a14 14 0 0 1 24 0" stroke="hsl(108 100% 60% / .6)" strokeWidth="3" fill="none" />
          <line x1="0" y1="4" x2={active ? 9 : -8} y2={active ? -8 : -6} stroke="hsl(274 92% 72%)" strokeWidth="2.5" strokeLinecap="round" style={{ transition: 'all .3s' }} />
        </g>
      </svg>
    </div>
  );
}
