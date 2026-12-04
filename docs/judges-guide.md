# Official judges’ walkthrough

## Scope

`/judges-guide` remains the existing route. `/judge-guide.html` is an alias for
the same React page, not a second walkthrough implementation. A small Vite HTML
entry is emitted for the `.html` URL so direct access does not depend on a
static host treating a missing HTML file as a client-side route. Platform
navigation recognizes both and does not show in-app workspace tools there.
The homepage, creative application roots and engines, data/storage contracts
and standalone application entries are outside this change.

The quick path is designed for 3–4 minutes. Expandable evidence is optional
depth, not a claim that every source file can be read in that time. Walkthrough
progress indicates the current section, not a judging score or proof of review.

## One submission story

- `artifacts/multiverse-engine/src/lib/judging-content.ts` supplies shared
  positioning, verified product features, actual click paths, contribution
  stages and the five criteria supplied in the judging brief.
- `artifacts/multiverse-engine/src/lib/architecture-evidence.ts` supplies actual
  source/specification excerpts, development provenance, independent app
  bootstraps, exact attribution, recorded starter output, Phase 2 status and
  dated verification. Both public pages consume these same exports.
- `docs/demo-script-engine-first.md` identifies these same sources as the
  recording contract. Its literal starter-output caption was corrected to match
  the real recorded output. The approved direction remains engine-first and
  product-focused, not a technical narration.
- The public-facing claim is three equal flagship applications, a reusable
  foundation with two current built-in runner consumers, and an independent
  starter. Comic Lab is first-class while retaining its own local engine.
- Kiro engineered the foundation and adapters from project specifications.
  Replit developed the original experiences, prepared their separate entries
  and subsequently stabilized and verified the workspace.

## Samples and availability

`src/lib/judging-samples.ts` calls existing deterministic generation and mutation
functions in memory. The umbrella sample is real output, not hardcoded invented
results or a saved project. Selections and variations do not write user data,
call a backend or invoke paid generation. Original app imagery is identified
as artwork, not fabricated screenshots.

Phase 2 is integrated and has dated Replit validation: see
`phase-2-validation.md` for the 319-check run and focused causal save/reload
journey. The canonical source migration is later Replit work, recorded in
`three-app-migration-validation.md`; old results do not certify that revision.

The repository is already public at https://github.com/jdinovitser/multiverse-engine.
Local migration changes have not been pushed. The revised demo remains a
script, not an approved recording or public video. Do not link the rejected cut
or invent a Play button or public URL.

## Historical guide-implementation validation records

Current migration checks and limits are recorded separately in
`three-app-migration-validation.md`. The original results below are preserved.

The December 2 foundation report (242 checks) and December 4 architecture
showcase record (74 checks) remain separate historical records. Guide-specific
validation is recorded below after checks run; do not add old and new totals as
though they represent one fresh foundation test run.

### Executed December 4, 2026

- **78 component/navigation/source-evidence checks passed** across both frontends:
  46 launcher/navigation, 8 architecture-source guards, 10 architecture interaction
  checks and 14 new judging-guide checks. The initial combined run passed 54 but
  could not import the two guide-dependent suites because the frontend does not
  link the engine under its package name. Using the project's existing relative
  source-import convention resolved that without installing dependencies.
  The remaining 24 checks passed; the affected record/alias cases were rechecked
  after the final metadata and HTML-entrance changes.
- Root `pnpm run build` passed: workspace typecheck, Multiverse Engine, Comic Lab,
  Mockup Sandbox and API build. Final Multiverse typecheck/build also passed
  after separating the guide's browser bootstrap.
- **6 application-boundary checks passed**. Existing app folders, independent
  entries, compatibility exports and saved-storage identifiers were preserved.
- **4 bundle checks passed** after correcting the new HTML entrance. Sharing the
  exact same bootstrap initially removed the collection's `index.html` manifest
  record; a distinct tiny bootstrap mounting the same router retains both entries.
  No test guards were weakened. Startup remains below the 450 KB limit.
- **88 distinct targeted checks in this change**, not a rerun of the full engine
  suite. The shared public evidence displays the 78 component/evidence results;
  boundary and bundle checks are recorded separately here.
- Both guide routes and Architecture returned HTTP 200. Desktop and phone
  previews loaded without browser errors. Phone inspection caught an inherited
  overflow rule suppressing sticky progress; scoped clipping was corrected and
  the scrolled phone viewport confirmed the progress bar remains visible.
- Existing nonfatal source-map/Zod annotation warnings and API bundle-size notice
  remain. No unrelated dependency cleanup was attempted.

The UI checks cover application tab keyboard navigation, actual launch paths,
all five criteria, section progress and heading focus, real evidence disclosures,
unique fragment targets, seeded invention generation and original preservation,
zero sample storage writes, honest unavailable statuses, alias context and
consistency with the future demo script.

No application engine, homepage, API, storage, dependency or lockfile was changed.
No merge, Git push, visibility change or publication was performed by this work.
