import { Link } from 'wouter';
import { ArrowRight, Compass, FlaskConical } from 'lucide-react';
import { usePageMeta } from '@workspace/creative-platform-react/lib/engine';
import { StaticPlate } from '@workspace/creative-platform-react/components/world-art';
import { WeirdObject } from '../../../../apps/make-it-weird/src/components/weird-objects';
import { DimensionalPortal } from '../../../../apps/what-if/src/components/dimensional-portal';
import '../../../../apps/what-if/src/styles/portal-chamber.css';
import { EngineShowcase } from '../components/engine-showcase/EngineShowcase';

export default function Home() {
  usePageMeta('Three Creative Apps. Choose Your Universe.', 'Explore hypothetical worlds with What If?, invent unusual objects with Make It Weird, or create a character and story universe in Comic Lab.');

  return (
    <div className="overflow-x-clip">
      {/* Three independent creative destinations: the selector IS the opening */}
      <section className="relative" aria-labelledby="apps-h">
        <div className="mx-auto max-w-7xl px-4 pt-4 md:pt-8 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 id="apps-h" className="font-display text-2xl md:text-4xl">Three apps. Choose yours.</h1>
          <p className="kicker !text-[0.6rem] text-muted-foreground">Multiverse Engine · App collection</p>
        </div>
        <p className="mx-auto max-w-7xl px-4 pt-3 text-muted-foreground">Explore a hypothetical world, reinvent an everyday object, or build a cast of original characters. Each app has its own creative space.</p>
        <div className="mx-auto max-w-7xl px-4 pt-3 pb-8 grid md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-5">
          {/* EXPLORE */}
          <Link href="/explore" className="app-door app-door--explore group relative block overflow-hidden rounded-[1.75rem] md:rounded-[2.5rem] border-2 border-[#caa65d] bg-[#160d26] min-h-[410px] md:min-h-[600px] reveal" data-testid="link-hero-explore" aria-label="App 1 — Explore: The What If? Experience">
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 65% 25%, #593780 0%, #211331 45%, #100b1b 85%)' }} aria-hidden />
            <div className="absolute top-8 right-[-1rem] w-[230px] md:w-[310px] opacity-90 pointer-events-none" aria-hidden><DimensionalPortal still /></div>
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(180deg, transparent 20%, rgb(16 11 27 / .25) 38%, #100b1b 64%)' }} aria-hidden />
            <div className="relative z-[2] flex h-full min-h-[inherit] flex-col p-5 md:p-9 text-[#f6eddd]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-lg bg-[#e4bc70] px-3 py-2 font-mono text-xs md:text-sm font-bold tracking-[0.12em] text-[#21122f]" data-testid="label-app-explore"><Compass size={16} /> APP 1 — EXPLORE</span>
                <span className="kicker !text-[0.58rem] opacity-75 hidden sm:inline">Portals · alternate worlds</span>
              </div>
              <div className="mt-auto">
                <p className="font-display italic text-[3.1rem] leading-[0.9] md:text-[5.6rem] tracking-tight">What If?</p>
                <p className="mt-2 text-sm md:text-lg opacity-90 max-w-md">Ask a What If question. Open a portal to alternate worlds and uncover their secrets.</p>
                <p className="mt-3 md:mt-5 font-mono text-[0.72rem] md:text-sm border-l-2 border-[#e4bc70] pl-3 opacity-95"><span className="opacity-70">You type: </span>"What if humans never needed sleep?"</p>
                <span className="mt-4 md:mt-7 inline-flex items-center gap-2 rounded-full bg-[#e4bc70] px-5 py-3 font-mono text-xs tracking-[0.12em] text-[#21122f] transition-transform group-hover:translate-x-1">OPEN WHAT IF? <ArrowRight size={15} /></span>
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
                <span className="mt-4 md:mt-7 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 font-mono text-xs font-bold tracking-[0.1em] text-primary-foreground shadow-[4px_4px_0_hsl(var(--secondary))] transition-transform group-hover:-translate-y-0.5">OPEN MAKE IT WEIRD <ArrowRight size={15} /></span>
              </div>
            </div>
          </Link>
          {/* Separate artifact: use a full navigation rather than the ecosystem's client router. */}
          <a href="/comic-lab/" className="app-door group relative block overflow-hidden rounded-[1.75rem] md:rounded-[2.5rem] border-2 border-[#da8051] bg-[#181422] text-[#f3e9df] min-h-[310px] md:min-h-[600px] reveal" style={{ animationDelay: '200ms' }} data-testid="link-hero-comic-lab" aria-label="App 3 — Comic Lab: The Character and Story Universe">
            <div className="absolute inset-0 opacity-30" aria-hidden style={{ backgroundImage: 'radial-gradient(#bb865b 1px, transparent 1px)', backgroundSize: '12px 12px' }} />
            <div className="relative flex h-full min-h-[inherit] flex-col p-5 md:p-9">
              <span className="self-start rounded-lg bg-[#da8051] px-3 py-2 font-mono text-xs md:text-sm font-bold tracking-[0.12em] text-[#211622]" data-testid="label-app-comic-lab">APP 3 — COMIC LAB</span>
              <img
                src={`${import.meta.env.BASE_URL}images/comic-lab-studio.webp`}
                alt="Illustrative studio artwork: an open graphic novel with detailed character panels and concept sketches beside a drawing pen."
                width={720}
                height={720}
                loading="lazy"
                decoding="async"
                className="my-5 w-full h-[190px] md:h-[220px] rounded-xl border border-[#da8051]/40 object-cover object-[50%_55%]"
                data-testid="img-home-comic-lab"
              />
              <div className="mt-auto">
                <p className="font-display text-[3.1rem] md:text-[4.7rem] leading-[0.95] tracking-tight">Comic <span className="text-[#efa874]">Lab</span></p>
                <p className="mt-3 text-sm md:text-lg text-[#dbcdde]">Create original characters. Turn their stories into illustrated comic books you can read and keep.</p>
                <p className="mt-3 md:mt-5 border-l-2 border-[#da8051] pl-3 font-mono text-[0.72rem] md:text-sm text-[#e4cbb5]">Start with: “a monster who collects forgotten dreams”</p>
                <span className="mt-4 md:mt-7 inline-flex items-center gap-2 rounded-full bg-[#da8051] px-5 py-3 font-mono text-xs font-bold tracking-[0.12em] text-[#211622] transition-transform group-hover:translate-x-1">OPEN COMIC LAB <ArrowRight size={15} /></span>
              </div>
            </div>
          </a>
        </div>
      </section>
      <EngineShowcase />
    </div>
  );
}
