# Development Provenance

## Actual development

Multiverse Engine was developed specifically for the Kiroween 2026 Skeleton
Crew submission. Replit Agent implemented the initial app-specific generators,
application experiences, shared door, browser persistence and documentation.
Kiro subsequently implemented the reusable foundation and its Phase 1/2
extensions, as attributed below. These are stages of the same contest project,
not a claim that the project existed before the contest.
Local generation does not call an LLM.

## Kiro status

**Kiro implemented the generic foundation, independent starter, Phase 1 engine
interfaces and Phase 2 causal extension. Replit subsequently stabilized and
validated the integrated source.** See [Kiro contribution evidence](KIRO-CONTRIBUTION.md)
for commit-level attribution, actual checks and limits.

The original foundation requirements and application-entry preparation were
Replit work; Kiro later updated those records and authored the six roadmap spec
sets described below. Files alone do not prove an IDE session or hook execution.
No Kiro hook execution, MCP use, custom agent or property-based testing session
is claimed.

The dated sections below are historical checkpoint records. “Not run,” private
access and pending-work statements describe that checkpoint, not today's
repository state. Current validation and public-access evidence are in
[the final correction report](final-submission-validation.md).

## Skeleton preparation on 2026-12-02

All application implementations, engine strategies, artwork, tests and earlier
specifications already existed before this preparation change. They are existing
project work, not necessarily work predating the competition. Visible repository
history starts on November 27, 2026; that does not establish the origin of every
source or asset or justify omitting any earlier material.

Replit Agent separated the real What If? and Make It Weird application roots,
added their HTML/browser entries, shared the existing bootstrap/providers,
preserved canonical-route compatibility exports and added entry/baseline tests.
It also wrote the Skeleton Foundation handoff specifications and documentation.
This is new integration work on existing applications, not new authorship of
their original features and not Kiro implementation.

At this preparation checkpoint, the generic extension runner and unrelated
starter were reserved for later Kiro work. They were subsequently delivered in
`fcc76d5`, as recorded below. No project history was rewritten.

## Verification scope

The Replit Skeleton preparation's executed checks and browser preservation scope
are recorded in [its verification report](skeleton-verification.md), including
the browser interception limitation and isolated failure-path tests.

Earlier first-build work did not include browser automation. The later Replit
preservation journey is explicitly recorded in the verification report; it is
not evidence of Kiro execution or public production access.

## Public-release review on 2026-12-02

Replit Agent reviewed rules, private repository/deployment metadata, reachable
Git history credential patterns, dependency/security scans and license/asset
gaps. It normalized the existing MIT license without changing its grant, moved
the prior scope notice verbatim into THIRD_PARTY_NOTICES.md and prepared an
honest readiness report and judge check sheet. **At that pre-implementation
checkpoint**, Kiro implementation, public access and a completed demo video had
not yet been verified. The subsequent Kiro implementation and verification are
recorded in the sections below and the current contribution write-up; this
historical checkpoint is not the project's current Kiro status. No visibility
change, publishing, remote push or destructive history operation was performed
as part of that review.

## Kiro implementation, 2026-12-02 (branch `kiro/skeleton-foundation`)

Kiro (the Kiro Web agent) read the specs, steering and code, then implemented the
`skeleton-foundation` spec. Existing features, saved data, API contracts, Comic Lab
and all UI code were not changed.

**New source**
- `packages/possibility-engine/core.ts`: strategy contract, runner, errors, registry.
- `examples/engine-starter/`: `writing-warmup` strategy, CLI, README, tests.
- `.kiro/hooks/engine-contract-guard.json`: runs the core and baseline tests when an engine contract file is saved. It has not been triggered in a Kiro session yet.

