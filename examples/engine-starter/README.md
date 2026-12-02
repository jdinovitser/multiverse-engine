# Engine starter: a writing warm-up built on the Possibility Engine

A deliberately small consumer. It is not a fourth Multiverse application. It
shows that the engine's strategy contract works for something unrelated to
"what if" or "make it weird", using only the public `core` entry.

## Run it

From the repository root, after `pnpm install`:

```sh
pnpm --filter @workspace/engine-starter start -- --theme "lighthouse" --seed 42
pnpm --filter @workspace/engine-starter start -- --theme "harbor" --count 2 --json
pnpm --filter @workspace/engine-starter test
pnpm --filter @workspace/engine-starter typecheck   # or: pnpm run test:starter
```

Options: `--theme` (required, 2 to 80 characters), `--count` (1 to 5, default 3),
`--minutes` (5, 10 or 15, default 10), `--seed` (any number; omit to derive it
from the input) and `--json`. The same theme and seed always print the same
warm-up. It needs no browser, database, credentials, network or paid AI.

## What the engine gives you, and what you write

| The engine provides (`@workspace/possibility-engine/core`) | You provide (`src/warmup.ts`) |
| --- | --- |
| `runStrategy`: parse, seed, generate, validate, finalize | `parseInput`: your input rules, returning `valid(...)` or `invalid(message)` |
| A seeded context: `context.rng`, `context.pick`, `context.hash` | `generate`: your result, using only the context for randomness |
| Stable seed from the input, or an explicit `seed` | Your input and output types |
| `StrategyError` with a `code` for every failure | `validateOutput` (optional): reject unusable results |
| `createStrategyRegistry` to run several strategies by id | Choose to register it next to the built-in strategies |

## Add your own strategy in four steps

1. Copy `src/warmup.ts` and rename the `id` (lowercase kebab-case, unique).
2. Replace the input and output types, then `parseInput`.
3. Write `generate(input, context)`. Never call `Math.random` or `Date.now`.
4. Call `runStrategy(yourStrategy, rawInput, { seed })` and use `run.output`.

Failures throw `StrategyError`: `invalid-input`, `invalid-output`,
`generation-failed`, `invalid-strategy` or `unknown-strategy`.
