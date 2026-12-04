# Phase 2 handoff: What If? causal multiverse

- Branch: `kiro/skeleton-foundation`
- Started from: `ec3f3161539e3374cd4a5c03cb58c5c946053bb1` (Replit-validated Phase 1)
- Implementation commit: `422a58e` (this document is in the next commit)
- Status: **READY FOR REPLIT VALIDATION.** Offline automated checks pass. The root build, the vitest suites and every browser check have not been run.

## 1. What was implemented

- Causal branches from any world, including branches of branches. The parent is never changed.
- Each branch records why it exists: the divergence, what changed, why it differs, the parent sentence it builds on, a consequence right away, a consequence years later, and the facts still true.
- Domain-aware identification. A branch is keyed by its world's domain and category (for example `sky-ocean/society`), so unrelated worlds don't share event text or ids.
- A multiverse map of every world, with the path to the selected world, a breadcrumb trail, "Back to the original world", keyboard movement and a list view.
- Comparison of two to four worlds, showing their shared origin and the facts true only in each.
- Repeating the same choice returns to the branch you already made. An identifier clash with a different world is refused and changes nothing.

## 2. How causal branching works

`branchWithCause` runs `causalBranchStrategy` (id `what-if-causal-branch`) through the shared `runStrategy`:

1. `parseInput` checks the parent world, the part of the world (category) and the optional decision (1 to 300 characters), then resolves the domain.
2. `deriveSeed` hashes `domain/field:parentId:category:decision`, so an equal choice gives an equal branch.
3. `generate` runs the shared pipeline `CONSEQUENCE_PIPELINE`: `diverge` writes the immediate consequence and `ripple` writes the longer-term one. Each stage has its own seed.
4. `validateOutput` requires complete world fields, a parent link matching the cause, and both consequences.

`continueCausally` adds the branch to the session with `addToSession`. Failures throw `StrategyError` or `Error`, and the What If? hook shows the message without committing anything.

Explanations (`explainPossibility`) are built only from saved data. They have four statuses:

| Status | Meaning |
| --- | --- |
| `origin` | One of the first worlds opened from the question |
| `recorded` | The cause was saved when the branch was made |
| `reconstructed` | An older branch; only its saved operation, changes and rule lineage are shown |
| `incomplete` | A parent is missing from the session; this is said, not guessed |

## 3. How lineage is represented

- **Saved data:** the existing `Possibility.parentIds` and `operation`, plus the new optional `Possibility.cause` (`BranchCause`). There is no schema change, no migration, and no change to storage keys, ids or `Mode` values. Older sessions load unchanged.
- **At runtime:** `sessionToGraph` (Phase 1) turns the session into a `PossibilityGraph`. Decisions and explorations become `causes` edges, combinations become `combines` edges, and other derivations become `derives` edges. All traversal uses `graph.ts`.

## 4. How the graph UI works

- `lineage-layout.ts` places nodes by their longest path from the original worlds. It marks the selected world and its ancestors, builds edge paths, sets a reading order, and handles keyboard movement (Left goes to the parent, Right to a branch, Up and Down within a column, Home to the original world).
- `MultiverseMap.tsx` draws portal nodes with thread connections, highlights the path to the selection, and offers Map and List views. It shows a notice when saved lineage cannot be fully drawn, and an empty state when there are no worlds.
- `CausalPanel.tsx` sits under the opened world and holds the explanation and the "Open a new door" controls.
- `BranchCompare.tsx` sits below the causal panel and holds the comparison.
- Motion respects `prefers-reduced-motion` and the app's calm mode.

## 5. Testing the complete user journey

See "FRIDAY MORNING REPLIT VALIDATION" below.

## 6. Changed files

New:
- `packages/possibility-engine/causal.ts`, `causal.test.ts`, `causal-persistence.test.ts`
- `artifacts/multiverse-engine/apps/what-if/`: `causal.ts`, `lineage-layout.ts`, `lineage-layout.test.ts`, `MultiverseMap.tsx`, `CausalPanel.tsx`, `BranchCompare.tsx`, `multiverse-map.css`, `multiverse-map.test.tsx`
- `.kiro/hooks/what-if-causal-guard.json`, `docs/phase-2-handoff.md`

Modified:
- `packages/possibility-engine/types.ts` (optional `cause`), `package.json` (`./causal` export), `README.md`
- `artifacts/multiverse-engine/apps/what-if/App.tsx`, `README.md`; `artifacts/multiverse-engine/vitest.config.ts`
- `scripts/package.json` (`test:local` list)
- `.kiro/specs/what-if-causal-multiverse/*`, `.kiro/steering/architecture.md`, `docs/roadmap.md`, `docs/development-provenance.md`

Not touched: Make It Weird, Comic Lab, My Multiverse, the API server, the database, the mockup sandbox, legacy generation, `skeleton-baseline.test.ts`, and the Phase 1 modules.

## 7. Tests actually executed (Kiro sandbox, offline)

The sandbox has no npm registry access. I used the global TypeScript compiler and Node 22's test runner. Suites marked † loaded the sandbox's zod 3.25 instead of the pinned zod 4.6.7.

| Suite | Passed |
| --- | ---: |
| engine / core / graph / pipeline / persistence / session-graph / foundation-boundaries | 12 / 18 / 7 / 12 / 8 / 3 / 7 |
| weird-ideas / skeleton-baseline (hashes unchanged) / storyteller | 7 / 3 / 12 |
| causal (new) / lineage-layout (new) / application-entrypoints | 26 / 6 / 7 |
| causal-persistence (new) † / facility † | 2 / 16 |
| application-boundaries: entry graphs, compatibility exports, storage ids | 4 of 6 |
| Typechecks: engine package; strict check of new engine, layout and test files | Passed |
| New TSX against minimal React stubs (not a real React typecheck) | Passed |

