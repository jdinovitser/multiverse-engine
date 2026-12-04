# Multiverse Engine

Multiverse Engine contains three distinct creative applications. Explore and Create share Possibility Engine; Comic Lab is a separately bundled writing studio with its own local rules and saved universe:

**Product identity:** What If?, Make It Weird and Comic Lab are THREE equally
important, first-class flagship applications. Never present this as two primary
apps plus a secondary Comic Lab feature. Current engine dependencies are technical
implementation facts, not a hierarchy of product importance. Present all three
equally while accurately distinguishing current shared-core consumers from
Comic Lab's domain engine; do not invent an integration that has not been built.
The platform message is: **One Possibility Engine. Three creative applications.
Limitless ways to explore, invent, and create.**

- **EXPLORE — The What If? Experience:** discover what could happen through hypothetical worlds, consequences and branching realities.
- **CREATE — The Make It Weird Experience:** transform existing objects and ideas through mutations, combinations and creative variations.
- **COMIC LAB — Create the characters. Invent the legends:** original character dossiers, relationships, teams, narrative encounters and continuing stories at `/comic-lab/`.

My Multiverse, History and The Storyteller are shared Explore/Create capabilities, not additional competing applications. Comic Lab has independent navigation and browser-only saved content. Protect the existing two apps; do not rebuild them or mix their internal state with Comic Lab.

The homepage is the shared home for all three apps, not the What If? dashboard. Show distinct app entrances, not world projects, world activity, “Doors left ajar,” rumored worlds, or the two-app architecture diagram. Keep saved projects and activity inside their relevant apps. Navigation must use the full app names (What If?, Make It Weird, Comic Lab), distinguish “All apps” from each app’s home, and separate app switching from in-app tools.
Use the user's supplied cosmic three-world artwork as the homepage hero, replacing the former three large app cards. Its What If?, Make It Weird and Comic Lab regions must be responsive, accessible clickable entrances to their existing apps, with clear hover/focus feedback and usable phone touch targets. Keep the whole image visible rather than cropping out a world. Preserve numbered app identities, full accessible names and the native cross-artifact link to Comic Lab.
Below that interactive hero, retain the separate animated magical machine with three equally prominent, direct application connections and a readable **Built with Kiro** engineering layer. The platform illustration is not a runtime call graph: keep a readable note that Comic Lab currently retains its own local engine. Attribute only Kiro's actual development contributions using `docs/development-provenance.md`, never as a fourth app or runtime dependency; distinguish its configured contract hook from tests actually executed. Use responsive, original local SVG/CSS for readable labels and pausable animation; retain the old pre-made GIF/SVG assets without displaying their obsolete claims. Never introduce visitor-triggered image generation.
The three hero destinations must remain clearly distinguishable; do not restore the former large card layout over the supplied artwork. What If? must not visually blend into the page background. Comic Lab retains its midnight/burnt-orange in-app identity, distinct from both other apps.

## Run

- Managed workflow: `artifacts/multiverse-engine: web`.
- Managed API workflow: `artifacts/api-server: API Server`.
- Managed Comic Lab workflow: `artifacts/comic-lab: web`.
- `pnpm --filter @workspace/multiverse-engine typecheck`.
- `PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine build`.
- `pnpm --filter @workspace/comic-lab typecheck`.
- `PORT=18107 BASE_PATH=/comic-lab/ pnpm --filter @workspace/comic-lab build`.

## Navigation regression checks

- `pnpm test:navigation` runs launcher/navigation suites for both frontends plus the architecture interaction and source-evidence checks; no running API, build, `PORT`, or `BASE_PATH` is required.
- Each frontend also supports `pnpm --filter @workspace/multiverse-engine test:navigation` or `pnpm --filter @workspace/comic-lab test:navigation`.
- These checks render the real homepage and shells with Wouter memory routing. They cover the three entrances, full app names, canonical destinations, native cross-artifact links, separate workspace tools, current-route aliases, All apps returns, keyboard-operated mobile menus, and skip links. The navigation assertions do not cover Explore/Create save safety or delayed Storyteller loading.
- The command also runs Comic Lab team save/reload and failed-write preservation regressions with its real provider and isolated jsdom storage. These are not browser-layout checks or Explore/Create save-safety coverage.
- The component environment does not apply responsive styles or verify server-side deep-link fallbacks; it checks menu state, accessible names, keyboard activation, and navigation behavior rather than browser layout.

## Product constraints

