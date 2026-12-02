# Shared Possibility Engine Evolution: requirements

Status: Phase 1 implemented 2026-12-02 (graph, pipeline, persistence contracts). Builds on `skeleton-foundation`.

## User stories
- As an application developer, I want a typed possibility graph, so my app can show how results descend from one another without writing its own lineage code.
- As an application developer, I want a staged pipeline with a recorded trace, so a result can be reproduced and branched from any stage.
- As an application developer, I want a storage interface, so my app can save and restore creations without the engine knowing where they are stored.
- As a maintainer, I want these parts to stay free of UI and storage code, so a new app can reuse them.

## Functional requirements
1. Graph: typed nodes and edges (`derives`, `causes`, `alternative`, `combines`), parents, children, ancestors, descendants, roots, leaves, shortest path, siblings and lineage. Edges that would create a cycle, a self-loop, a duplicate or a dangling reference are rejected with a coded error. A whole graph can be validated and parsed from untrusted JSON.
2. Pipeline: an ordered list of stages with unique ids. Each stage gets its own deterministic seed derived from the base seed, pipeline id, stage id and position. The trace records the input, seed and output of every stage. A trace can be replayed and compared, and forked from any stage.
3. Persistence: a `RecordStore` interface (list, get, put with expected revision, remove) over `CreativeRecord`, plus an in-memory reference store and a function that checks any store against the contract.
4. Existing `ExplorationSession` data maps onto the graph with no migration.
5. The strategy runner, built-in strategies, saved `Mode` values and fixed-seed output stay unchanged.

## Technical requirements
- New modules `graph.ts`, `pipeline.ts`, `persistence.ts` and `session-graph.ts` in `packages/possibility-engine`. Public subpath exports `./graph`, `./pipeline`, `./persistence`.
- They may import only `./core`, `./random` and type-only `./types`. No React, browser storage, API client, application or `index.ts`.
- All state that enters a pipeline trace or a record must be JSON-serializable.
- No new dependencies.

## Acceptance criteria
- Graph tests cover each rejection code, traversal order and the parse of malformed JSON.
- Pipeline tests show equal seed and input give equal traces, a different seed changes them, replay detects tampering, and a fork starts from the recorded stage output.
- The store contract passes for the memory store, including a stale-revision conflict.
- A real What If session (origin, decision branch, combination) converts to a valid graph without changing the session.
- `skeleton-baseline.test.ts` hashes are unchanged.
- A boundary test fails if a new module imports anything outside its allowed list.

## Testing requirements
Unit and contract tests in `packages/possibility-engine/*.test.ts`, added to `scripts test:local`. Fixed-seed baselines stay as they are.

## Steering rules that apply
`architecture.md`: core boundary, deterministic generation, no `Math.random` or `Date.now` in generation, no changes to persisted `Mode`.

## Hooks
`.kiro/hooks/engine-contract-guard.json` runs the core, graph, pipeline, persistence, boundary and baseline tests when an engine contract file is saved.

## Risks and compatibility
- Barrel exports could collide with names re-exported by the apps' `@/lib/engine`. Mitigation: distinctive names and a typecheck.
- A graph derived from `parentIds` is only as accurate as that field. Mitigation: `validateGraph` reports gaps instead of repairing them.
