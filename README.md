# Multiverse Engine

**One engine. Infinite possibilities.**

An account-free, browser-local creative playground with two experiences:

- **WHAT IF?** — propose a changed world, enter three interpretations, explore consequences, make decisions, and revisit a branching reality map.
- **MAKE IT WEIRD** — transform an ordinary idea at three weirdness levels, mutate it, combine discoveries, and download a branded concept poster.

## Run

Use pnpm with Node.js 22 or newer:

```sh
pnpm install
PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine dev
```

Open `/` for the collection, `/what-if` for the alternate-reality application, or `/make-it-weird` for the creative application. Both experiences are separately addressable within one deployable web application and share the same runtime. They are **not separate deployment artifacts**.

On Replit, use the existing **Multiverse Engine** workflow, which supplies routing and port configuration. The template API server is not needed by this product. No database, login, API key, or external generation service is required.

## Checks and builds

```sh
pnpm --filter @workspace/scripts exec tsx --test ../packages/possibility-engine/engine.test.ts
pnpm --filter @workspace/multiverse-engine typecheck
PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine build
```

The build output is `artifacts/multiverse-engine/dist/public/`. Serve it as a single-page application with an index fallback for nested routes. Browser-local saved data stays on the browser and origin where it was created; publishing to another origin does not transfer it.

## Repository map

```text
artifacts/multiverse-engine/  React application, both experience routes
packages/possibility-engine/ UI-independent deterministic TypeScript engine
packages/door-experience/    Shared original SVG door interaction
docs/                       Architecture, engine, usage, and disclosures
.kiro/                      Requirements and steering for future Kiro work
```

## What is local generation?

The generator is **not an LLM**. It uses keyword classification, a curated domain library, contrasting narrative strategies, and seeded variation. It generates three different lenses, then supports contextual branching, mutation, combination, comparison, and checkpoints.

Supported world families include sleep, animal communication, money, foresight, memory, astronomy, ecology, society, technology, and human capabilities. Creative families include food, celebrations, travel, stories, games, fashion, community, and inventions. Unknown topics receive explicitly labeled broad speculative frameworks. The engine is not a scientific simulator, factual predictor, or unrestricted semantic model.

Scores are local editorial heuristics, not scientifically validated measurements. Diversity measures token-set distance; surprise uses strategy and weirdness settings.

## Saving and sharing

Save an exploration explicitly to keep it on this device. Favorites, branches, and checkpoints are part of that saved session. Storage errors are shown instead of silently claiming success. Deleting browser data removes local explorations. Concept downloads are self-contained SVG posters; printing uses the browser print dialog.

## Honest provenance

All new application and engine code was built here using Replit Agent. No Kiro session has been run or verified. The supplied brief referred to pre-existing Open Door artwork, but only the text brief was supplied; none of those external assets or old application code is included. The current doorway is original SVG/CSS. See [asset disclosure](docs/asset-disclosure.md) and [development provenance](docs/development-provenance.md).

New source code is MIT-licensed. Third-party dependencies and fonts retain their own licenses. No rights to absent legacy artwork are granted.
