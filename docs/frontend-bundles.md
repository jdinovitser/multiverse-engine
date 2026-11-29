# Frontend lazy-loading boundaries

Measured with Vite 7.3.7 production builds, the same dependencies, `BASE_PATH=/`
and `NODE_ENV=production`. Sizes are decimal KB reported by Vite.

| JavaScript | Before | After |
| --- | ---: | ---: |
| Startup, uncompressed | 603.66 KB | 390.18 KB |
| Startup, gzip | 191.08 KB | 125.63 KB |
| Explore entry | included above | 12.09 KB |
| Create entry | included above | 19.45 KB |
| My Multiverse entry | included above | 46.94 KB |
| History entry | included above | 12.07 KB |
| Platform insights (`/engine`) entry | included above | 9.01 KB |
| Storyteller session entry | included above | 24.73 KB |

Startup JavaScript decreased by **35.4% uncompressed** and **34.3% gzip**.
Feature entry sizes exclude their shared imports: those are fetched when needed
and reused from the browser's module cache. Total emitted JavaScript is
611.09 KB (203.91 KB gzip), not 390 KB: this change defers downloads rather than eliminating features.
CSS remains shared (135.58 KB before, 135.66 KB after).
The build no longer reports a chunk over 500 KB. Both builds report existing
Radix UI sourcemap-location notices; neither fails.

## Ownership and behavior

- The home screen, app shell, query client, tooltips, toaster and lightweight
  Storyteller context stay mounted outside route Suspense. Loading a page does
  not replace the surrounding navigation or reset the query cache.
- Existing routes, aliases and query strings are unchanged. Each alias uses the
  same module-level lazy component as its canonical route.
- The platform page is deferred; the small architecture diagram shared with
  Home remains shared rather than being duplicated.
- Rollup extracts common imports automatically. No manual vendor bundles,
  parallel engine implementations, new dependencies, prefetches or paid services
  were introduced. The reusable engine packages remain unchanged.
- The outbox remains a module-level singleton, shared by Explore and Create
  through their common imports. No save queue, flushing, recovery or navigation
  logic was changed.
- Only selecting a story mounts the lazy session (builder, speech controller and
  player). It passes through the original save callback and project identity.
  Play is still an explicit second action; loading a chunk or discovering a voice
  does not start narration.
- Changing stories remounts the session; closing, navigating or unmounting the
  provider unmounts it. The existing narration hook stops speech, disconnects
  voice listeners, clears timers and removes page/visibility listeners.
  The player still cleans up its resize observer and body styles.
- Pending Storyteller loads can be closed or dismissed with Escape. A closed
  session cannot mount when its download later resolves. Chunk failures are
  contained by an error boundary with a close/reload instruction; route failures
  use the existing route-reset error boundary.

## Reproduce the checks

From the workspace root:

```sh
PORT=5173 BASE_PATH=/ NODE_ENV=production pnpm --filter @workspace/multiverse-engine build --manifest
pnpm --filter @workspace/multiverse-engine typecheck
pnpm --filter @workspace/multiverse-engine test:bundle
pnpm --filter @workspace/scripts exec tsx --test ../packages/possibility-engine/storyteller.test.ts
```

The bundle checks inspect Vite's actual production import graph, verify that
feature chunks are absent from startup and each other's static dependencies,
check emitted references, and enforce a 450 KB startup budget. Build output and
the generated manifest stay in the ignored `dist` directory.
