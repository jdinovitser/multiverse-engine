# What If? Causal Multiverse: requirements

Status: implemented by Kiro on 2026-12-02 (branch `kiro/skeleton-foundation`) and checked with offline automated tests. Browser checks, the vitest component suite and the root build still need Replit; see `tasks.md` and `docs/phase-2-handoff.md`. Depends on `engine-evolution`.

## User stories
- As a user, I want to see my worlds as a connected map, so I understand where each one came from.
- As a user, I want to change one decision or assumption in a world and see a new branch, so I can explore what differs.
- As a user, I want facts from the original world to carry into its branches, so branches feel related.
- As a user, I want to compare two to four branches, return to an earlier one and favorite it, so I can keep exploring over days.
- As a user, I want to see what a choice led to right away and years later, so a branch feels like a consequence rather than a rewording.

## Functional requirements
1. A graph view of the current exploration: nodes are worlds, edges show the decision or operation that created them, and alternatives from one parent sit together.
2. A causal branch: select a world, then a decision, condition or assumption, and generate a branch that keeps the parent and its original premise.
3. Each branch stores a short "because" statement linking the changed assumption to the main consequences.
4. Continuity: a branch inherits a list of established facts from its parent. A change may override a fact only by naming it. Overrides are visible.
5. Branch events depend on the world's domain, not only on the category chosen.
6. Existing tools stay: compare, checkpoints, favorites, history, portal worlds and rule changes.
7. Reduced-motion and keyboard navigation work for the graph view.

## Technical requirements
- Build on `graph.ts` and `sessionToGraph`. No new storage format: new fields are optional and added to `Possibility` or `uiState`.
- The generator stays local and deterministic. No LLM, no paid API.
- Logic goes in the engine package or a What If module. Rendering stays inside `apps/what-if` and its components. It does not import Make It Weird or Comic Lab.

## Acceptance criteria
- Equal premise, decision and seed give equal branches and the same "because" text.
- Branches from two different domains share no fixed event sentence.
- A branch lists inherited facts and any named override.
- Every branch has a parent edge in `sessionToGraph`, and `validateGraph` returns no issues for sessions created through the UI.
- Sessions saved before this work still open and render.

## Testing requirements
Seeded unit tests for continuity and domain-aware events; graph validity on generated sessions; vitest component tests for the graph view and keyboard use; a manual browser pass on mobile width.

## Steering and hooks
Deterministic generation, backward compatibility, accessibility. Engine contract hook plus the entry-graph boundary test.

## Risks
- Template text can repeat. Mitigation: a measured diversity threshold in tests.
- Adding fields to `Possibility` affects fixed-seed hashes. Mitigation: add fields only on branch results, never on origin generation, and run `skeleton-baseline.test.ts`.

## Added during implementation
8. Consequences: each new branch records an immediate and a longer-term consequence, produced by a two-stage shared-engine pipeline and labeled as story text.
9. Comparison: two to four worlds side by side with their shared origin, divergence, consequences and the facts true only in each.
10. Branch generation runs as a shared-engine strategy (`what-if-causal-branch`) through `runStrategy`.
11. Repeating the same choice from the same world returns to the existing branch instead of duplicating it. An identifier clash with a different world is refused.
