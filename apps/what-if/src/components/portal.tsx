import { useRef, type PointerEvent, type ReactNode } from 'react';
import { StaticPlate } from '@workspace/creative-platform-react/components/world-art';
import type { StaticArtKey } from '@workspace/creative-platform-react/lib/art';

const MOTES = Array.from({ length: 14 }, (_, i) => ({ left: `${8 + ((i * 53) % 84)}%`, delay: `${(i * 0.73) % 9}s`, dx: `${((i * 37) % 60) - 30}px` }));

/** A dominant dimensional doorway: brass arch, a static plate seen through it, parallax depth, drifting motes. */
export function Portal({ art, children, className = '', label }: { art: StaticArtKey; children?: ReactNode; className?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty('--px', x.toFixed(3));
      el.style.setProperty('--py', y.toFixed(3));
    });
  };
  const leave = () => { ref.current?.style.setProperty('--px', '0'); ref.current?.style.setProperty('--py', '0'); };
  return (
    <div ref={ref} className={`portal ${className}`} onPointerMove={move} onPointerLeave={leave} role="img" aria-label={label}>
      <div className="portal__frame">
        <svg className="portal__glyphs absolute inset-0 h-full w-full" viewBox="0 0 300 400" aria-hidden>
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2;
            return <line key={i} x1={150 + Math.cos(a) * 128} y1={200 + Math.sin(a) * 170} x2={150 + Math.cos(a) * (i % 3 ? 134 : 142)} y2={200 + Math.sin(a) * (i % 3 ? 178 : 188)} stroke="hsl(42 82% 64%)" strokeWidth="1" />;
          })}
        </svg>
        <div className="portal__ring portal__ring--2" />
        <div className="portal__ring" />
        <div className="portal__window">
          <div className="portal__scene"><StaticPlate k={art} showLabel={false} className="h-full w-full" /></div>
          <div className="portal__swirl" />
          <div className="portal__veil" />
          {MOTES.map((m, i) => <span key={i} className="mote" style={{ left: m.left, animationDelay: m.delay, ['--dx' as string]: m.dx }} />)}
          {children}
        </div>
      </div>
    </div>
  );
}
