# Three flagship applications: source-migration approval gate

## Status

**Approved and implemented on 2026-12-04.** The user explicitly approved this
exact manifest before structural moves. This document preserves the approved
plan; actual commands, results and limitations are in
[the migration validation report](three-app-migration-validation.md).

This is the detailed approval gate for the assigned three-application
organization work. The user's newer repository-repair brief requires an exact
plan before structural moves. Selecting the earlier task does not waive that
additional gate.

Date: 2026-12-04.

Examined baseline: `5d871ed94813591a823fbf35cae3991279f90d2b`.
Working branch: `kiro/skeleton-foundation`.

The previously uncommitted machine illustration and project-memory changes are
preserved in that existing checkpoint. The development branch was fast-forwarded
to include it and the already reviewed Phase 2/main history. No new branch was
created. Main was not merged into or pushed; neither visibility nor deployment
was changed.

## Exact existing-file manifest

See [the CSV manifest](migrations/three-app-move-manifest.csv). It inventories
all 286 tracked files in the two creative frontend artifacts, with current
source path, proposed destination, owner, action, pre-move SHA-256 and notes.

| Canonical owner | Real files proposed to move |
| --- | ---: |
| What If? | 18 |
| Make It Weird | 11 |
| Comic Lab | 114 |
| Shared React runtime and components | 87 |
| **Total moves** | **230** |

The remaining 56 inventoried files stay at their current locations. Some will
need import, configuration, test or presentation updates; “retain” means keep
the file location, not freeze its contents. There are no duplicate destination
paths. File hashes identify the source revision and must be checked again
before moving anything.

This is a substantial migration, not a requirement for three new services.
The current folders already contain real app implementations, and What If?
and Make It Weird already have distinct HTML/bootstrap entries. A no-move
documentation/presentation correction is a lower-risk alternative, but it does
not fulfill the assigned task's specific root-level application-home criterion.

## Proposed canonical tree

```text
apps/
  what-if/
    package.json                 new source package
    tsconfig.json                new leaf typecheck configuration
    README.md
    index.html                   canonical browser entry
    src/
      App.tsx
      main.tsx
      BranchCompare.tsx
      CausalPanel.tsx
      MultiverseMap.tsx
      causal.ts
      lineage-layout.ts
      lineage-layout.test.ts
      multiverse-map.css
      multiverse-map.test.tsx
      components/
        dimensional-portal.tsx
        world-environment.tsx
        world-expedition.tsx
        possibility-card.tsx
        portal.tsx
      styles/portal-chamber.css
  make-it-weird/
    package.json                 new source package
    tsconfig.json                new leaf typecheck configuration
    README.md
    index.html
    src/
      App.tsx
      Lab.tsx
      main.tsx
      components/
        lab-machine.tsx
        level-picker.tsx
        weird-objects.tsx
        seed-input.tsx
        weird/selected-idea.tsx
      styles/weird.css
  comic-lab/
    package.json                 actual source package, renamed
    tsconfig.json
    tsconfig.test.json
    vite.config.ts
    vitest.config.ts
    components.json
    index.html
    public/                      original assets, same served URLs
    src/                         complete original source and tests
lib/
  creative-platform-react/
    package.json
    tsconfig.json
    src/
      application-runtime.tsx
      bootstrap.tsx
      components/                exact shared components in manifest
      hooks/                     current shared hooks
      lib/                       current shared helpers and speech
      styles/
        base.css
        facility.css
packages/
  possibility-engine/           generation and foundation stay here
  door-experience/              original shared door stays here
artifacts/
  multiverse-engine/
    .replit-artifact/            unchanged serving identity
    package.json
    vite.config.ts
    index.html
    judge-guide.html
    public/                     current public URLs stay here
    src/                        launcher, platform pages and tests
    apps/
      what-if/                  thin legacy HTML/bootstrap only
      make-it-weird/            thin legacy HTML/bootstrap only
    dist/public/                same ignored production output
  comic-lab/
    .replit-artifact/            unchanged serving identity
    package.json                thin serving-command wrapper
    dist/public/                same ignored production output
  api-server/                   no API/schema migration
  mockup-sandbox/               unchanged development tooling
examples/engine-starter/        unchanged independent consumer
docs/
.kiro/
```

