import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ArrowUpRight, Compass, FlaskConical, Library, Shuffle } from 'lucide-react';
import { PlatformArchitecture } from '@/components/platform-architecture';
import { useListAllMultiverseImages, useListMultiverseActivity, useListMultiverseProjects } from '@workspace/api-client-react';
import { usePageMeta, timeAgo } from '@/lib/engine';
import { Portal } from '@/components/portal';
import { StaticPlate, WorldArt } from '@/components/world-art';
import { LIST_QUERY, activityLabel, asSession, leadPossibility, modeName, newestReadyByProject, projectHref } from '@/lib/projects';
import { worldSignature } from '@/lib/art';
import type { StaticArtKey } from '@/lib/art';

const APPS: { href: string; art: StaticArtKey; code: string; name: string; question: string; line: string; input: string; flow: string; outcome: string; cta: string; icon: typeof Compass; tone: string; lab?: boolean }[] = [
  { href: '/explore', art: 'forest', code: 'EXPLORE', name: 'The What If? Experience', question: 'What if everything were different?', line: 'Discover alternate possibilities, unexpected scenarios, and branching realities.',
    input: 'A hypothetical: "What if humans never needed sleep?"', flow: 'Open three doors, walk ten rooms of consequence, follow decisions down branching paths.', outcome: 'A mapped web of alternate realities.', cta: 'ENTER EXPLORE', icon: Compass, tone: 'var(--jade)' },
  { href: '/create', art: 'lab', code: 'CREATE', name: 'The Make It Weird Experience', question: 'What if ordinary became extraordinary?', line: 'Transform everyday ideas into unexpected creative concepts.',
    input: 'An ordinary thing: "an umbrella", "Tuesday afternoons".', flow: 'Set the weirdness dial, run lab mutations, splice two specimens together.', outcome: 'A gallery of invented, surprising concepts.', cta: 'ENTER CREATE', icon: FlaskConical, tone: 'var(--ember)', lab: true },
];

const RUMORS = [
  'a lighthouse that keeps the dark in', 'What if rain fell upward on Sundays?', 'a library with one book per citizen', 'What if cities migrated each winter?',
  'a staircase that remembers footsteps', 'What if colours had to be licensed?', 'an orchard grown from old letters', 'What if tides followed music?', 'a tram line to yesterday',
];

