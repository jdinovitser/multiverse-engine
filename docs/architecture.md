# Architecture

## One platform, two applications

**Possibility Engine** is the reusable underlying generation platform, not the name of a third creative workflow. **Explore — The What If? Experience** investigates hypothetical worlds and branching consequences. **Create — The Make It Weird Experience** transforms familiar objects and ideas through mutations and combinations. Their distinct strategies share the same pure TypeScript engine; neither claims an independent AI model or hosting system.

My Multiverse, History and The Storyteller are shared capabilities. The visual architecture diagram on Home and the platform page explains this relationship without duplicating the generator or changing backend ownership.

## Boundaries

The deployable React/Vite application hosts the landing world, WHAT IF?, MAKE IT WEIRD, the personal collection, and Engine Insights. The two experiences are independently reachable routes in a common deployment, not two isolated hosting services.

`packages/possibility-engine` contains the reusable generation logic and data contracts. It does not import React or application components. The two applications use different `GenerationStrategy` implementations through the same orchestrator. `packages/door-experience` contains only the reusable presentation interaction.

The engine adapter re-exports contracts and presentation helpers. The exploration hook manages selection, unfinished prompts, loading and save state. A shared project queue debounces and serializes per-project writes, captures an optional local recovery copy synchronously, and only reports saved after backend acknowledgement.

## Generation flow

1. Normalize and validate a bounded text premise.
2. Extract keywords, classify the topic, and normalize design constraints.
3. Resolve a seed from the input or an explicit variation seed.
4. Use the selected experience strategy to produce three contrasting directions.
5. Validate required output fields.
6. Calculate token-based diversity and expose heuristic surprise.
7. Create a session containing origins and history.

WHAT IF? contrasts cooperation, concentration of power, and unconventional reinvention. MAKE IT WEIRD contrasts participatory, narrative, and social mechanisms. Its grounded, theatrical, and impossible treatments materially change feasibility, operation, and supporting details.

## Continuation

Branches retain parent IDs, the original premise, and contextual fields. Decisions become part of the next branch’s change and description. Mutations retain the original record while adding a new version and explicit operation. Combinations require two distinct ideas from the same experience and describe how both contribute.

The map is a graph rather than a destructive wizard: a user can return to any retained possibility. Checkpoints serialize a session snapshot without recursively including prior checkpoint payloads.

## Persistence

PostgreSQL stores owner-scoped projects, immutable revisions, genuine activity and preserved image metadata. A signed HttpOnly anonymous cookie establishes ownership; the client cannot choose an owner. Writes check the expected revision and idempotency key, creating the snapshot and activity event transactionally. Restoring a version creates a new head and retains later snapshots. Trash is recoverable; hiding a journal event does not delete versions.

Identity initializes once before page queries, preventing competing cookies on first load. LocalStorage holds preferences, old importable saves, the active project pointer and pending recovery copies—not the authoritative new collection. Errors and conflicts retain pending work. Conflicts require a recovery copy or explicit reload, never a silent overwrite. Cookie deletion loses access; account recovery and cross-device access are not implemented.

## Visual assets and cost protection

Four original pre-created JPEG paintings live in App Storage, streamed through an allowlisted read-only route. Saved images require ownership checks and their references remain in session JSON. Seeded SVG scenes and CSS motion provide visual richness without API calls. No runtime image-generation providers, endpoints, controls, queues or retry paths exist.

## Deployment

The frontend SPA is accompanied by the shared Express API, PostgreSQL and App Storage. Managed workflows provide preview routing and ports. Creative text/idea generation remains deterministic and client-side; persistence is a backend feature. Publishing does not transfer a development browser's anonymous identity.
