# What If? Causal Multiverse: tasks

Checked implementation items were done by Kiro and verified with the offline automated checks listed in `docs/phase-2-handoff.md`. The separate Replit validation section records subsequent checks without attributing them to Kiro. Unchecked validation items remain incomplete or unverified.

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
## Replit validation — 2026-12-04

Actual results and limitations: `docs/phase-2-validation.md`.

- [x] Run the vitest component suite `apps/what-if/multiverse-map.test.tsx` with installed dependencies
- [x] Root `pnpm run build` and `test:bundle` with the new What If? code
- [ ] Complete every desktop/mobile handoff browser step; the focused branching, comparison and save/reload journey passed, with remaining limits recorded in the validation report
- [ ] Original-browser saved-content check (carried over from Phase 1)