- Build all functionality as new work; no old Open Door app code or Qloo integrations.
- Use deterministic local generation, no paid APIs or required external AI.
- What If? should feel mysterious and portal-focused, not like a plain form. Keep its question input clear and its visual identity distinct from Make It Weird.
- Make It Weird should have a dark, modern, exciting interface with images and remain visually different from What If?. Keep its experimental identity distinct rather than applying one theme to both apps.
- Make It Weird must be clear to end users without learning lab terminology: use plain labels, an obvious input → weirdness → create → choose/edit flow, and keep decorative imagery secondary to completing the task.
- Make It Weird results must stay about the entered object. Do not turn ordinary objects into generic participatory events or unrelated world stories. Preserve earlier saved projects when changing the generator.
- The Mad Scientist Lab is an optional workspace inside Make It Weird, not a replacement for its simple creator or a fourth app. Preserve existing creator projects when entering the lab.
- Lab experiments and What If portal discoveries must use local templates and original SVG/CSS only. Keep generated worlds' premises and established rules consistent across discoveries; changing a supported community rule creates a separate branch, never rewrites the original.
- No mandatory login. Anonymous signed browser identity owns PostgreSQL projects, immutable versions and real activity.
- Comic Lab is the exception to server persistence: browser-only, versioned storage; no account, backend, external AI, game, image generation or new paid infrastructure. Clearing browser data loses its collection; provide exports and honest storage errors.
- Comic Lab generation must use entered character facts and established limitations. Suggested connections require explicit approval; saved stories retain cast snapshots and earlier chapters. Never automatically rewrite histories.
- Comic Lab's primary story output is an actual illustrated comic book: cover, ordered pages/panels, speech/thought/shout balloons, narration and a dedicated reader. Preserve the prose studio and saved stories; comic adaptations are separate records. Use original local SVG scene art, not a paid or remote image service, and be honest about the finite visual vocabulary and rule-based adaptations. Character designs are frozen per book; panel edits/redraws and continuations must not rewrite unrelated panels or earlier pages. Do not publish without authorization.
- Comic interactions must not spend Replit credits on AI image generation: creation, reading, panel redraws, styles, continuation and export stay local. Keep a recursive regression check over comic modules and their local dependencies to flag network clients, AI providers, credentials or new unaudited dependencies. Do not describe this as free hosting or zero overall Replit usage charges.
- Users must be able to load their saved characters and teams into the comic generator. Keep cast selection visible, include all selected team members without duplicates, preserve their roles and reference facts in the book, and support direct character/team-to-comic entry links.
- Autosave unfinished prompts and changes; show saving/errors/conflicts honestly. Preserve recoverable local drafts and original browser saves.
- Never expose public, on-demand, automatic or background paid AI image generation. Do not restore provider calls, generation routes, retries, or controls.
- Preserve existing images, saved image references and animations. Use pre-created artwork, seeded SVG and CSS for visual richness.
- Storyteller must use only the browser Web Speech API and installed local-service voices. No paid/remote TTS, audio files, API keys, per-listen services or AI story requests.
- Prefer American English and a mature male name hint when local metadata permits; no voice picker and no promise of identical voices across devices.
- Opening a story is silent; only explicit Play/Resume/Restart actions start speech. Actual speech events drive playback progress.
- Preserve original explorations during mutation, branching, and combination.
- Never claim Kiro usage without actual Kiro contributions.
- Legacy door artwork was not supplied. Original pre-created paintings and SVG/CSS are used instead.

## Structure

- `apps/what-if`, `apps/make-it-weird`, `apps/comic-lab`: three canonical source
  packages with real implementations and browser entries, not copies.
- `lib/creative-platform-react`: shared React runtime, identity/save policy,
  recovery, speech and common UI; never imports apps or the platform host.
- `artifacts/multiverse-engine`: launcher, platform router/pages and serving
  tooling. Legacy app HTML/bootstrap files are thin canonical-entry adapters.
  Standalone entries never load the collection router or each other's UI.
- `artifacts/comic-lab`: original artifact identity and command wrapper; serves
  the canonical Comic Lab source at the same port/base/output location.
- `artifacts/api-server`: owner-scoped persistence and read-only artwork serving.
- `packages/possibility-engine`: pure TypeScript generation plus a separate browser-storage adapter.
- `packages/door-experience`: shared React/SVG door.
- `docs`: architecture, usage, engine, asset disclosure, and provenance.
- `/architecture` and `/judges-guide` are lazy-loaded platform pages, not creative
  applications. Their evidence, dated verification records and scope are documented
  in `docs/architecture-showcase.md`; never present unmerged Kiro work as validated.
- The official guide also works at `/judge-guide.html`. Architecture, the guide
  and the eventual demo must share verified features, attribution, architecture
  and dated results. Competition presentation leads with the reusable Possibility
  Engine, not merely a collection of three apps. See `docs/judges-guide.md`.
- `.kiro`: steering/specifications; actual Kiro contributions and Replit validation
  are documented separately in `docs/development-provenance.md`.
- The strategy foundation, starter and Phase 1 graph/pipeline/store interfaces are
  implemented. What If? uses the causal strategy and shared lineage graph in
  Phase 2. See `docs/phase-2-validation.md` and
  `docs/three-app-migration-validation.md` for dated checks and limits.
  Original-browser historical saved-content verification remains pending.
  Do not infer that every foundation interface is integrated into every app.

## Boundaries and tradeoffs

- What If and Make It Weird have separate app roots and browser entries while sharing one frontend artifact and API. Preserve their compatibility routes and independent entries.
- Comic Lab is a separate frontend artifact under `/comic-lab/`; plain anchors cross between artifacts. Its routes are base-prefixed and it never calls the project API.
- Generator scores are local heuristics, not validated measures. Keyword-based content has explicit knowledge limits.
- Anonymous identity is tied to this browser's cookie. Clearing it loses access; no account recovery or cross-device synchronization is promised.
- Backend saves are authoritative. Local browser recovery is not a successful server save.
- Runtime image generation is absent. Dormant workspace credentials are not consumed by application code.
- Local regressions: `pnpm --filter @workspace/scripts test:local`. Its test
  configuration includes source trees outside scripts so JSX uses the test runtime.
