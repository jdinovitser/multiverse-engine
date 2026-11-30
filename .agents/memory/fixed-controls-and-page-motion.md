---
name: Fixed controls and page motion
description: Why viewport actions must sit outside animated route containers
---

Render viewport-fixed controls outside animated page containers, using a body portal when necessary.

**Why:** A Comic Lab action bar placed inside the route entrance animation stayed outside the first phone viewport despite `position: fixed`. Transform animations can establish a containing block for fixed descendants; a correct-looking CSS rule alone did not guarantee visibility.

**How to apply:** For persistent viewport controls, mount outside route animations and verify the first phone viewport. Keep form-associated submit buttons connected through their explicit `form` attribute when rendered in a portal.