**Changed source**
- `packages/possibility-engine/index.ts`: `generatePossibilities` runs through `runStrategy`; added `builtInStrategies`, `createBuiltInRegistry` and re-exports. Behavior and fixed-seed output unchanged. One small difference: input whose `text` is not a string now gets the normal short-input message instead of a `TypeError`.
- `packages/possibility-engine/package.json`: `exports` map with `.` and `./core`.
- `pnpm-workspace.yaml`, `pnpm-lock.yaml` (hand-written importer using versions already locked), root and scripts `package.json`: workspace entry, `test:starter`, typecheck filter, `core.test.ts` added to `test:local`.
- `artifacts/multiverse-engine/tests/application-boundaries.test.mjs`: both app entry graphs must include `core.ts`.

**New tests:** `core.test.ts` (18) and `examples/engine-starter/src/*.test.ts` (11).

**Specs and steering updated:** `skeleton-foundation` requirements, design and tasks; `steering/architecture.md`.

### Checks actually executed

The sandbox had no npm registry access (`pnpm install` failed), so dependencies were
not installed and `tsx`, `vitest`, `vite`, `zod` and the app toolchain were
unavailable. Checks used the global TypeScript compiler (types checked, or
transpile-only for running) and Node 22 with type stripping and a temporary resolver.

| Check | Result |
| --- | --- |
| Engine package typecheck (`index.ts`, `core.ts`) | Passed |
| `core.test.ts` typecheck with Node typings | Passed |
| Starter typecheck with path mapping to the package | Passed |
| `engine.test.ts` | 12 of 12 passed |
| `weird-ideas.test.ts` | 7 of 7 passed |
| `skeleton-baseline.test.ts` (fixed-seed hashes, unchanged) | 3 of 3 passed |
| `core.test.ts` | 18 of 18 passed |
| Starter `warmup.test.ts` and `cli.test.ts`, including a real CLI process | 11 of 11 passed |
| App entry-graph boundary test (both apps, now including `core.ts`) | 2 of 2 passed |
| CLI run: `--theme lighthouse --seed 42` twice | Identical output; invalid theme exits 1 |

### Not run

`pnpm install` and a clean-install run of the starter; `test:local` through `tsx`;
`facility.test.ts`, `storyteller.test.ts` and `api.test.ts` (need other packages or a
running service; `facility.test.ts` failed to load in the offline harness for that
reason, not from an assertion); Comic Lab tests; vitest navigation suites; root
`pnpm run typecheck`; the Vite build; `test:bundle`; the rest of `test:applications`
(output-document checks need a build); any browser check. Run these in Replit before
merging. The Kiro hook was written but never fired.

## Root build fix, 2026-12-02 (after Replit validation of `fcc76d5`)

**Cause.** Root `pnpm run build` runs `pnpm -r --if-present run build`, which executes
each package's `build` script in the root shell. The three Vite configs
(`mockup-sandbox`, `multiverse-engine`, `comic-lab`) throw when `PORT` or `BASE_PATH`
is unset. Those values exist only in each artifact's `.replit-artifact/artifact.toml`
under `[services.env]`, which Replit applies per service, not to a root command. One
root-level value cannot fix it because the base paths differ (`/`, `/comic-lab/`,
`/__mockup`).

**Change.** Only the `build` script in three `package.json` files now supplies the
artifact's own `PORT` and `BASE_PATH` as defaults, using the same values as its
`artifact.toml`. Explicit values still win, so the documented commands and the
Replit production build behave as before. Vite configs, `dev` scripts, UI, the engine
and its tests are untouched.

| Package | Default `PORT` | Default `BASE_PATH` |
| --- | --- | --- |
| `multiverse-engine` | 19149 | `/` |
| `comic-lab` | 18107 | `/comic-lab/` |
| `mockup-sandbox` | 8081 | `/__mockup` |

If an `artifact.toml` value changes, update the matching `build` script.

**Checked in the Kiro sandbox.** The shell expansion of each script gives the defaults
when the variables are unset and the explicit values when they are set. The engine,
core, weird-ideas and baseline tests still pass (12, 18, 7, 3). No artifact grep or test
refers to the old script text.

**Not run.** `pnpm run build` itself and the Vite builds, because the sandbox cannot
install dependencies. This must be confirmed in Replit.

