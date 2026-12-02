# Proposed extension design

Status: design only. The generic runner and starter have not been implemented.

## Boundary

Add browser-independent `core.ts` and `strategy.ts` under Possibility Engine and
explicit package subpath exports. Retain the legacy barrel and adapter exports.
Do not move UI or API infrastructure into the pure generation core.

Define an additive `StrategyDefinition<Input, Output>` with a strategy identifier,
input validation and generation function. A runner receives the strategy, raw
input and explicit seed; context provides deterministic random utilities.
Specify normalization, output validation, mutation ownership and failure semantics.

Do not replace the legacy GenerationStrategy/EngineInput/Possibility contracts
with a breaking generic type. Do not widen persisted Mode to an arbitrary string.
Use compatible adapters for the two built-in strategies. Preserve the existing
normalization order and seed derivation; run the fixed-seed baseline tests.

## Starter consumer

Create `examples/engine-starter` as `@workspace/engine-starter` with explicit
dependencies, local CLI entry, independent writing-warmup strategy, tests and
README. Add workspace discovery and check orchestration as required.
The consumer must import public package exports, not relative engine internals.

The CLI is developer evidence, not a fourth public creative product. It must
demonstrate real extension, not map an unrelated concept onto mode `what-if`.

## Integration constraints

Keep the new app folders/entries and existing collection routes intact. The
current provider runtime and standalone navigation save gate must stay shared.
No changes to storage identifiers, API contracts, cookies, schema, artwork,
Comic Lab or managed artifact locations are needed.

## Evidence

Actual Kiro implementation should produce reviewable source changes and executable
tests linked to requirements. Preserve factual test commands/results and a short
contribution account. Add no theatrical hooks, fabricated sessions or invented
completion dates. A useful hook may be documented only if genuinely used.
