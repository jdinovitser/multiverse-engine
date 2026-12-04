# Three-app source migration — 2026-12-04

## Scope and status

Implemented and verified on `kiro/skeleton-foundation`.
This is Replit-authored repository organization and stabilization, not a new
Kiro contribution. No push, main merge, deployment or visibility change is
authorized by this report.

The approved [manifest](migrations/three-app-move-manifest.csv) records 230 real
moves and 56 retained paths. Its hashes describe the pre-migration sources.
Existing API contracts, database/schema, storage keys, persisted mode names,
generation rules and fixed-seed baseline hashes were not changed.

The source baseline is `5d871ed94813591a823fbf35cae3991279f90d2b`.
The subsequent preservation checkpoint
`5b181c6` added the approval documents/metadata without changing that source.
The final local migration commit is identified in Git history and the delivery
message; no remote synchronization was performed.

## Canonical homes and serving compatibility

| Canonical implementation | Existing serving boundary | Preserved entrances |
| --- | --- | --- |
| `apps/what-if/index.html`, `src/main.tsx`, `src/App.tsx` and world-specific UI | `artifacts/multiverse-engine`, `@workspace/multiverse-engine` | `/explore`, `/what-if`, `/apps/what-if/index.html` |
| `apps/make-it-weird/index.html`, `src/main.tsx`, `src/App.tsx`, `src/Lab.tsx` and invention UI | Same original frontend host | `/create`, `/make-it-weird`, `/lab`, `/apps/make-it-weird/index.html` |
| `apps/comic-lab/` — original complete source, assets and tooling | `artifacts/comic-lab`, `@workspace/comic-lab` command forwarding to `@workspace/comic-lab-app` | `/comic-lab/` and its nested routes |
| `lib/creative-platform-react/src/` | Narrow source exports, not a service or the pure foundation | Shared runtime, identity, recovery/save helpers, speech and UI |
| `packages/possibility-engine/` | Original pure foundation and public strategy interfaces | Both built-in generation consumers and independent starter |

The CSV is the authoritative file-by-file source/destination list: 18 What If?,
11 Make It Weird, 114 Comic Lab and 87 common React files. All original hashes
were checked before moving. The retained machine component was checked against
its original committed hash after its separately approved static-art extraction.
Ownership tests prove all 286 final destinations exist without legacy
implementation copies. Recreated HTML/bootstrap/style/command files are thin
compatibility entrances, not duplicate app implementations.

Workspace changes include root app discovery/typechecking; source-package and
shared-library manifests/configurations; explicit pure-engine/door declaration
boundaries; host dependencies; Comic Lab output forwarding; Tailwind source
scanning; and canonical test/source-evidence/hook paths. Current README,
steering, Architecture, Judges' Guide, provenance and demo facts distinguish
three flagship apps from two built-in runner consumers.

Existing dependency resolutions and snapshots are byte-for-byte unchanged in
the lockfile; only workspace importer entries changed. All existing artifact
manifests, ports, base paths and production output directories are unchanged.
API code/contracts, database/schema and core/domain production algorithms have
no changes. Configured Kiro hook path corrections are not hook execution.

## Comic Lab compatibility decision

**Decision: retain its independent domain engine**, validated browser-only
storage and separately bundled service. No cosmetic adapter or unused core
dependency is introduced.

Examined `packages/possibility-engine/graph.ts` and `pipeline.ts` against
Comic Lab's `models.ts`, `storage.ts`, character/team/story generators and
comic records. The graph is a directed acyclic lineage structure: adding an
edge rejects cycles. Comic Lab relationships describe potentially reciprocal
character connections, team membership and immutable story/cast snapshots.
Treating those relationships as causal ancestry would impose a new semantic
constraint and would not preserve the domain model automatically.

A read-only graph projection is technically possible, but there is no approved
relationship-map consumer in this migration. Adding it now would be unused
integration rather than demonstrated reuse. A generic pipeline could likewise
wrap the existing generators, but would not add a requested capability and
would risk changing validation, IDs, revision history or snapshot timing.

Defer either adapter until a specific user-facing feature and dedicated
non-mutation/output-identity tests justify it. Existing domain/render/export
tests remain, with new package, storage and dependency-boundary tests.

**Three flagship applications; two built-in shared-runner consumers; one
independent developer starter.** Consumer count is not product importance.

## Automated verification actually executed