## Platform directive, Phase 1, 2026-12-02 (branch `kiro/skeleton-foundation`)

**Specs written by Kiro** (requirements, design and tasks each): `engine-evolution`, `what-if-causal-multiverse`, `weird-mutation-lab`, `comic-story-continuity`, `my-multiverse-persistence`, `platform-integration-demo`, plus `docs/roadmap.md`. At this Phase 1 checkpoint only `engine-evolution` had implemented tasks. The causal spec was implemented subsequently in Phase 2; the other four roadmap specs are not claimed complete merely because pre-existing product features overlap their titles.

**Implemented (Phase 1, shared foundation)**
- `graph.ts`: typed possibility graph, integrity validation, traversal, safe parsing.
- `pipeline.ts`: seeded staged execution with traces, replay and fork.
- `persistence.ts`: `CreativeRecord`, `RecordStore`, memory store, contract checker.
- `session-graph.ts`: builds a graph from an existing session without changing it.
- Public subpath exports, barrel exports, updated engine contract hook, `test:local` list, steering (architecture rules and a correction of stale statements in `product.md`).
- No application, UI, API, database or Comic Lab file changed, and no existing generation behavior changed.

**New tests:** `graph.test.ts` (6), `pipeline.test.ts` (8), `persistence.test.ts` (6), `session-graph.test.ts` (3, using real generated sessions), `foundation-boundaries.test.ts` (6). A deliberate forbidden import in `graph.ts` made the boundary test fail, then the change was reverted.

### Checks actually executed (Kiro sandbox, no registry access, same method as before)

| Check | Result |
| --- | --- |
| Engine package typecheck (original command) | Passed |
| Strict typecheck of all new modules and their tests with Node typings | Passed |
| `engine.test.ts` | 12 of 12 |
| `core.test.ts` | 18 of 18 |
| `graph.test.ts` | 6 of 6 |
| `pipeline.test.ts` | 8 of 8 |
| `persistence.test.ts` | 6 of 6 |
| `session-graph.test.ts` | 3 of 3 |
| `foundation-boundaries.test.ts` | 6 of 6 |
| `weird-ideas.test.ts` | 7 of 7 |
| `skeleton-baseline.test.ts` (hashes unchanged) | 3 of 3 |

### Not run
`pnpm install`, `test:local` through `tsx`, root typecheck, builds, the bundle-size test (the barrel now exports more), Comic Lab and navigation suites, the starter tests (not touched, last run in the previous entry), browser checks. The hook was updated but has not fired. Run these in Replit before treating Phase 1 as validated.

## Phase 1 Replit validation and stabilization, 2026-12-02

Replit validated Kiro's `be9e77a` implementation in the actual workspace. An empty
local deployment checkpoint was preserved with a merge on the Kiro branch, not
`main`; the resulting validation tree exactly matched the incoming Kiro tree.

The original 165-test local suite passed. Additional regressions then exposed graph
decoder exception handling, pipeline trace/stage-list validation, lossy JSON snapshots
and persistence payloads, uncoded store errors, and import forms missed by the boundary
guard. Replit made isolated fixes in `eecab5a`; these fixes and eight added regression
tests are Replit work, not additional Kiro-authored implementation. No original
assertions, generation behavior or established baseline hashes were changed.

Actual checks: frozen install, root typecheck/build (three Vite apps and the API),
engine typecheck, 173 local tests, 11 starter tests, 46 navigation tests, six application
boundary tests, four bundle tests and two existing API tests passed. The engine has no
standalone build script; its TypeScript exports were checked and built through consumers.

The fresh-browser three-app generation/save/reload journey passed. The prior test
browser's context was reset, so pre-upgrade browser-owned collections were not verified
through that context. A read-only development query confirmed both earlier server test
projects still exist with their previous revisions, content counts and timestamps.
Full sign-off retains that historical-browser caveat. See `docs/phase-1-validation.md`.

