import { ChevronRight } from 'lucide-react';
import { additionalEvidence, guideVerification } from '../../lib/architecture-evidence';
import { judgingCriteria, kiroEngineeringSteps } from '../../lib/judging-content';
import { goToSection } from './guide-progress';

export function KiroTimeline() {
  return (
    <ol className="jg-timeline">
      {kiroEngineeringSteps.map((s, i) => (
        <li key={s.title} className="jg-tl-item" data-testid={`step-kiro-${i + 1}`}>
          <span className="jg-tl-num">{i + 1}</span>
          <div><p className="arx-kicker !text-[0.62rem]">Step {i + 1}</p><h3 className="text-lg mt-0.5">{s.title.toUpperCase()}</h3><p className="text-sm arx-dim mt-1">{s.detail}</p></div>
        </li>
      ))}
    </ol>
  );
}

export function CriteriaCards() {
  return (
    <ol className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
      {judgingCriteria.map((c, i) => (
        <li key={c.title} className="arx-panel p-5 flex flex-col" data-testid={`card-criterion-${i + 1}`}>
          <span className="arx-mono text-xs text-[hsl(var(--arx-violet))]">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="text-xl mt-1">{c.title.toUpperCase()}</h3>
          <p className="text-sm mt-3 leading-relaxed">{c.why}</p>
          <p className="text-xs arx-dim mt-3"><span className="arx-kicker !text-[0.58rem] block mb-1">Evidence to inspect</span>{c.evidence}</p>
          <a href={c.href} className="mt-auto pt-4 text-sm text-[hsl(var(--arx-lilac))] hover:underline" onClick={(e) => { e.preventDefault(); goToSection(c.href.slice(1)); }} data-testid={`link-criterion-${i + 1}`}>Go to evidence</a>
        </li>
      ))}
      <li className="arx-panel p-5 text-sm arx-dim !border-dashed">These are the competition's criteria, used as an index. We do not score ourselves or predict placement.</li>
    </ol>
  );
}

const KIRO = ['Specification-driven implementation', 'Architecture steering', 'Reusable TypeScript foundation', 'Contracts, runner and registry', 'Adapting What If? and Make It Weird generation paths to the core', 'Independent starter consumer', 'Tests protecting the new architecture', 'Phase 2 causal branching, lineage map and comparisons'];
const REPLIT = ['Existing creative application development and integration context', 'Original strategies and separate browser entry preparation', 'Requirements authoring for the foundation', 'Subsequent implementation stabilization', 'Workspace validation, build and regression verification', 'Locally recorded 2:50 narrated demo; public YouTube link pending'];

export function AttributionColumns() {
  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="arx-panel jg-col-kiro p-6" data-testid="panel-attribution-kiro">
        <p className="arx-kicker">Kiro</p><h3 className="text-xl mt-1">ENGINEERING AND IMPLEMENTATION</h3>
        <ul className="mt-4 space-y-2 text-sm">{KIRO.map((k) => <li key={k} className="flex gap-2"><span className="text-[hsl(var(--arx-violet))]" aria-hidden="true">/</span>{k}</li>)}</ul>
        <p className="text-xs arx-dim mt-4">Development tool only. Nothing at runtime imports or calls Kiro. The configured contract-guard hook has not been fired.</p>
      </div>
      <div className="arx-panel jg-col-replit p-6" data-testid="panel-attribution-replit">
        <p className="arx-kicker !text-[hsl(var(--arx-ice))]">Replit</p><h3 className="text-xl mt-1">APPLICATION DEVELOPMENT AND VALIDATION</h3>
        <ul className="mt-4 space-y-2 text-sm">{REPLIT.map((k) => <li key={k} className="flex gap-2"><span className="text-[hsl(var(--arx-ice))]" aria-hidden="true">/</span>{k}</li>)}</ul>
        <p className="text-xs arx-dim mt-4">Kiro authored the initial foundation. Replit subsequently stabilized it and validated the Phase 2 integration; dated reports keep those contributions separate.</p>
      </div>
    </div>
  );
}

export function GuideChecks() {
  return (
    <div className="arx-panel p-5" data-testid="panel-showcase-checks">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="arx-kicker">Recorded Replit checks · {guideVerification.date}</p>
        <p className="arx-display text-3xl">{guideVerification.total}<span className="text-xs arx-dim ml-2 font-normal">component and evidence checks</span></p>
      </div>
      <p className="text-sm mt-2">{guideVerification.detail}</p>
      <p className="text-xs arx-dim mt-2">{guideVerification.scope}</p>
    </div>
  );
}

const additional = additionalEvidence;

export function AdditionalEvidence() {
  if (!additional.length) return null;
  return (
    <ul className="space-y-2">
      {additional.map((a, i) => (
        <li key={a.path}>
          <details className="arx-panel jg-min0">
            <summary className="flex items-center gap-3 p-4" data-testid={`toggle-extra-evidence-${i}`}>
              <ChevronRight size={16} className="arx-chev text-[hsl(var(--arx-lilac))] shrink-0" aria-hidden="true" />
              <span className="font-semibold text-sm">{a.title}</span>
              <span className="arx-mono text-xs arx-dim ml-auto truncate hidden sm:inline">{a.path}</span>
            </summary>
            <p className="arx-mono text-xs arx-dim px-4 pb-2 sm:hidden break-all">{a.path}</p>
            <pre className="arx-code !rounded-none !border-x-0 !border-b-0 whitespace-pre-wrap break-words" tabIndex={0} aria-label={`Contents of ${a.path}`}>{a.text}</pre>
          </details>
        </li>
      ))}
    </ul>
  );
}

export const REPO_PATHS = [
  ['Possibility Engine core', 'packages/possibility-engine/core.ts'],
  ['Engine index and adapters', 'packages/possibility-engine/index.ts'],
  ['Writing starter', 'examples/engine-starter/src/warmup.ts'],
  ['Kiro specifications', '.kiro/specs/skeleton-foundation/'],
  ['Kiro steering', '.kiro/steering/architecture.md'],
  ['Foundation tests', 'packages/possibility-engine/core.test.ts'],
  ['Baseline tests', 'packages/possibility-engine/skeleton-baseline.test.ts'],
  ['Validation documentation', 'docs/phase-1-validation.md'],
  ['Development provenance', 'docs/development-provenance.md'],
  ['Kiro contribution write-up', 'docs/KIRO-CONTRIBUTION.md'],
  ['Current correction validation', 'docs/final-submission-validation.md'],
] as const;
