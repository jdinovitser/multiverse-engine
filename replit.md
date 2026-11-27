# Multiverse Engine

Two playful, account-free applications—WHAT IF? and MAKE IT WEIRD—sharing deterministic local generation and a magical door.

## Run

- Managed workflow: `artifacts/multiverse-engine: web`.
- `pnpm --filter @workspace/multiverse-engine typecheck`.
- `PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine build`.

## Product constraints

- Build all functionality as new work; no old Open Door app code or Qloo integrations.
- Use deterministic local generation, no paid APIs or required external AI.
- No login or database required. Explicit browser-local saving with visible failures.
- Preserve original explorations during mutation, branching, and combination.
- Never claim Kiro usage without actual Kiro contributions.
- Original door artwork mentioned in the brief was not supplied; new SVG/CSS is used, with missing asset integration disclosed.

## Structure

- `artifacts/multiverse-engine`: both experiences, landing, saved collection, insights.
- `packages/possibility-engine`: pure TypeScript generation plus a separate browser-storage adapter.
- `packages/door-experience`: shared React/SVG door.
- `docs`: architecture, usage, engine, asset disclosure, and provenance.
- `.kiro`: preparatory steering/specifications, not proof of Kiro execution.

## Boundaries and tradeoffs

- Both applications are separately addressable routes within one static deployment, not separately packaged servers.
- Generator scores are local heuristics, not validated measures. Keyword-based content has explicit knowledge limits.
- Save data is tied to a browser origin. Production publishing does not transfer development localStorage.
- The scaffold API and database libraries exist but are not used by the product.
