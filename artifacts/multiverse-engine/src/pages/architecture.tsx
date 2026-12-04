import { Link } from 'wouter';
import { ArrowDown, ArrowRight } from 'lucide-react';
import '../components/architecture/architecture.css';
import { architectureSnapshot } from '../lib/architecture-evidence';
import { submissionStory } from '../lib/judging-content';
import { usePlatformMeta } from '../components/architecture/page-meta';
import { Section } from '../components/architecture/section';
import { ArchitectureDiagram } from '../components/architecture/architecture-diagram';
import { SourceTabs, SpecDisclosures, TestDisclosures } from '../components/architecture/evidence-panels';
import { ContributionList, Phase2Status, RepoNotice, SnapshotLine, StageTimeline, StarterRuns, VerificationTable } from '../components/architecture/story-sections';
import { CodeBlock } from '../components/architecture/code-block';
import { sourceEvidence } from '../lib/architecture-evidence';

const starter = sourceEvidence.find((s) => s.id === 'starter')!;
const COUNTS = [
  { n: architectureSnapshot.counts.applications, label: 'equally important flagship applications' },
  { n: architectureSnapshot.counts.foundation, label: 'reusable Possibility Engine' },
  { n: architectureSnapshot.counts.starter, label: 'independent developer starter' },
];
const WHY = [
  ['Separate application boundaries', 'Three canonical app folders preserve their interfaces, creative rules and storage boundaries. Two generation paths consume the shared runner.'],
  ['Shared execution infrastructure', 'One runner parses, seeds, generates, validates and fails the same way for every consumer.'],
  ['Independent application strategies', 'Each consumer registers strategies without touching dispatch.'],
  ['A third-party-style starter', 'The writing warm-up uses only the public core.'],
  ['Specification-driven development', 'Requirements, design, tasks and steering preceded implementation.'],
  ['Automated verification', 'Contract, determinism, registry and baseline tests protect behavior.'],
  ['Extensibility', 'New creative domains plug in beyond the original use cases.'],
];

