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

Both real applications already use this implementation, but its current mode
selection is closed. Adding an unrelated strategy currently requires core changes.
This is a documented limitation, not an unrestricted plugin system.

## Remaining Kiro implementation

The approved design is an additive, typed, browser-independent core/strategy
entry, with existing APIs and saved mode values kept compatible. A runnable
writing-warmup CLI consumer must prove unrelated strategy reuse without importing
either app, requiring services, or pretending to use a built-in mode.

These features must not be described as delivered until their implementation
and tests exist. See root `.kiro/specs/skeleton-foundation/`.

Browser storage is optional behavior in `storage.ts`. The legacy barrel still
re-exports it; the future core entry must not transitively import that adapter.
Do not expand persisted `Mode` values to implement consumer extensibility.

Generation uses local templates and keyword knowledge, not model inference.
Scores are heuristics; unknown inputs may receive broad/repeated frameworks.
