# Comic Lab Story Continuity: design

| Capability | State |
| --- | --- |
| Character dossiers, relationships, teams, universe | Exists (`models.ts`) |
| Frozen visual cast per book (colors, accessory, powers, relationships) | Exists (`visualCharacterSchema`) |
| Per-book `continuity` (location, objects, events, relationships, previous dialogue, arc) | Exists, recorded but not audited |
| Structural validation (unique ids, panel counts, speakers present) | Exists (`validateComic`) |
| Panel history and redraw, continuation, reader, export | Exists |
| Story bible with facts and timeline, user editable | To build |
| Continuity audit and reader warnings | To build |
| Character library across comics | Partly exists (characters are already reusable); bible view to build |

## Approach
Add `storyBible` (optional) and `comic-continuity.ts` (`auditContinuity(book)` returning typed issues). `comic-engine.ts` passes bible facts to page generation. The reader shows issues beside the page. All additions are optional so old books validate.
