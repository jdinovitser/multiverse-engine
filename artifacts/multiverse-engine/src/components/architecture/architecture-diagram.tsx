import { useState } from 'react';
import { judgingApplications } from '../../lib/judging-content';

type NodeInfo = { id: string; label: string; kind: string; body: string };

const CORE_PARTS: NodeInfo[] = [
  { id: 'definition', label: 'StrategyDefinition', kind: 'Contract', body: 'A generic TypeScript contract. Each consumer declares its own input type, output type, parsing, validation and generate function. The core never knows what a "world" or a "weird object" is.' },
  { id: 'run', label: 'runStrategy', kind: 'Runner', body: 'The single shared execution path: parse input, resolve a seed, generate, validate output, finalize. Every consumer goes through the same sequence.' },
  { id: 'error', label: 'StrategyError', kind: 'Failure type', body: 'A typed error that names which stage failed. Invalid input or invalid output stops execution explicitly instead of returning partial data.' },
  { id: 'registry', label: 'createStrategyRegistry', kind: 'Registry', body: 'Names and runs strategies by id. Adding a strategy means registering it, not editing dispatch code or importing an application interface.' },
  { id: 'validation', label: 'Validation', kind: 'Guard', body: 'Input is parsed before generation and output is checked after it. Both sides of the creative rules are protected by the same mechanism.' },
  { id: 'determinism', label: 'Deterministic execution', kind: 'Seeds', body: 'A supplied seed reproduces the same result. The starter evidence below shows two recorded runs with seed 42 producing identical JSON.' },
  { id: 'handling', label: 'Error handling', kind: 'Behavior', body: 'Failures surface as StrategyError rather than silent fallbacks, so each consumer decides how to present them in its own interface.' },
];

const CONSUMERS: (NodeInfo & { tag: string })[] = [
  { id: 'whatif', tag: 'Application 1', label: judgingApplications[0].name, kind: 'Consumer', body: `${judgingApplications[0].summary} Verified features: ${judgingApplications[0].features.join('; ')}. Its application-specific creative rules live in a built-in strategy; execution goes through the shared runner via the strategy adapter.` },
  { id: 'weird', tag: 'Application 2', label: judgingApplications[1].name, kind: 'Consumer', body: `${judgingApplications[1].summary} Verified features: ${judgingApplications[1].features.join('; ')}. A different set of rules, adapted to the same public core. This is shared behavior, not shared presentation.` },
  { id: 'starter', tag: 'Developer starter', label: 'Writing warm-up', kind: 'Independent consumer', body: 'An example consumer that defines writing exercises with its own input and output types. It imports only the public core, never either application’s UI, API or storage.' },
];

const OUTSIDE: NodeInfo[] = [
  { id: 'comic', label: 'Comic Lab', kind: 'Flagship app · independent domain engine', body: 'An equally important creative application with its own local engine and separate bundle. It does not consume the shared runner, so no dependency line is invented. Product importance and runtime dependencies are different facts.' },
  { id: 'kiro', label: 'Kiro', kind: 'Development tool, not runtime', body: 'Kiro worked from specifications and architecture steering to implement the generic core, adapters, registry, starter and new tests. Nothing in the running applications imports or calls Kiro.' },
];

const ALL = [...CORE_PARTS, ...CONSUMERS, ...OUTSIDE];

export function ArchitectureDiagram() {
  const [selected, setSelected] = useState<string>('run');
  const info = ALL.find((n) => n.id === selected) ?? CORE_PARTS[1];
  const consumerOn = (id: string) => selected === id || CORE_PARTS.some((c) => c.id === selected);
  const select = (id: string) => {
    setSelected(id);
    if (window.matchMedia('(max-width: 1023px)').matches) {
      document.getElementById('diagram-detail')?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_20rem] gap-6">
      <div>
        <p id="diagram-help" className="sr-only">Each component is a toggle button. Selecting one shows its explanation in the details panel.</p>
        {/* consumers */}
        <ul className="grid md:grid-cols-3 gap-3" aria-label="Consumers of the Possibility Engine">
          {CONSUMERS.map((c) => (
            <li key={c.id}>
              <button type="button" className="arx-node" aria-pressed={selected === c.id} aria-controls="diagram-detail" aria-describedby="diagram-help" onClick={() => select(c.id)} data-testid={`node-${c.id}`}>
                <span className="flex items-center gap-2 arx-kicker !text-[0.62rem]"><span className="arx-node__dot" />{c.tag}</span>
                <span className="block mt-2 arx-display text-lg">{c.label}</span>
              </button>
              <div className="md:hidden arx-mobile-wire" aria-hidden="true" />
            </li>
          ))}
        </ul>
        {/* wires: only to the three consumers */}
        <svg className="hidden md:block w-full h-16" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
          {[50, 150, 250].map((x, i) => (
            <path key={x} data-from="engine" data-to={CONSUMERS[i].id} className={`arx-wire ${consumerOn(CONSUMERS[i].id) ? 'arx-wire--on' : ''}`} d={`M150 60 C150 30, ${x} 30, ${x} 0`} />
          ))}
        </svg>
        <div className="arx-core p-5 md:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="arx-display text-2xl md:text-3xl tracking-wide">POSSIBILITY ENGINE</h3>
            <span className="arx-kicker">packages/possibility-engine</span>
          </div>
          <p className="arx-dim text-sm mt-1">Reusable TypeScript foundation. Shared execution, no creative rules of its own.</p>
          <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2" aria-label="Inside the foundation">
            {CORE_PARTS.map((p) => (
              <li key={p.id}>
                <button type="button" className="arx-chip w-full" aria-pressed={selected === p.id} aria-controls="diagram-detail" onClick={() => select(p.id)} data-testid={`node-${p.id}`}>{p.label}</button>
              </li>
            ))}
          </ul>
        </div>
        {/* outside the dependency graph */}
        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          {OUTSIDE.map((o) => (
            <button key={o.id} type="button" className="arx-node !border-dashed" aria-pressed={selected === o.id} aria-controls="diagram-detail" onClick={() => select(o.id)} data-testid={`node-${o.id}`}>
              <span className="arx-kicker !text-[0.62rem]" style={o.id === 'comic' ? { color: 'hsl(var(--arx-comic))' } : undefined}>{o.kind}</span>
              <span className="block mt-1 arx-display text-lg">{o.label}</span>
              <span className="block text-xs arx-dim mt-1">{o.id === 'comic' ? 'Own local engine. No Possibility Engine dependency.' : 'Used while building. Not shipped, not called at runtime.'}</span>
            </button>
          ))}
        </div>
      </div>
      <aside id="diagram-detail" aria-live="polite" className="arx-panel p-5 lg:sticky lg:top-24 self-start" data-testid="panel-diagram-detail">
        <div key={info.id} className="arx-panel-enter">
          <p className="arx-kicker">{info.kind}</p>
          <h3 className="arx-display text-2xl mt-2">{info.label}</h3>
          <p className="mt-3 text-sm leading-relaxed arx-dim">{info.body}</p>
        </div>
        <div className="arx-rule my-5" />
        <dl className="text-xs space-y-3">
          <div><dt className="arx-kicker !text-[0.6rem]">Shared execution</dt><dd className="mt-1 arx-dim">Parsing order, seeds, validation, registry dispatch and typed failures. Owned by the core.</dd></div>
          <div><dt className="arx-kicker !text-[0.6rem]">Consumer-owned creative rules</dt><dd className="mt-1 arx-dim">What gets generated, its vocabulary, shape and tone. Owned by each application or starter.</dd></div>
        </dl>
      </aside>
    </div>
  );
}
