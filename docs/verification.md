# Verification Results

Executed November 27, 2026, against the development preview.

This is a historical first-build report, before the later Kiro work and source
organization. Its no-Kiro and two-application statements are scoped to that
checkpoint. See [actual Kiro contributions](KIRO-CONTRIBUTION.md) and
[current validation](final-submission-validation.md).

## Automated checks

- **26/26 checks passed:** 12 generation/storage checks, 2 API integration checks and 12 Storyteller checks.
- Frontend TypeScript check passed.
- API TypeScript check passed.
- Original production Vite build passed (1,860 modules). That baseline reported scaffold component sourcemap notices and an approximately 604 KB uncompressed frontend chunk.

### Lazy-loading update

The production build now emits separate creative-screen and Storyteller chunks
(1,862 modules). Startup JavaScript is 390.18 KB, down from 603.66 KB; gzip is
125.63 KB, down from 191.08 KB. The large-chunk warning is gone; existing scaffold
sourcemap notices remain. Frontend type checking, four production import-graph
checks and all twelve existing narration checks passed. The Explore route was
also visually confirmed in the running development preview. See
[frontend bundle comparison](frontend-bundles.md) for commands and lifecycle notes.

Engine checks cover input bounds, seeded reproducibility, distinct outcomes, domain behavior, knowledge limits, weirdness, contextual branches, mutation, combination, comparison, scores, non-destructive checkpoints and original local-save protection.

API checks cover backend saves, idempotent retries, ownership isolation, stale-write conflicts, immutable versions, restore-as-new revisions, duplication, favorites, completion, rename, hiding activity without deleting versions, and recoverable trash. All four preserved paintings returned valid JPEG content. Image-generation POST paths returned 404.

Storyteller tests use deterministic native-speech stand-ins. They cover source-content preservation, ordered bounded chunks, local-only American-voice preferences, no autoplay, event-driven progress, pause/resume/elapsed time, restart, long-story completion, stale callbacks, interruption, native errors, start timeouts, late voice availability, unsupported browsers and overlapping-controller prevention.

## Interactive browser checks

Headless Chromium at desktop 1280×800 and a mobile 390×844 viewport:

- Home shows Possibility Engine as the shared platform, with distinct Explore and Create entry cards and purposes.
- Creating an unfinished prompt, autosave, refresh and resumption passed.
- Creating three concepts, opening one, practical mutation, favorites, reload and resuming the selected concept passed.
- My Multiverse rename, duplicate while retaining the original, complete, and real progress passed.
- History entries, revision listing and restoring an earlier revision while retaining newer versions passed.
- The example-chip double-project defect was fixed; the focused regression confirmed exactly one new project per Explore example click.
- Storyteller opens nonmodally with artwork and five chapters, without speech. Read all remains usable without voices.
- A labelled in-page local-voice stand-in verified Play, Pause, Resume, Restart, Stop, completion, real-event progress, minimize/expand, close cancellation, navigation cancellation and interruption.
- Storyteller fits the mobile viewport; controls remain reachable with no horizontal overflow.
- No console errors were observed in the completed browser journeys.

Independent visual captures checked Home at 1440×1000 and 390×844. The mobile first viewport states both application names and purposes before the portal artwork.

## Explicit limits

The real Chromium environment exposed the Web Speech interfaces but returned **no installed voices**. The no-local-voice reading fallback was verified. **Real audible output, naturalness, voice pacing and actual operating-system pause/resume behavior were not verified.** Simulated speech-event checks are not evidence of real sound.

Safari, Firefox, physical iPhones and physical Android devices were not tested. A mobile viewport is not a native mobile-browser compatibility test.

The runtime source and dependency audit found no paid image/audio provider integration or image-generation route. Storyteller only selects voices marked `localService === true`; there are no narration fetches, audio files or per-listen APIs. The final Storyteller browser run did not independently monitor all network traffic.

The version comparison and restore-as-separate-project UI controls were implemented but not exercised by browser automation; the duplicate-from-version API path was covered by the integration check.

At this November 27 first-build checkpoint, the two then-existing creative
applications were independently addressable routes sharing an engine and
deployment, not independently hosted services. This report predates the actual
Kiro implementation; it does not negate the later, documented
[foundation and causal-extension contributions](KIRO-CONTRIBUTION.md).
Supplied legacy door-art integration is still not claimed.
