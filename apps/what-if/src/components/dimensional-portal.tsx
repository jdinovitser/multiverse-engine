import { useId } from 'react';
import '../styles/portal-chamber.css';

const RUNES = ['M0,-6 L0,6 M-4,-2 L4,2', 'M-4,-6 L4,6 M-4,6 L0,0', 'M0,-6 L4,0 L0,6 L-4,0 Z', 'M-4,-6 L-4,6 L4,6', 'M-4,-4 A4,4 0 1,0 4,-4 M0,0 L0,6', 'M-4,6 L0,-6 L4,6 M-2,2 L2,2'];

/** "The Eclipse Gate": a carved stone arch around a living star-vortex. Decorative; motion stops under reduced-motion / calm mode. */
export function DimensionalPortal({ active = false, className = '', still = false }: { active?: boolean; className?: string; still?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}-${uid}`;
  const arch = 'M70,420 L70,200 A130,130 0 0,1 330,200 L330,420 Z';
  const inner = 'M96,420 L96,206 A104,104 0 0,1 304,206 L304,420 Z';
  return (
    <div className={`gate ${active ? 'is-active' : ''} ${still ? 'gate--still' : ''} ${className}`} aria-hidden>
      <svg viewBox="0 0 400 470">
        <defs>
          <radialGradient id={id('void')} cx="50%" cy="48%" r="60%">
            <stop offset="0" stopColor="hsl(40 90% 88%)" />
            <stop offset=".12" stopColor="hsl(40 85% 66%)" />
            <stop offset=".34" stopColor="hsl(258 60% 42%)" />
            <stop offset=".7" stopColor="hsl(262 60% 12%)" />
            <stop offset="1" stopColor="hsl(262 60% 5%)" />
          </radialGradient>
          <linearGradient id={id('stone')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="hsl(262 18% 26%)" />
            <stop offset="1" stopColor="hsl(262 26% 11%)" />
          </linearGradient>
          <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="hsl(44 90% 76%)" />
            <stop offset="1" stopColor="hsl(30 70% 46%)" />
          </linearGradient>
          <radialGradient id={id('halo')} cx="50%" cy="45%" r="50%">
            <stop offset="0" stopColor="hsl(258 70% 60% / .45)" />
            <stop offset="1" stopColor="hsl(258 70% 40% / 0)" />
          </radialGradient>
          <clipPath id={id('clip')}><path d={inner} /></clipPath>
        </defs>

        <ellipse cx="200" cy="230" rx="200" ry="220" fill={`url(#${id('halo')})`} className="g-light" />

        {/* rune rings behind the arch */}
        <g className="g-rot g-ring-a">
          <circle cx="200" cy="220" r="186" fill="none" stroke="hsl(40 82% 64% / .25)" strokeDasharray="2 7" />
          {Array.from({ length: 18 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 20} 200 220) translate(200 40)`}>
              <path d={RUNES[i % RUNES.length]} fill="none" stroke="hsl(40 82% 64%)" strokeWidth="1.2" strokeLinecap="round" className="g-rune" style={{ animationDelay: `${-i * 0.35}s` }} />
            </g>
          ))}
        </g>
        <g className="g-rot g-ring-b">
          <circle cx="200" cy="220" r="164" fill="none" stroke="hsl(258 70% 78% / .28)" />
          <circle cx="200" cy="220" r="158" fill="none" stroke="hsl(258 70% 78% / .14)" strokeDasharray="40 12 4 12" />
        </g>

        {/* stone arch */}
        <path d={arch} fill={`url(#${id('stone')})`} stroke={`url(#${id('gold')})`} strokeWidth="1.5" />
        {Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI - (i * Math.PI) / 10;
          const x1 = 200 + Math.cos(a) * 104, y1 = 200 - Math.sin(a) * 104;
          const x2 = 200 + Math.cos(a) * 130, y2 = 200 - Math.sin(a) * 130;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="hsl(262 30% 6% / .7)" strokeWidth="1.2" />;
        })}
        <path d="M188,74 L200,58 L212,74 L200,90 Z" fill={`url(#${id('gold')})`} />
        <circle cx="200" cy="74" r="3" fill="hsl(8 82% 60%)" />

        {/* the void */}
        <g clipPath={`url(#${id('clip')})`}>
          <rect x="90" y="90" width="220" height="340" fill={`url(#${id('void')})`} />
          <g className="g-breathe">
            <g className="g-rot g-vortex">
              {Array.from({ length: 7 }, (_, i) => (
                <path key={i} d={`M200,220 C${240 + i * 6},${170 - i * 8} ${290},${230 + i * 4} ${200 + 18 * i},${330}`} transform={`rotate(${i * 51.4} 200 220)`} fill="none" stroke={i % 2 ? 'hsl(258 80% 82% / .35)' : 'hsl(40 90% 74% / .4)'} strokeWidth={1 + (i % 3) * .6} />
              ))}
            </g>
            <g className="g-rot g-vortex-2">
              {Array.from({ length: 26 }, (_, i) => {
                const r = 20 + ((i * 37) % 110), a = i * 2.39;
                return <circle key={i} cx={200 + Math.cos(a) * r} cy={220 + Math.sin(a) * r} r={i % 5 === 0 ? 1.6 : .9} fill={i % 3 ? 'hsl(40 80% 92%)' : 'hsl(258 80% 86%)'} opacity={.4 + (i % 4) * .15} />;
              })}
            </g>
            <circle cx="200" cy="220" r="22" fill="hsl(262 60% 4%)" />
            <circle cx="200" cy="220" r="22" fill="none" stroke="hsl(40 92% 80%)" strokeWidth="1.5" className="g-light" />
          </g>
          {/* far horizon glimpsed through the gate */}
          <path d="M96,360 Q150,338 200,352 T304,344 L304,420 L96,420 Z" fill="hsl(262 50% 8% / .9)" />
          <path d="M96,384 Q160,366 220,380 T304,376 L304,420 L96,420 Z" fill="hsl(262 60% 4%)" />
          {/* doors that part */}
          <rect className="g-door g-door--l" x="96" y="90" width="104" height="340" fill="hsl(262 30% 9%)" />
          <rect className="g-door g-door--r" x="200" y="90" width="104" height="340" fill="hsl(262 30% 9%)" />
        </g>
        <path d={inner} fill="none" stroke="hsl(40 82% 64% / .55)" strokeWidth="1" />

        {/* steps */}
        <rect x="52" y="420" width="296" height="12" rx="2" fill="hsl(262 22% 16%)" stroke="hsl(40 82% 64% / .3)" />
        <rect x="34" y="432" width="332" height="12" rx="2" fill="hsl(262 24% 12%)" stroke="hsl(40 82% 64% / .2)" />
        <ellipse cx="200" cy="426" rx="90" ry="5" fill="hsl(40 90% 70% / .35)" className="g-light" />

        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} className="g-mote" cx={120 + i * 27} cy={410} r="1.4" fill="hsl(40 90% 80%)" style={{ animationDelay: `${-i * 1.3}s` }} />
        ))}
      </svg>
    </div>
  );
}
