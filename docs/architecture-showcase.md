# Architecture and engineering showcase

## Scope

The `/architecture` page presents three equal flagship applications, a reusable
Possibility Engine with two current built-in runner consumers, the independent
writing-warmup starter and Kiro's actual contribution. `/judges-guide` provides the short inspection path. The existing
homepage and creative application behavior are preserved.

This is engineering communication, not a claim of organizer eligibility,
production access or authorization to make the repository public.

## Evidence and attribution

- The source review started from local `9c6241e` on
  `kiro/skeleton-foundation` on December 4, 2026.
- What If? and Make It Weird have their own real app roots and browser entries
  in `apps/what-if` and `apps/make-it-weird`, served by their existing frontend. Both generation
  paths use the generic runner. They are not claimed to have separate backends.
- Comic Lab remains a different frontend with its own local creative engine.
  The dependency diagram must never connect it to the shared core.
- Kiro implemented the new generic core, adapters, registry, starter and related
  tests. Existing experiences, original creative strategies and app-entry
  preparation were Replit work. Replit also performed later stabilization and
  independent project validation.
- Kiro is a development tool, not a runtime service.
- The page imports only explicitly selected source/specification/test/report
  files as text. Code excerpts come from actual source markers, not manually
  recreated examples. No credentials, arbitrary filesystem browsing, user
  collections or private GitHub authentication are exposed.
- Historical Phase 1 verification remains dated December 2 and qualified by
  the original-browser saved-content limitation. It is not a live CI status
  or public-release certification.

## Starter evidence actually executed

This exact local command was run independently twice during this work:

```sh
pnpm --filter @workspace/engine-starter start -- --theme "lighthouse" --count 1 --seed 42 --json
```

The JSON output matched byte-for-byte after removing pnpm's command preamble
and outer whitespace. Its SHA-256 is:

```text
2dd9c4a5e519b0a783498fc3047d55d259a4e5e18a6c9ee49bd2552bb910472e
```

The first exercise is “Write a letter to lighthouse explaining why you are
leaving.” Its constraint is “Include one smell and one sound.”
The page labels the two outputs as recorded executions, not a live browser
terminal or simulated command execution.

## Phase 2 status — updated after combined verification

Implementation `422a58e` and handoff `ef09570` were subsequently integrated and
validated in Replit. `phase-2-validation.md` records 319 passing checks, builds
and a focused causal branch/compare/save/reload journey. This replaces the
original pre-integration “validation pending” status. It is not a fresh source
migration result, full browser certification or public-release approval.

Current canonical homes are `apps/what-if`, `apps/make-it-weird`, and
`apps/comic-lab`. Shared React behavior is in `lib/creative-platform-react`; the
framework-independent foundation remains in `packages/possibility-engine`.
The migration and factual presentation corrections are Replit work, not new
Kiro authorship. See `three-app-migration-validation.md`.

## Preservation and access

No app generation, saving, ownership, schema, API, Storyteller or Comic Lab
storage behavior is changed. The engineering pages make no generation or
storage API requests. No dependency was added.

No merge, reset, rebase, history rewrite, Git push, visibility change or
deployment was performed by the original page change. The repository is now
already public at https://github.com/jdinovitser/multiverse-engine. Source
synchronization and deployment are separate; public pages direct readers to dated
reports rather than promising identical revisions. See
[the final correction report](final-submission-validation.md) for current results.

## Historical showcase-implementation verification

The original targeted record below is preserved; it does not certify the later
source migration. Consult the separate migration report for current results.

Executed in the Replit workspace on December 4, 2026:

- Root `pnpm run build` passed, including workspace typechecking, all three
  Vite builds (Multiverse Engine, Comic Lab, Mockup Sandbox) and the API build.
- Component/navigation/evidence checks: **64 distinct tests passed** across
  both frontends. The initial run passed 63; one newly authored metric test
  incorrectly read the hidden label before the value. Its DOM selector was
  corrected, and the targeted recheck passed. This was a test assertion issue,
  not an incorrect displayed metric. Other passing tests were not rerun.
- Application-boundary checks: **6 passed**, including independent entry graphs,
  generated HTML entries, compatibility exports and saved-storage identifiers.
- Bundle checks: **4 passed**, including the 450 KB startup budget and all emitted
  imports. Architecture evidence is lazy-loaded rather than a startup dependency.
- **74 distinct targeted checks total.** These are not added to or represented
  as a fresh rerun of the historical 242-check Phase 1 suite.
- Existing nonfatal messages remain: Multiverse UI source-map warnings,
  Comic Lab Zod annotation warnings and the approximately 2.4 MB API bundle
  size notice. No unrelated dependency or warning cleanup was performed.

The new tests cover keyboard-operated diagram selection, edge destinations,
source tabs, specification/report disclosures, recorded starter output,
Phase 2 caveats, private-link exclusion, app/platform navigation separation,
mobile menu navigation, fragment scrolling and metadata restoration.

Desktop hero and phone diagram previews loaded without browser errors. The phone
inspection identified a long core identifier overflowing its button; identifiers
now wrap within their controls, and the corrected phone preview was inspected.
On smaller screens, selecting a diagram node scrolls its explanation into view;
reduced-motion settings are respected. The affected interaction and Phase 2
disclosure tests were rechecked, and the final Multiverse typecheck/build passed.
The Judges' Guide direct URL returned HTTP 200.

No creative application roots, shared generation code, API/storage code, `.kiro`
files, dependencies or lockfile were changed. No history was rewritten, branches
merged, commits pushed, repository visibility changed or deployment performed.
