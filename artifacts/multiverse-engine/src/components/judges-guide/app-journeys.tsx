import { useState, type KeyboardEvent } from 'react';
import { Link } from 'wouter';
import { ArrowUpRight } from 'lucide-react';
import { judgingApplications } from '../../lib/judging-content';
import { DimensionalPortal } from '../../../../../apps/what-if/src/components/dimensional-portal';
import { WeirdObject } from '../../../../../apps/make-it-weird/src/components/weird-objects';

const comicArt = `${import.meta.env.BASE_URL}images/comic-lab-studio.webp`;

function Artwork({ id }: { id: string }) {
  if (id === 'what-if') return <div className="jg-art grid place-items-center p-6"><div className="w-[62%]" aria-hidden="true"><DimensionalPortal still /></div><span className="jg-art__tag">Artwork · portal illustration</span></div>;
  if (id === 'make-it-weird') return <div className="jg-art grid place-items-center p-8"><WeirdObject kind="umbrella" title="Illustrated artwork: an umbrella on legs" className="h-full w-full" /><span className="jg-art__tag">Artwork · not a generated result</span></div>;
  return <div className="jg-art"><img src={comicArt} alt="Illustrated artwork of the Comic Lab studio" loading="lazy" /><span className="jg-art__tag">Artwork · studio illustration</span></div>;
}

function Launch({ id, href, name }: { id: string; href: string; name: string }) {
  const cls = 'arx-btn !py-2.5 text-sm';
  const body = <>Launch {name} <ArrowUpRight size={15} aria-hidden="true" /></>;
  return id === 'comic-lab'
    ? <a href={href} className={cls} data-testid={`link-launch-${id}`}>{body}</a>
    : <Link href={href} className={cls} data-testid={`link-launch-${id}`}>{body}</Link>;
}

export function AppJourneys() {
  const [active, setActive] = useState(0);
  const app = judgingApplications[active];
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = (active + (e.key === 'ArrowRight' ? 1 : -1) + judgingApplications.length) % judgingApplications.length;
    setActive(n);
    document.getElementById(`jg-tab-${judgingApplications[n].id}`)?.focus();
  };
  return (
    <div>
      <div role="tablist" aria-label="Creative experiences" className="flex flex-wrap gap-2" onKeyDown={onKey}>
        {judgingApplications.map((a, i) => (
          <button key={a.id} id={`jg-tab-${a.id}`} role="tab" type="button" aria-selected={i === active} aria-controls="jg-app-panel" tabIndex={i === active ? 0 : -1}
            className={`jg-app-tab ${a.consumesCore ? '' : 'jg-app-tab--comic'}`} onClick={() => setActive(i)} data-testid={`tab-app-${a.id}`}>
            <span className="arx-mono text-xs opacity-60 mr-2">0{i + 1}</span>{a.name}
          </button>
        ))}
      </div>
      <div id="jg-app-panel" role="tabpanel" aria-labelledby={`jg-tab-${app.id}`} className="mt-6">
        <div key={app.id} className="jg-fade grid md:grid-cols-[0.9fr_1.1fr] gap-8 items-start">
          <div>
            <Artwork id={app.id} />
            <p className={`mt-3 arx-kicker !text-[0.6rem] ${app.consumesCore ? '' : '!text-[hsl(var(--arx-comic))]'}`} data-testid={`status-core-${app.id}`}>
              {app.consumesCore ? 'Consumes the Possibility Engine' : 'Own local engine · not a Possibility Engine consumer'}
            </p>
          </div>
          <div className="jg-min0">
            <p className="arx-display text-2xl md:text-3xl leading-tight">{app.premise}</p>
            <p className="mt-3 arx-dim">{app.summary}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {app.features.map((f) => <li key={f} className="arx-chip !cursor-default">{f}</li>)}
            </ul>
            <p className="arx-kicker mt-7 mb-1">Try it in about a minute</p>
            <ol className="jg-steps text-sm">{app.steps.map((s) => <li key={s} className="jg-step"><span>{s}</span></li>)}</ol>
            <p className="mt-5 text-sm"><span className="arx-kicker !text-[0.6rem] block mb-1">What to look for</span>{app.lookFor}</p>
            <p className="mt-4 text-xs arx-caveat p-3"><span className="arx-caveat-ink font-semibold">Boundary. </span>{app.boundary}</p>
            <div className="mt-6"><Launch id={app.id} href={app.href} name={app.name} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
