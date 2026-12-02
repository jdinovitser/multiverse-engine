# Make It Weird Mutation Laboratory: requirements

Status: planned (Phase 3). Depends on `engine-evolution` (pipeline).

## User stories
- As a user, I want to watch my idea pass through named stages, so it feels like running an experiment.
- As a user, I want to pick which stages run, so I control the result.
- As a user, I want to reopen an experiment and get the same result, so I can share or continue it.
- As a user, I want to start a new experiment from an intermediate invention, so I can follow a different path.

## Functional requirements
1. Stages: exaggerate, combine, reverse, constrain, change function, change material, surreal mutation, synthesize. Each has an id, a label and a seeded transform.
2. Input: an idea, object, concept, invention, or several unrelated ideas (combine uses the others).
3. Stay about the entered object. Output must still name it (existing product rule).
4. Each experiment stores the input, the selected stages, the seed, each stage's output and the final invention.
5. Replay reproduces the final invention from stored input, stages and seed.
6. Fork: choose a stage output and run a new set of stages from it, keeping `forkedFrom`.
7. The existing creator, weirdness levels 1 to 3, lab experiments and saved projects keep working.
8. The lab shows each stage as an apparatus card with feedback, with reduced-motion support.

## Technical requirements
- Stages are `PipelineStage` values in `weird-stages.ts` in the engine package. Object knowledge reuses `weird-ideas.ts`.
- Experiment records are optional additions in the session (`uiState` or a new optional field), not a new store.
- Local deterministic generation only. Rendering stays in `apps/make-it-weird`.

## Acceptance criteria
- Same input, stages and seed give an identical trace; a changed seed or stage list does not.
- Replay of a stored experiment matches, and a modified trace is reported as diverged at a named stage.
- A fork keeps the parent trace unchanged.
- Every final invention contains the entered object name.
- Existing weird-ideas tests and fixed-seed baselines pass.

## Testing requirements
Stage unit tests, trace and replay tests, diversity measure over seeded runs, vitest tests for the lab UI states, a browser pass.

## Steering and hooks
Deterministic generation, application independence, accessibility. Engine contract hook.

## Risks
- Stage text can feel generic. Mitigation: per-object vocabulary and a distinctness test across stages.
- The lab already exists (`Lab.tsx`, `facility.ts`). Mitigation: extend it, do not rewrite it.
