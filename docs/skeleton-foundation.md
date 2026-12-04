# Skeleton Crew foundation: implementation status

## Implemented in Replit

Three equal flagship applications have canonical source folders and real
HTML/browser entry points:

```text
apps/what-if/           index.html; src/main.tsx; src/App.tsx
apps/make-it-weird/     index.html; src/main.tsx; src/App.tsx; src/Lab.tsx
apps/comic-lab/         index.html; src/main.tsx; src/App.tsx
```

What If? and Make It Weird share infrastructure and a build/service, but neither
standalone bootstrap loads the collection router or the other application's implementation.
Canonical URLs use the same application roots through compatibility exports.
The optional lab stays inside Make It Weird. Comic Lab remains an equally
important, independent frontend. Common React behavior is owned by
`lib/creative-platform-react`, separate from the pure engine.
Comic Lab has its own frontend build/service, local domain engine and browser
storage; it is not a third shared-runner consumer.

The existing Vite build emits root `index.html` and both app HTML files into
the same `dist/public` location. The service port, manifest and rewrite rules
are unchanged. Existing physical HTML must be served rather than the SPA
fallback; direct-entry and refresh checks are required before release.

## What is genuinely shared

- The Possibility Engine's validation, context, seeded strategies and result types.
- Branching, mutation, combination, comparison, sessions and checkpoints.
- React infrastructure, server persistence, recovery, shared UI and Storyteller.
- Not Comic Lab's engine, storage or cast/story generation.
- Not shared runtime AI: there is no required LLM/image-generation service.

## Implemented by Kiro (2026-12-02, branch `kiro/skeleton-foundation`)

- `packages/possibility-engine/core.ts`: typed `StrategyDefinition`, `runStrategy`,
  `StrategyError`, `createStrategyRegistry`, exported as
  `@workspace/possibility-engine/core`. See the package README.
- `index.ts`: both built-in strategies run through the runner. Fixed-seed hashes
  in `skeleton-baseline.test.ts` are unchanged.
- `examples/engine-starter`: an unrelated `writing-warmup` strategy with a CLI and
  tests, using only the public `core` entry.
- `core.test.ts` (18 tests), starter tests (11), and a check that both app entry
  graphs include `core.ts`.

## Subsequent validation and current limits

Replit reconciled the lockfile and ran the full workspace checks after the
original Kiro handoff. Phase 1 results are historical in `phase-1-validation.md`;
Phase 2 causal branching, lineage and comparisons were subsequently integrated
and validated in `phase-2-validation.md`. The source-migration run has its own
`three-app-migration-validation.md` report, not a sum of earlier runs.

- The Mad Scientist Lab generator does not use the runner. Generic branching and
  sessions are still typed to `Possibility`.
- Original-browser historical saved-content verification and the broader
  release/security/licensing review remain separate.

Use [the Kiro handoff brief](kiro-handoff.md) for the original instructions.
For current commit-level attribution, actual Kiro test scope and configured-hook
limits, use [Kiro contribution](KIRO-CONTRIBUTION.md). The latest focused
correction checks are in [final validation](final-submission-validation.md).

## Reproducible Replit checks

From the repository root:

```sh
# Local tests only: this command does not write API/database projects.
pnpm --filter @workspace/scripts test:local
pnpm run test:starter

pnpm --filter @workspace/multiverse-engine typecheck
PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine build
pnpm --filter @workspace/multiverse-engine test:applications
pnpm --filter @workspace/multiverse-engine test:bundle

pnpm --filter @workspace/comic-lab typecheck
```

The JSX-aware test config explicitly includes the source trees outside `scripts/`.
Without that inclusion, the test loader may use nearby preserve-JSX configs and
produce `React is not defined` errors despite a working Vite build.

The new seeded regression hashes were captured before moving application code.
Do not refresh them to hide behavior changes.

API integration tests create disposable records and need a running save service;
run them separately and never against production or real existing user projects.
One final changed-flow browser pass should verify direct entries, saves, blocked
navigation on save failures, cross-app links and existing canonical URLs.

## Development and provenance

Replit stays primary. Work with the same GitHub repository in Kiro after the
changes are approved/synchronized; do not rebuild or replace the applications.
Do not publish, change visibility, create branches, migrate schemas or add paid
generation as a side effect of this preparation.

See `development-provenance.md` and `submission-checklist.md`. The entry separation
is new work on existing project code, not evidence that all source was newly
created or that Kiro authored it.

Executed Replit checks and their limits are recorded in
[the verification report](skeleton-verification.md).
