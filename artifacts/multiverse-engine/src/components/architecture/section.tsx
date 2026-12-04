import type { ReactNode } from 'react';

export function Section({ id, index, title, lede, children }: { id: string; index: string; title: string; lede?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative mx-auto max-w-6xl px-5 py-16 md:py-24 scroll-mt-20">
      <p className="arx-kicker">{index}</p>
      <h2 id={`${id}-title`} className="mt-3 text-3xl md:text-5xl leading-[1.02] max-w-4xl">{title}</h2>
      {lede && <div className="mt-5 max-w-3xl text-base md:text-lg arx-dim leading-relaxed">{lede}</div>}
      <div className="mt-10">{children}</div>
    </section>
  );
}