The CSV is authoritative for individual existing-file ownership. Folder names
in this overview do not authorize copying implementations or creating another
complete version under a legacy path.

## New files and compatibility replacements

In addition to moving existing files:

- Add package/typecheck metadata for the two newly named source packages,
  `@workspace/what-if` and `@workspace/make-it-weird`.
- Add package/typecheck metadata for
  `@workspace/creative-platform-react`, exporting narrow runtime, helper,
  component and stylesheet entry points rather than one eager UI barrel.
- Rename the moved Comic Lab source package to
  `@workspace/comic-lab-app`. Recreate the original
  `artifacts/comic-lab/package.json` as the `@workspace/comic-lab` serving wrapper
  so existing managed workflow/build/filter commands remain valid.
- Recreate only the four legacy What If?/Make It Weird HTML/bootstrap files
  as compatibility entrances loading their canonical entries.
- Recreate the host stylesheet entrance after its shared base moves; do not
  leave a second copy of the base stylesheet.
- Keep the shared library declaration-buildable using a composite TypeScript
  configuration. Add `packages/possibility-engine/tsconfig.json`,
  `packages/door-experience/package.json` and
  `packages/door-experience/tsconfig.json` for explicit declaration-build
  boundaries and `@workspace/door-experience` metadata. The shared React
  facade currently re-exports both packages' source; project references must
  not absorb undeclared source from outside their boundaries. Do not alter
  the engine algorithms.
- Add `artifacts/multiverse-engine/public/images/engine-machine-parts.svg` for
  the current decorative machine geometry and update its component to use
  static fragments plus existing controlled CSS motion. Keep the original
  appearance and old GIF/SVG assets, not their obsolete displayed claims.
- Add `docs/three-app-migration-validation.md`,
  `artifacts/multiverse-engine/tests/source-ownership.test.mjs` and
  `apps/comic-lab/src/lib/platform-boundaries.test.ts` for dated validation,
  source/import ownership and Comic Lab's compatibility decision. Preserve
  every existing test case and fixed-seed baseline.

New source packages are not new registered Replit artifacts. Only the existing
serving wrappers should participate in recursive production builds; source
packages can expose explicitly named standalone build commands without causing
the same frontend to be rebuilt twice.

## Dependency and ownership rules

1. The platform host may load app pages lazily and import narrow preview-art
   exports. App roots and the shared runtime must never import the host router.
2. What If? and Make It Weird consume the shared React runtime and the real
   Possibility Engine contracts; they must not import each other's UI.
3. The shared React library owns browser identity initialization, the existing
   query/session singleton policy, save flushing, recovery/error handling,
   speech lifecycle, shared theme and generic components. It is not the
   framework-independent foundation.
4. The Possibility Engine stays browser-UI-independent and usable by the
   unrelated starter. Do not introduce React/API imports into its strategy core.
5. Comic Lab retains its independent frontend, domain generators, storage and
   schemas. Evaluate an adapter only against demonstrable non-mutating value;
   otherwise explicitly defer integration and test its independent boundary.
   Do not equate three flagship apps with three generic-runner consumers.

## Necessary in-place changes

- Add root app discovery and leaf typechecking to the workspace. Update the
  lockfile importer map without unrelated version upgrades.
- Add the shared-library project references/dependencies and keep leaf apps
  out of the root composite-library solution.
- Rewrite moved internal aliases and package imports. Update legacy route
  exports to canonical sources, not copies.
- Make Comic Lab's canonical Vite config emit into the original artifact
  output and preserve its base path, port defaults and public assets.
- Preserve CSS ordering and explicitly scan canonical app/shared source for
  Tailwind classes outside the previous host root. Put Make It Weird's scoped
  stylesheet with its own App/Lab rather than making the shared runtime import it.
- Point test discovery, source readers, contract hooks and source-evidence
  displays to real canonical sources while keeping the same assertions.
