---
name: Atomic session actions
description: Keep a content change and its related interface-state reset in one session update.
---

A user action that adds content and clears its input must commit both changes together, not perform two updates using the same rendered session snapshot.

**Why:** A custom-change submission added a new idea and then cleared its field from an older session snapshot, silently removing the idea it had just added.

**How to apply:** Construct the new content and its related interface-state patch in one immutable update. Check that the new item survives saving and refresh, not just that a success message appeared.
