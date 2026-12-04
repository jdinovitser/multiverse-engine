import coreSource from '../../../../packages/possibility-engine/core.ts?raw';
import adapterSource from '../../../../packages/possibility-engine/index.ts?raw';
import starterSource from '../../../../examples/engine-starter/src/warmup.ts?raw';
import coreTests from '../../../../packages/possibility-engine/core.test.ts?raw';
import baselineTests from '../../../../packages/possibility-engine/skeleton-baseline.test.ts?raw';
import requirements from '../../../../.kiro/specs/skeleton-foundation/requirements.md?raw';
import design from '../../../../.kiro/specs/skeleton-foundation/design.md?raw';
import tasks from '../../../../.kiro/specs/skeleton-foundation/tasks.md?raw';
import steering from '../../../../.kiro/steering/architecture.md?raw';
import phase1Report from '../../../../docs/phase-1-validation.md?raw';
import provenanceReport from '../../../../docs/development-provenance.md?raw';
import whatIfEntry from '../../../../apps/what-if/src/main.tsx?raw';
import weirdEntry from '../../../../apps/make-it-weird/src/main.tsx?raw';

/** Explicit markers keep displayed snippets tied to source, never invented code. */
export function sourceExcerpt(source: string, start: string, end?: string): string {
  const first = source.indexOf(start);
  const last = end ? source.indexOf(end, first + start.length) : source.length;
  if (first < 0 || last < first) throw new Error(`Architecture evidence marker missing: ${start}`);
  return source.slice(first, last).trim();
}

export const sourceEvidence = [
  {
    id: 'contract', title: 'A contract for different creative rules',
    path: 'packages/possibility-engine/core.ts',
    code: sourceExcerpt(coreSource, 'export interface StrategyDefinition', 'export interface RunOptions'),
    explanation: 'Each application supplies its own input, output and creative rules. The same runner handles their execution.',
  },
  {
    id: 'runner', title: 'One execution path, explicit failures',
    path: 'packages/possibility-engine/core.ts',
    code: sourceExcerpt(coreSource, 'export function runStrategy', '/** A named set of strategies'),
    explanation: 'Parse input, resolve a seed, generate, validate output and finalize. Invalid input and output fail explicitly.',
  },
  {
    id: 'registry', title: 'Register a strategy without changing dispatch',
    path: 'packages/possibility-engine/core.ts',
    code: sourceExcerpt(coreSource, 'export function createStrategyRegistry'),
    explanation: 'The registry names and runs strategies without importing an application interface.',
  },
  {
    id: 'integration', title: 'Two real consumers of the same runner',
    path: 'packages/possibility-engine/index.ts',
    code: sourceExcerpt(adapterSource, 'export const builtInStrategies', 'const categoryFields'),
    explanation: 'Both existing generation paths are adapted to the public core. This is shared execution behavior, not shared presentation.',
  },
  {
    id: 'starter', title: 'An unrelated consumer with its own rules',
    path: 'examples/engine-starter/src/warmup.ts',
    code: starterSource.trim(),
    explanation: 'The starter defines writing exercises and uses only the public core, not either app’s UI, API, browser storage or credentials.',
  },
] as const;

export const specificationEvidence = [
  { title: 'Requirements', path: '.kiro/specs/skeleton-foundation/requirements.md', text: requirements },
  { title: 'Design', path: '.kiro/specs/skeleton-foundation/design.md', text: design },
  { title: 'Implementation checklist', path: '.kiro/specs/skeleton-foundation/tasks.md', text: tasks },
  { title: 'Architecture steering', path: '.kiro/steering/architecture.md', text: steering },
] as const;

export const testSourceEvidence = [
  { title: 'Contract, validation, determinism and registry tests', path: 'packages/possibility-engine/core.test.ts', code: coreTests.trim() },
  { title: 'Existing-output baseline protection', path: 'packages/possibility-engine/skeleton-baseline.test.ts', code: baselineTests.trim() },
] as const;

export const additionalEvidence = [
  { title: 'What If? independent browser entry', path: 'apps/what-if/src/main.tsx', text: whatIfEntry },
  { title: 'Make It Weird independent browser entry', path: 'apps/make-it-weird/src/main.tsx', text: weirdEntry },
  { title: 'Development history and attribution', path: 'docs/development-provenance.md', text: provenanceReport },
] as const;

