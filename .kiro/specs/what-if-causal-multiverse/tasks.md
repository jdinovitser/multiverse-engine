# What If? Causal Multiverse: tasks

Checked items were done by Kiro and verified with the offline automated checks listed in `docs/phase-2-handoff.md`. Unchecked items have not been run.

- [x] Facts and cause model with seeded tests (`causal.ts`, `causal.test.ts`)
- [x] Domain-keyed branch events with a no-shared-sentence test across domains
- [x] Branch generation as a shared-engine strategy with a two-stage consequence pipeline
- [x] `branchWithCause` and `continueCausally`, wired into What If? (new panel and classic tools)
- [x] Duplicate-branch return and identifier-clash refusal
- [x] Causal explanations for recorded, older, rule-change, combined and incomplete worlds
- [x] Map layout, keyboard movement and list view (`lineage-layout.ts`, `MultiverseMap.tsx`)
- [x] Comparison of two to four worlds (`compareWorlds`, `BranchCompare.tsx`)
- [x] Save-validation compatibility test for new and older sessions (`causal-persistence.test.ts`)
- [x] Hook `what-if-causal-guard` written (not yet triggered)
- [ ] Run the vitest component suite `apps/what-if/multiverse-map.test.tsx` (needs installed dependencies)
- [ ] Root `pnpm run build` and `test:bundle` with the new What If? code
- [ ] Browser pass on desktop and mobile, including save and reload
- [ ] Original-browser saved-content check (carried over from Phase 1)
