# My Multiverse Persistence: requirements

Status: planned (Phase 5). Depends on `engine-evolution` (`RecordStore`).

## User stories
- As a user, I want one place to see my worlds, experiments, comics and characters, so my work feels connected.
- As a user, I want favorites and recent activity across apps, so I can pick up where I left off.
- As a user, I want to resume a saved creation in its own app.
- As a user, I want my existing saves to keep working with no forced migration.

## Functional requirements
1. A combined view in the main app listing records from What If?, Make It Weird and Comic Lab, with filters by app and kind, favorites and recent activity.
2. What If? and Make It Weird records come from the existing server projects (owner-scoped, versions, activity, trash). No schema change.
3. Comic Lab records (characters, stories, comics) are read from Comic Lab's browser storage by a read-only adapter. Nothing is written back or sent to the server.
4. Each entry links to its app route (`/explore?project=`, `/lab?project=`, `/comic-lab/comics/:id`, `/comic-lab/characters/:id`).
5. Favorites for server projects use the existing flag. Comic Lab favorites use the existing `favorite` fields.
6. If Comic Lab data is unreadable or an unknown schema version, show a notice and leave the data unchanged.

## Technical requirements
- Adapters implement `RecordStore` read methods. Write methods return a `not-supported` store error where the source is read-only.
- The adapter reads the `comic-lab:universe:v1` key and checks the minimum fields it needs. It does not import Comic Lab modules, so the apps stay independent. The shared key and format become a documented coupling.
- Extend the existing `/multiverse` page; do not replace it.

## Acceptance criteria
- With seeded fixtures in a fake storage, the combined list shows all four kinds with correct links.
- Corrupt or unknown-version Comic Lab data yields a notice and no exception.
- The adapter never calls `setItem`.
- Existing My Multiverse tabs, favorites, trash and import behave as before.

## Testing requirements
Adapter tests with a fake storage, `checkRecordStoreContract` on every writable adapter, vitest tests for the combined view, a browser pass.

## Steering and hooks
Backward compatibility, persistence honesty (never claim a failed save), application independence.

## Risks
- Comic Lab and the main app share an origin only when both are served from the same host. In development with separate ports the key is not visible. Mitigation: document it and show a clear empty state.
- `product.md` says no database, while the server uses PostgreSQL. Steering is corrected in Phase 1.
