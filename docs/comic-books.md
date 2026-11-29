# Comic Lab: illustrated books

Comic Lab enhances its existing studio rather than replacing character dossiers, teams, matchups, prose chapters, their edit histories or the other two apps.

## Product flow

- `/comic-lab/comics`: create a book from a title and concept; choose genre, tone, setting, art style, story-page count and optional direction. Select saved characters/teams, or use a two-character original starter cast stored inside that book.
- `/comic-lab/comics?story=<id>`: adapt an existing story into a separate book. The source's chapters and history remain untouched. Its ID, chapter IDs and up to 120,000 characters of source excerpt are retained for provenance; the original story is not truncated.
- `/comic-lab/comics/:id`: read the cover and individual pages, return to the cover, view the full book and resume a saved reading position. Revise one panel's scene, setting, camera, prop, narration and dialogue; redraw it without rewriting its words. Change art direction or append another two to twelve pages.
- Saved-character and saved-team selection is visible in the main creation form. Selecting a team loads all of its members, with duplicates removed when also selected individually. Character and team profiles link directly to the generator using `?character=<id>` and `?team=<id>`. Book snapshots retain team names, member roles, leader and objective alongside character reference facts. Empty teams cannot be selected; the eight-character limit counts unique people, not selections.
- Export a complete standalone HTML comic with inline SVG and CSS, or a JSON copy. The HTML contains no scripts, remote images, required web fonts or account-specific links, and can be read offline and shared as a file.

## Models and boundaries

`comic-models.ts` validates books, frozen character references, covers, pages, panels, actors, speech and continuity. Page/panel IDs must be unique, ordering consecutive, panel counts consistent with layout, reading positions valid, and every bubble assigned to someone present in that panel.

Books are self-contained. Their casts retain names, appearance descriptions, vector designs, powers, weaknesses, personality and approved relationships. Removing or renaming an original character, deleting a source story, or subsequently editing a dossier does not rewrite the book.

Comic Lab still has no backend, authentication, image provider or external AI calls. Other apps' persistence, generation and Storyteller are not modified. Comic route entries remain lazy loaded. HTML export defers its static renderer and stylesheet loading until requested.

## Writing and artwork

`comic-engine.ts` creates an ordered, five-stage storyboard across panels, including short issues: arrival, discovery, limitation, deliberate choice and consequence. It uses the concept, genre/tone keywords, motifs, cast facts and author directions supported by the finite rules. Source-story adaptations distribute source excerpts in reading order and reuse explicitly attributed quotations with the correct speaker where recognizable. Unattributed quotations are not assigned to arbitrary speakers.

Eight art directions use the same frozen character designs with different palettes, inks, textures and visual treatments. SVG scene composition supports backgrounds, objects, camera distances, poses and expressions. This is original vector illustration, **not** AI image generation or an interpretation of every possible appearance instruction. Recognized appearance cues inform the initial reference; unrecognized details remain in its description.

Balloon text is rendered as text, not burned into an image. Long lines split into readable balloons instead of shrinking typography. Narration and dialogue retain space separate from faces. Artwork fallback preserves the scene description, narration and dialogue; a panel redraw can restore its local illustration without affecting other panels.

Two-, three-, four-panel, cinematic, dramatic and mixed-size layouts vary the visual sequence. On narrow screens, panels follow their original order with readable text rather than forcing an entire desktop sheet to fit.

## Persistence and recovery

The existing storage namespace is retained. Valid version-1 documents migrate to version 2 in memory, preserving IDs, revisions, characters, universe, stories and matchups, and adding an empty comic collection. No storage is written merely by loading the app. A later explicit successful save persists the new format. Older tabs reject that newer format rather than deleting fields they do not understand.

All saves use the latest document revision. Quota/unavailable storage, invalid books, malformed/future universes and cross-tab conflicts remain visible failures. Failed saves do not replace the last good universe. Panel history stores earlier content; a redraw preserves authored words. Continuation keeps prior pages, cover and reference designs unchanged.

Reading position is local to this browser. There is no cloud synchronization or account recovery. Clearing browser storage loses the collection; exported files are important backups. HTML exports are read-only books; JSON import is not provided.

## Honest limits

- Curated story rules are not general language understanding. Complex instructions, unusual character designs and intricate causal changes may need manual editing. Templates can repeat over long series.
- Source adaptations condense text into a chosen page count; newly scripted dialogue is not claimed as a verbatim original unless an explicit attribution was recognized. Retain the original prose for the full account.
- Appearance choices are a finite vector vocabulary, not photorealistic or arbitrary hand-painted images. No image-generation credits or provider retries exist because no remote image request is made.
- Continuations reuse cast facts, location, established objects, recent events and prior dialogue. They do not semantically understand every free-text contradiction or simulate fictional physics.
- New books have 2–12 story pages plus a cover; continuations can extend a book up to 60 story pages.
- No publishing is performed by these features.

## Verification commands

Run the domain checks from the workspace:

```sh
pnpm --filter @workspace/scripts exec tsx --tsconfig ../artifacts/comic-lab/tsconfig.test.json --test ../artifacts/comic-lab/src/lib/comic-render.test.ts ../artifacts/comic-lab/src/lib/comic-book.test.ts ../artifacts/comic-lab/src/lib/comic-lab.test.ts
pnpm --filter @workspace/comic-lab typecheck
PORT=18107 BASE_PATH=/comic-lab/ pnpm --filter @workspace/comic-lab build
```

Verification completed:
- 85 unique automated checks passed across the combined suite and the final targeted fix run: 23 comic-domain checks, 8 rendering/cost-boundary checks, 21 original Comic Lab checks and 33 existing engine/API/Storyteller checks.
- Both web apps passed TypeScript checks and production builds; Comic Lab was rebuilt after the final changes.
- One connected browser journey verified character/team entry links, visible cast selection and deduplication, concept → four-page book → save, bookmarks/reload, isolated dialogue revision/redraw, noir styling, two-page continuation, retained team facts, offline HTML export and mobile wrapping/editor access at 390×844.
- Browser observation recorded no AI-provider/image-generation requests or console errors during that journey. HTML export contained six ordered pages, a cover, inline SVG/CSS, no executable scripts, and no external artwork/style resources.
- Print-media inspection confirmed application controls are hidden. The OS print dialog and press-ready PDF pagination were not tested.
- The browser run found an internal edit-label leak in continuation captions and plural-accessory wording in credits. Both were fixed and covered by the final domain/rendering checks; the full browser journey was not repeated.
- Source-story immutability, legacy-data migration, storage failures, fallback artwork and validation errors were confirmed through automated domain/rendering checks, not a separate browser pass.

The rendering tests use automatic JSX through `tsconfig.test.json`; the browser app preserves JSX for Vite to transform. A recursive cost-boundary test also inspects the comic entry points and local dependencies for network clients, AI integration credentials, remote styles and unaudited packages. This protects the requirement that app interactions do not trigger paid AI image requests; it is not a claim that Replit hosting or other workspace usage is free.
