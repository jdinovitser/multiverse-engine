# Skeleton Crew foundation: implementation status

## Implemented in Replit

What If? and Make It Weird now have actual source folders and separate HTML,
browser-bootstrap and application-root entries under:

```text
artifacts/multiverse-engine/apps/what-if/
artifacts/multiverse-engine/apps/make-it-weird/
```

They share infrastructure and a build/service, but neither standalone bootstrap
loads the collection router or the other application's implementation.
Canonical URLs use the same application roots through compatibility exports.
The optional lab stays inside Make It Weird. Comic Lab remains independent.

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

## Still open

- Run `pnpm install` once in Replit. The `examples/*` workspace entry and lockfile
  importer were written by hand because the Kiro sandbox had no registry access.
- Run the full check list below. Kiro could only run the engine, core, starter and
  entry-graph tests plus two typechecks. Builds, Comic Lab, vitest, API and
  browser checks were not run.
- The Mad Scientist Lab generator does not use the runner. Generic branching and
  sessions are still typed to `Possibility`.

Use [the Kiro handoff brief](kiro-handoff.md) for the original instructions.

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

## Private development and provenance

Replit stays primary. Work with the same GitHub repository in Kiro after the
changes are approved/synchronized; do not rebuild or replace the applications.
Do not publish, change visibility, create branches, migrate schemas or add paid
generation as a side effect of this preparation.

See `development-provenance.md` and `submission-checklist.md`. The entry separation
is new work on existing project code, not evidence that all source was newly
created or that Kiro authored it.

Executed Replit checks and their limits are recorded in
[the verification report](skeleton-verification.md).
