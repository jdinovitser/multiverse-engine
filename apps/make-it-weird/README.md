# Make It Weird

An invention application: enter an everyday object, choose a weirdness level,
generate three ideas, and mutate, compare or combine them while retaining originals.

## Real application entry

- Document: `apps/make-it-weird/index.html`
- Browser bootstrap: `src/main.tsx`
- Simple creator implementation: `src/App.tsx`
- Optional lab implementation: `src/Lab.tsx`
- Direct preview URL: `/apps/make-it-weird/index.html`
- Existing integrated URLs: `/create`, `/make-it-weird`, `/lab`

Start the existing managed Multiverse Engine and API Server workflows in Replit.
Alternatively, from the repository root:

```sh
PORT=19149 BASE_PATH=/ pnpm --filter @workspace/multiverse-engine dev
```

The save service keeps its existing configured database/session/storage
environment. This is a separately loadable application entry, not a new service.
The integrated shell imports the same application implementation.

`createSession` uses the shared Possibility Engine's Make It Weird strategy.
The optional lab belongs to this application; it is not a fourth product.
Comic Lab remains a separate frontend and does not share these records.

Standalone routed navigation saves pending work before leaving for a canonical
destination. Failed saves block that link and leave recovery controls available.
Native cross-artifact links retain the existing browser leave/recovery protection.
All generation remains local and rule-based.

See the repository-root `docs/skeleton-foundation.md` for verification and
actual Kiro attribution and dated validation.
