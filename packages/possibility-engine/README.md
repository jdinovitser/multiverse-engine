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
