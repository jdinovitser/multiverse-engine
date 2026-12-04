# Judge-access check sheet

## Current public access and historical sheet

The final correction independently confirmed a successful **public** deployment
and the same production URL using deployment metadata. Exact anonymous HTTP and
browser results, including any old published-copy discrepancies, are in
[final submission validation](final-submission-validation.md).
This correction does not deploy a new build or change access settings.

## Earlier December 2 checkpoint

The deployment service identifies https://multiverse-engine.replit.app as the
production URL. On December 2, 2026 it was private, with anonymous requests
redirecting to Replit. **The checks below are prepared, not reported as passed
in production.** Check metadata again before using the URL.

The working Replit preview is not the submission URL. Do not hand out workspace
credentials, anonymous identity cookies, bypass tokens or API keys. Public
repository and app-access changes still need separate owner approval; current
public access is not an invitation to change visibility.

## After the release blockers and access approval are resolved

Use a clean, signed-out browser. Record the actual published revision and results.

1. Open production `/`. Expect three bounded, clearly labeled application
   entrances and no platform-login gate for the approved public-access option.
2. Open `/apps/what-if/index.html?new=1` directly. Enter
   “What if the ocean floated above the clouds?” and create three worlds.
   Confirm the result stays about the premise.
3. Click Saved projects, reopen your own test project, then reload. Confirm the
   prompt/worlds persisted. Do not edit or delete existing users' records.
4. Open `/apps/make-it-weird/index.html?new=1` directly. Enter “an umbrella”,
   select a weirdness level, and create three invention ideas. Save/reopen/reload
   this project too; ensure the What If project remains separate.
5. Return to All apps and open `/comic-lab/`. Its own character/story/comic
   workflow should load. Explain that these saves are browser-local, with export
   for backup; they are not server projects or cross-device synced records.
6. Inspect the repository's two app folders and shared
   `packages/possibility-engine`. Demonstrate the actual generic extension and
   starter only **after Kiro implements them**. Comic Lab has its own local
   engine; do not mislabel it as another consumer of the Possibility Engine.
7. Confirm existing aliases `/explore`, `/create`, `/what-if`, `/make-it-weird`,
   `/lab`, `/multiverse`, `/saved`, `/history`, `/engine` load on the published
   revision. This is a release smoke check, not a replacement for the existing
   deep-link regression task.
8. Check featured artwork or honest procedural fallbacks without invoking any
   generation provider. Creation, redraws and narration must not invoke paid
   AI/image/TTS requests. Browser narration starts only on explicit Play and
   available local voices vary by device.

Test on the actual deployment; do not remove app safeguards to make a test pass.
Anonymous project access is tied to that browser cookie. Use a separate fresh
browser to verify no other person's project data is exposed.

## Suggested 2:45 demo outline — not an existing recording

- 0:00–0:20: audience/problem, three-app home and Skeleton Crew scope.
- 0:20–0:55: live What If input → worlds → saved reopen.
- 0:55–1:30: live Make It Weird input → inventions → saved reopen.
- 1:30–2:10: shared foundation, distinct folders and working new consumer.
- 2:10–2:35: actual Kiro-driven changes, specs/tests and honest prior-work split.
- 2:35–2:45: links and brief Comic Lab distinction.

Record real app footage, not only a slideshow. Use original/cleared audio and
media; hide personal records, secrets, cookies and private account screens.
Verify YouTube visibility is **Public**, duration is **under 3:00**, and the
link works signed out before submitting it to Devpost. Maintain free judge
access through January 29, 2027, 4:00 p.m. Eastern.
