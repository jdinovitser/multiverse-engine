---
inclusion: always
---
# Engineering conventions

- Keep engine contracts strongly typed and independent of React.
- What If? and Make It Weird use the shared engine with different strategies.
  Comic Lab is an equal flagship with its own local domain engine and storage.
- Each app has an actual source root and dedicated HTML/bootstrap under the
  repository's root `apps/` directory. Preserve existing frontend service wrappers,
  canonical routes and standalone entries on the same implementations; never
  import the collection router from an app entry.
- Keep optional browser/API persistence separate from the implemented public pure core.
- Preserve stored mode values, recovery keys, cookies, API contracts and Comic Lab.
- Skeleton Foundation is implemented (see `.kiro/specs/skeleton-foundation`); its tasks file lists what is verified and what is still open.
- Preserve parent lineage, original premises, and decisions through continuation.
- Never overwrite corrupt local data silently or claim a failed save succeeded.
- Preserve reduced-motion support, keyboard navigation, accessible contrast, and mobile layouts.
- Keep shared door logic reusable and artwork configurable.
- Test deterministic content with explicit seeds; timestamps are not deterministic.
- Record only actual executed tests and actual tool contributions.
- Disclose provenance and licensing before adding external artwork.
- Shared versus application code: the engine owns normalization hooks, seeding, strategy running, validation and errors (`packages/possibility-engine/core.ts`). An application owns its input and output types, generation rules and UI. Never put application rules or UI in `core.ts`.
- `core.ts` may import only `./random`. It must not reach storage, React, the API client, an application or any package. `core.test.ts` enforces this.
- Every generator is a `StrategyDefinition` run through `runStrategy`. Draw randomness only from `context.rng`, `context.pick` and `context.hash`; never `Math.random` or `Date.now` inside `generate`.
- Strategy ids for built-ins equal the persisted `Mode` values. Do not rename them or widen `Mode`. Consumer strategies use their own ids and are not saved as sessions.
- Failures from the runner are `StrategyError` with a `code`. Do not catch and substitute fallback output.
- `examples/engine-starter` imports only `@workspace/possibility-engine/core`. Keep it small; it is not a fourth application.
- Do not regenerate the hashes in `skeleton-baseline.test.ts` to hide a behavior change.
- TypeScript: strict types, no `any` in public contracts (the registry's internal storage is the one exception), pnpm only, dependencies through the workspace catalog.
- Replit: keep ports, artifact manifests, `BASE_PATH` handling and `scripts/post-merge.sh` (`pnpm install --frozen-lockfile`) working. Any new workspace package needs its lockfile importer.
- Comic Lab stays a separate artifact with its own engine and browser-only storage. Do not import the Possibility Engine into it or move it under the engine.
- Reusable engine modules (`core`, `graph`, `pipeline`, `persistence`, `session-graph`) may import only the local files listed in `foundation-boundaries.test.ts`. They never touch browser storage, React, the API or an application. Adapters for storage live with the app that owns the data.
- Graph and pipeline state must be JSON-serializable so it can be saved and replayed. Existing sessions are read, never rewritten, to build graphs.
- Specs for the platform phases are in `.kiro/specs/`: engine-evolution, what-if-causal-multiverse, weird-mutation-lab, comic-story-continuity, my-multiverse-persistence, platform-integration-demo. Update a spec's tasks only after the work was done and checked.
- What If? causal branches go through `causalBranchStrategy` (`packages/possibility-engine/causal.ts`). Do not add branch logic to UI components. Never change a parent world when branching; repeat choices return to the existing branch.
- Causal explanations show only the user's choice, text copied from the parent, and generated consequences labeled as story. Older branches without `cause` are reconstructed from saved data and say so.
- The What If? map uses `sessionToGraph` and `graph.ts` traversal; do not reimplement lineage in the app.

## Canonical source ownership (Replit migration, 2026-12-04)

- Three equally important flagship applications live in `apps/what-if`, `apps/make-it-weird` and `apps/comic-lab`. Shared-runner consumer count is two, not a product hierarchy.
- `lib/creative-platform-react` owns common React/runtime/save/speech/UI behavior and must never import an app or the host router. The pure foundation remains `packages/possibility-engine`.
- Existing `artifacts` directories retain service identities, legacy HTML bootstraps and Comic Lab command forwarding. Do not restore copied implementations there or change serving ports, output paths, storage identifiers or anonymous ownership.
- The approved manifest and independent Comic Lab compatibility decision are in `docs/three-app-migration-validation.md`. Path corrections and this steering update are Replit work; configured hooks are not evidence of Kiro-session execution.
