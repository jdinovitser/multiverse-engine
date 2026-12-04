# Kiro handoff: extend the existing Possibility Engine

**Historical preparation brief.** The foundation and causal Kiro work have since
been delivered and separately validated. Use [actual contribution evidence](KIRO-CONTRIBUTION.md)
and [current validation](final-submission-validation.md) for present status.
This is not an instruction to redo that work.

## Before starting

Review the Replit changes and synchronize them to the existing GitHub
repository using the normal approved Git workflow. This document does not imply
that uncommitted workspace changes are already available on GitHub.
Open that same project in Kiro; Replit remains the primary environment.

The two executable app entries, compatibility exports, save-aware standalone
navigation and seeded regression baselines are already implemented in Replit.
Do not rebuild them, create another repository or call them Kiro-authored.

## Implementation brief to use in Kiro

> Read root `.kiro/steering/architecture.md`, `.kiro/steering/product.md`,
> `.kiro/specs/skeleton-foundation/requirements.md`, `design.md` and `tasks.md`.
> Read `docs/development-provenance.md` and `docs/skeleton-foundation.md`.
>
> Implement the additive browser-independent strategy interface and runner in
> the existing Possibility Engine package. Preserve the legacy API, input
> normalization, errors, seeded results, saved Mode values and all API/storage
> contracts. Make both existing strategies use the new shared boundary.
>
> Add a minimal working CLI writing-warmup consumer in `examples/engine-starter`.
> Give it an unrelated strategy and its own typed input/output; use public package
> exports only, with explicit dependencies and reproducible commands. It must
> require no browser, database, credentials, network, paid AI or app UI imports.
> Do not fake extensibility by using a built-in mode for an unrelated application.
>
> Add tests for input/output validation, deterministic seeds, invalid results,
> independent strategy IDs, public import boundaries and clean consumer execution.
> Preserve the existing fixed-seed baseline tests; do not regenerate their hashes
> to hide compatibility changes.
>
> Run the checks below plus the new core/consumer tests you implement. Report
> actual results and the files changed, and describe your real contribution.
> Only mark checklist items you actually completed. Do not fabricate hook usage,
> sessions, evidence or earlier history.
>
> Leave Comic Lab, artifact manifests, public routes, storage identifiers,
> credentials, database schema, Git branches and repository visibility unchanged.
> Do not publish. Present your diff and test results for review.

## Existing check commands

Run at the repository root:

```sh
pnpm --filter @workspace/scripts test:local
pnpm run typecheck
PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine build
pnpm --filter @workspace/multiverse-engine test:applications
pnpm --filter @workspace/multiverse-engine test:bundle
```

Add and document an explicit starter execution command and its isolated tests.
The existing API integration suite writes disposable test projects; do not run
it against production or existing user records.

## After actual Kiro work

Review/synchronize the changes back into the same Replit project, rerun the
checks and verify affected flows. Update development provenance with the actual
contribution, dates and executed results. Preserve honest distinction between
existing project work, Replit integration and new Kiro implementation.

No automatic check can certify contest eligibility. Public repository access,
GitHub license recognition, judge access and the under-three-minute public video
remain separate submission gates.