No later roadmap phase, application integration, migration, public-release change,
push or deployment was performed. The stabilization remains local until synchronization
is approved. This entry does not claim that the Kiro hook fired.

## Phase 2: What If? causal multiverse, 2026-12-02 (Kiro, branch `kiro/skeleton-foundation`, from `ec3f316`)

Kiro implemented the `what-if-causal-multiverse` spec on top of the Replit-validated Phase 1 baseline. The Phase 1 stabilization changes were kept as they were.

**New engine code:** `packages/possibility-engine/causal.ts`, a domain-aware causal branch strategy (`causalBranchStrategy`, run through `runStrategy`), a two-stage consequence pipeline (`runPipeline`), explanations, continuity facts and world comparison. `types.ts` gains the optional `BranchCause` and `Possibility.cause`. A `./causal` export was added. Legacy generation, `branchFromPossibility`, `continueExploration`, the barrel and the baseline hashes were not changed.

**New What If? code:** `lineage-layout.ts` (map layout over `sessionToGraph`), `MultiverseMap.tsx`, `CausalPanel.tsx`, `BranchCompare.tsx`, `multiverse-map.css`, a `causal.ts` re-export, and `App.tsx` wiring. No changes to Make It Weird, Comic Lab, My Multiverse, the API server, the database schema or storage identifiers.

**Tests written:** `causal.test.ts` (26), `causal-persistence.test.ts` (2, runs sessions through the real save-validation schema), `apps/what-if/lineage-layout.test.ts` (6), `apps/what-if/multiverse-map.test.tsx` (4 vitest component and journey tests, **not run**). They were added to `test:local` and the vitest config.

**Kiro artifacts:** spec requirements, design and tasks updated; steering rules added; hook `.kiro/hooks/what-if-causal-guard.json` written (not triggered).

### Checks actually executed (Kiro sandbox, no npm registry)

Same method as earlier entries: the global TypeScript compiler, then Node's test runner. Suites marked † loaded zod 3.25 from the sandbox toolchain instead of the repository's pinned zod 4.6.7, so their results are indicative.

| Suite | Result |
| --- | --- |
| Engine package typecheck; strict typecheck of new engine, layout and test files | Passed |
| `engine` 12, `core` 18, `graph` 7, `pipeline` 12, `persistence` 8, `session-graph` 3, `foundation-boundaries` 7 | All passed |
| `weird-ideas` 7, `skeleton-baseline` 3 (hashes unchanged), `storyteller` 12 | All passed |
| `causal` 26, `lineage-layout` 6, `application-entrypoints` 7 | All passed |
| `causal-persistence` 2 †, `facility` 16 † (run as ESM with type stripping) | All passed |
| `application-boundaries`: entry graphs, compatibility exports, storage identifiers (4 of 6) | Passed |
| New TSX components typechecked against minimal React stubs | Passed (not a real React typecheck) |

Total offline: 150 passed, 0 failed.

### Not run
`pnpm install`, `test:local` through tsx, the vitest suites (navigation and the new What If? suite), Comic Lab and starter tests (code untouched), `api.test.ts`, root typecheck and `pnpm run build`, `test:bundle`, the two output-document checks in `test:applications`, and any browser check. The new hook has not fired.


## Replit source organization, 2026-12-04

After the documented combined Phase 2 validation and main integration, the user approved an exact source-move manifest. Replit moved the real implementations into three equal root application homes and extracted only shared React/runtime behavior. Existing generation rules, storage formats and service identities were retained. Comic Lab remains an independent domain engine; no third shared-runner consumer is claimed.

Replit also corrected stale current-use presentation, canonical paths and configured hook paths, and extracted the existing machine geometry into a local static SVG without introducing runtime generation. These edits are not new Kiro-authored implementation or proof that a Kiro hook fired. Executed commands and migration/browser limits are recorded separately in `three-app-migration-validation.md`; historical Kiro sandbox and Phase 1/2 reports remain unchanged. No migration push, deployment, visibility change or main merge was performed.
