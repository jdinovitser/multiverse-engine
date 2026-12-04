import type { ReactNode } from 'react';
import { Link } from 'wouter';
import { ArrowRight, Clock, Lock, VideoOff } from 'lucide-react';
import '../components/architecture/architecture.css';
import '../../../../apps/what-if/src/styles/portal-chamber.css';
import '../components/judges-guide/judges-guide.css';
import { usePlatformMeta } from '../components/architecture/page-meta';
import { ArchitectureDiagram } from '../components/architecture/architecture-diagram';
import { SourceTabs, SpecDisclosures, TestDisclosures } from '../components/architecture/evidence-panels';
import { Phase2Status, RepoNotice, SnapshotLine, StarterRuns, VerificationTable } from '../components/architecture/story-sections';
import { DimensionalPortal } from '../../../../apps/what-if/src/components/dimensional-portal';
import { architectureSnapshot } from '../lib/architecture-evidence';
import { submissionStory } from '../lib/judging-content';
import { GuideBar, GuideRail, NextStop, goToSection, useActiveSection } from '../components/judges-guide/guide-progress';
import { AppJourneys } from '../components/judges-guide/app-journeys';
import { UmbrellaSample } from '../components/judges-guide/umbrella-sample';
import { AdditionalEvidence, AttributionColumns, CriteriaCards, GuideChecks, KiroTimeline, REPO_PATHS } from '../components/judges-guide/guide-blocks';

function GuideSection({ id, index, title, lede, children }: { id: string; index: string; title: string; lede?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="jg-section py-14 md:py-20 border-t border-[hsl(var(--arx-line))] jg-min0">
      <p className="arx-kicker">{index}</p>
      <h2 id={`${id}-title`} className="mt-3 text-3xl md:text-[2.75rem] leading-[1.04] max-w-3xl">{title}</h2>
      {lede && <div className="mt-4 max-w-2xl arx-dim leading-relaxed">{lede}</div>}
      <div className="mt-8 jg-min0">{children}</div>
    </section>
  );
}

function Depth({ label, children, testId }: { label: string; children: ReactNode; testId: string }) {
  return (
    <details className="mt-6 group">
      <summary className="arx-kicker inline-flex items-center gap-2 py-2" data-testid={testId}><ArrowRight size={13} className="arx-chev" aria-hidden="true" />{label}</summary>
      <div className="mt-4 jg-min0">{children}</div>
    </details>
  );
}

const QUICK = [
  { id: 'applications', label: 'Explore the Applications' },
  { id: 'foundation', label: 'Understand the Architecture' },
  { id: 'kiro', label: 'See What Kiro Built' },
];

