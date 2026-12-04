import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, Pause, Play } from 'lucide-react';
import './engine-showcase.css';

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

const APPS = [
  { key: 'explore', num: 'APP 1', name: 'What If?', desc: 'Explore alternate realities and branching possibilities.', cta: 'Open What If?', href: '/explore', testid: 'link-engine-explore', internal: true },
  { key: 'weird', num: 'APP 2', name: 'Make It Weird', desc: 'Create unusual ideas, experiments, and unexpected concepts.', cta: 'Open Make It Weird', href: '/create', testid: 'link-engine-create', internal: true },
  { key: 'comic', num: 'APP 3', name: 'Comic Lab', desc: 'Create characters, heroes, villains, teams, matchups, and comic universes.', cta: 'Open Comic Lab', href: '/comic-lab/', testid: 'link-engine-comic-lab', internal: false },
] as const;

const KIRO = [
  { n: 'Specs', d: 'Defined the architecture, requirements, and implementation phases.' },
  { n: 'Steering', d: 'Established shared engineering standards, architecture, and application boundaries.' },
  { n: 'Kiro Agent', d: 'Assisted with architecture, implementation, debugging, and refinement.' },
  { n: 'Hooks & Testing', d: 'Contract hook configured; tests verified in Replit.' },
  { n: 'Documentation', d: 'Captured decisions, implementation details, and project guidance.' },
];

function Glyph({ k }: { k: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="es-glyph">
      <use href={`${import.meta.env.BASE_URL}images/engine-app-glyphs.svg#${k}`} />
    </svg>
  );
}

function Core() {
  return (
    <img
      src={`${import.meta.env.BASE_URL}images/engine-core-rotor.svg`}
      width={240}
      height={240}
      loading="lazy"
      decoding="async"
      alt=""
      aria-hidden
      className="es-core__svg es-core__rotor"
    />
  );
}

export function EngineShowcase() {
  const motionAllowed = useMotionAllowed();
  const [paused, setPaused] = useState(false);
  const playing = motionAllowed && !paused;

  return (
    <section id="engine-showcase" className={`engine-show ${playing ? 'is-playing' : 'is-still'}`} aria-labelledby="engine-show-h" data-testid="section-engine-showcase">
      <div className="engine-show__inner">
        <header className="engine-show__head">
          <p className="engine-show__kicker">One engine · Three applications</p>
          <h2 id="engine-show-h" className="engine-show__title">The machine behind <em>three</em> apps</h2>
          <p className="engine-show__lede">One Possibility Engine. Three creative applications. Limitless ways to explore, invent, and create.</p>
        </header>

        <figure className="es-machine" aria-label="Diagram: one shared Multiverse Engine connects directly and equally to three applications, What If?, Make It Weird and Comic Lab. Built with Kiro supports the engine below.">
          <div className="es-machine__toolbar">
            <span className="es-machine__tag">ONE SHARED ENGINE → THREE DISTINCT APPLICATIONS</span>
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

          <div className="es-core" data-testid="node-engine-core">
            <Core />
            <div className="es-core__label">
              <span className="es-core__eyebrow">Multiverse Engine</span>
              <strong>Shared Possibility Engine</strong>
            </div>
          </div>

          <ol className="es-apps">
            {APPS.map((a) => (
              <li key={a.key} className={`es-app es-app--${a.key}`} data-testid={`node-app-${a.key}`}>
                <svg className="es-conn" viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden data-testid={`connector-${a.key}`}>
                  <path d="M10 0V100" className="es-conn__pipe" />
                  <path d="M10 0V100" className="es-conn__flow" />
                </svg>
                <div className="es-app__card">
                  <div className="es-app__top">
                    <span className="es-app__num">{a.num}</span>
                    <Glyph k={a.key} />
                  </div>
                  <h3 className="es-app__name">{a.name}</h3>
                  <p className="es-app__desc">{a.desc}</p>
                  {a.internal ? (
                    <Link href={a.href} className="es-app__link" data-testid={a.testid}>{a.cta} <ArrowRight size={14} /></Link>
                  ) : (
                    <a href={a.href} className="es-app__link" data-testid={a.testid}>{a.cta} <ArrowRight size={14} /></a>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <figcaption className="es-machine__caption">Platform illustration, not a runtime call graph. What If? and Make It Weird use the shared strategy runner; Comic Lab currently retains its own local generation engine.</figcaption>
        </figure>

        <section id="kiro-contributions" className="es-kiro" aria-labelledby="es-kiro-h" data-testid="section-kiro-contributions">
          <div className="es-kiro__bus" aria-hidden><span /></div>
          <div className="es-kiro__head">
            <p className="es-kiro__eyebrow">Engineering contribution layer · development, not runtime</p>
            <h3 id="es-kiro-h" className="es-kiro__title">BUILT WITH KIRO</h3>
            <p className="es-kiro__lede">Kiro is the engineering environment behind the shared foundation: the generic strategy runner and registry, a starter consumer, graph, pipeline and persistence interfaces, specs, steering and test contracts. The original app experiences were built earlier in Replit.</p>
          </div>
          <ol className="es-kiro__grid">
            {KIRO.map((k, i) => (
              <li key={k.n} className="es-kiro__item" data-testid={`kiro-item-${i + 1}`}>
                <span className="es-kiro__n">{String(i + 1).padStart(2, '0')}</span>
                <h4>{k.n}</h4>
                <p>{k.d}</p>
              </li>
            ))}
          </ol>
          <div className="es-kiro__foot">
            <span>Kiro hook configured, not yet triggered. Test runs were executed separately in Replit.</span>
            <Link href="/architecture" className="es-kiro__link" data-testid="link-kiro-architecture">See the architecture <ArrowRight size={14} /></Link>
          </div>
        </section>

        <div className="es-foot">
          <Link href="/engine" className="es-kiro__link" data-testid="link-engine-insights">How the engine works <ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  );
}

export default EngineShowcase;
