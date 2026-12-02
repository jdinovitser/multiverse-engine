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

## Still required: substantive Kiro stage

The current strategy contract is documented in
`packages/possibility-engine/README.md`. It supports two fixed modes and is not
yet a general extension interface.

Kiro should implement the additive generic core/strategy entry, compatible
built-in adapters and runnable unrelated starter consumer, with automated tests.
The approved handoff is `.kiro/specs/skeleton-foundation/`. It is preparation
authored in Replit, not evidence that Kiro has executed it.

Use [the Kiro handoff brief](kiro-handoff.md) for the concrete implementation
instructions and existing verification commands.

**Do not claim the starter works, the extension interface is complete, or the
submission is compliant until this stage and final release gates are verified.**

## Reproducible Replit checks

From the repository root:

```sh
# Local tests only: this command does not write API/database projects.
pnpm --filter @workspace/scripts test:local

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
