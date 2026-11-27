import { Link, useLocation } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { Door, usePageMeta } from '@/lib/engine';

const DISCOVERIES = [
  { premise: 'What if sleep was optional?', world: 'The Long Afternoon', twist: 'Night becomes a luxury good, rented by the hour in soundproof hotels.', theme: 'amber' },
  { premise: 'an umbrella', world: 'The Gossiping Canopy', twist: 'It only opens for people who tell it where they are going.', theme: 'teal' },
  { premise: 'What if maps were drawn by birds?', world: 'Altitude Cartography', twist: 'Every city has a second street plan, legible only from above.', theme: 'violet' },
  { premise: 'a tax return', world: 'The Confession Ledger', twist: 'Deductions are granted for kindness, audited by neighbours.', theme: 'amber' },
];

export default function Home() {
  usePageMeta('What if everything could be different?', 'Two doorways: alternate realities and an eccentric creative laboratory. All generated locally in your browser.');
  const [, go] = useLocation();
  return (
    <div>
      <section className="relative mx-auto max-w-7xl px-5 pt-16 md:pt-28 pb-24 text-center overflow-hidden">
        <p className="kicker text-primary rise">A collection of doorways for curious adults</p>
        <h1 className="mt-6 text-5xl sm:text-7xl md:text-[7.5rem] leading-[0.88] tracking-tight rise" style={{ animationDelay: '120ms' }}>
          What if everything <br className="hidden md:block" /> could be <em className="text-primary">different?</em>
        </h1>
        <p className="mx-auto mt-8 max-w-xl text-lg text-muted-foreground rise" style={{ animationDelay: '240ms' }}>
          Two doors. One leads to alternate realities. The other to a laboratory that refuses to take anything ordinary at face value.
        </p>
        <div className="mt-16 flex flex-col sm:flex-row justify-center items-center gap-14 md:gap-32 rise" style={{ animationDelay: '380ms' }}>
          <Door theme="amber" label="What If?" caption="Alternate realities" size={190} onActivate={() => go('/what-if')} testId="door-what-if" />
          <Door theme="teal" variant="lab" label="Make It Weird" caption="Eccentric laboratory" size={190} onActivate={() => go('/make-it-weird')} testId="door-make-it-weird" />
        </div>
        <p className="mt-10 kicker text-muted-foreground">Hover to peek. Click or press Enter to walk through.</p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 grid md:grid-cols-2 gap-6">
        <Link href="/what-if" className="group relative rounded-3xl border p-8 md:p-12 bg-card/50 overflow-hidden" data-testid="link-destination-what-if">
          <span className="kicker text-primary">Destination I</span>
          <h2 className="mt-3 text-4xl md:text-5xl italic">What If?</h2>
          <p className="mt-4 text-muted-foreground max-w-sm">Cinematic and a little ominous. Change one thing, then walk its consequences room by room: daily life, economy, love, weather.</p>
          <span className="mt-8 inline-flex items-center gap-2 text-primary">Enter <ArrowRight size={16} className="transition-transform group-hover:translate-x-1.5" /></span>
          <div aria-hidden className="absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl transition-transform duration-700 group-hover:scale-125" />
        </Link>
        <Link href="/make-it-weird" className="lab group relative rounded-3xl border-2 p-8 md:p-12 shadow-[8px_8px_0_hsl(258_38%_4%)] transition-transform hover:-rotate-1" data-testid="link-destination-weird">
          <span className="kicker text-accent">Destination II</span>
          <h2 className="mt-3 text-4xl md:text-5xl">Make It <span className="bg-secondary px-2 border-2 border-border">Weird</span></h2>
          <p className="mt-4 max-w-sm">Bright, loud, gloriously unserious. Pick a weirdness level, mutate the results, splice two ideas into one creature.</p>
          <span className="mt-8 inline-flex items-center gap-2 text-primary font-medium">Put on goggles <ArrowRight size={16} className="transition-transform group-hover:translate-x-1.5" /></span>
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <h2 className="text-4xl md:text-5xl max-w-xl">Things other travellers found behind the doors</h2>
          <p className="kicker text-muted-foreground">Illustrative examples</p>
        </div>
        <ol className="mt-12 divide-y border-y">
          {DISCOVERIES.map((d, i) => (
            <li key={d.world} className={`theme-${d.theme} grid md:grid-cols-[60px_1fr_1.2fr_1.6fr] gap-3 md:gap-8 py-8 items-baseline`}>
              <span className="font-mono text-sm" style={{ color: 'hsl(var(--tone))' }}>{String(i + 1).padStart(2, '0')}</span>
              <span className="font-mono text-sm text-muted-foreground">{d.premise}</span>
              <span className="font-display text-2xl italic">{d.world}</span>
              <span className="text-muted-foreground">{d.twist}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-24 text-center">
        <p className="font-display italic text-3xl md:text-4xl leading-snug">"No servers, no accounts, no oracle in the cloud. Just a deterministic little engine, a seed, and your premise."</p>
        <Link href="/engine" className="mt-8 inline-flex items-center gap-2 kicker text-primary hover:underline" data-testid="link-engine">Read how it works <ArrowRight size={14} /></Link>
      </section>
    </div>
  );
}
