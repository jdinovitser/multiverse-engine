# How Kiro was actually used

## Summary

Multiverse Engine was developed specifically for **Kiroween 2026 — Skeleton
Crew**. Kiro was an active engineering tool on the dedicated
`kiro/skeleton-foundation` development branch, not a proposed future addition.
The repository history and recorded handoffs below identify its actual work.

Multiverse Engine has **three equal flagship applications**: What If?, Make It
Weird and Comic Lab. Kiro helped engineer the reusable **Possibility Engine**
foundation and the What If? causal extension. It did not create the original
three products from scratch, replace Comic Lab's engine or run as a production
service.

The recorded development surface was **Kiro Web**. We do not claim a comparison
of multiple Kiro surfaces, an observed IDE session, custom agents, MCP servers,
Kiro Crew, powers or property-based testing. Existing unit, deterministic-seed,
contract, boundary and component tests are not relabeled as PBT.

## Evidence and attribution

These commits and their actual source diffs were inspected. Attribution combines
the preserved user handoff/provenance records with matching implementation diffs;
Git authorship or specification files alone are not proof of an AI session.

| Contributor / stage | Commit | Actual change |
| --- | --- | --- |
| Kiro: reusable foundation | [`fcc76d5`](https://github.com/jdinovitser/multiverse-engine/commit/fcc76d59009eab69036e7f3c85371ec84be34880) | Added `core.ts`, `core.test.ts`, public contract/runner/registry/errors, built-in adapters, unrelated starter/CLI/tests and the initial contract guard. |
| Kiro: root build correction | [`796fc47`](https://github.com/jdinovitser/multiverse-engine/commit/796fc4754c2f0fd1e64fbde32344e08cb396b9ff) | Supplied per-artifact `PORT`/`BASE_PATH` build defaults, without changing creative functionality. |
| Kiro: Phase 1 foundation | [`be9e77a`](https://github.com/jdinovitser/multiverse-engine/commit/be9e77a550b14532358f17df095c4f9af4d4b416) | Added graph, staged pipeline, persistence interfaces, session-to-graph adapter, tests and six roadmap spec sets. |
| Replit: Phase 1 stabilization | [`eecab5a`](https://github.com/jdinovitser/multiverse-engine/commit/eecab5abe282a32f39a7172227dfe044f469dab6) | Hardened malformed graph/trace/JSON/store handling and boundary guards; added regressions. These fixes are not Kiro-authored work. |
| Kiro: Phase 2 | [`422a58e`](https://github.com/jdinovitser/multiverse-engine/commit/422a58ee1f0b6fc262f00c202abb3149807fd379) | Added causal strategy/pipeline, explanations and comparisons; What If? lineage UI/layout; causal and component tests; causal guard configuration. |
| Replit: approved source organization | `64a02f16954badc0444fd10aa177fc60d4f2a7b0` | Moved actual implementations to the three root `apps/` homes, extracted shared React runtime, retained compatibility entries and service/storage contracts, and validated the move. This source correction is not an additional Kiro contribution. |

**User direction:** preserve the existing project and three equal products;
keep Replit primary; use Kiro through the same GitHub repository; define two
separate shared-foundation consumers and an unrelated starter; preserve saved
data and avoid paid runtime generation. The user approved the exact later
source organization. We do not claim the user manually authored code based
solely on providing these requirements.

**Replit's other work:** original applications, original creative strategies and
artwork, foundation requirements/entry preparation, release review, integration,
browser/build verification, presentation and the locally exported narrated demo.
Earlier stages of this contest project are disclosed, not retroactively
attributed to Kiro. “Earlier” refers to their position in the development
sequence; it does not assert that the project predates the contest.

## Specifications and steering

- `.kiro/specs/skeleton-foundation/{requirements,design,tasks}.md`: originally
  Replit-authored handoff, subsequently implemented and updated by Kiro.
- `.kiro/specs/engine-evolution/`: Kiro-authored Phase 1 specifications and work.
- `.kiro/specs/what-if-causal-multiverse/`: Kiro-authored specifications, then the
  Phase 2 implementation and separately attributed Replit verification.
- The other four roadmap sets authored in Phase 1 are plans, not claims that
  their whole scope was delivered. The older `multiverse` backlog is separate.
- `.kiro/steering/architecture.md` and `product.md`: real constraints for pure
  engine imports, deterministic behavior, contract stability, separate app
  identity, storage preservation and truthful attribution. They were updated
  during the documented work, not fabricated afterward as session logs.

The specifications made input/output validation, seed repeatability, failure
behavior, baseline preservation and an unrelated consumer explicit acceptance
criteria. The starter and built-in adapters demonstrate those boundaries in
code. This is not a measured productivity comparison against “vibe coding.”

## Agent hooks: configured, not observed executing

Both existing files are tracked under root `.kiro/hooks/`:

| File | Actual trigger / matcher | Actual command scope |
| --- | --- | --- |
| `engine-contract-guard.json` | `PostFileSave`; selected engine core/graph/pipeline/persistence/session/index/strategy/random/type `.ts` files | Core, graph, pipeline, persistence, session-graph, foundation-boundary and fixed-seed baseline tests through `@workspace/scripts` and `tsconfig.tests.json`. |
| `what-if-causal-guard.json` | `PostFileSave`; selected causal/core engine files or immediate `apps/what-if/src/*.ts(x)` files | Causal, causal-persistence, What If? lineage-layout and baseline tests through the same JSX-aware config. |

They use `version: "v1"`, a `hooks` array, regex `matcher` and command action,
matching the [current documented Kiro JSON hook format](https://kiro.dev/docs/hooks/)
reviewed for this correction. Their exact commands remain in the files.
They do not match every component recursively or every test/configuration file.

**There is no recorded successful Kiro hook firing, loader session or hook-driven
automation result.** Running these test commands manually in Replit does not
establish that Kiro executed a hook. No new hook/session evidence was invented.

## What Kiro tested — and did not

The preserved sandbox reports in [development provenance](development-provenance.md)
record:

- Foundation: engine 12, core 18, weird-ideas 7, fixed-seed baseline 3, starter 11,
  and two entry-graph checks, plus limited package/test typechecks and a real
  deterministic starter CLI invocation.
- Phase 1: graph/pipeline/store/session/import-boundary checks, with exact suite
  counts and the deliberately rejected forbidden import recorded separately.
- Phase 2: 150 offline checks reported, including causal/layout/persistence
  checks. Some used sandbox Zod 3.25 rather than repository-pinned Zod 4.6.7;
  those results are explicitly indicative, not production-toolchain proof.

Kiro lacked registry access. It did **not** complete the frozen installed
workspace, root production build, real React typecheck/browser journey or full
navigation/Comic Lab/bundle suites in that sandbox. Its React stubs are not a
real React typecheck. Later Replit reports establish those checks separately.
Do not add historical totals together or credit Replit's execution to Kiro.

Current commands/results: [final repository execution](final-repository-repair.md).
The preceding [submission correction](final-submission-validation.md) records
its own earlier 325-test snapshot, not the latest test count.
Earlier evidence: [Phase 1](phase-1-validation.md),
[Phase 2](phase-2-validation.md) and [source migration](three-app-migration-validation.md).

## Architecture and remaining limits

What If? and Make It Weird consume the public strategy runner from separate real
application folders/entries. `examples/engine-starter` consumes only the public
core and proves extension without either app UI. Comic Lab is an independent
flagship with its own domain engine and browser-only storage, not a third
shared-runner consumer.

Fresh-context journeys do not verify the original user's historical cookie- or
browser-owned collection. Clean-checkout and post-push verification scopes are
recorded in the current execution report; they are not Kiro sandbox results.
Original creation/asset history cannot be established by
the first visible Git timestamp alone. No new session recordings, legal clearance
or organizer eligibility decision is implied.

The 2:50 narrated video exists locally for review; a public YouTube URL and final
human watch-through remain separate submission gates. Repository/source sync,
deployment and contest submission each require the appropriate owner approval.
