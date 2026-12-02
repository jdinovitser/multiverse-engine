# My Multiverse Persistence: design

| Capability | State |
| --- | --- |
| `/multiverse` page: continue, creations, discoveries, favorites, progress, trash, browser saves | Exists |
| Server projects, immutable versions, activity, favorites, trash | Exists (`lib/db`, `api-server`) |
| History page | Exists |
| Browser save import | Exists |
| Comic Lab storage with revisions, export, honest errors | Exists, separate |
| Storage interface and contract checker | Built in Phase 1 |
| Cross-app listing, Comic Lab read-only adapter | To build |

## Approach
`ProjectsRecordStore` maps `MultiverseProject` to `CreativeRecord` (`app`: `what-if` or `make-it-weird`). `ComicLabReadStore` maps characters, stories and comics. A `combined list` merges and sorts by `updatedAt`. The existing page gets a new "Everything" tab fed by this list.

## Decision needed
Reading Comic Lab storage from the main app couples two apps through a storage key. The alternative is a link-only entry with no previews. Recommendation: read-only previews, as above.
