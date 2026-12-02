# Shared Possibility Engine Evolution: tasks

Checked only when done and run by Kiro. See `docs/development-provenance.md`.

- [x] Graph module with integrity validation and traversal
- [x] Pipeline module with seeded stages, trace, replay and fork
- [x] Persistence interface, memory store and contract checker
- [x] Session-to-graph adapter and test on a real generated session
- [x] Boundary test for the new modules
- [x] Subpath exports and barrel exports; typecheck for name collisions
- [x] Extend the engine contract hook to the new modules
- [ ] Run in Replit: `pnpm --filter @workspace/scripts test:local`, root typecheck and build
- [ ] Starter example extended to use a pipeline (decide in Phase 6)
