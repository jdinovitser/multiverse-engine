# Multiverse Engine

Developed specifically for **Kiroween 2026 — Skeleton Crew**, with Kiro as an
active development tool for the reusable foundation and its evolution.

## Three first-class applications. One reusable foundation.

What If?, Make It Weird and Comic Lab are equally important flagship applications.
The **Possibility Engine** is the reusable TypeScript foundation, not another app.

| Flagship application | What to try | Public application |
| --- | --- | --- |
| **WHAT IF?** | Explore alternate realities and branching consequences. | [Open What If?](https://multiverse-engine.replit.app/explore) |
| **MAKE IT WEIRD** | Experiment, invent and create unexpected possibilities. | [Open Make It Weird](https://multiverse-engine.replit.app/create) |
| **COMIC LAB** | Build characters, heroes, villains, teams and comic universes. | [Open Comic Lab](https://multiverse-engine.replit.app/comic-lab/) |

**Start here:** [All apps](https://multiverse-engine.replit.app/) ·
[How Kiro Built the Foundation](#how-kiro-built-the-foundation) ·
[Judges’ Guide](docs/judges-guide.md) ([live walkthrough](https://multiverse-engine.replit.app/judge-guide.html)) ·
[Architecture](docs/architecture.md) ([live evidence](https://multiverse-engine.replit.app/architecture)) ·
[Actual Kiro contribution](docs/KIRO-CONTRIBUTION.md) ·
[MIT license](LICENSE).

Their real implementations and browser entries live in three root folders:

```text
apps/what-if/                    portal exploration and causal timelines
apps/make-it-weird/              invention creator and optional lab
apps/comic-lab/                  characters, teams, stories and illustrated books
packages/possibility-engine/     framework-independent foundation
lib/creative-platform-react/    shared browser runtime, saves, speech and UI
examples/engine-starter/         independent public-core consumer
```

**Three flagship apps; two current built-in shared-runner consumers; one
independent starter.** Comic Lab retains its specialized local engine and saves.
This technical distinction is not a hierarchy of product importance.
What If? and Make It Weird still share their existing Replit frontend/API;
Comic Lab keeps its independent frontend. No new production services are needed.

## How Kiro Built the Foundation

Kiro was used for substantive architecture and implementation work, not merely
considered for future use. Development proceeded through the dedicated
**`kiro/skeleton-foundation`** branch. Recorded handoffs, contribution records,
implementation diffs and preserved Git history document the work:

| Kiro contribution | Implemented result | Evidence |
| --- | --- | --- |
| Reusable Possibility Engine contract | `StrategyDefinition`, seeded `runStrategy`, explicit errors, strategy registry and built-in application adapters in `packages/possibility-engine/`. | [`fcc76d5`](https://github.com/jdinovitser/multiverse-engine/commit/fcc76d59009eab69036e7f3c85371ec84be34880) |
| Extensible starter and application boundaries | Independent writing-warmup strategy, CLI and tests in `examples/engine-starter/`; checks that the What If? and Make It Weird entry graphs reach the shared core. | [`fcc76d5`](https://github.com/jdinovitser/multiverse-engine/commit/fcc76d59009eab69036e7f3c85371ec84be34880) |
| Phase 1 shared architecture | Possibility graph, staged pipeline, persistence interfaces, session-to-graph adapter, tests and roadmap specifications. | [`be9e77a`](https://github.com/jdinovitser/multiverse-engine/commit/be9e77a550b14532358f17df095c4f9af4d4b416) |
| Phase 2 causal exploration | What If? causal strategy, explanations, branch comparisons, lineage map/layout and associated tests. | [`422a58e`](https://github.com/jdinovitser/multiverse-engine/commit/422a58ee1f0b6fc262f00c202abb3149807fd379) |

These are the shared contracts, packages and integration boundaries behind the
three-application platform. **WHAT IF?**, **MAKE IT WEIRD** and **COMIC LAB**
are equally important flagship products. What If? and Make It Weird directly
reuse the shared runner; Comic Lab currently retains its independent local
domain engine and browser saves. It is not claimed as a third runner consumer.

Replit performed initial application development, entry preparation,
stabilization and independent verification. The later move into three root
`apps/` folders and extraction of the shared React runtime were Replit work,
not additional Kiro authorship. No claim is made that Kiro wrote every line.
See [How Kiro was actually used](docs/KIRO-CONTRIBUTION.md) for attribution,
specifications, steering, executed checks and their limits. Configured Kiro
hooks are preserved, but successful hook execution is not claimed.

## Why Skeleton Crew

- **A reusable foundation:** the UI-independent TypeScript engine exposes a
  strategy contract, deterministic runner, registry and explicit failure behavior.
- **Distinct applications demonstrating reuse:** What If? and Make It Weird
  have real implementations and browser entries in separate `apps/` folders,
  with different strategies and user journeys—not simply differently named routes.
  Comic Lab is the equally prominent third flagship with its own domain engine.
- **A working extension example:** `examples/engine-starter/` consumes only the
  public core to implement an unrelated writing-warmup application without
  either creative app's UI, the browser runtime or API credentials.
- **Modular expansion:** `packages/possibility-engine/`,
  `lib/creative-platform-react/` and the app-owned implementations separate
  reusable contracts, shared browser behavior and product-specific logic.
- **Recorded Kiro-assisted engineering:** the dedicated development branch,
  implementation commits, root `.kiro/` specifications/steering/configured hooks
  and provenance records document the foundation work and later verification.

This explains the implemented submission structure; it is not a claim that
organizers have certified eligibility or that every roadmap item is complete.

See [foundation status and checks](docs/skeleton-foundation.md),
[actual provenance](docs/development-provenance.md) and
[submission gates](docs/submission-checklist.md).
The [Kiro handoff brief](docs/kiro-handoff.md) is historical preparation.
See [combined Phase 2 verification](docs/phase-2-validation.md) and the
[current migration report](docs/three-app-migration-validation.md) for dated scope,
commands and limitations. Historical totals must not be combined.
Before any public release, review the [release-readiness report](docs/release-readiness.md)
and [third-party notices](THIRD_PARTY_NOTICES.md). The repository is already public
at https://github.com/jdinovitser/multiverse-engine. The application is publicly
reachable at the links above. Source synchronization, site deployment and
competition submission are separate operations; see the dated
[final correction and validation report](docs/final-submission-validation.md)
for the checked revision and remaining gates. Neither a passing test nor this
README authorizes a push, deployment or visibility change.
For the subsequent dependency/build repair, clean-checkout results and live
save-service investigation, see [final execution evidence](docs/final-repository-repair.md).

The new **2:50 narrated demo has been exported locally** for review. A public
YouTube URL is still required before submission; no unavailable video is linked
or presented as published.

**One engine. Infinite possibilities.**

One creative platform with three distinct flagship applications:

- **EXPLORE — The What If? Experience:** discover what could happen. Propose a hypothetical world, enter three interpretations, explore consequences and decisions, and revisit branching realities.
- **CREATE — The Make It Weird Experience:** transform what exists into something unexpected. Mutate ordinary objects and ideas, combine variations, and download a concept poster.
- **COMIC LAB — The character and comic studio:** create characters and teams,
  develop stories and illustrated books using original local SVG art.

What If? and Make It Weird share the UI-independent engine, saved workspace,
history and Storyteller, while retaining distinct strategies and journeys.
Comic Lab has its own local domain engine and browser collection. None uses
a required paid AI model.

## Run

Use pnpm with Node.js 22 or newer:

```sh
pnpm install --frozen-lockfile
PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine dev
```

Open `/` for Home, `/explore` for alternate realities, `/create` for the creative laboratory, `/multiverse` for your collection, and `/history` for the journal and version history. Original `/what-if`, `/make-it-weird` and `/saved` URLs still work.

Run **Multiverse Engine** and **API Server** for What If? and Make It Weird;
run **Comic Lab** for the independent comic frontend. The API requires PostgreSQL,
`SESSION_SECRET`, and App Storage for the four preserved paintings. Apply
development schema with `pnpm --filter @workspace/db push` only against an
intended development database. No mandatory account or external AI generation
service is required. The preview proxy routes `/api` to the API server.

To run the independent developer starter (no browser, API or credentials):

```sh
pnpm --filter @workspace/engine-starter start --theme lighthouse --seed 42
```

## Checks and builds

```sh
pnpm run build
pnpm --filter @workspace/scripts test:local
pnpm run test:starter
pnpm run test:navigation
pnpm --filter @workspace/multiverse-engine test:applications
pnpm --filter @workspace/multiverse-engine test:bundle
# Independent canonical application builds (do not replace managed outputs):
pnpm --filter @workspace/what-if build:app
pnpm --filter @workspace/make-it-weird build:app
pnpm --filter @workspace/comic-lab build
pnpm --filter @workspace/multiverse-engine test:standalone-builds
# Integration checks: running configured development API/proxy required.
pnpm --filter @workspace/scripts exec tsx --test ../packages/possibility-engine/api.test.ts
```

The managed frontend output remains `artifacts/multiverse-engine/dist/public/`.
The two build-only standalone commands use each canonical application's own
`index.html` and emit to `apps/what-if/dist/` and `apps/make-it-weird/dist/`;
they do not overwrite the managed collection build. Comic Lab's existing build
still emits to `artifacts/comic-lab/dist/public/`. Shared Vite tooling is reused,
not application source copied. Outputs are ignored by Git.

Run the three existing managed workflows in Replit for the platform, API and
Comic Lab. Outside Replit, hosting must provide the same-origin `/api` reverse
proxy, the `/comic-lab/` mount and SPA fallback; the source does not bundle a
database or secret configuration. What If?/Make It Weird require their configured
API, while Comic Lab saves only in that browser. API integration tests require
the running preview proxy. Publishing to another origin does not transfer the
anonymous cookie or old localStorage saves.

## Repository map

```text
apps/what-if/                What If? implementation and browser entry
apps/make-it-weird/          Make It Weird implementation and browser entry
apps/comic-lab/              Comic Lab implementation, local engine and entry
artifacts/multiverse-engine/ platform launcher/router and shared serving shell
artifacts/comic-lab/         preserved Comic Lab service/command wrapper
lib/creative-platform-react/ shared browser runtime and UI for the two consumers
packages/possibility-engine/ UI-independent deterministic TypeScript engine
packages/door-experience/    Shared original SVG door interaction
examples/engine-starter/     unrelated consumer of the public strategy contract
docs/                       Architecture, engine, usage, and disclosures
.kiro/                      Actual specifications, steering and configured hooks
```

## What is local generation?

The generator is **not an LLM**. It uses keyword classification, a curated domain library, contrasting narrative strategies, and seeded variation. It generates three different lenses, then supports contextual branching, mutation, combination, comparison, and checkpoints.

Supported world families include sleep, animal communication, money, foresight, memory, astronomy, ecology, society, technology, and human capabilities. Creative families include food, celebrations, travel, stories, games, fashion, community, and inventions. Unknown topics receive explicitly labeled broad speculative frameworks. The engine is not a scientific simulator, factual predictor, or unrestricted semantic model.

Scores are local editorial heuristics, not scientifically validated measurements. Diversity measures token-set distance; surprise uses strategy and weirdness settings.

## Saving and sharing

Unfinished prompts, worlds, favorites, branches and checkpoints autosave to the backend. The save indicator only confirms server acknowledgement. Writes use revision checks and idempotency keys; conflicts never silently overwrite another tab. A browser recovery cache retains pending drafts. My Multiverse supports resume, rename, favorites, duplicate, complete and recoverable trash. History has real activity, version comparison and restore-as-new revisions, retaining later versions. Old local sessions can be imported without deleting their originals.

Projects belong to a signed HttpOnly browser cookie, not to a user-supplied owner ID. Clearing it loses access; cross-device recovery is not promised. Concept downloads remain self-contained SVG posters; printing uses the browser print dialog.

## Images and cost protection

Four original paintings are pre-created assets served read-only from App Storage. Seeded SVG landscapes and CSS effects provide local visual variation. Existing saved image references are retained and ready artwork remains viewable.

There is **no runtime AI image provider, generation endpoint, generation button, polling job or automatic image-generation retry**. The unused OpenAI integration package was removed. Local text/idea generation and procedural SVG illustration do not call AI services. Static delivery, hosting and database/storage usage can still incur platform costs; this is not a claim of zero operating cost.

## The Storyteller

Existing possibility content is arranged into five chapters and spoken through the browser Web Speech API. Opening a story is silent; Play starts narration. Pause, Resume, Restart, Stop, real event-based progress and a complete readable transcript are available. No audio files or new stories are generated.

Only installed `localService` voices are eligible. The app prefers American English and recognised mature male voice names, then another local American or English voice. Gender is not standardised in browser metadata, so this is best-effort, not a promise. Remote-only or unsupported browsers retain the reading experience with an actionable notice. No paid narration, service keys or per-listen charges are introduced. See [Storyteller implementation and limitations](docs/storyteller.md).

## Honest provenance

Within this contest project, the initial experiences and app-entry preparation
were Replit work. Kiro's
documented foundation and causal-multiverse implementations are distinct later
contributions; Replit subsequently stabilized and verified them. Configured
Kiro hooks are not proof of hook execution. The supplied brief referred to
pre-existing Open Door artwork, but only text was supplied; none of those
external assets or old application code is included. See
[asset disclosure](docs/asset-disclosure.md) and
[development provenance](docs/development-provenance.md).

New source code is MIT-licensed. Third-party dependencies and fonts retain their own licenses. No rights to absent legacy artwork are granted.
