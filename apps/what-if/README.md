# What If?

An alternate-world application: enter a hypothetical premise, open three worlds,
record discoveries, and branch supported rules without replacing the originals.

## Real application entry

- Document: `apps/what-if/index.html`
- Browser bootstrap: `src/main.tsx`
- Application implementation: `src/App.tsx`
- Direct preview URL: `/apps/what-if/index.html`
- Existing integrated URLs: `/explore` and `/what-if`

Start the existing managed Multiverse Engine and API Server workflows in Replit.
Alternatively, from the repository root:

```sh
PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine dev
```

The save service still needs its existing configured database/session/storage
environment. This is a separately loadable application entry, not a new service.
The integrated shell imports the same app root through a compatibility export.

The application uses `createPortalSession`, which uses `createSession` and the
shared Possibility Engine's What If strategy. Shared providers, server-owned
projects, recovery and Storyteller are infrastructure, not copied implementations.
No runtime LLM or paid image generation is introduced.

Standalone routed links leave for the existing canonical destination after pending
changes have saved. A save failure blocks that link and leaves the draft visible.
Native cross-artifact links retain the existing browser leave/recovery protection.

See `docs/skeleton-foundation.md` at the repository root for foundation limits,
the implemented foundation, dated validation and remaining limits.

## Causal multiverse (Phase 2)

- **Multiverse map** (`MultiverseMap.tsx`): every world as a portal, joined by the choice that created it. Select a world to open it. Arrow keys follow lineage; Home returns to the original world. A list view shows the same lineage as text.
- **How this world came to be** (`CausalPanel.tsx`): the parent, the divergence, what changed, why, the parent sentence it builds on, the consequence right away and years later, facts still true, and links to child branches. Older branches show what was saved and say that their cause was not recorded.
- **Open a new door**: a listed decision, a part of the world to explore, or your own change creates a branch. The parent world is never changed. Repeating a choice returns to the branch you already made.
- **Compare timelines** (`BranchCompare.tsx`): two to four worlds with their shared origin and the facts true only in each.

Logic comes from the shared engine: `causal.ts` here re-exports `packages/possibility-engine/causal.ts`, and the map layout uses `sessionToGraph` and `graph.ts`. See `docs/phase-2-handoff.md`.
