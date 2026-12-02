# What If?

An alternate-world application: enter a hypothetical premise, open three worlds,
record discoveries, and branch supported rules without replacing the originals.

## Real application entry

- Document: `apps/what-if/index.html`
- Browser bootstrap: `main.tsx`
- Application implementation: `App.tsx`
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
the remaining Kiro stage and verification commands.
