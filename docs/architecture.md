# Architecture

## Boundaries

The deployable React/Vite application hosts the landing world, WHAT IF?, MAKE IT WEIRD, the personal collection, and Engine Insights. The two experiences are independently reachable routes in a common deployment, not two isolated hosting services.

`packages/possibility-engine` contains the reusable generation logic and data contracts. It does not import React or application components. The two applications use different `GenerationStrategy` implementations through the same orchestrator. `packages/door-experience` contains only the reusable presentation interaction.

The `src/lib/engine.ts` adapter re-exports engine contracts and adds presentation constants, a poster exporter, and formatting helpers. `use-exploration.ts` manages UI selection and save state without duplicating the engine’s generation logic.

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

Browser localStorage contains a versioned collection of complete sessions. Save failures surface readable errors. Corrupt data is not silently overwritten. Preferences are separate from session data. No network synchronization or account recovery is promised.

## Deployment

One static build and SPA fallback serve the whole product. The template Express API and PostgreSQL library are not dependencies of the product's runtime features. Keeping generation client-side preserves the no-service, no-account requirement.