- Correct README, architecture/guide content, steering, current-use instructions
  and demo consistency to three equal flagship products and verified Phase 2.
  Preserve dated historical reports and distinguish real Kiro commits from
  subsequent Replit validation/refactoring.

## Serving and saved-data invariants

The following must remain unchanged:

- Existing artifact IDs, managed workflow names, host ports and production
  output directories; no artifact manifest edit is currently proposed.
- `/`, `/explore`, `/what-if`, `/create`, `/make-it-weird`, `/lab`,
  `/multiverse`, `/saved`, `/history`, `/engine`, `/architecture`,
  `/judges-guide`, `/judge-guide.html`, both standalone HTML entrances and all
  Comic Lab routes under `/comic-lab/`.
- The signed anonymous browser cookie, owner checks, API contracts, database
  records, saved mode values, local recovery identifiers and immutable history.
- Comic Lab's `comic-lab:universe:v1` key, schema, IDs, snapshots, team/character
  references, comic output and export/import behavior.
- Browser origin and original user-owned records. Fresh-browser tests cannot
  close the pending original-browser historical-content verification.
- No runtime AI/image-generation services, new infrastructure, deployment,
  pushes, visibility changes or main merges.

## Fresh baseline actually executed

All commands below ran against the checkpoint identified above before moves.

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed; lockfile unchanged |
| `pnpm --filter @workspace/scripts test:local` | 207 passed |
| `pnpm run test:starter` | 11 passed |
| `pnpm run test:navigation` | 89 passed: 67 host, 22 Comic Lab |
| `pnpm run build` | Passed; includes root typecheck and all production builds |
| `pnpm --filter @workspace/multiverse-engine test:applications` | 6 passed |
| `pnpm --filter @workspace/multiverse-engine test:bundle` | 3 passed, 1 failed |
| `pnpm --filter @workspace/scripts exec tsx --test ../packages/possibility-engine/api.test.ts` | 2 passed |
| **Automated test total** | **318 passed, 1 failed** |

The bundle failure is the existing startup-size assertion: the collection's
complete static JavaScript dependency closure is **453,094 bytes**, exceeding
the unchanged **450,000-byte** ceiling by **3,094 bytes** after the machine
illustration update. Keep the illustration, move decorative geometry into a
local static asset, and prove the original guard passes. Do not raise the
threshold, remove the test or hide an immediately loaded chunk behind a nominal
dynamic import.

Non-fatal build notices remain for source-map location reporting in two UI
components and Zod's existing Rollup annotations. All three Vite bundles
(Multiverse Engine, Comic Lab and Mockup Sandbox) and the API build completed.
The three Vite bundles are not three independently hosted creative frontends.

No new full browser pass, original-browser data inspection, historical secrets
audit or comprehensive Kiro-artifact audit is claimed by this baseline.
The separately proposed repository-audit work covers the broader release review.

## Execution order after approval

1. Check hashes and branch state; preserve any newer work before editing.
2. Fix and cheaply verify the artwork-size regression without changing appearance.
3. Establish package metadata and the shared-library dependency boundary.
4. Move actual shared/app sources according to the manifest and update consumers.
5. Update serving wrappers, workspace discovery, CSS scanning and test/source paths.
6. Correct current presentation/provenance references and record the Comic Lab decision.
7. Reconcile the lockfile without unrelated upgrades, then rerun the complete
   affected suite and production/bundle checks against the combined result.
8. Restart the same affected managed workflows once and run one final scoped
   three-app creation/edit/save/reload/navigation browser pass with test-owned
   data. Verify deep links and static/standalone entries through the proxy.
9. Report exact moves, commands, results, warnings and remaining limitations.
   Do not push or deploy.

If an intermediate stage fails, retain working sources and report the failure;
do not replace them with placeholders or delete existing work. Reversal means
an explicit forward corrective change following the manifest, not a destructive
reset or history rewrite.

## Decision record

The user selected **Approve the exact migration**. Structural work followed
that approval. No GitHub push, main merge, deployment or visibility change was
part of that approval or performed by this migration.