| Command / suite | Final observed result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Passed after reconciliation; all 17 workspace packages, no resolution updates |
| `pnpm run typecheck` | Passed, including shared declarations and all app/host leaf packages |
| `pnpm run build` | Passed: API plus Multiverse Engine, Comic Lab and Mockup Sandbox Vite builds |
| Final host build after the homepage attribution-copy update | Passed with `PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine build` |
| `pnpm --filter @workspace/scripts test:local` | 211 passed; zero failures/skips |
| `pnpm run test:starter` | 11 passed; zero failures/skips |
| Navigation suites | 89 passed: 67 host checks and 22 Comic Lab checks |
| `pnpm --filter @workspace/multiverse-engine test:applications` | 10 passed: six original boundary checks and four new ownership checks |
| `pnpm --filter @workspace/multiverse-engine test:bundle` | Four passed, with the original budget and lazy-entry assertions unchanged |
| `pnpm --filter @workspace/scripts exec tsx --test ../packages/possibility-engine/api.test.ts` | Two passed against the development API with new anonymous identities/test-owned records |
| **Distinct automated test total** | **327 passed: all 319 previous cases plus eight new checks** |

Navigation was first run through `pnpm run test:navigation`: Comic Lab's 22
passed, while one host assertion still expected the previous wording. The host
suite was corrected/rechecked with
`pnpm --filter @workspace/multiverse-engine test:navigation`: all 67 passed.
Those results are not duplicate passes. The final typecheck/host build/bundle
checks were repeated only after the final homepage attribution text changed.

Initial migration checks also exposed stale facility/speech test-source paths
and quoted CSV fields in the new manifest parser. These were corrected without
deleting test cases, altering baseline hashes or weakening the size threshold.

The pre-migration homepage startup closure was 453,094 bytes and failed the
450,000-byte guard. The original mechanical drawing was extracted into
`public/images/engine-machine-parts.svg`, with its animated layers still
controlled by document CSS. Final complete startup JavaScript is **449,216
bytes**, under the same budget by **784 bytes**. No forced vendor groups,
immediate dynamic-import workaround or paid generation was introduced.

## Runtime and browser verification actually executed

Both original affected frontend workflows were restarted and came up cleanly
at the same ports. The API remained the existing service. Development-proxy
HTTP checks returned 200 for these 21 URLs:

```text
/  /explore  /what-if  /create  /make-it-weird  /lab
/multiverse  /saved  /history  /engine  /architecture
/judges-guide  /judge-guide.html
/apps/what-if/index.html  /apps/make-it-weird/index.html
/comic-lab/  /comic-lab/comics  /comic-lab/characters
/comic-lab/teams  /comic-lab/stories
/images/engine-machine-parts.svg
```

The two legacy HTML responses were checked for their real, separate bootstrap
scripts, not just an HTTP-success SPA fallback. Production output checks
likewise verified both emitted entries and manifest records.

One final browser journey used a fresh anonymous context and test-owned content:

- The shared home showed three equal named app entrances.
- What If?'s standalone entry generated the ocean-above-clouds worlds. A custom
  tidal-lantern branch produced four worlds/one branch, preserved its parent,
  appeared in the actual API record and survived reload.
- Make It Weird's standalone entry generated three umbrella ideas, then a
  stranger variation. The API record and reload preserved all four entries.
- Comic Lab created and saved a new character, selected it in the comic cast
  picker, generated a book, saved/read it and turned a page. Reload retained
  the book and cast. Saves remained browser-only.
- All apps navigation crossed the frontend boundary and returned to What If?
  with its previous server-backed branch intact, not Comic Lab state.
- Desktop and 390px phone inspection showed the boxed machine, gears, three
  labeled branches and pause control. No phone page-level overflow was measured.
  A separate full-page desktop screenshot also loaded without browser errors.

The tester encountered stale browser-automation references and one follow-up
evaluation error around re-rendering controls; retries and actual state/API
inspection confirmed each intended creation ran once. An explicit What If?
saved-badge transition was not observed: persistence was verified with API
records and reload instead. Pause/reduced-motion behavior was not exhaustively
browser-tested in this pass.

## Remaining limits and safety review

- Nonfatal UI sourcemap and Zod annotation build notices remain. Lockfile
  reconciliation also reported the existing deprecated `uuid@9.0.1` dependency.
  Unrelated dependency upgrades were not included.
- Startup is within budget but has only 784 bytes of headroom.
- All `.kiro` files remain tracked; configured hooks have not been verified
  firing in a Kiro session. Historical provenance/reports were not relabeled.
- Original-browser historical saved-content verification remains pending.
  Fresh test-owned data cannot certify the user's old cookies or collections.
  No user cookies, saved records, browser collections or exports were cleared.
- The browser pass did not exercise every classic tool, lab option, team/story
  flow, discovery, speech feature, export/import variant or failure condition.
  Existing automated coverage is not a claim of exhaustive manual verification.
- A focused review of added content found no common private-key or provider-token
  patterns. Existing ignore rules exclude environment/credential files and
  generated output. No test/browser user data was added to Git. This is **not**
  a complete historical secrets, dependency, licensing or contest-readiness audit.
- Main, remote branches, repository visibility and published functionality were
  not changed. No GitHub push, deployment or Kiro-branch deletion was performed.

The historical Phase 2 result remains in `phase-2-validation.md`; it is not a
fresh migration result and must not be added to this run's 327-test total.
