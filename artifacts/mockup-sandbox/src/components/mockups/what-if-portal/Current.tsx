import type { CSSProperties } from 'react';
import './_group.css';

// Extracted from the live DimensionalPortal before its visual redesign.
export function Current() {
  return <div className="facility facility-portal portal-current">
    <div className="dportal" aria-hidden>
      <div className="dportal__halo" />
      <div className="dportal__ring dportal__ring--a" />
      <div className="dportal__ring dportal__ring--b" />
      <div className="dportal__core" />
      <div className="dportal__eye" />
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className="dportal__spark" style={{ '--a': `${i * 45}deg`, '--r': `${38 + (i % 3) * 5}%`, animationDelay: `${-i * 0.7}s` } as CSSProperties} />
      ))}
    </div>
  </div>;
}
