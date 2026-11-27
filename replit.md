# Multiverse Engine

Possibility Engine is the shared technology platform powering two distinct creative applications within the illustrated Multiverse experience:

- **EXPLORE — The What If? Experience:** discover what could happen through hypothetical worlds, consequences and branching realities.
- **CREATE — The Make It Weird Experience:** transform existing objects and ideas through mutations, combinations and creative variations.

My Multiverse, History and The Storyteller are shared capabilities, not additional competing applications. Refine the existing product; do not rebuild it or duplicate the underlying engine.

The homepage must feel like choosing between two separate apps, not one app with two features. Lead with both distinct, branded app entrances visible on desktop and mobile; keep the platform explanation secondary. A large shared-platform hero above small entry cards does not communicate the distinction clearly enough.
Both app entrances need clearly bounded boxes in different colors and prominent numbered app labels. What If? must not visually blend into the page background.

## Run

- Managed workflow: `artifacts/multiverse-engine: web`.
- Managed API workflow: `artifacts/api-server: API Server`.
- `pnpm --filter @workspace/multiverse-engine typecheck`.
- `PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine build`.

## Product constraints

- Build all functionality as new work; no old Open Door app code or Qloo integrations.
- Use deterministic local generation, no paid APIs or required external AI.
- Make It Weird should have a dark, modern, exciting interface with images and remain visually different from What If?. Keep its experimental identity distinct rather than applying one theme to both apps.
- Make It Weird must be clear to end users without learning lab terminology: use plain labels, an obvious input → weirdness → create → choose/edit flow, and keep decorative imagery secondary to completing the task.
- Make It Weird results must stay about the entered object. Do not turn ordinary objects into generic participatory events or unrelated world stories. Preserve earlier saved projects when changing the generator.
- No mandatory login. Anonymous signed browser identity owns PostgreSQL projects, immutable versions and real activity.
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

- `artifacts/multiverse-engine`: Home, Explore, Create, My Multiverse, History and engine insights.
- `artifacts/api-server`: owner-scoped persistence and read-only artwork serving.
- `packages/possibility-engine`: pure TypeScript generation plus a separate browser-storage adapter.
- `packages/door-experience`: shared React/SVG door.
- `docs`: architecture, usage, engine, asset disclosure, and provenance.
- `.kiro`: preparatory steering/specifications, not proof of Kiro execution.

## Boundaries and tradeoffs

- Both experiences are routes in one web app backed by the shared API.
- Generator scores are local heuristics, not validated measures. Keyword-based content has explicit knowledge limits.
- Anonymous identity is tied to this browser's cookie. Clearing it loses access; no account recovery or cross-device synchronization is promised.
- Backend saves are authoritative. Local browser recovery is not a successful server save.
- Runtime image generation is absent. Dormant workspace credentials are not consumed by application code.
