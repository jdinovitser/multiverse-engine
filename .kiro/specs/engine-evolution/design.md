# Shared Possibility Engine Evolution: design

## Already exists, partial, to build
| Capability | State |
| --- | --- |
| Strategy contract, runner, registry, seeded context | Exists (`core.ts`) |
| Branch, mutate, combine, compare, checkpoints | Exists, typed to `Possibility` |
| Lineage data (`parentIds`, `operation`, `history`, portal `lineage`) | Exists, no graph API |
| Generic graph, integrity validation, traversal | Built in Phase 1 (`graph.ts`) |
| Multi-stage execution with trace, replay and fork | Built in Phase 1 (`pipeline.ts`) |
| Storage interface independent of one app | Built in Phase 1 (`persistence.ts`); adapters come in Phase 5 |
| Browser sessions (`storage.ts`) and server projects | Exists, app-specific; left as they are |

## Modules
- `graph.ts`: `PossibilityGraph<Data>` is plain data (`nodes`, `edges`). Functions return new graphs. Edge ids are a hash of from, to and kind, so equal edges get equal ids.
- `pipeline.ts`: `runPipeline(definition, initial, { seed })` returns a `PipelineTrace`. Stage seed = hash of base seed, pipeline id, stage id and index. It depends on position, not on earlier outputs, so a replay or fork reproduces the same stage behavior. `forkPipeline` starts from a recorded stage output and keeps `forkedFrom` in the new trace. A strategy uses a pipeline by calling `runPipeline` inside `generate` with `context.seed`.
- `persistence.ts`: `CreativeRecord` carries `app`, `kind`, `schemaVersion`, `revision`, `favorite`, `links` and a JSON `payload`. `put(record, expectedRevision)` fails with `conflict` on a stale revision, and `null` means create. `checkRecordStoreContract(factory)` returns a list of failures and uses no test framework, so any adapter's own tests can call it.
- `session-graph.ts`: `sessionToGraph(session)` builds a graph from `possibilities[].parentIds` and `operation`. Two parents give a `combines` edge; a `Decision:` or `Explore` operation gives a `causes` edge labeled with the decision; other derivations give `derives`.

## Dependencies
`graph`, `pipeline`, `persistence` depend on `core`. `session-graph` depends on `graph` and type-only `types`. Nothing depends on an application. Phases 2 to 5 depend on these modules.
