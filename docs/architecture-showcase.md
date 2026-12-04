# Architecture and engineering showcase

## Scope

The `/architecture` page presents the reusable Possibility Engine, its two real
application consumers, the independent writing-warmup starter and Kiro's actual
contribution. `/judges-guide` provides the short inspection path. The existing
homepage and creative application behavior are preserved.

This is engineering communication, not a claim of organizer eligibility,
production access or authorization to make the repository public.

## Evidence and attribution

- The source review started from local `9c6241e` on
  `kiro/skeleton-foundation` on December 4, 2026.
- What If? and Make It Weird have their own real app roots and browser entries
  inside the existing Multiverse Engine frontend artifact. Both generation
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

## Upstream Phase 2 boundary

An explicit remote branch refresh found implementation `422a58e` and handoff
`ef09570`. Their upstream provenance reports causal-multiverse implementation
and offline Kiro checks, with the actual Replit build, React suites and browser
validation still pending.

Those commits were inspected through remote-tracking references, not checked
out or merged into this working tree. The engineering page labels the work as
upstream implementation awaiting independent validation. It does not present
those causal maps or related behavior as delivered in the current applications.
Do not replace this status with “complete” merely because the files exist
upstream.

## Preservation and access

No app generation, saving, ownership, schema, API, Storyteller or Comic Lab
storage behavior is changed. The engineering pages make no generation or
storage API requests. No dependency was added.

No merge, reset, rebase, history rewrite, Git push, visibility change or
deployment was performed. The GitHub repository's public availability has not
been authorized, so it has no public source link on the page.

## Verification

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