Total: 150 passed, 0 failed.

## 8. Tests not executed

- `pnpm install`, `pnpm --filter @workspace/scripts test:local` (tsx), root `pnpm run typecheck` and `pnpm run build`.
- The vitest suites: existing navigation, and the new `apps/what-if/multiverse-map.test.tsx` (4 tests).
- `test:bundle`, and the two build-output checks in `test:applications`.
- Comic Lab, starter and `api.test.ts` (their code is untouched).
- All browser checks. The new hook has never fired.

## 9. Known limitations

- Consequences and outcomes come from local templates. They read as plausible story text, but they are not simulations. The UI labels them as story.
- Branches made before Phase 2 have no recorded cause or longer-term consequence. The UI says so.
- The classic "Go deeper" and "Branch a sibling world" buttons now create causal branches. The "Discovered in…" preview inside the classic tools still uses the legacy branch function for display only.
- Portal discoveries and rule changes still work, but they are not causal branches. Rule changes appear in the map as "Changed rule" and are explained from their saved lineage.
- On very large explorations the map scrolls in both directions. There is no zoom.
- A real React typecheck and the component tests need the installed dependencies.

## 10. Commit

Implementation: `422a58e`. The final branch head is reported in the push summary.

---

## FRIDAY MORNING REPLIT VALIDATION

### A. Install and automated checks (repository root)

```sh
pnpm install --frozen-lockfile
pnpm --filter @workspace/scripts test:local          # now includes causal, causal-persistence, lineage-layout
pnpm --filter @workspace/multiverse-engine test:navigation   # now also runs apps/what-if/multiverse-map.test.tsx
pnpm run test:starter
pnpm run build                                        # root typecheck + all builds
pnpm --filter @workspace/multiverse-engine test:applications
pnpm --filter @workspace/multiverse-engine test:bundle
```

Expected:
- All pass. `skeleton-baseline.test.ts` must pass without editing its hashes.
- If `test:bundle` reports the What If? page chunk growing, that is expected. Startup must stay below 450 KB.

### B. Browser journey (fresh browser, desktop width)

1. Open `/explore` (or `/apps/what-if/index.html`). Enter `What if humanity had discovered electricity 500 years earlier?` and press **Open the portal**.
2. **Map:** below the three worlds, "Your multiverse" shows three Door nodes (I, II, III).
3. **Original explanation:** open Door I. Under the world, "How this world came to be" shows the **Original world** badge.
4. **First branch:** under "Open a new door from this world", press decision 01. Check that:
   - The notice says a new branch opened and the parent is unchanged.
   - The badge reads **Cause recorded**.
   - "The divergence" shows the decision text.
   - "Right away" and "Years later" both show text.
   - "Branched from" links to Door I.
   - The map shows a new node joined to Door I, and the trail shows Door I → the branch.
5. **Branch of a branch:** choose **Technology** in "Part of the world" and press **Explore what follows**. The trail now has three steps.
6. **Return to an earlier world:** click the first branch's node on the map. The causal panel shows it, and "Branches from here" lists the newer branch.
7. **Custom change:** type `Ban generators for one year` and press **Branch with this change**. It appears as a second child of the first branch.
8. **Duplicate protection:** go back to Door I and press decision 01 again. The notice says the branch was selected again, and the map does not grow.
9. **Compare:** in "Compare timelines", add and remove worlds (two minimum, four maximum). Check that the shared origin is named and that "Only true here" shows each world's decision. Press **Step into this world** on another column.
10. **Navigation:** use **Back to the original world** and the trail buttons. **See where this sits in your multiverse** should scroll to the map.
11. **Keyboard:** Tab into the map, then press Left, Right, Up, Down and Home. Focus should follow lineage. Switch to **List** and check the indentation.
12. **Save and reload:** wait for the save indicator to show saved, then reload the page (the `?project=` URL). Check that:
    - All worlds, the map, the trail and the causal panels return.
    - Badges still read **Cause recorded**.
13. **Classic tools:** inside "Classic tools", **Go deeper** and **Branch a sibling world** still work and create causal branches.
14. **Existing features:** discoveries (location, character, secret), **Change one rule** (it appears as "Changed rule" with a rule-replaced explanation), favorites, Listen, and "More tools" (old map, compare, checkpoints) all still work.

### C. Mobile and accessibility

- Repeat steps 2 to 9 at a phone width (about 390 px). The map scrolls sideways, compare columns stack, and nothing overflows the page.
- Turn on reduced motion (OS setting or the app's calm mode). The selected-node glow and transitions stop.

### D. Compatibility

- Open a What If? project saved **before** this branch, in the same browser identity. Check that:
  - It loads and the map draws its existing branches.
  - Older branches show **Older branch** with the "created before causes were recorded" note.
  - Saving works, and new branches from it show **Cause recorded**.
- The original-browser saved-content check from Phase 1 is still open. Don't clear storage or cookies in that browser.
- Make It Weird (`/create`, `/lab`) and Comic Lab (`/comic-lab/`) should behave exactly as before.

### E. Record results

Add the actual results to `docs/development-provenance.md`, or to a `docs/phase-2-validation.md` like the Phase 1 one. Then tick the open items in `.kiro/specs/what-if-causal-multiverse/tasks.md`.
