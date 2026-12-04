import { useEffect, useState } from 'react';

export const GUIDE_SECTIONS = [
  { id: 'start', label: 'Start here' },
  { id: 'applications', label: 'The product' },
  { id: 'foundation', label: 'Why Skeleton Crew' },
  { id: 'kiro', label: "Kiro's role" },
  { id: 'proof', label: 'Prove it works' },
  { id: 'phase-2', label: 'Phase 2 status' },
  { id: 'criteria', label: 'By criterion' },
  { id: 'attribution', label: 'Attribution' },
  { id: 'repository', label: 'Source evidence' },
  { id: 'submission-status', label: 'Final message' },
] as const;

/** Tracks the section currently under the reading line using scroll position only
 * (no IntersectionObserver), so it works in DOM test environments. Reflects position, not completion. */
export function useActiveSection(): number {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let idx = 0;
      GUIDE_SECTIONS.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) idx = i;
      });
      setActive(idx);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  return active;
}

export function goToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('calm');
  el.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const heading = el.querySelector<HTMLElement>('h1, h2');
  if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  if (window.history?.replaceState) window.history.replaceState(null, '', `#${id}`);
}

function SectionLink({ id, label, i, active, testPrefix }: { id: string; label: string; i: number; active: number; testPrefix: string }) {
  return (
    <a
      href={`#${id}`}
      aria-current={i === active ? 'step' : undefined}
      data-passed={i < active}
      data-testid={`${testPrefix}-${id}`}
      onClick={(e) => { e.preventDefault(); goToSection(id); }}
    >
      <span className="jg-rail__dot" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

export function GuideRail({ active }: { active: number }) {
  return (
    <nav aria-label="Judging walkthrough" className="jg-rail hidden lg:block">
      <p className="arx-kicker !text-[0.6rem] mb-3">Walkthrough · you are at {active + 1} of {GUIDE_SECTIONS.length}</p>
      <ol>{GUIDE_SECTIONS.map((s, i) => <li key={s.id}><SectionLink {...s} i={i} active={active} testPrefix="link-progress" /></li>)}</ol>
      <p className="text-[0.7rem] arx-dim mt-4 leading-snug">Position indicator only. It tracks where you are reading, not what you have evaluated.</p>
    </nav>
  );
}

export function GuideBar({ active }: { active: number }) {
  const next = GUIDE_SECTIONS[active + 1];
  return (
    <div className="jg-bar lg:hidden" data-testid="bar-progress">
      <div className="jg-wrap flex items-center justify-between gap-3 py-2.5 text-sm">
        <span className="min-w-0 truncate" aria-live="polite"><span className="arx-mono text-xs arx-dim mr-2">{active + 1}/{GUIDE_SECTIONS.length}</span>{GUIDE_SECTIONS[active].label}</span>
        {next && <button type="button" className="arx-kicker !text-[0.62rem] shrink-0" onClick={() => goToSection(next.id)} data-testid="button-progress-next">Next: {next.label}</button>}
      </div>
      <div className="jg-bar__fill" style={{ transform: `scaleX(${(active + 1) / GUIDE_SECTIONS.length})` }} aria-hidden="true" />
    </div>
  );
}

export function NextStop({ from }: { from: string }) {
  const i = GUIDE_SECTIONS.findIndex((s) => s.id === from);
  const next = GUIDE_SECTIONS[i + 1];
  if (!next) return null;
  return (
    <button type="button" className="arx-btn arx-btn--ghost !py-2 text-sm mt-10" onClick={() => goToSection(next.id)} data-testid={`button-next-${from}`}>
      Next stop: {next.label}
    </button>
  );
}
