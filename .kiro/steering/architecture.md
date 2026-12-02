---
inclusion: always
---
# Engineering conventions

- Keep engine contracts strongly typed and independent of React.
- Both applications use the same engine with different strategies.
- Each app has an actual source root and dedicated HTML/bootstrap under the
  existing frontend's apps folder. Keep canonical routes and standalone entries
  on the same implementations; never import the collection router from an app entry.
- Keep optional browser/API persistence separate from the future public pure core.
- Preserve stored mode values, recovery keys, cookies, API contracts and Comic Lab.
- Skeleton Foundation is implemented (see `.kiro/specs/skeleton-foundation`); its tasks file lists what is verified and what is still open.
- Preserve parent lineage, original premises, and decisions through continuation.
- Never overwrite corrupt local data silently or claim a failed save succeeded.
- Preserve reduced-motion support, keyboard navigation, accessible contrast, and mobile layouts.
- Keep shared door logic reusable and artwork configurable.
- Test deterministic content with explicit seeds; timestamps are not deterministic.
- Record only actual executed tests and actual tool contributions.
- Disclose provenance and licensing before adding external artwork.
- Shared versus application code: the engine owns normalization hooks, seeding, strategy running, validation and errors (`packages/possibility-engine/core.ts`). An application owns its input and output types, generation rules and UI. Never put application rules or UI in `core.ts`.
- `core.ts` may import only `./random`. It must not reach storage, React, the API client, an application or any package. `core.test.ts` enforces this.
- Every generator is a `StrategyDefinition` run through `runStrategy`. Draw randomness only from `context.rng`, `context.pick` and `context.hash`; never `Math.random` or `Date.now` inside `generate`.
- Strategy ids for built-ins equal the persisted `Mode` values. Do not rename them or widen `Mode`. Consumer strategies use their own ids and are not saved as sessions.
- Failures from the runner are `StrategyError` with a `code`. Do not catch and substitute fallback output.
- `examples/engine-starter` imports only `@workspace/possibility-engine/core`. Keep it small; it is not a fourth application.
- Do not regenerate the hashes in `skeleton-baseline.test.ts` to hide a behavior change.
- TypeScript: strict types, no `any` in public contracts (the registry's internal storage is the one exception), pnpm only, dependencies through the workspace catalog.
- Replit: keep ports, artifact manifests, `BASE_PATH` handling and `scripts/post-merge.sh` (`pnpm install --frozen-lockfile`) working. Any new workspace package needs its lockfile importer.
- Comic Lab stays a separate artifact with its own engine and browser-only storage. Do not import the Possibility Engine into it or move it under the engine.
