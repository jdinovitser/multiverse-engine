# Skeleton foundation requirements

Status: requirements authored in Replit. Items 1 to 4 and 7 were implemented and
tested offline by Kiro on 2026-12-02 (branch `kiro/skeleton-foundation`).
Subsequent Replit installation, build and preservation checks are documented in
`docs/phase-1-validation.md`, `docs/phase-2-validation.md` and
`docs/three-app-migration-validation.md`. See `docs/final-submission-validation.md`
for the latest executed checks and remaining limits; those are not Kiro runs.

1. A consumer MUST be able to define an unrelated strategy with typed input/output
   and run it through the public Possibility Engine core without changing core
   dispatch, importing an app UI, or using a built-in persisted mode.
2. The public contract MUST specify validation, normalization responsibility,
   reproducible seed handling, generation context, output checks and failures.
   Invalid results must fail explicitly rather than silently fall back.
3. Both existing generation strategies MUST exercise the shared runner, preserving
   their current seeded outputs and errors. Existing session/storage APIs,
   persisted Mode values, ownership and API/database contracts MUST remain stable.
4. A minimal runnable writing-warmup CLI MUST use only the public foundation API,
   validate input and produce deterministic exercises. It MUST run without the
   browser, save service, credentials, network or either application UI.
5. A fresh locked workspace install MUST discover and run the starter using
   documented commands and explicit dependencies.
6. Existing What If?, Make It Weird, optional lab, saves, history, Storyteller,
   visuals and Comic Lab MUST continue working on their current URLs.
7. Root .kiro MUST remain tracked. Actual contributions and test results MUST be
   recorded honestly; specifications alone do not establish Kiro use.
8. The repository is now public with owner authorization. This specification
   MUST NOT change its visibility or authorize a push, main merge, new branch,
   paid generation, schema migration, deployment or contest publication.

Acceptance evidence: runner/consumer tests, fixed-seed baseline tests, import
boundary checks, builds, existing regressions, and a changed-flow preservation
check. Organizer eligibility is not something tests can guarantee.

## Requirement to evidence map

| Requirement | Evidence (all in `packages/possibility-engine` unless noted) |
| --- | --- |
| 1 Unrelated strategy through the public core | `core.ts`; `core.test.ts` (dice strategy); `examples/engine-starter/src/warmup.test.ts` |
| 2 Public contract: validation, seed, output checks, failures | `core.ts` (`StrategyDefinition`, `runStrategy`, `StrategyError`); `core.test.ts` "strategy contract" |
| 3 Built-ins run through the shared runner, output unchanged | `index.ts` (`builtInStrategies`); `skeleton-baseline.test.ts` (unchanged hashes); `core.test.ts` "built-in strategies" |
| 4 CLI uses only public API, deterministic, no services | `examples/engine-starter/src/cli.ts`, `cli.test.ts` |
| 5 Fresh locked install discovers and runs the starter | Workspace and lockfile importer; subsequent frozen workspace installs and starter checks in the Replit reports. A prepared workspace is not a fresh GitHub clone |
| 6 Existing apps and Comic Lab keep working | Dated Replit app-boundary, build and browser preservation reports. Original-browser historical collections remain a separate unverified gate |
| 7 Honest records | `docs/development-provenance.md` |
