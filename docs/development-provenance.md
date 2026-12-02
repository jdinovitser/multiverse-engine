# Development Provenance

## Actual development

Replit Agent implemented the new TypeScript engine, application experiences, shared door, browser persistence, and documentation. Local generation does not call an LLM.

## Kiro status

**Kiro implemented the Skeleton Foundation stage on 2026-12-02 (see "Kiro implementation" below); earlier work remains Replit-authored.** The requirements and steering files under `.kiro` are genuine preparation for subsequent Kiro-assisted work, not evidence of Kiro implementation or contest eligibility.

To satisfy a requirement for meaningful Kiro usage, open the project in Kiro, have it implement or substantively refine an actual feature, run applicable checks, and record the real contribution and evidence here. Do not fabricate an activity log or describe Replit-generated specifications as Kiro work.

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

The generic extension runner and unrelated starter consumer remain reserved for
actual Kiro work described in `.kiro/specs/skeleton-foundation`. Do not mark that
stage complete until its implementation and evidence exist. No project history
was rewritten, and repository publication is a separate approval.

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
honest readiness report and judge check sheet. No actual Kiro contribution,
public access or completed demo video was verified. No visibility change,
publishing, remote push or destructive history operation was performed.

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