// Actual output from two independent executions in Replit on 2026-12-04.
// This is recorded evidence, NOT a simulated browser terminal or live command.
const recordedStarterOutput = {
  strategyId: 'writing-warmup',
  seed: 42,
  output: {
    theme: 'lighthouse',
    exercises: [{
      id: 'w-wv3jdp',
      prompt: 'Write a letter to lighthouse explaining why you are leaving.',
      constraint: 'Include one smell and one sound.',
      minutes: 10,
    }],
  },
};

export const starterEvidence = {
  command: 'pnpm --filter @workspace/engine-starter start -- --theme "lighthouse" --count 1 --seed 42 --json',
  executedOn: 'December 4, 2026',
  environment: 'Replit development workspace',
  executions: 2,
  matching: true,
  sha256: '2dd9c4a5e519b0a783498fc3047d55d259a4e5e18a6c9ee49bd2552bb910472e',
  first: JSON.stringify(recordedStarterOutput, null, 2),
  second: JSON.stringify(recordedStarterOutput, null, 2),
};

export const architectureSnapshot = {
  reviewedOn: 'December 4, 2026',
  branch: 'kiro/skeleton-foundation',
  sourceRevision: 'Phase 2 baseline 6505316; local three-app migration',
  counts: { applications: 3, coreConsumers: 2, foundation: 1, starter: 1 },
  repositoryPublicLinkAuthorized: true,
  repositoryUrl: 'https://github.com/jdinovitser/multiverse-engine',
  phase2: {
    status: 'Phase 2 integrated · Replit validation recorded',
    upstreamRevision: 'ef09570',
    implementationRevision: '422a58e',
    explanation: 'The Kiro Phase 2 implementation has been merged and verified in Replit: causal branches, lineage maps and timeline comparisons extend What If? through the shared foundation. The combined Phase 2 report records 319 passing automated checks and a focused save/reload browser journey. Those dated results are not fresh migration results or public-release approval. Original-browser historical saved-content verification remains open.',
    source: 'docs/phase-2-validation.md; migration scope and results: docs/three-app-migration-validation.md',
  },
  attribution: 'Kiro was used to engineer the reusable foundation, guided by project specifications and architecture steering. The original application experiences provided the starting point. Replit subsequently supported stabilization and verification of the complete project.',
};

/** Historical results, explicitly not a live test indicator or production sign-off. */
export const phase1Verification = {
  date: 'December 2, 2026',
  source: 'docs/phase-1-validation.md',
  report: phase1Report,
  total: 242,
  rows: [
    { area: 'Local regressions, including engine contracts', result: '173 passed' },
    { area: 'Independent starter', result: '11 passed' },
    { area: 'Application navigation', result: '46 passed' },
    { area: 'Application boundaries', result: '6 passed' },
    { area: 'Bundle checks', result: '4 passed' },
    { area: 'Existing API regressions', result: '2 passed' },
    { area: 'Locked install, workspace typecheck and build', result: 'Passed in recorded Replit validation' },
  ],
  caveat: 'Historical Phase 1 development validation, not public-release approval. Original-browser historical saved-content verification remains open. Kiro’s configured contract-guard hook has not been fired in a Kiro session. At that checkpoint, graph, pipeline and store interfaces were not yet integrated; later Phase 2 integration is recorded separately.',
};

export const showcaseVerification = {
  date: 'December 4, 2026',
  total: 74,
  detail: '64 component, navigation and source-evidence checks; 6 application-boundary checks; 4 bundle checks. Workspace typechecking, all three Vite builds and the API build passed.',
  scope: 'Historical engineering-page checks, separate from the 242-check Phase 1 report and the later combined Phase 2 and migration reports.',
};

/** Latest judging-guide UI validation; deliberately not combined with older runs. */
export const guideVerification = {
  date: 'December 4, 2026',
  total: 78,
  detail: '78 component, navigation and source-evidence checks passed across both frontends, including 14 new guide checks. Workspace typechecking, all three Vite builds and the API build were also verified.',
  scope: 'Guide-specific recorded validation, not a fresh full foundation suite, Phase 2 validation or public-release approval. The 74-check architecture showcase and 242-check foundation report below are separate earlier records.',
};
