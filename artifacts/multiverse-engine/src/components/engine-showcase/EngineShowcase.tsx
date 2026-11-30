import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, Pause, Play } from 'lucide-react';
import './engine-showcase.css';

const BASE = import.meta.env.BASE_URL;
const GIF = `${BASE}images/engine-machine.gif`;
const STILL = `${BASE}images/engine-machine.svg`;

function useMotionAllowed() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const check = () => setAllowed(!mq.matches && !document.documentElement.classList.contains('calm'));
    check();
    mq.addEventListener('change', check);
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => { mq.removeEventListener('change', check); mo.disconnect(); };
  }, []);
  return allowed;
}

export function EngineShowcase() {
  const motionAllowed = useMotionAllowed();
  const [paused, setPaused] = useState(false);
  const playing = motionAllowed && !paused;

  return (
    <section id="engine-showcase" className="engine-show" aria-labelledby="engine-show-h" data-testid="section-engine-showcase">
      <div className="engine-show__inner">
        <header className="engine-show__head">
          <p className="engine-show__kicker">Under the floorboards · Conceptual illustration</p>
          <h2 id="engine-show-h" className="engine-show__title">The machine behind <em>three</em> apps</h2>
          <p className="engine-show__lede">One collection, two engines. What If? and Make It Weird draw from the same local Possibility Engine. Comic Lab runs its own character and comic engine entirely in your browser.</p>
        </header>

        <figure className="engine-show__figure">
          <div className="engine-show__stage">
            <img
              key={playing ? 'gif' : 'still'}
              src={playing ? GIF : STILL}
              width={960}
              height={600}
              loading="lazy"
              decoding="async"
              alt="Illustrated brass machine. A central Possibility Engine with a rotating rune ring, gears and tesla coils sends sparks through pipes to a gold portal labelled What If? and a bubbling flask labelled Make It Weird. A separate orange printing press labelled Comic Lab has its own gears and prints comic pages, linked only by a dotted collection line. A dashed blueprint box labelled Kiro, specs prepared, development preparation, not runtime, sits above."
              className="engine-show__img"
              data-testid="img-engine-machine"
            />
            <button
              type="button"
              className="engine-show__toggle"
              onClick={() => setPaused((p) => !p)}
              disabled={!motionAllowed}
              aria-pressed={!playing}
              data-testid="button-toggle-engine-animation"
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {!motionAllowed ? 'Motion reduced' : playing ? 'Pause animation' : 'Resume animation'}
            </button>
          </div>
          <figcaption className="engine-show__caption">An illustrated view of how the apps fit together, not a live system monitor. Pause to inspect the machine. A still image appears when reduced motion is on.</figcaption>
        </figure>

        <ol className="engine-show__legend">
          <li className="engine-show__part engine-show__part--explore">
            <span className="engine-show__num">01</span>
            <h3>What If?</h3>
            <p>Gold portal. Asks the shared Possibility Engine for hypothetical worlds.</p>
            <Link href="/explore" className="engine-show__link" data-testid="link-engine-explore">Open What If? <ArrowRight size={13} /></Link>
          </li>
          <li className="engine-show__part engine-show__part--core">
            <span className="engine-show__num">◆</span>
            <h3>Possibility Engine</h3>
            <p>Shared, deterministic and local. No paid AI calls. Feeds Apps 1 and 2 only.</p>
            <Link href="/engine" className="engine-show__link" data-testid="link-engine-insights">How the engine works <ArrowRight size={13} /></Link>
          </li>
          <li className="engine-show__part engine-show__part--weird">
            <span className="engine-show__num">02</span>
            <h3>Make It Weird</h3>
            <p>Bubbling flask and weirdness dial. Same shared engine, different experience.</p>
            <Link href="/create" className="engine-show__link" data-testid="link-engine-create">Open Make It Weird <ArrowRight size={13} /></Link>
          </li>
          <li className="engine-show__part engine-show__part--comic">
            <span className="engine-show__num">03</span>
            <h3>Comic Lab</h3>
            <p>Its own printing press: a separate browser-only character and comic engine. It does not use the Possibility Engine or server saves.</p>
            <a href="/comic-lab/" className="engine-show__link" data-testid="link-engine-comic-lab">Open Comic Lab <ArrowRight size={13} /></a>
          </li>
          <li className="engine-show__part engine-show__part--kiro">
            <span className="engine-show__num">--</span>
            <h3>Kiro · specs prepared</h3>
            <p>Development preparation only. Requirement and steering files exist in the repository; Kiro has not been run, is not part of the runtime, and no Kiro implementation has been verified.</p>
          </li>
        </ol>
      </div>
    </section>
  );
}

export default EngineShowcase;
