import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ArrowUpRight, Compass, FlaskConical, Library, Shuffle } from 'lucide-react';
import { PlatformArchitecture } from '@/components/platform-architecture';
import { useListAllMultiverseImages, useListMultiverseActivity, useListMultiverseProjects } from '@workspace/api-client-react';
import { usePageMeta, timeAgo } from '@/lib/engine';
import { StaticPlate, WorldArt } from '@/components/world-art';
import { LIST_QUERY, activityLabel, asSession, leadPossibility, modeName, newestReadyByProject, projectHref } from '@/lib/projects';
import { worldSignature } from '@/lib/art';
import { WeirdObject } from '@/components/weird-objects';

const RUMORS = [
  'a lighthouse that keeps the dark in', 'What if rain fell upward on Sundays?', 'a library with one book per citizen', 'What if cities migrated each winter?',
  'a staircase that remembers footsteps', 'What if colours had to be licensed?', 'an orchard grown from old letters', 'What if tides followed music?', 'a tram line to yesterday',
];

export default function Home() {
  usePageMeta('Three Creative Apps. Choose Your Universe.', 'Explore hypothetical worlds with What If?, invent unusual objects with Make It Weird, or create a character and story universe in Comic Lab.');
  const projects = useListMultiverseProjects(undefined, { query: { ...LIST_QUERY } });
  const activity = useListMultiverseActivity(undefined, { query: { ...LIST_QUERY } });
  const images = useListAllMultiverseImages({ query: { ...LIST_QUERY } });
  const art = useMemo(() => newestReadyByProject(images.data), [images.data]);
  const recent = (projects.data ?? []).filter((p) => !p.deletedAt).slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const continuing = recent.filter((p) => p.status === 'in-progress').slice(0, 3);
  const [spin, setSpin] = useState(0);
  const rumors = useMemo(() => Array.from({ length: 4 }, (_, i) => RUMORS[(spin * 4 + i * 2 + spin) % RUMORS.length]), [spin]);

  return (
    <div className="overflow-x-clip">
      {/* Three independent creative destinations: the selector IS the opening */}
      <section className="relative" aria-labelledby="apps-h">
        <div className="mx-auto max-w-7xl px-4 pt-4 md:pt-8 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 id="apps-h" className="font-display text-2xl md:text-4xl">Three apps. Choose yours.</h1>
          <p className="kicker !text-[0.6rem] text-muted-foreground">Powered by Possibility Engine</p>
        </div>
        <div className="mx-auto max-w-7xl px-4 pt-3 pb-8 grid md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-5">
          {/* EXPLORE */}
          <Link href="/explore" className="app-door app-door--explore group relative block overflow-hidden rounded-[1.75rem] md:rounded-[2.5rem] border-2 border-[#254c78] bg-[#cfe3f8] min-h-[310px] md:min-h-[600px] reveal" data-testid="link-hero-explore" aria-label="App 1 — Explore: The What If? Experience">
            <div className="absolute inset-0" aria-hidden><StaticPlate k="forest" className="h-full w-full" imgClassName="app-door__art" showLabel={false} /></div>
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgb(207 227 248 / .76), rgb(207 227 248 / .88) 40%, #cfe3f8 72%)' }} aria-hidden />
            <div className="relative z-[2] flex h-full min-h-[inherit] flex-col p-5 md:p-9 text-[#163756]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-lg bg-[#254c78] px-3 py-2 font-mono text-xs md:text-sm font-bold tracking-[0.12em] text-white" data-testid="label-app-explore"><Compass size={16} /> APP 1 — EXPLORE</span>
                <span className="kicker !text-[0.58rem] opacity-75 hidden sm:inline">Cinematic · branching</span>
              </div>
              <div className="mt-auto">
                <p className="font-display italic text-[3.1rem] leading-[0.9] md:text-[5.6rem] tracking-tight">What If?</p>
                <p className="mt-2 text-sm md:text-lg opacity-90 max-w-md">Imagine a hypothetical world, then walk its branching consequences door by door.</p>
                <p className="mt-3 md:mt-5 font-mono text-[0.72rem] md:text-sm border-l-2 border-[#254c78] pl-3 opacity-95"><span className="opacity-70">You type: </span>"What if humans never needed sleep?"</p>
                <span className="mt-4 md:mt-7 inline-flex items-center gap-2 rounded-full bg-[#254c78] px-5 py-3 font-mono text-xs tracking-[0.2em] text-white transition-transform group-hover:translate-x-1">OPEN EXPLORE <ArrowRight size={15} /></span>
              </div>
            </div>
          </Link>
          {/* CREATE */}
          <Link href="/create" className="app-door app-door--lab lab lab-grid group relative block overflow-hidden rounded-[1.75rem] md:rounded-[2.5rem] border-2 border-[hsl(72_96%_58%)] min-h-[310px] md:min-h-[600px] reveal" style={{ animationDelay: '120ms' }} data-testid="link-hero-create" aria-label="App 2 — Create: The Make It Weird Experience">
            <div className="relative z-[2] flex h-full min-h-[inherit] flex-col p-5 md:p-9">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 font-mono text-xs md:text-sm font-bold tracking-[0.12em] text-primary-foreground" data-testid="label-app-create"><FlaskConical size={16} /> APP 2 — CREATE</span>
                <span className="kicker !text-[0.58rem] opacity-75 hidden sm:inline">Experimental · lab</span>
              </div>
              <div className="app-door__specimen relative mt-4 mx-auto w-[44%] md:w-[46%] max-w-[240px] aspect-square rotate-[-3deg] rounded-2xl overflow-hidden border-2 border-border bg-card shadow-[6px_6px_0_hsl(var(--secondary))]">
                <div className="absolute inset-0 opacity-45" aria-hidden>
                  <StaticPlate k="lab" className="h-full w-full" imgClassName="app-door__art" showLabel={false} />
                </div>
                <WeirdObject kind="umbrella" title="Illustrated example: an umbrella on legs" className="relative h-full w-full" />
              </div>
              <div className="mt-auto pt-4">
                <p className="weird-hero-title uppercase !text-[clamp(2rem,4vw,3rem)]">Make It <span className="inline-block text-primary -rotate-2">Weird</span></p>
                <p className="mt-2 text-sm md:text-lg max-w-md weird-door-copy">Drop in an ordinary object. Mutate it, splice it, crank the weirdness dial.</p>
                <p className="mt-3 md:mt-5 font-mono text-[0.72rem] md:text-sm border-l-2 border-secondary pl-3"><span className="opacity-60">You type: </span>"an umbrella" · delightfully weird</p>
                <span className="mt-4 md:mt-7 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-mono text-xs font-bold tracking-[0.2em] text-primary-foreground shadow-[4px_4px_0_hsl(var(--secondary))] transition-transform group-hover:-translate-y-0.5">OPEN CREATE <ArrowRight size={15} /></span>
              </div>
            </div>
          </Link>
          {/* Separate artifact: use a full navigation rather than the ecosystem's client router. */}
          <a href="/comic-lab/" className="app-door group relative block overflow-hidden rounded-[1.75rem] md:rounded-[2.5rem] border-2 border-[#da8051] bg-[#181422] text-[#f3e9df] min-h-[310px] md:min-h-[600px] reveal" style={{ animationDelay: '200ms' }} data-testid="link-hero-comic-lab" aria-label="App 3 — Comic Lab: The Character and Story Universe">
            <div className="absolute inset-0 opacity-30" aria-hidden style={{ backgroundImage: 'radial-gradient(#bb865b 1px, transparent 1px)', backgroundSize: '12px 12px' }} />
            <div className="relative flex h-full min-h-[inherit] flex-col p-5 md:p-9">
              <span className="self-start rounded-lg bg-[#da8051] px-3 py-2 font-mono text-xs md:text-sm font-bold tracking-[0.12em] text-[#211622]" data-testid="label-app-comic-lab">APP 3 — COMIC LAB</span>
              <svg viewBox="0 0 280 190" role="img" aria-label="Original illustrated character specimens: a masked hero and a small horned monster" className="mx-auto my-5 w-full max-w-[270px] h-[130px] md:h-[190px]">
                <path d="M30 178Q18 112 60 55L94 75 120 36 159 96 156 178Z" fill="#50406c" stroke="#ac93c4" strokeWidth="2" />
                <path d="M40 65 26 26 69 53M97 54 123 22 116 77" fill="#da8051" stroke="#f3b078" strokeWidth="2" />
                <ellipse cx="76" cy="101" rx="47" ry="49" fill="#a0ac89" />
                <ellipse cx="62" cy="99" rx="7" ry="10" fill="#211622" /><ellipse cx="91" cy="99" rx="7" ry="10" fill="#211622" />
                <path d="M56 125Q76 139 98 123" fill="none" stroke="#211622" strokeWidth="3" strokeLinecap="round" />
                <path d="M152 178 153 113Q149 77 195 62L232 103 245 178" fill="#a15e49" stroke="#e1a27e" strokeWidth="2" />
                <path d="M163 67Q162 20 199 24T234 72L224 111Q196 141 172 109Z" fill="#ddc4a0" stroke="#f1d9b6" strokeWidth="2" />
                <path d="m164 65 33 12 38-13-12 34-24-8-26 9Z" fill="#38344b" />
                <path d="m178 78 11 3m19 0 11-3M188 110l18-1" stroke="#ffcb83" strokeWidth="3" />
                <path d="m144 162 19-28 9 44m44-39 16 39" fill="#38344b" stroke="#d4936c" strokeWidth="2" />
              </svg>
              <div className="mt-auto">
                <p className="font-display text-[3.1rem] md:text-[4.7rem] leading-[0.95] tracking-tight">Comic <span className="text-[#efa874]">Lab</span></p>
                <p className="mt-3 text-sm md:text-lg text-[#dbcdde]">Create the characters. Invent the legends. Build a universe of your own.</p>
                <p className="mt-3 md:mt-5 border-l-2 border-[#da8051] pl-3 font-mono text-[0.72rem] md:text-sm text-[#e4cbb5]">Start with: “a monster who collects forgotten dreams”</p>
                <span className="mt-4 md:mt-7 inline-flex items-center gap-2 rounded-full bg-[#da8051] px-5 py-3 font-mono text-xs font-bold tracking-[0.12em] text-[#211622] transition-transform group-hover:translate-x-1">OPEN COMIC LAB <ArrowRight size={15} /></span>
              </div>
            </div>
          </a>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {continuing[0] && <Link href={projectHref(continuing[0])} className="inline-flex items-center gap-2 hover:text-primary" data-testid="link-hero-continue">Continue "{continuing[0].title.slice(0,40)}" <ArrowRight size={15}/></Link>}
          <Link href="/multiverse" className="inline-flex items-center gap-2 hover:text-foreground" data-testid="link-shared-workspace"><Library size={15} className="text-[hsl(var(--tide))]" /> Explore & Create save to My Multiverse <ArrowRight size={14} /></Link>
          <span>Comic Lab keeps its own universe in this browser.</span>
        </div>
      </section>

      {/* Returning */}
      <section className="mx-auto max-w-7xl px-5 py-14" aria-labelledby="resume-h">
        <div className="tide-line mb-10" />
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-10">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="resume-h" className="text-4xl md:text-5xl">Doors left ajar</h2>
              <Link href="/multiverse" className="kicker text-muted-foreground hover:text-primary" data-testid="link-all-projects">All worlds</Link>
            </div>
            {projects.isLoading ? (
              <div className="mt-6 grid sm:grid-cols-3 gap-4">{[0, 1, 2].map((i) => <div key={i} className="shimmer arch aspect-[3/4]" />)}</div>
            ) : projects.isError ? (
              <div role="alert" className="mt-6 rounded-xl border border-destructive/60 p-4 text-sm flex justify-between gap-4">Your worlds could not be reached just now.<button className="underline" onClick={() => projects.refetch()} data-testid="button-retry-projects">Retry</button></div>
            ) : continuing.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed p-8 grid sm:grid-cols-[120px_1fr] gap-6 items-center">
                <WorldArt seed="empty-threshold" className="arch aspect-[3/4]" />
                <div>
                  <p className="font-display text-3xl">Nothing unfinished. Yet.</p>
                  <p className="mt-2 text-muted-foreground">Open a world and it will be kept here, mid-sentence, for whenever you come back.</p>
                </div>
              </div>
            ) : (
              <ul className="mt-6 grid sm:grid-cols-3 gap-5">
                {continuing.map((p, i) => {
                  const lead = leadPossibility(asSession(p.session));
                  return (
                    <li key={p.id} className="reveal" style={{ animationDelay: `${i * 90}ms` }}>
                      <Link href={projectHref(p)} className="portal-card group block arch aspect-[3/4] border border-[hsl(var(--brass)/0.3)]" data-testid={`link-continue-${p.id}`}>
                        <WorldArt seed={p.id + (lead?.title ?? '')} title={p.title} src={art.get(p.id)?.url} className="portal-card__art absolute inset-0" />
                        <div className="absolute inset-x-0 bottom-0 z-[2] p-4">
                          <span className="kicker text-[hsl(var(--brass))]">{modeName(p.mode)} · {timeAgo(p.updatedAt)}</span>
                          <p className="mt-1 font-display text-2xl leading-tight line-clamp-2">{p.title}</p>
                          <span className="mt-2 inline-flex items-center gap-1 text-sm text-primary">Continue <ArrowUpRight size={14} /></span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <aside aria-labelledby="act-h">
            <div className="flex items-baseline justify-between">
              <h2 id="act-h" className="text-3xl">Recently</h2>
              <Link href="/history" className="kicker text-muted-foreground hover:text-primary" data-testid="link-history">Journal</Link>
            </div>
            {activity.isLoading ? <div className="mt-6 space-y-3">{[0, 1, 2, 3].map((i) => <div key={i} className="shimmer h-12 rounded-lg" />)}</div>
              : activity.isError ? <p role="alert" className="mt-6 text-sm text-destructive">Journal unavailable. <button className="underline" onClick={() => activity.refetch()}>Retry</button></p>
              : (activity.data ?? []).length === 0 ? <p className="mt-6 text-muted-foreground">Your journal begins with your first world.</p>
              : (
                <ol className="mt-6 relative border-l border-[hsl(var(--brass)/0.3)] ml-1.5 space-y-5">
                  {(activity.data ?? []).slice(0, 6).map((a) => (
                    <li key={a.id} className="pl-5 relative">
                      <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-[hsl(var(--brass))]" />
                      <p className="kicker text-muted-foreground !text-[0.6rem]">{activityLabel(a.activityType)} · {timeAgo(a.createdAt)}</p>
                      <p className="mt-0.5 font-display text-lg leading-snug">{a.title}</p>
                    </li>
                  ))}
                </ol>
              )}
          </aside>
        </div>
      </section>

      {/* Shared technology */}
      <section className="mx-auto max-w-7xl px-5 py-16 grid lg:grid-cols-[1fr_1.1fr] gap-10 items-start" aria-labelledby="tech-h">
        <div>
          <p className="kicker text-[hsl(var(--brass))]">The shared technology</p>
          <h2 id="tech-h" className="mt-3 text-4xl md:text-5xl">Three apps. Their own creative worlds.</h2>
          <p className="mt-5 text-muted-foreground max-w-lg">Explore and Create use the shared Possibility Engine for worlds and unusual inventions. Comic Lab adds a separate character-and-story engine, with its own browser-only collection. All three use local writing rules, not a hidden AI service.</p>
          <Link href="/engine" className="mt-6 inline-flex items-center gap-2 kicker text-primary hover:underline" data-testid="link-architecture">See the architecture <ArrowRight size={14} /></Link>
        </div>
        <PlatformArchitecture compact />
      </section>

      {/* Rumoured worlds */}
      <section className="mx-auto max-w-7xl px-5 py-16" aria-labelledby="rumor-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker text-[hsl(var(--jade))]">Rumoured worlds</p>
            <h2 id="rumor-h" className="mt-2 text-4xl md:text-5xl max-w-2xl">Premises other doors might open onto</h2>
          </div>
          <button onClick={() => setSpin((s) => s + 1)} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:border-[hsl(var(--jade))]" data-testid="button-shuffle-rumors"><Shuffle size={15} /> Reveal others</button>
        </div>
        <ul className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {rumors.map((r, i) => {
            const sig = worldSignature(r);
            const isWhatIf = r.startsWith('What if');
            return (
              <li key={r + spin} className="reveal" style={{ animationDelay: `${i * 80}ms` }}>
                <Link href={isWhatIf ? '/explore' : '/create'} className="group block" data-testid={`link-rumor-${i}`}>
                  <WorldArt seed={r} title={r} className="aspect-[4/5] rounded-2xl border transition-transform duration-500 group-hover:-translate-y-1" showLabel />
                  <p className="mt-3 font-display text-xl leading-snug">{r}</p>
                  <p className="kicker !text-[0.58rem] text-muted-foreground mt-1">{sig.palette.name} · {sig.biome}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20 text-center">
        <p className="font-display italic text-3xl md:text-5xl leading-tight">"No oracle in the cloud. One particular little engine, a seed, your premise, and a place to keep what you find."</p>
        <Link href="/engine" className="mt-8 inline-flex items-center gap-2 kicker text-primary hover:underline" data-testid="link-engine">How the engine works <ArrowRight size={14} /></Link>
      </section>
    </div>
  );
}
