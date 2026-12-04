import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { usePageMeta } from '@workspace/creative-platform-react/lib/engine';
import '../components/portal-hero.css';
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
        <div className="mx-auto max-w-7xl px-4 pt-4 pb-16 sm:pb-12">
          <div className="portal-hero reveal" data-testid="hero-multiverse-portals">
            <img
              src={`${import.meta.env.BASE_URL}images/multiverse-portals-hero.webp`}
              srcSet={`${import.meta.env.BASE_URL}images/multiverse-portals-hero-mobile.webp 800w, ${import.meta.env.BASE_URL}images/multiverse-portals-hero.webp 1672w`}
              sizes="(min-width: 1280px) 1244px, calc(100vw - 36px)"
              alt="Three glowing portal orbs around the Multiverse Engine: a steampunk airship world for Make It Weird, a floating castle for What If?, and a superhero city for Comic Lab."
              width={1672}
              height={941}
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="portal-hero__img"
              data-testid="img-multiverse-portals"
            />
            <Link href="/explore" className="portal-spot portal-spot--explore" data-testid="link-hero-explore" aria-label="App 1 — Explore: The What If? Experience">
              <span className="portal-spot__tag" data-testid="label-app-explore"><span className="portal-spot__kind">APP 1 — EXPLORE</span><span className="portal-spot__mobile-name">1 · What If?</span><ArrowRight className="portal-spot__go" size={13} aria-hidden /></span>
            </Link>
            <Link href="/create" className="portal-spot portal-spot--create" data-testid="link-hero-create" aria-label="App 2 — Create: The Make It Weird Experience">
              <span className="portal-spot__tag" data-testid="label-app-create"><span className="portal-spot__kind">APP 2 — CREATE</span><span className="portal-spot__mobile-name">2 · Make It Weird</span><ArrowRight className="portal-spot__go" size={13} aria-hidden /></span>
            </Link>
            {/* Separate artifact: full document navigation, not the client router. */}
            <a href="/comic-lab/" className="portal-spot portal-spot--comic" data-testid="link-hero-comic-lab" aria-label="App 3 — Comic Lab: The Character and Story Universe">
              <span className="portal-spot__tag" data-testid="label-app-comic-lab"><span className="portal-spot__kind">APP 3 — COMIC LAB</span><span className="portal-spot__mobile-name">3 · Comic Lab</span><ArrowRight className="portal-spot__go" size={13} aria-hidden /></span>
            </a>
          </div>
        </div>
      </section>
      <EngineShowcase />
    </div>
  );
}