export default function JudgesGuidePage() {
  usePlatformMeta("Judges' Guide: Welcome to the Multiverse Engine", 'A 3–4 minute judging walkthrough of three equal apps: two shared-runner consumers, Comic Lab’s separate engine, an independent starter, Kiro’s contribution and dated verification.');
  const active = useActiveSection();
  const demo = submissionStory.demo;

  return (
    <div className="arx jg">
      <GuideBar active={active} />
      <header id="start" aria-labelledby="start-title" className="jg-section relative">
        <div className="arx-portal" aria-hidden="true" />
        <div className="arx-grid-bg" aria-hidden="true" />
        <div className="jg-hero-portal" aria-hidden="true"><DimensionalPortal still /></div>
        <div className="relative jg-wrap pt-16 pb-20 md:pt-24">
          <p className="arx-kicker flex items-center gap-2"><Clock size={13} aria-hidden="true" />Start here, judge · quick path 3–4 minutes</p>
          <h1 id="start-title" className="mt-5 text-[2.5rem] sm:text-6xl md:text-7xl leading-[0.95] max-w-4xl">WELCOME TO THE MULTIVERSE ENGINE</h1>
          <p className="arx-display mt-5 text-[hsl(var(--arx-lilac))] text-xl">{submissionStory.position}</p>
          <p className="mt-6 text-lg md:text-2xl max-w-2xl leading-snug">A reusable creative foundation, demonstrated through distinct applications and engineered with Kiro.</p>
          <p className="mt-4 max-w-2xl arx-dim">{submissionStory.opening}</p>
          <ul className="mt-10 grid sm:grid-cols-3 gap-5 max-w-4xl">
            <li className="jg-fact"><span className="arx-display text-4xl text-[hsl(var(--arx-lilac))]">{architectureSnapshot.counts.applications}</span><span className="block text-sm arx-dim mt-1">equally important flagship applications</span></li>
            <li className="jg-fact"><span className="arx-display text-4xl text-[hsl(var(--arx-lilac))]">{architectureSnapshot.counts.starter}</span><span className="block text-sm arx-dim mt-1">independent starter demonstrates extensibility</span></li>
            <li className="jg-fact"><span className="arx-display text-4xl text-[hsl(var(--arx-comic))]">{architectureSnapshot.counts.coreConsumers}</span><span className="block text-sm arx-dim mt-1">current shared-runner consumers; Comic Lab retains its own domain engine</span></li>
          </ul>
          <nav aria-label="Quick path" className="mt-10 flex flex-wrap gap-3">
            {QUICK.map((q, i) => (
              <a key={q.id} href={`#${q.id}`} className={`arx-btn ${i ? 'arx-btn--ghost' : ''}`} onClick={(e) => { e.preventDefault(); goToSection(q.id); }} data-testid={`link-quick-${q.id}`}>{q.label}</a>
            ))}
          </nav>
          <div className="mt-8"><SnapshotLine /></div>
        </div>
      </header>

      <div className="jg-wrap lg:grid lg:grid-cols-[13rem_1fr] lg:gap-12">
        <div><GuideRail active={active} /></div>
        <div className="jg-min0">
          <GuideSection id="applications" index="Section one · The product" title="THREE CREATIVE EXPERIENCES. DIFFERENT WAYS TO CREATE." lede="Each journey lists real click paths. Images are artwork from the site, not screenshots or generated results.">
            <AppJourneys />
            <div className="mt-12"><UmbrellaSample /></div>
            <NextStop from="applications" />
          </GuideSection>

          <GuideSection id="foundation" index="Section two · Why Skeleton Crew" title="THE ENGINEERING IDEA: REUSE BEYOND THE INTERFACE" lede="Creative applications often each implement their own generation execution, validation and error handling. Here a reusable foundation provides that common infrastructure while each application defines its own strategies.">
            <div className="jg-distinction mb-10" data-testid="text-skeleton-distinction"><p>{submissionStory.skeletonDistinction}</p></div>
            <ArchitectureDiagram />
            <NextStop from="foundation" />
          </GuideSection>

          <GuideSection id="kiro" index="Section three · What Kiro contributed" title="SPECIFICATIONS TO IMPLEMENTATION: KIRO'S ROLE">
            <div className="grid xl:grid-cols-[1fr_1fr] gap-8">
              <KiroTimeline />
              <div className="jg-min0">
                <blockquote className="border-l-2 border-[hsl(var(--arx-violet))] pl-5 text-lg leading-relaxed" data-testid="text-guide-attribution">{submissionStory.attribution}</blockquote>
                <p className="arx-kicker mt-8 mb-3">Specifications and steering</p>
                <SpecDisclosures />
              </div>
            </div>
            <Depth label="Open real source excerpts" testId="toggle-depth-source"><SourceTabs /></Depth>
            <NextStop from="kiro" />
          </GuideSection>

          <GuideSection id="proof" index="Section four · Prove it works" title="A REUSABLE FOUNDATION, NOT JUST AN ARCHITECTURE DIAGRAM" lede="The writing starter defines its own strategy and consumes only the shared core: independent definition, shared execution, repeatability, extensibility.">
            <StarterRuns />
            <div className="grid xl:grid-cols-2 gap-6 mt-10">
              <div className="jg-min0"><p className="arx-kicker mb-3">Kiro implementation evidence · test sources</p><TestDisclosures /></div>
              <div className="jg-min0"><p className="arx-kicker mb-3 !text-[hsl(var(--arx-ice))]">Replit verification evidence</p><GuideChecks /></div>
            </div>
            <Depth label="Open historical Phase 1 verification (242 checks)" testId="toggle-depth-verification"><VerificationTable /></Depth>
            <NextStop from="proof" />
          </GuideSection>

          <GuideSection id="phase-2" index="Section five · What If? Phase 2" title="FROM POSSIBILITIES TO A MULTIVERSE" lede="Parent-child possibilities, alternate consequences and outcome comparison would extend What If? through the same strategy contract. None of it is presented here as a delivered feature.">
            <Phase2Status />
            <NextStop from="phase-2" />
          </GuideSection>

          <GuideSection id="criteria" index="Section six · Evaluation by criterion" title="FIVE CRITERIA. WHERE TO LOOK FOR EACH.">
            <CriteriaCards />
            <NextStop from="criteria" />
          </GuideSection>

          <GuideSection id="attribution" index="Section seven · Clear attribution" title="KIRO AND REPLIT: WHO DID WHAT">
            <AttributionColumns />
            <NextStop from="attribution" />
          </GuideSection>

          <GuideSection id="repository" index="Section eight · Source code and repository" title="EVIDENCE YOU CAN OPEN HERE" lede="The GitHub repository is public. These are exact source paths; excerpts are loaded from this checkout at build time. Consult dated validation reports when comparing source and deployment revisions.">
            <ul className="grid sm:grid-cols-2 gap-x-8 text-sm">
              {REPO_PATHS.map(([l, p]) => <li key={p} className="py-2.5 border-t border-[hsl(var(--arx-line))] jg-min0"><span className="block">{l}</span><code className="text-xs arx-dim break-all">{p}</code></li>)}
            </ul>
            <div className="mt-8"><AdditionalEvidence /></div>
            <div className="mt-6"><RepoNotice /></div>
          </GuideSection>

          <GuideSection id="submission-status" index="Section nine · Final message" title="BUILT FOR CREATORS. ENGINEERED FOR REUSE.">
            <p className="max-w-2xl leading-relaxed">The Multiverse Engine demonstrates how Kiro-assisted engineering can turn separate creative experiences into a reusable foundation.</p>
            <p className="max-w-2xl leading-relaxed arx-dim mt-3">Three equal flagship applications. Two current shared-runner consumers. An independent starter demonstrates extensibility; Comic Lab preserves its specialized local engine.</p>
            <p className="arx-display text-2xl md:text-3xl mt-6 text-[hsl(var(--arx-lilac))]">{submissionStory.promise}</p>
            <nav aria-label="Final links" className="mt-8 flex flex-wrap gap-3">
              <Link href="/explore" className="arx-btn" data-testid="link-final-what-if">Explore What If?</Link>
              <Link href="/create" className="arx-btn arx-btn--ghost" data-testid="link-final-make-it-weird">Explore Make It Weird</Link>
              <a href="/comic-lab/" className="arx-btn arx-btn--ghost" data-testid="link-final-comic-lab">Explore Comic Lab</a>
              <Link href="/architecture" className="arx-btn arx-btn--ghost" data-testid="link-final-architecture">Read the Architecture</Link>
            </nav>
            <div className="mt-6 grid sm:grid-cols-2 gap-3 text-sm">
              <p className="arx-caveat p-4 flex gap-3" data-testid="status-demo"><VideoOff size={16} className="arx-caveat-ink shrink-0 mt-0.5" aria-hidden="true" /><span><strong className="block">Public video link pending</strong><span className="arx-dim">{demo.status}</span></span></p>
              <p className="arx-caveat p-4 flex gap-3" data-testid="status-repository"><Lock size={16} className="arx-caveat-ink shrink-0 mt-0.5" aria-hidden="true" /><span><strong className="block">Public source repository</strong><a className="underline" href={architectureSnapshot.repositoryUrl}>jdinovitser/multiverse-engine</a><span className="block arx-dim">See dated validation reports for the tested revision. Source synchronization, deployment and public video approval are separate operations.</span></span></p>
            </div>
          </GuideSection>
        </div>
      </div>
    </div>
  );
}
