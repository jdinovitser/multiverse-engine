# Platform roadmap

Source of truth for scope: the six specs in `.kiro/specs/`. This page only orders them. Status is updated after work is done and checked.

| Spec | Capabilities that exist | Partial | To build | Depends on | Phase | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `engine-evolution` | Strategy runner, registry, branch/mutate/combine/compare, sessions; graph, pipeline, store interface | Original-browser saved-content verification | No application integration in this phase | `skeleton-foundation` | 1 | Replit checks passed; historical-browser check pending |
| `what-if-causal-multiverse` | Origins, decisions, combine, portal worlds, rules | Lineage, compare | Graph view, causes, inherited facts, domain events | Phase 1 | 2 | Implemented; offline tests pass; Replit build and browser checks pending |
| `weird-mutation-lab` | Object templates, levels, lab experiments | Session history | Eight stages, trace UI, replay, fork | Phase 1 | 3 | Not started |
| `comic-story-continuity` | Dossiers, frozen cast, per-book continuity, validation | Continuity data unchecked | Story bible, audit, bible views | None (independent) | 4 | Not started |
| `my-multiverse-persistence` | `/multiverse` tabs, server projects, activity, favorites | Comic Lab storage is separate | Combined list, read-only Comic Lab adapter | Phase 1, ideally 2 to 4 | 5 | Interface only |
| `platform-integration-demo` | `/engine` page, starter, docs | None | `test:all`, walkthrough, evidence map | All | 6 | Not started |

Phases 2, 3 and 4 do not depend on each other and can be built in any order after Phase 1. Phase 5 is most useful after at least one of them adds saved data worth listing.

See [Phase 1 validation](phase-1-validation.md) for the actual Replit results,
isolated stabilization fixes, saved-data caveat and local-only synchronization status.
Do not interpret a green automated suite as completed historical-browser verification.

## Decisions needed before Phase 5
1. Read Comic Lab storage from the main app (read-only previews, a documented shared key) or link only.
2. Whether favorites for Comic Lab items should be writable from My Multiverse. Recommendation: no.

## Constraints on every phase
No paid AI, no schema migration, no change to stored identifiers, Comic Lab stays independent, no merge to `main`.
