# What If? Causal Multiverse: design

## Already exists, partial, to build
| Capability | State |
| --- | --- |
| Origin worlds (three per premise), branching by category and decision, combine, compare | Exists (`index.ts`) |
| Parent ids, operation labels, history, checkpoints, favorites | Exists |
| Portal worlds with rules, discoveries, rule changes and `lineage` | Exists (`facility.ts`) |
| Portal chamber and expedition visuals | Exists |
| Graph view | To build |
| Causal "because" text and inherited facts | To build |
| Domain-aware branch events (today one table keyed by category) | To build |

## Approach
1. Add `causal.ts` to the engine: `deriveFacts(possibility)` returns established facts (premise, constraints, domain, active rules). `branchWithCause` wraps `branchFromPossibility` and adds `cause: { changed, because, inheritedFacts, overrides }`. The old function is unchanged.
2. Make branch events domain-keyed by extending the event table with a domain dimension, falling back to today's table.
3. UI: a graph panel in `apps/what-if` rendering `sessionToGraph` as an SVG map of portals, with the existing detail view beside it.

## Dependencies
Phase 1 graph. Comic Lab and Make It Weird are not touched.
