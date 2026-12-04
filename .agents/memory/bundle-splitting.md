---
name: Bundle splitting tradeoffs
description: Why this app favors demand-based feature boundaries and automatic shared dependency extraction.
---

Prefer automatic Rollup shared-dependency extraction over forced vendor or feature
groups unless production measurements demonstrate a benefit.

**Why:** The home screen intentionally shares engine, artwork and data helpers
with the creative apps. Forcing those dependencies into a feature-labeled group
can make startup download that feature anyway. Some increase in total emitted
bytes is acceptable when materially fewer bytes are required at startup.

**How to apply:** Measure the entry plus its entire static import closure, and
check that visiting one feature does not statically import other feature entries.
Keep speech ownership inside the deferred session so merely opening a creative
app does not initialize the device voice runtime. See `docs/frontend-bundles.md`
for the comparison and reproducible checks.

Keep distinct browser bootstrap modules for independently emitted HTML entrances,
even when they mount the same router.

**Why:** Giving two Vite HTML inputs the exact same bootstrap caused Rollup to
extract shared startup code and omit the collection's HTML manifest record.
The files rendered, but manifest-based startup and lazy-loading guards lost
their collection entry.

**How to apply:** Add a tiny separate mount entry rather than weakening manifest
guards. Recheck the complete startup closure, not only the new entrance's file.

Keep substantial decorative artwork out of eager JavaScript when a static SVG
asset plus pausable CSS motion can express it; keep labels and controls in HTML.

**Why:** Illustration markup competed with the homepage's startup budget, while
text baked into the previous artwork was hard to read on phones. Splitting a
component that immediately loads would hide the measurement rather than reduce
the actual startup work.

**How to apply:** Separate decorative geometry from responsive content before
adding a large inline graphic. Preserve the loading budget instead of raising it,
and inspect both desktop and phone rendering after moving graphics into assets.
