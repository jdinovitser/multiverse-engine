# Comic Lab Story Continuity: requirements

Status: planned (Phase 4). Independent of the Possibility Engine. Comic Lab keeps its own engine and browser-only storage.

## User stories
- As a writer, I want one character profile used in every panel, so a character looks and acts the same throughout.
- As a writer, I want a story bible of premise, facts, timeline and constraints, so later pages do not contradict earlier ones.
- As a writer, I want warnings when continuity breaks, so I can fix it.
- As a writer, I want to reuse characters across comics.

## Functional requirements
1. Character bible view built from the saved character plus the frozen book cast: name, appearance, clothing and visual identifiers (colors, accessory), personality, background, relationships, story-specific notes.
2. Story bible stored with the comic: premise, setting, established facts, relationships, timeline and constraints. Facts can be added by the user and are listed in the reader.
3. Panel context: each panel generated or redrawn receives its characters' bible entries and the facts in force at that page.
4. A continuity audit reports: a character absent for several pages, a changed location without a transition, an object that appears without being introduced, a fact contradicted by later dialogue, and a relationship never used.
5. Existing comics, characters, panel redraws, continuations, export and the reader keep working.

## Technical requirements
- Extend `comic-models.ts` with optional `storyBible` on `ComicBook`. Optional fields mean old saves still validate. `schemaVersion` stays 2 unless a migration is documented and tested.
- Audit is a pure function in a new `comic-continuity.ts` with no network or AI.
- Do not import the Possibility Engine. The existing recursive regression check for network clients and AI providers must still pass.

## Acceptance criteria
- A comic saved before this work opens and reads unchanged.
- The audit returns the expected issue for each fixture and none for a clean book.
- Frozen character designs do not change when a panel is redrawn.
- Generated books produced from the same input and seed have equal bibles.
- Existing comic tests pass.

## Testing requirements
Fixture-based audit tests, schema tests for old and new books, a regression test that panel redraws do not alter other panels, a browser pass on the reader.

## Steering and hooks
Preserve Comic Lab; backward compatibility; accessibility; no network or AI. A hook that runs the Comic Lab library tests when files under `artifacts/comic-lab/src/lib` are saved.

## Risks
- `ComicBook` is stored in user browsers. Mitigation: optional fields only; never rewrite saved books silently.
- Rule-based text can miss real contradictions. Mitigation: label the audit as heuristic.
