import { hueFor } from './kit';

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/** Original procedural character portrait — silhouette varies by category, details by name. */
export function Sigil({ name, category, size = 96, className }: { name: string; category: string; size?: number; className?: string }) {
  const h = hash(name + category);
  const hue = hueFor(category);
  const c = `hsl(${hue})`;
  const eyes = 1 + (h % 3);
  const tilt = ((h >> 3) % 9) - 4;
  const id = `g${h}`;
  const body = (() => {
    switch (category) {
      case 'Monster': return <path d="M22 88 Q20 44 50 36 Q80 44 78 88 Z M30 44 L24 22 L38 38 M70 44 L76 22 L62 38" />;
      case 'Hero': return <path d="M18 92 L30 58 Q50 70 70 58 L82 92 Z M32 48 Q32 24 50 24 Q68 24 68 48 Q68 60 50 62 Q32 60 32 48 Z" />;
      case 'Villain': return <path d="M20 92 Q26 56 50 52 Q74 56 80 92 Z M34 46 Q34 28 50 28 Q66 28 66 46 Q66 58 50 60 Q34 58 34 46 Z M34 30 L38 14 L44 26 L50 10 L56 26 L62 14 L66 30 Z" />;
      case 'Antihero': return <path d="M18 92 L28 56 Q50 46 72 56 L82 92 Z M30 46 Q30 22 50 20 Q72 22 70 46 L66 40 Q50 50 34 40 Z" />;
      case 'Supernatural Being': return <path d="M50 14 Q76 30 72 60 Q70 80 80 92 L20 92 Q30 80 28 60 Q24 30 50 14 Z" />;
      case 'Mysterious Creature': return <path d="M14 80 Q20 40 50 36 Q80 40 86 80 Q70 70 62 88 Q50 72 38 88 Q30 70 14 80 Z" />;
      default: return <path d="M50 16 L82 50 L50 92 L18 50 Z" />;
    }
  })();
  const eyeXs = eyes === 1 ? [50] : eyes === 2 ? [43, 57] : [40, 50, 60];
  const eyeY = category === 'Mysterious Creature' ? 58 : category === 'Supernatural Being' ? 48 : 44;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={`Portrait sigil for ${name}`}>
      <defs>
        <radialGradient id={id} cx="50%" cy="35%" r="70%"><stop offset="0" stopColor={c} stopOpacity=".35" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#${id})`} />
      <circle cx="50" cy="50" r="47" fill="none" stroke={c} strokeOpacity=".35" strokeDasharray="2 4" />
      <g transform={`rotate(${tilt} 50 50)`}>
        <g fill="hsl(262 30% 6%)" stroke={c} strokeWidth="2" strokeLinejoin="round">{body}</g>
        {eyeXs.map((x) => <ellipse key={x} cx={x} cy={eyeY} rx="3.2" ry={h % 2 ? 3.2 : 1.6} fill={c} />)}
        {(h >> 5) % 2 === 0 && <path d={`M42 ${eyeY + 9} Q50 ${eyeY + 13} 58 ${eyeY + 9}`} fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" />}
      </g>
    </svg>
  );
}
