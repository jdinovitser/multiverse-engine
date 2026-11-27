import { Compass, Cpu, FlaskConical, Headphones, Library } from 'lucide-react';

/** Semantic, honest diagram: one shared deterministic generator, two strategy-driven apps, one shared workspace. */
export function PlatformArchitecture({ compact = false }: { compact?: boolean }) {
  return (
    <figure className="relative rounded-3xl border border-[hsl(var(--brass)/0.3)] bg-card/40 p-5 md:p-8" data-testid="figure-architecture">
      <figcaption className="kicker text-[hsl(var(--brass))]">How the pieces fit</figcaption>
      <ol className="mt-6 grid gap-4" aria-label="Possibility Engine architecture, top to bottom">
        <li className="rounded-2xl border border-[hsl(var(--brass)/0.45)] bg-[hsl(var(--brass)/0.07)] p-4 md:p-5 flex items-start gap-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[hsl(var(--brass))] text-primary-foreground"><Cpu size={18} /></span>
          <div>
            <p className="kicker !text-[0.6rem] text-muted-foreground">Layer 1 · shared platform</p>
            <p className="font-display text-2xl leading-tight">Possibility Engine</p>
            {!compact && <p className="mt-1 text-sm text-muted-foreground">One deterministic, seeded generator running in your browser: input checks, a domain dictionary, templates, scoring, branching and combining.</p>}
          </div>
        </li>
        <li aria-hidden className="flex justify-around text-[hsl(var(--brass)/0.6)] font-mono text-xs -my-2"><span>|</span><span>|</span></li>
        <li>
          <p className="kicker !text-[0.6rem] text-muted-foreground mb-2">Layer 2 · two applications, two generation strategies</p>
          <ul className="grid sm:grid-cols-2 gap-4">
            <li className="rounded-2xl border border-[hsl(var(--jade)/0.5)] p-4 bg-[hsl(var(--jade)/0.06)]">
              <p className="flex items-center gap-2 kicker !text-[0.62rem] text-[hsl(var(--jade))]"><Compass size={14} /> Explore</p>
              <p className="mt-1 font-display text-xl leading-tight">The What If? Experience</p>
              {!compact && <p className="mt-1 text-sm text-muted-foreground">Strategy: consequences. Takes a hypothetical and follows it through daily life, society and history, branching into alternate realities.</p>}
            </li>
            <li className="rounded-2xl border-2 border-[hsl(var(--ember)/0.6)] p-4 bg-[hsl(44_60%_92%/0.06)]">
              <p className="flex items-center gap-2 kicker !text-[0.62rem] text-[hsl(var(--ember))]"><FlaskConical size={14} /> Create</p>
              <p className="mt-1 font-display text-xl leading-tight">The Make It Weird Experience</p>
              {!compact && <p className="mt-1 text-sm text-muted-foreground">Strategy: transformation. Takes an ordinary thing and mutates, splices and escalates it across three weirdness levels.</p>}
            </li>
          </ul>
        </li>
        <li aria-hidden className="flex justify-around text-[hsl(var(--brass)/0.6)] font-mono text-xs -my-2"><span>|</span><span>|</span></li>
        <li className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border p-4 flex items-start gap-3">
            <Library size={18} className="mt-1 text-[hsl(var(--tide))]" />
            <div><p className="kicker !text-[0.6rem] text-muted-foreground">Layer 3 · shared</p><p className="font-display text-lg">My Multiverse workspace</p>{!compact && <p className="text-sm text-muted-foreground">Both apps save into the same archive, history and favorites.</p>}</div>
          </div>
          <div className="rounded-2xl border p-4 flex items-start gap-3">
            <Headphones size={18} className="mt-1 text-[hsl(var(--ember))]" />
            <div><p className="kicker !text-[0.6rem] text-muted-foreground">Layer 3 · shared</p><p className="font-display text-lg">The Storyteller</p>{!compact && <p className="text-sm text-muted-foreground">Narrates any world with your device's own speech voices. No paid audio.</p>}</div>
          </div>
        </li>
      </ol>
    </figure>
  );
}
