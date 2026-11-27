import './_group.css';

/** Exact introductory markup extracted from the live Make It Weird page. */
export function Current() {
  return (
    <div className="weird-current lab lab-grid min-h-screen">
      <section className="mx-auto max-w-7xl px-5 pt-12 md:pt-20 pb-10 grid md:grid-cols-[1.25fr_1fr] gap-12 items-center">
        <div className="rise">
          <p className="kicker text-primary">Create · The Make It Weird Experience</p>
          <p className="mt-2 text-sm text-muted-foreground">Transform what exists into something unexpected. Bring an ordinary thing; mutate, splice and escalate it.</p>
          <h1 className="mt-4 text-5xl md:text-7xl leading-[0.92] tracking-tight">Bring us something <span className="inline-block bg-secondary px-3 -rotate-2 border-2 border-border">ordinary.</span> We will make it weird.</h1>
        </div>
      </section>
    </div>
  );
}
