# Comic Lab

An equal flagship application for original characters, teams, stories and
illustrated comic books. This folder contains its actual independent frontend,
local generators, browser-storage validation and original SVG art.

- Browser entry: `index.html` → `src/main.tsx` → `src/App.tsx`.
- Canonical URL: `/comic-lab/`; all nested routes retain that base.
- Existing Replit workflow: `artifacts/comic-lab: web`.
- Existing commands: `pnpm --filter @workspace/comic-lab dev`,
  `typecheck`, `build`, `serve` and `test:navigation`.
- Direct source-package commands use `@workspace/comic-lab-app`.
- Serving output remains `artifacts/comic-lab/dist/public`; the artifact wrapper
  forwards commands and does not contain a duplicate application.

Storage remains `comic-lab:universe:v1`, browser-only with validated import/export
and immutable saved snapshots. Clearing browser data loses that collection.
It never calls the shared project API or a paid generation service.

Three equal flagship products do not imply three shared-runner consumers.
See the compatibility decision in `docs/three-app-migration-validation.md`:
the independent Comic Lab engine is retained rather than adding an unused
adapter. Domain, render/export, no-network and new boundary checks are included
in `pnpm --filter @workspace/scripts test:local`.
