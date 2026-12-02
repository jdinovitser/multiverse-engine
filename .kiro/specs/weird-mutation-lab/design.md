# Make It Weird Mutation Laboratory: design

| Capability | State |
| --- | --- |
| Object templates, three weirdness levels, combine and vary | Exists (`weird-ideas.ts`) |
| Lab experiments with chaos, imagination, distortion, unexpectedness | Exists (`facility.ts`, `Lab.tsx`) |
| Session history and saved projects | Exists |
| Staged pipeline with trace, replay and fork | Engine part built in Phase 1; stages and UI to build |
| Experiment history view and reproduction | To build |

## Approach
`weird-stages.ts` defines the eight stages over a JSON `InventionState` (object, concept, mechanisms, materials, constraints, notes). `runPipeline` produces the trace. The final synthesis stage builds a `Possibility` through existing helpers so saved projects and sharing keep working. The lab UI adds a stage rail and an experiment log inside the existing `/lab` route. Make It Weird stays independent of What If? and Comic Lab.
