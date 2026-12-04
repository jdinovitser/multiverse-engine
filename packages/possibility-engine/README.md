# Possibility Engine

The existing shared TypeScript foundation used by What If? and Make It Weird.
Comic Lab has its own engine and is not represented as a consumer of this package.

## Current public contract

```ts
import {
  generatePossibilities,
  whatIfStrategy,
  makeItWeirdStrategy,
  type GenerationStrategy,
} from '@workspace/possibility-engine';
```

The current `GenerationStrategy` contract is:

```ts
interface GenerationStrategy {
  mode: 'what-if' | 'make-it-weird';
  generate(input: EngineInput, context: EngineContext, seed: number): Possibility[];
}
```

`generatePossibilities` normalizes/validates input, computes the context and seed,
selects the built-in strategy, validates three complete results, and scores them.
Session operations add branching, mutation, comparison and checkpoints.
Fixed seeds reproduce generation; session identifiers/timestamps are not fixed.

The legacy `GenerationStrategy` contract above still exists and is wrapped by the
strategy runner described below.

## Extension contract (`@workspace/possibility-engine/core`)

The browser-independent entry. It imports nothing but `random.ts`.

| The engine provides | You provide |
| --- | --- |
| `runStrategy`: parse, seed, generate, validate, finalize | `id`, `parseInput`, `generate` |
| Seeded context: `rng`, `pick`, `hash`, `seed` | Your input and output types |
| Seed from an explicit option, `deriveSeed`, or a stable hash of the input | Optional `deriveSeed`, `validateOutput`, `finalize` |
| `StrategyError` with a `code` | Strategy-specific messages |
| `createStrategyRegistry` | Which strategies to register |

```ts
import { defineStrategy, runStrategy, valid, invalid } from '@workspace/possibility-engine/core';

const coinFlips = defineStrategy<{ flips: number }, boolean[]>({
  id: 'coin-flips',
  parseInput: raw => Number.isInteger((raw as any)?.flips) ? valid({ flips: (raw as any).flips }) : invalid('flips must be a whole number.'),
  generate: ({ flips }, context) => Array.from({ length: flips }, () => context.rng() < 0.5),
});
runStrategy(coinFlips, { flips: 5 }, { seed: 1 }).output; // same seed, same flips
```

Failure codes: `invalid-strategy`, `unknown-strategy`, `invalid-input`, `invalid-output`,
`generation-failed`. A complete example with a CLI is in `examples/engine-starter`.

The two shipped strategies are available as `builtInStrategies['what-if']` and
`builtInStrategies['make-it-weird']` (ids equal the persisted `Mode`), or together in
`createBuiltInRegistry()`. `generatePossibilities` runs them through `runStrategy` and
returns exactly what it did before; `skeleton-baseline.test.ts` pins this with hashes.

Limits: branching, mutation, combination and sessions still work on `Possibility`
records. The optional Mad Scientist Lab generator does not use the runner yet.
Consumer strategies are not persisted modes and are not saved as sessions.

Browser storage is optional behavior in `storage.ts`. The legacy barrel still
re-exports it; the future core entry must not transitively import that adapter.
Do not expand persisted `Mode` values to implement consumer extensibility.

Generation uses local templates and keyword knowledge, not model inference.
Scores are heuristics; unknown inputs may receive broad/repeated frameworks.

## Graph, pipeline and persistence (Phase 1)

Public entries `@workspace/possibility-engine/graph`, `/pipeline` and `/persistence`; all are also exported from the barrel.

- `graph`: `createGraph`, `addGraphNode`, `addGraphEdge` (rejects cycles, duplicates, self-loops and unknown nodes), `parentsOf`, `childrenOf`, `ancestorsOf`, `descendantsOf`, `pathBetween`, `lineageOf`, `siblingsOf`, `depthOf`, `validateGraph`, `parseGraph`. Edge kinds: `derives`, `causes`, `alternative`, `combines`.
- `session-graph`: `sessionToGraph(session)` reads an existing session's `parentIds` and `operation` into a graph and lists lineage it could not link. It does not change the session.
- `pipeline`: `runPipeline(definition, initial, { seed, stages? })` gives each stage its own seed and returns a trace. `replayTrace` checks a saved trace still reproduces. `forkPipeline` starts a new run from one recorded stage. Call `runPipeline` inside a strategy's `generate` with `context.seed`.
- `persistence`: `CreativeRecord`, the `RecordStore` interface (revisioned `put` and `remove`), `createMemoryStore`, and `checkRecordStoreContract(factory)` to test any adapter. The contract check needs a store whose clock advances between writes.

What If? uses `graph` and `session-graph` for its multiverse map and `pipeline` for branch consequences (Phase 2). See `.kiro/specs/engine-evolution`.

## What If? causal branches (`@workspace/possibility-engine/causal`)

Not exported from the barrel, so other apps do not load it.

- `causalBranchStrategy`: a `StrategyDefinition` (id `what-if-causal-branch`). Input `{ possibility, category, decision? }`, output a new `Possibility` with `cause`.
- `CONSEQUENCE_PIPELINE`: two stages, `diverge` (immediate) and `ripple` (longer-term).
- `branchWithCause`, `continueCausally` (returns to an existing identical branch), `explainPossibility`, `compareWorlds`, `factsOf`, `domainOf`, `readCause`.
- `Possibility.cause` (`BranchCause`) is optional. Sessions without it load unchanged.