export default function Home() {
  usePageMeta('One Engine. Two Ways to Explore Possibility.', 'Possibility Engine powers two distinct experiences: Explore, the What If? experience, and Create, the Make It Weird experience.');
  const projects = useListMultiverseProjects(undefined, { query: { ...LIST_QUERY } });
  const activity = useListMultiverseActivity(undefined, { query: { ...LIST_QUERY } });
  const images = useListAllMultiverseImages({ query: { ...LIST_QUERY } });
  const art = useMemo(() => newestReadyByProject(images.data), [images.data]);
  const recent = (projects.data ?? []).filter((p) => !p.deletedAt).slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const continuing = recent.filter((p) => p.status === 'in-progress').slice(0, 3);
  const [spin, setSpin] = useState(0);
  const rumors = useMemo(() => Array.from({ length: 4 }, (_, i) => RUMORS[(spin * 4 + i * 2 + spin) % RUMORS.length]), [spin]);
  const returning = recent.length > 0;

  return (
    <div className="overflow-x-clip">
      {/* Entrance */}
      <section className="relative">
        <div className="aurora" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-5 pt-10 md:pt-16 pb-16 grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
          <div className="order-1">
            <p className="kicker text-[hsl(var(--brass))] reveal">Possibility Engine{returning ? ' · welcome back, traveller' : ' · one platform, two applications'}</p>
            <h1 className="display-xl mt-5 text-[3rem] sm:text-6xl md:text-7xl xl:text-[6.4rem] reveal" style={{ animationDelay: '120ms' }}>
              One Engine. <em className="text-primary">Two Ways</em> to Explore Possibility.
            </h1>
            <p className="mt-7 max-w-lg text-lg text-muted-foreground reveal" style={{ animationDelay: '240ms' }}>
              One reusable engine powers two distinct applications. <span className="text-foreground">Explore</span> investigates hypothetical worlds and their consequences. <span className="text-foreground">Create</span> transforms ordinary objects and ideas into unexpected creative concepts.
            </p>
            <div className="mt-9 flex flex-wrap gap-3 reveal" style={{ animationDelay: '360ms' }}>
              <Link href="/explore" className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-medium text-primary-foreground" data-testid="link-hero-explore">
                Enter Explore <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/create" className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 hover:border-[hsl(var(--brass))] transition-colors" data-testid="link-hero-create">Enter Create</Link>
            </div>
            {continuing[0] && <Link href={projectHref(continuing[0])} className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary" data-testid="link-hero-continue">Continue "{continuing[0].title.slice(0,40)}" <ArrowRight size={15}/></Link>}
          </div>
          <div className="order-2 mx-auto w-full max-w-[min(30rem,56vw)] lg:max-w-[min(30rem,82vw)] reveal" style={{ animationDelay: '80ms' }}>
            <Portal art="entrance" label="A brass portal opening onto a luminous other world" />
            <p className="mt-4 text-center plate-label inline-block w-full !bg-transparent text-muted-foreground">Original plate · static artwork · move your cursor to look through</p>
          </div>
        </div>
      </section>

      {/* Two applications */}
      <section className="mx-auto max-w-7xl px-5 pb-6" aria-labelledby="apps-h">
        <h2 id="apps-h" className="kicker text-muted-foreground">Two applications on one engine</h2>
        <div className="mt-5 grid md:grid-cols-2 gap-6">
          {APPS.map((a) => (
            <Link key={a.href} href={a.href} className={`group relative grid sm:grid-cols-[150px_1fr] overflow-hidden rounded-3xl transition-transform hover:-translate-y-1 ${a.lab ? 'lab lab-card !rounded-3xl' : 'border border-[hsl(var(--jade)/0.45)] bg-card/60'}`} data-testid={`link-app-${a.code.toLowerCase()}`}>
              <StaticPlate k={a.art} className={`h-36 sm:h-full ${a.lab ? 'border-b-2 sm:border-b-0 sm:border-r-2 border-border' : ''}`} imgClassName="transition-transform duration-700 group-hover:scale-105" showLabel={false} />
              <div className="p-6 md:p-7 flex flex-col">
                <p className="kicker flex items-center gap-2" style={{ color: a.lab ? 'hsl(var(--primary))' : `hsl(${a.tone})` }}><a.icon size={14} /> {a.code} · {a.name}</p>
                <h3 className={`mt-3 text-3xl md:text-4xl leading-[1.02] ${a.lab ? '' : 'italic'}`}>{a.question}</h3>
                <p className="mt-2 text-sm opacity-80">{a.line}</p>
                <dl className="mt-4 grid gap-1.5 text-sm">
                  {([['You bring', a.input], ['You do', a.flow], ['You leave with', a.outcome]] as const).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[96px_1fr] gap-2"><dt className="kicker !text-[0.56rem] opacity-60 pt-0.5">{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
                <span className={`mt-5 self-start inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs tracking-[0.18em] ${a.lab ? 'bg-primary text-primary-foreground border-2 border-border' : 'bg-[hsl(var(--jade))] text-primary-foreground'}`}>
                  {a.cta} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <Link href="/multiverse" className="mt-5 flex items-center gap-3 rounded-2xl border border-dashed px-5 py-3 text-sm text-muted-foreground hover:text-foreground" data-testid="link-shared-workspace">
          <Library size={16} className="text-[hsl(var(--tide))]" /> Both apps save into one shared workspace, My Multiverse, and any world can be narrated by the Storyteller. <ArrowRight size={14} className="ml-auto shrink-0" />
        </Link>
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
          <h2 id="tech-h" className="mt-3 text-4xl md:text-5xl">One foundation, two very different journeys</h2>
          <p className="mt-5 text-muted-foreground max-w-lg">Possibility Engine separates its underlying possibility-generation capabilities from the applications that use them. Explore and Create demonstrate how one shared foundation can support different user experiences, creative workflows, and outcomes.</p>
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
