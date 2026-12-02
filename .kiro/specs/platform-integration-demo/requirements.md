# Platform Integration and Competition Demonstration: requirements

Status: planned (Phase 6).

## User stories
- As a judge, I want to see one engine power different apps, so I understand the skeleton.
- As a developer, I want a short path from the README to a working new strategy.
- As a maintainer, I want one command that runs every available check.

## Functional requirements
1. A walkthrough script of the real features: shared engine, What If? branching, Make It Weird stages, Comic Lab continuity, My Multiverse, the starter, and Kiro artifacts.
2. The `/engine` page shows the registered strategies and the graph and pipeline modules, with only claims that are true.
3. The starter example gains a pipeline demonstration.
4. A root `test:all` command runs the engine, starter, Comic Lab library and navigation suites.
5. An architecture document and a Kiro contribution summary that cite actual files and runs.

## Technical requirements
No new infrastructure. Docs link to code. Provenance lists only work and runs that happened.

## Acceptance criteria
- Every claim in the walkthrough maps to a working feature or a test.
- `test:all` and the root build pass in Replit, and the results are recorded with dates.
- No document claims public release, licensing clearance or submission readiness without evidence.

## Testing requirements
The full regression suite, builds, and a browser pass over all three apps and My Multiverse.

## Hooks and steering
Hooks documented in the walkthrough are only those that were triggered at least once.

## Risks
- Demo claims may outrun the code. Mitigation: a checklist mapping each claim to evidence.