export default function ArchitecturePage() {
  usePlatformMeta('Architecture: The Engine Behind the Possibilities', 'Three equal flagship applications: two current shared-runner consumers, Comic Lab’s independent engine, an extensible starter, Kiro’s contribution and dated verification.');
  return (
    <div className="arx">
      <header className="relative min-h-[88dvh] flex items-center">
        <div className="arx-portal" aria-hidden="true" />
        <div className="arx-grid-bg" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 w-full">
          <p className="arx-kicker">Engineering case study · Skeleton Crew</p>
          <h1 className="mt-5 text-[2.6rem] sm:text-6xl md:text-7xl leading-[0.95] max-w-5xl">THE ENGINE BEHIND THE POSSIBILITIES</h1>
          <p className="mt-6 text-lg md:text-2xl max-w-3xl leading-snug">{submissionStory.foundationPitch}</p>
          <p className="mt-4 max-w-2xl arx-dim">The Multiverse Engine demonstrates Skeleton Crew architecture through real application reuse, shared execution contracts, and an independent starter consumer.</p>
          <dl className="mt-10 grid sm:grid-cols-3 gap-3 max-w-4xl">
            {COUNTS.map((c) => (
              <div key={c.label} className="arx-panel p-5" data-testid={`metric-${c.label.split(' ')[1]}`}>
                <dt className="sr-only">{c.label}</dt>
                <dd><span className="arx-display text-5xl text-[hsl(var(--arx-lilac))]">{c.n}</span><span className="block mt-2 text-sm arx-dim">{c.label}</span></dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#diagram" className="arx-btn" data-testid="link-explore-architecture">Explore the Architecture <ArrowDown size={16} aria-hidden="true" /></a>
            <Link href="/judges-guide" className="arx-btn arx-btn--ghost" data-testid="link-judges-guide">Judges' Guide</Link>
          </div>
          <div className="mt-8"><SnapshotLine /></div>
        </div>
      </header>

      <Section id="diagram" index="01 · Interactive architecture" title="One core. Three consumers. Clear boundaries." lede="Select any component. Lines connect the Possibility Engine only to code that actually depends on it.">
        <ArchitectureDiagram />
      </Section>

      <div className="arx-rule mx-auto max-w-6xl" />
      <Section id="story" index="02 · The Skeleton Crew engineering story" title="FROM SEPARATE EXPERIENCES TO REUSABLE ARCHITECTURE">
        <StageTimeline />
      </Section>

      <Section id="kiro" index="03 · What Kiro actually contributed" title="BUILT WITH KIRO. GUIDED BY SPECIFICATIONS." lede="Specifications defined requirements, architecture steering guided implementation, and Kiro implemented the reusable foundation. Open the actual documents below.">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-8">
          <div>
            <ContributionList />
            <blockquote className="mt-6 border-l-2 border-[hsl(var(--arx-violet))] pl-5 text-lg leading-relaxed" data-testid="text-attribution">{architectureSnapshot.attribution}</blockquote>
          </div>
          <SpecDisclosures />
        </div>
        <h3 className="text-2xl mt-14 mb-5">Real source excerpts</h3>
        <SourceTabs />
        <div className="mt-6"><RepoNotice /></div>
      </Section>

      <Section id="phase-2" index="04 · Next extension" title="PHASE 2 — CAUSAL MULTIVERSE" lede="An extension of What If? on the same Skeleton Crew foundation. Shown here only as its verified status.">
        <Phase2Status />
      </Section>

      <Section id="starter" index="05 · Independent starter proof" title="A FOUNDATION OTHER DEVELOPERS CAN EXTEND" lede="A reusable foundation is only meaningful if a new consumer can use it without depending on the original applications. The writing warm-up defines its own input/output types and creative rules while consuming the shared core.">
        <div className="mb-2 arx-mono text-xs arx-dim">{starter.path}</div>
        <CodeBlock code={starter.code} label={`Source of ${starter.path}`} testId="code-starter-source" />
        <div className="mt-10"><StarterRuns /></div>
      </Section>

      <Section id="testing" index="06 · Testing and quality" title="Verified by recorded runs, not by a green badge." lede="Kiro wrote the foundation and its new tests. Replit independently stabilized and validated the workspace. The results below are historical and labeled as such.">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
          <VerificationTable />
          <div>
            <p className="arx-kicker mb-3">Test sources (Kiro implementation)</p>
            <TestDisclosures />
            <p className="text-xs arx-dim mt-4">Covers contracts, validation, determinism, registry and existing-output baselines. Application integration and workspace build results are in the recorded table.</p>
          </div>
        </div>
      </Section>

      <Section id="why" index="07 · Why this is Skeleton Crew" title="NOT JUST ANOTHER AI APPLICATION. A REUSABLE FOUNDATION.">
        <ul className="grid md:grid-cols-2 gap-x-10">
          {WHY.map(([t, b]) => (
            <li key={t} className="py-4 border-t border-[hsl(var(--arx-line))]"><p className="font-semibold">{t}</p><p className="text-sm arx-dim mt-1">{b}</p></li>
          ))}
        </ul>
        <nav aria-label="Continue exploring" className="mt-12 flex flex-wrap gap-3">
          <Link href="/explore" className="arx-btn" data-testid="link-arch-whatif">Open What If? <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link href="/create" className="arx-btn arx-btn--ghost" data-testid="link-arch-weird">Open Make It Weird</Link>
          <a href="/comic-lab/" className="arx-btn arx-btn--ghost" data-testid="link-arch-comic">Open Comic Lab</a>
          <Link href="/judges-guide" className="arx-btn arx-btn--ghost" data-testid="link-arch-guide">Judges' Guide</Link>
        </nav>
      </Section>
    </div>
  );
}
