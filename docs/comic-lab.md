# Comic Lab

**Create the characters. Invent the legends.**

Comic Lab is the third independent Multiverse Engine destination, not a replacement for Explore or Make It Weird. The shared launcher and navigation link to its separate, code-split frontend at `/comic-lab/`. Cross-app links use normal anchors; internal links use Wouter's configured base path.

## Routes

| Route | Purpose |
| --- | --- |
| `/comic-lab/` | Landing, illustrated examples, recent saved work |
| `/comic-lab/comics` | Concept-to-comic studio, story adaptation, art styles and saved comic collection |
| `/comic-lab/comics/:id` | Cover, page-by-page/full-book reader, individual panel editing, continuation and export |
| `/comic-lab/create` | Optional identity/creative inputs, inspiration, editable dossier preview, explicit creation |
| `/comic-lab/characters` | Persistent collection, search, category filter, favorites and sorting |
| `/comic-lab/characters/:id` | Identity and all 12 dossier sections, individual regeneration, weirdness, history/restore, export and confirmed deletion |
| `/comic-lab/universe` | Universe identity, worlds/dimensions/places, shared events, approved character connections and relationship map |
| `/comic-lab/teams` | Membership, roles, leader, generated and editable history/chemistry/conflicts |
| `/comic-lab/matchups` | Eight narrative scenarios, saved character/team reports and conversion into stories |
| `/comic-lab/stories` | Character/team cast, type, tone, setting, length, instructions and first-chapter drafts |
| `/comic-lab/stories/:id` | Reading, renaming, chapter edits with prior text preserved, and previewed continuing chapters |
| `/comic-lab/inspiration` | Eight groups of editable creative starting points and random inspiration |

Unknown routes and missing/deleted content have recovery navigation rather than crashes.

## Local generation

Pure TypeScript functions use seeded selection, category rules and contextual motifs such as dreams, time, archives, shadows, mirrors, weather, memories and dimensions. The entered concept and optional abilities/personality/motivation/fears remain part of the dossier. Regenerating one section leaves other sections alone; making a character weirder couples a complication with a consequence.

Teams read their actual members and approved relationships. Matchups use documented powers/weaknesses and environmental evidence; an unsupported winner is not fabricated. There are no numerical game ratings or combat simulation. Story length, genre and some tone/instruction keywords select narrative branches. Continuations preserve prior chapters and use saved cast facts instead of silently retrofitting past chapters after a character edit.

**Limits:** These are curated writing templates, not open-ended AI language understanding. Unsupported or intricate directions may need manual editing. Repeated patterns remain possible, especially across long series. Environmental matchup reasoning is a small transparent heuristic, not a general fictional-physics model. SVG portraits reflect name/category, not an interpretation of arbitrary appearance descriptions.

## Persistence and safety

- One schema-versioned, validated document in the separate `comic-lab:universe:v1` browser storage key. The key is a stable namespace, not the current format version: the document is now schema version 2, with a comic collection. Valid version-1 universes upgrade in memory without changing the stored JSON until an explicit successful save; old app tabs reject version 2 rather than silently dropping comics.
- Typed character, dossier, revision, power description, relationship, universe, location, event, team/member, matchup, cast snapshot, story and chapter structures.
- Stable IDs and timestamps; character history and chapter edit history preserve previous writing.
- Save only reports success after synchronous storage writes succeed. Quota, unavailable storage, malformed content, unsupported versions and stale-tab saves are explicit errors.
- Unsupported data is not migrated destructively or overwritten. A raw recovery export remains available.
- Character deletion removes live memberships, connections and active references, reassigning a missing team leader to a remaining member. Written stories/reports and their cast snapshots remain readable. Team deletion keeps its characters and historical prose.
- Character text exports and full-universe JSON exports are available. Import is not included.
- No account, cross-browser synchronization, cloud backup or recovery after clearing browser storage is promised. Export important work. Do not use this browser-only collection for confidential information on shared devices.
- Existing Explore/Create server projects, API contracts, browser recovery keys, images and Storyteller are untouched.

## Development and checks

```sh
pnpm --filter @workspace/comic-lab typecheck
PORT=18107 BASE_PATH=/comic-lab/ pnpm --filter @workspace/comic-lab build
pnpm --filter @workspace/scripts exec tsx --test ../artifacts/comic-lab/src/lib/comic-lab.test.ts
pnpm --filter @workspace/scripts exec tsx --test ../packages/possibility-engine/engine.test.ts ../packages/possibility-engine/weird-ideas.test.ts ../packages/possibility-engine/storyteller.test.ts ../packages/possibility-engine/api.test.ts
```

Managed workflow: `artifacts/comic-lab: web`. No new backend routes, database objects, auth provider, API credentials, remote AI calls, image endpoints or paid infrastructure are required. Fonts have local fallbacks, and illustrations are original SVG.

## Original studio verification

- 21 Comic Lab generation/data-safety tests passed, alongside all 33 existing engine, Make It Weird, API/storage and Storyteller checks.
- Both frontend TypeScript checks and both production builds passed. Build output retains nonblocking dependency/source-map and existing main-bundle warnings.
- A real desktop/mobile browser journey verified two created characters, dossier edits/regeneration, favorite/history persistence, a saved relationship and location, team creation/editing, a nine-section matchup, conversion to a story, chapter continuation/edit history, another standalone story, reload persistence, and safe referenced-character deletion.
- The browser also verified the three-app launcher, existing Make It Weird umbrella generation and Explore entry. Existing routes and new canonical `/comic-lab/` routes returned successful responses.
- The browser found long-title mobile overflow; a narrow recheck after correction confirmed equal document/client widths and both chapters preserved. No browser exceptions or failed requests occurred in the tested journey.
- This was focused functional verification, not an exhaustive keyboard/accessibility audit or every possible input combination. History restore and inspiration generation have automated domain coverage; their individual UI controls were not separately browser-tested. Native Storyteller speech behavior was covered by its existing automated suite, not audible playback in the test browser.
