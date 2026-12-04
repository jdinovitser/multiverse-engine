# What If? Causal Multiverse: design as implemented

## Where the code lives
| Concern | File | Notes |
| --- | --- | --- |
| Causal model, strategy, consequences, explanations, comparison | `packages/possibility-engine/causal.ts` | Exported as `@workspace/possibility-engine/causal`. Not in the barrel, like `facility`. |
| Cause record type | `packages/possibility-engine/types.ts` (`BranchCause`, optional `Possibility.cause`) | Additive and optional |
| Map layout and keyboard movement | `artifacts/multiverse-engine/apps/what-if/lineage-layout.ts` | Pure, uses `sessionToGraph` and `graph.ts` traversal only |
| Map, causal panel, comparison UI | `apps/what-if/MultiverseMap.tsx`, `CausalPanel.tsx`, `BranchCompare.tsx`, `multiverse-map.css` | What If? only |
| Wiring | `apps/what-if/App.tsx` | `branchFrom` replaces the two legacy branch calls |

## Generation path (shared engine)
1. `branchWithCause(request)` calls `runStrategy(causalBranchStrategy, request, { seed? })` (core runner).
2. `parseInput` validates the parent, category and decision and resolves the world's domain (`domainOf`).
3. `deriveSeed` hashes `domain/field:parentId:category:decision`, so equal choices give equal branches.
4. `generate` runs `CONSEQUENCE_PIPELINE` (`diverge`, then `ripple`) with `runPipeline`. Each stage gets its own seed.
5. `validateOutput` requires complete world fields, a parent link that matches the cause, and both consequences.
6. `continueCausally` adds the branch with `addToSession`, or selects the existing branch for a repeated choice.

## Domain-aware identification
`domainOf` uses the world's portal profile (for example `sky-ocean`) when it has one, otherwise the knowledge area that matches its premise (for example `sleep`), otherwise `unmapped`. The event key is `domain/field`. Templates draw places, people, tensions and details from that domain, so unrelated worlds cannot share an event sentence (tested). Branch ids start with `cb-` and include the event key, the parent id and the seed, so they cannot collide with legacy `b-` ids.

## Honesty rules for explanations
- `because` and `changed` contain only the user's choice and the parent's name.
- `driver` is a sentence copied from the parent world.
- Consequences are generated and always labeled as story in the UI.
- Older branches (no `cause`) are reconstructed only from `operation`, `changed`, portal `lineage` and parent links, and say so. Missing parents are reported, not guessed. Unreadable causes are ignored with a note.

## Continuity
A branch inherits `factsOf(parent)` (premise and rules, or the parent's own recorded facts) and adds its choice. Portal rules are copied unchanged into the branch's `portalWorld`, with fresh discoveries and no rule-change `lineage`.

## Map
Nodes are portals laid out by longest path from the original worlds. The selected world and its ancestors are highlighted, with a breadcrumb trail and a "Back to the original world" action. Arrow keys follow lineage. A list view shows the same lineage as an indented list. Broken saved lineage is drawn as far as possible and reported.

## Deviations from the plan
- No changes to `branchFromPossibility`, `continueExploration` or the event table they use. The domain-aware path is new code next to them, so fixed-seed outputs and older behavior stay identical.
- The old classic "World map" and two-world compare remain inside "More tools".
