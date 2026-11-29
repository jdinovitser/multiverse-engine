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
