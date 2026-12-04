import { CheckCircle2, CircleDashed, GitBranch, Lock } from 'lucide-react';
import { architectureSnapshot, guideVerification, phase1Verification, showcaseVerification, starterEvidence } from '../../lib/architecture-evidence';
import { CodeBlock } from './code-block';

const STAGES = [
  { n: '1', title: 'EXISTING EXPERIENCES', who: 'Replit work', body: 'What If? and Make It Weird were existing creative experiences with their own generation behavior, original strategies and separate browser entry preparation.' },
  { n: '2', title: 'KIRO-IMPLEMENTED FOUNDATION', who: 'Kiro, guided by specs and steering', body: 'A generic strategy contract, a reusable execution runner, a strategy registry, validation and error handling, deterministic seed support, an independent starter consumer, and automated tests protecting the foundation and existing outputs.' },
  { n: '3', title: 'VERIFIED REUSE', who: 'Replit stabilization and validation', body: 'What If? and Make It Weird consume the shared foundation. The writing starter demonstrates another independent consumer. This is behavioral reuse, not shared branding or UI.' },
];

export function StageTimeline() {
  return (
    <ol className="grid md:grid-cols-3 gap-4">
      {STAGES.map((s) => (
        <li key={s.n} className="arx-panel p-6 relative" data-testid={`stage-${s.n}`}>
          <span className="arx-stage-num" aria-hidden="true">0{s.n}</span>
          <p className="arx-kicker mt-4">Stage {s.n} · {s.who}</p>
          <h3 className="text-xl mt-2">{s.title}</h3>
          <p className="mt-3 text-sm arx-dim leading-relaxed">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

const CONTRIBUTIONS = [
  'Generic TypeScript strategy contract', 'Shared execution runner', 'Strategy registry', 'Input/output validation',
  'Deterministic execution support', 'Explicit error handling', 'Independent starter consumer', 'Automated tests and baseline protection',
];

export function ContributionList() {
  return (
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px rounded-xl overflow-hidden border border-[hsl(var(--arx-line))] bg-[hsl(var(--arx-line))]">
      {CONTRIBUTIONS.map((c, i) => (
        <li key={c} className="bg-[hsl(var(--arx-panel))] p-4">
          <span className="arx-mono text-xs text-[hsl(var(--arx-violet))]">{String(i + 1).padStart(2, '0')}</span>
          <p className="mt-2 text-sm font-medium">{c}</p>
        </li>
      ))}
    </ol>
  );
}

export function Phase2Status() {
  const p = architectureSnapshot.phase2;
  return (
    <div className="arx-caveat p-6 md:p-8" data-testid="status-phase2">
      <div className="flex flex-wrap items-center gap-3">
        <CircleDashed size={18} className="arx-caveat-ink" aria-hidden="true" />
        <span className="arx-kicker !text-[hsl(var(--arx-amber))]">{p.status}</span>
      </div>
      <p className="mt-4 leading-relaxed max-w-3xl">{p.explanation}</p>
      <dl className="mt-6 grid sm:grid-cols-3 gap-4 text-sm">
        <div><dt className="arx-kicker !text-[0.6rem]">Upstream implementation</dt><dd className="arx-mono mt-1">{p.implementationRevision}</dd></div>
        <div><dt className="arx-kicker !text-[0.6rem]">Upstream handoff</dt><dd className="arx-mono mt-1">{p.upstreamRevision}</dd></div>
        <div><dt className="arx-kicker !text-[0.6rem]">This page reflects</dt><dd className="arx-mono mt-1">{architectureSnapshot.sourceRevision} (current checkout)</dd></div>
      </dl>
      <p className="mt-5 text-xs arx-dim">Source: {p.source}. Phase 2 extends What If? through the same strategy contract, not a separate project. Local migration work has not been pushed.</p>
    </div>
  );
}

export function StarterRuns() {
  const e = starterEvidence;
  return (
    <div>
      <div className="arx-panel p-4 flex flex-wrap items-center gap-3">
        <span className="arx-kicker !text-[0.6rem]">Command</span>
        <code className="text-xs md:text-sm break-all" data-testid="text-starter-command">{e.command}</code>
      </div>
      <div className="mt-4 grid md:grid-cols-2 gap-4">
        {[e.first, e.second].map((out, i) => (
          <figure key={i} className="min-w-0">
            <figcaption className="flex justify-between text-xs arx-dim mb-2"><span className="arx-kicker !text-[0.6rem]">Recorded execution {i + 1} of {e.executions}</span><span>{e.executedOn}</span></figcaption>
            <CodeBlock code={out} label={`Recorded JSON output, execution ${i + 1}`} testId={`code-starter-run-${i + 1}`} />
          </figure>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-start gap-3 text-sm">
        <CheckCircle2 size={18} className="text-[hsl(var(--arx-lilac))] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="arx-dim min-w-0"><strong className="text-[hsl(var(--arx-ink))]">{e.matching ? 'Outputs matched' : 'Outputs differed'}</strong> across both recorded runs in the {e.environment}. SHA-256: <code className="break-all text-xs">{e.sha256}</code>. These are recorded results, not a live terminal.</p>
      </div>
    </div>
  );
}

export function VerificationTable() {
  const v = phase1Verification;
  return (
    <div>
      <div className="arx-panel p-5 mb-5" data-testid="latest-guide-verification">
        <p className="arx-kicker">Recorded judging-guide validation · {guideVerification.date}</p>
        <h3 className="text-xl mt-2">{guideVerification.total} component and evidence checks passed</h3>
        <p className="text-sm arx-dim mt-3">{guideVerification.detail}</p>
        <p className="text-xs arx-dim mt-3">{guideVerification.scope}</p>
      </div>
      <div className="arx-panel p-5 mb-5" data-testid="current-showcase-verification">
        <p className="arx-kicker">Recorded showcase checks · {showcaseVerification.date}</p>
        <h3 className="text-xl mt-2">{showcaseVerification.total} targeted checks passed</h3>
        <p className="text-sm arx-dim mt-3">{showcaseVerification.detail}</p>
        <p className="text-xs arx-dim mt-3">{showcaseVerification.scope}</p>
      </div>
      <div className="arx-panel overflow-hidden">
        <div className="flex flex-wrap items-baseline justify-between gap-3 p-5 border-b border-[hsl(var(--arx-line))]">
          <div>
            <p className="arx-kicker">Recorded Replit verification · {v.date}</p>
            <p className="text-sm arx-dim mt-1">Historical results from <code>{v.source}</code>. Not a live status indicator.</p>
          </div>
          <p className="arx-display text-4xl" data-testid="text-verification-total">{v.total}<span className="text-sm arx-dim ml-2 font-normal">recorded passing checks</span></p>
        </div>
        <table className="w-full text-sm">
          <caption className="sr-only">Phase 1 verification recorded on {v.date}</caption>
          <thead><tr className="text-left arx-kicker !text-[0.6rem]"><th scope="col" className="p-4 font-normal">Area</th><th scope="col" className="p-4 font-normal">Recorded result</th></tr></thead>
          <tbody>
            {v.rows.map((r) => (
              <tr key={r.area} className="border-t border-[hsl(var(--arx-line))]">
                <td className="p-4">{r.area}</td>
                <td className="p-4 arx-mono text-xs">{r.result}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="arx-caveat p-4 mt-4 text-sm"><span className="arx-kicker !text-[hsl(var(--arx-amber))] block mb-1">Limitations</span>{v.caveat}</div>
      <details className="arx-panel mt-4">
        <summary className="p-4 text-sm font-medium" data-testid="toggle-verification-report">Read the original Phase 1 verification report</summary>
        <pre className="arx-code whitespace-pre-wrap !rounded-none !border-x-0 !border-b-0" tabIndex={0} aria-label={`Contents of ${v.source}`}>{v.report}</pre>
      </details>
    </div>
  );
}

export function RepoNotice() {
  return (
    <p className="flex items-start gap-2 text-sm arx-dim" data-testid="text-repo-private">
      <Lock size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>Public repository: <a className="underline" href={architectureSnapshot.repositoryUrl}>jdinovitser/multiverse-engine</a>. Consult dated validation reports for the tested revision; source synchronization and deployment are separate. Excerpts here come directly from this checkout at build time.</span>
    </p>
  );
}

export function SnapshotLine() {
  const s = architectureSnapshot;
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 arx-mono text-xs arx-dim" data-testid="text-snapshot">
      <span className="inline-flex items-center gap-1.5"><GitBranch size={13} aria-hidden="true" />{s.branch}</span>
      <span>source reviewed at {s.sourceRevision}</span>
      <span>checked {s.reviewedOn}</span>
    </p>
  );
}
