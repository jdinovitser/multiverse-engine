# Architecture

## One platform, three equal flagship applications

**Multiverse Engine** is the platform. **Possibility Engine** is its reusable
TypeScript foundation, not a fourth creative app.

- **WHAT IF?** explores alternate realities and branching consequences.
- **MAKE IT WEIRD** experiments, invents and creates unexpected possibilities.
- **COMIC LAB** builds characters, heroes, villains, teams and comic universes.

All three are equal flagship products. What If? and Make It Weird consume the
shared strategy runner; Comic Lab is independently bundled with its own local
engine and storage. Shared-core dependency count is not a ranking of products.

My Multiverse, History and The Storyteller are shared What If?/Make It Weird
capabilities. The three-branch machine on Home is a platform illustration, not
a runtime call graph. Kiro is a development tool, never a runtime dependency.

## Boundaries

The two shared-core consumers have separate real application homes and browser
bootstraps: `apps/what-if/{index.html,src/main.tsx,src/App.tsx}` and
`apps/make-it-weird/{index.html,src/main.tsx,src/App.tsx}`. Each standalone entry
boots its own app without the platform collection router or the other app UI.
They retain the existing frontend build/service and API, not isolated hosting.
`artifacts/multiverse-engine` owns the launcher, compatibility routes and serving shell.

`apps/comic-lab` contains the third app's actual implementation and browser entry.
`artifacts/comic-lab` preserves its independent service identity and commands.
Its engine, browser collection and versioned storage are not replaced by the
shared runner or backend API.

`packages/possibility-engine` contains the reusable generation logic and data contracts. It does not import React or application components. The two applications use different `GenerationStrategy` implementations through the same orchestrator. `packages/door-experience` contains only the reusable presentation interaction.

The engine adapter re-exports contracts and presentation helpers. The exploration hook manages selection, unfinished prompts, loading and save state. A shared project queue debounces and serializes per-project writes, captures an optional local recovery copy synchronously, and only reports saved after backend acknowledgement.

## Extension contract and independent starter

`packages/possibility-engine/core.ts` exports `StrategyDefinition<Input, Output>`,
`runStrategy`, `StrategyError` and `createStrategyRegistry`. A consumer supplies
input normalization/validation and creative rules; the runner supplies reproducible
seeded context, output checks and explicit failures. It imports no application
UI, browser storage or API client.

`examples/engine-starter` implements an unrelated writing-warmup strategy using
only that public core. It runs without either product UI, a browser or credentials:

```sh
pnpm --filter @workspace/engine-starter start --theme lighthouse --seed 42
```

Kiro implemented this contract/runner/starter and later causal graph/pipeline
integration; Replit authored the original experiences and then stabilized and
verified the work. See [commit-level evidence](KIRO-CONTRIBUTION.md).

## Generation flow

1. Normalize and validate a bounded text premise.
2. Extract keywords, classify the topic, and normalize design constraints.
3. Resolve a seed from the input or an explicit variation seed.
4. Use the selected experience strategy to produce three contrasting directions.
5. Validate required output fields.
6. Calculate token-based diversity and expose heuristic surprise.
7. Create a session containing origins and history.

WHAT IF? produces contrasting speculative worlds. MAKE IT WEIRD produces
object-specific inventions and stranger variations. Both use deterministic
local rules rather than an unrestricted language model or scientific predictor.

## Continuation

Branches retain parent IDs, the original premise, and contextual fields. Decisions become part of the next branch’s change and description. Mutations retain the original record while adding a new version and explicit operation. Combinations require two distinct ideas from the same experience and describe how both contribute.

The map is a graph rather than a destructive wizard: a user can return to any retained possibility. Checkpoints serialize a session snapshot without recursively including prior checkpoint payloads.

## Persistence

The following backend ownership and recovery rules apply to What If? and Make
It Weird. Comic Lab instead uses its own versioned browser-only collection,
exports and storage-error reporting; clearing that browser data loses its
collection. This correction changes neither storage system.

PostgreSQL stores owner-scoped projects, immutable revisions, genuine activity and preserved image metadata. A signed HttpOnly anonymous cookie establishes ownership; the client cannot choose an owner. Writes check the expected revision and idempotency key, creating the snapshot and activity event transactionally. Restoring a version creates a new head and retains later snapshots. Trash is recoverable; hiding a journal event does not delete versions.

Identity initializes once before page queries, preventing competing cookies on first load. LocalStorage holds preferences, old importable saves, the active project pointer and pending recovery copies—not the authoritative new collection. Errors and conflicts retain pending work. Conflicts require a recovery copy or explicit reload, never a silent overwrite. Cookie deletion loses access; account recovery and cross-device access are not implemented.

## Visual assets and cost protection

Four original pre-created JPEG paintings live in App Storage, streamed through an allowlisted read-only route. Saved images require ownership checks and their references remain in session JSON. Seeded SVG scenes and CSS motion provide visual richness without API calls. No runtime image-generation providers, endpoints, controls, queues or retry paths exist.

## Deployment

The platform/two-consumer frontend is accompanied by Express, PostgreSQL and App
Storage. Comic Lab keeps its separate frontend under `/comic-lab/`, without
project-API calls. Managed workflows preserve routing, ports and outputs.
Generation remains deterministic and local. Publishing does not transfer a
development browser's anonymous identity. Source synchronization and deployment
are separate approvals; see [dated validation](final-submission-validation.md).
