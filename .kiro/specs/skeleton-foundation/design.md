# Strategy contract: design as implemented

Status: implemented on branch `kiro/skeleton-foundation`. Deviations from the
original proposal are listed at the end.

## Boundary

`packages/possibility-engine/core.ts` is the browser-independent entry. It imports
only `./random` and is exported as `@workspace/possibility-engine/core`. The legacy
barrel (`index.ts`) still exports everything it did, plus the strategy runner,
registry and error type. `core.test.ts` fails if `core.ts` ever reaches another
module, a package, storage, React or an application.

## Contract

```ts
interface StrategyDefinition<Input, Output> {
  id: string;                                   // lowercase kebab-case
  parseInput(raw: unknown): Validation<Input>;  // normalize and validate, never throw for bad input
  deriveSeed?(input: Input): number;            // default: hash of id + stable JSON of input
  generate(input: Input, context: StrategyContext): Output;
  validateOutput?(output: Output): string | null;
  finalize?(output: Output, context: StrategyContext, input: Input): Output;
}
```

`runStrategy(strategy, raw, { seed? })` runs these in order: check the definition,
parse input, choose the seed (explicit seed, then `deriveSeed`, then the default),
build a context (`seed`, `rng`, `pick`, `hash`), generate, validate, finalize. The
result is `{ strategyId, seed, output }`.

Failures are `StrategyError` with a `code`: `invalid-strategy`, `unknown-strategy`,
`invalid-input`, `invalid-output` or `generation-failed`. The message of an invalid
input or output is the strategy's own message, so existing user-facing text is
unchanged. Nothing falls back silently. `createStrategyRegistry` stores strategies
by id and rejects duplicates and unknown ids.

`finalize` exists because the built-in strategies must compute diversity scores
only after the three results have been validated, as the legacy code did.

## Built-in adapters

`index.ts` wraps `whatIfStrategy` and `makeItWeirdStrategy` (legacy
`GenerationStrategy`) as `builtInStrategies['what-if' | 'make-it-weird']`. The strategy
id equals the persisted `Mode`, so saved data needs no migration. The adapter keeps
the legacy normalization, validation order, messages and seed formula.
`generatePossibilities` now calls `runStrategy`. What If? reaches it through
`createSession` and `createPortalSession`, and the Make It Weird creator through
`createSession`. The optional Mad Scientist Lab uses its own `generateLabExperiments`
and does not go through the runner. The legacy
`GenerationStrategy`, `EngineInput` and `Possibility` types are unchanged.

## Starter consumer

`examples/engine-starter` (`@workspace/engine-starter`) defines `writing-warmup`
with its own input and output types, a CLI and tests. It imports only
`@workspace/possibility-engine/core`.

## Deviations from the original proposal

- `strategy.ts` was not created. The contract and runner live together in `core.ts`
  because they are about 200 lines and always used together.
- The runner takes an optional `finalize` step, which the proposal did not list.
- Core validation uses plain functions, not a schema library, so the engine package
  keeps no dependencies.
- Persisted `Mode` stays closed. Consumer strategies use their own ids and are not
  saved as `ExplorationSession` records.

## Not done

- Branching, mutation, combination and sessions remain typed to `Possibility`.
  They are exposed through the barrel but are not generic over a consumer's output.
- No UI shows strategy ids.
- The Mad Scientist Lab generator (`facility.ts`) and portal-world discovery are not strategies yet.
