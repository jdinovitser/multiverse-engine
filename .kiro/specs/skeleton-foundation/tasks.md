# Kiro implementation checklist

Checked items were done and checked by Kiro on 2026-12-02. See
`docs/development-provenance.md` for commands and results. Items left open were
not run, and the reason is stated.

**Historical Kiro sandbox checklist:** open installation/build/browser items
below mean Kiro did not execute them there. They do not negate the later,
separately attributed Replit checks in `docs/phase-1-validation.md`,
`docs/phase-2-validation.md`, `docs/three-app-migration-validation.md` and
`docs/final-submission-validation.md`. No checkbox is retroactively credited to Kiro.

- [x] Review current provenance, requirements, architecture steering and seeded baselines.
- [x] Implement the additive generic strategy contract, pure runner and public exports (`core.ts`, package `exports`).
- [x] Adapt both built-in generation paths without changing saved types or seeded output (`index.ts`; baseline hashes unchanged).
- [x] Implement the working unrelated CLI consumer (`examples/engine-starter`).
- [ ] Clean-install instructions verified with a real `pnpm install`. The workspace entry and lockfile importer were added by hand because the sandbox had no registry access. Run `pnpm install` once in Replit.
- [x] Test validation failures, malformed output, repeatability and unrelated strategy IDs (`core.test.ts`, starter tests).
- [x] Test core and consumer isolation from browser, API, credentials and paid services (import-boundary tests).
- [ ] Run existing local regressions, app boundaries, typechecks and production build. Run: engine, weird-ideas, baseline, core, starter and the entry-graph boundary tests, and typechecks of the engine package and starter. Not run: facility, storyteller, API, Comic Lab, vitest navigation, root typecheck, Vite build, bundle test.
- [ ] Review one preservation pass over changed navigation/saving journeys. No UI or navigation code changed; no browser pass was run.
- [x] Record actual Kiro changes and executed checks in development provenance.
- [x] Leave public-release authorization and remaining submission gates explicit.
