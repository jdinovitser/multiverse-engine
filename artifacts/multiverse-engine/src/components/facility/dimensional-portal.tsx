import type { CSSProperties } from 'react';
import './facility.css';

/** Pure-CSS swirling portal. Decorative; motion stops under reduced-motion / calm mode. */
export function DimensionalPortal({ active = false, className = '' }: { active?: boolean; className?: string }) {
  return (
    <div className={`dportal ${active ? 'is-active' : ''} ${className}`} aria-hidden>
      <div className="dportal__halo" />
      <div className="dportal__ring dportal__ring--a" />
      <div className="dportal__ring dportal__ring--b" />
      <div className="dportal__core" />
      <div className="dportal__eye" />
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className="dportal__spark" style={{ '--a': `${i * 45}deg`, '--r': `${38 + (i % 3) * 5}%`, animationDelay: `${-i * 0.7}s` } as CSSProperties} />
      ))}
    </div>
  );
}
