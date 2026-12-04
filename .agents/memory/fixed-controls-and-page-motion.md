---
name: Fixed controls and page motion
description: Why viewport actions must sit outside animated route containers
---

Render viewport-fixed controls outside animated page containers, using a body portal when necessary.

**Why:** A Comic Lab action bar placed inside the route entrance animation stayed outside the first phone viewport despite `position: fixed`. Transform animations can establish a containing block for fixed descendants; a correct-looking CSS rule alone did not guarantee visibility.

**How to apply:** For persistent viewport controls, mount outside route animations and verify the first phone viewport. Keep form-associated submit buttons connected through their explicit `form` attribute when rendered in a portal.

Sticky navigation also needs inspection in a scrolled phone viewport, not just
DOM tests or a top-of-page screenshot.

**Why:** Judging-walkthrough navigation handlers passed their component tests
while its progress bar disappeared after scrolling. An ancestor's clipping
created the wrong scroll container.

**How to apply:** Check overflow ancestry as well as transforms. When clipping
artwork without creating a scroll container, use `overflow: clip` on both axes;
then verify the control after scrolling, including clearance below other headers.

For below-fold visual inspection, use a full-page capture rather than assuming
a fragment URL will position the screenshot.

**Why:** The capture browser repeatedly showed the top of the client-rendered
homepage even when opened with a valid section fragment.

**How to apply:** Request the entire page; crop the returned image locally if
needed for detail. Do not change application scroll behavior just to obtain a
screenshot.

Confirm delivery of the intended save action before diagnosing persistence from
a browser automation result.

**Why:** An initial Comic Lab team-save pass reported no saved team and no error.
Real-provider storage tests and a narrow production retest using the unique
in-form button both succeeded without changing application logic. The original
click target/cause could not be established; a persistent storage defect was not
confirmed.

**How to apply:** With duplicate save controls or a fixed creation bar, inspect
the actual target, immediate notice/draft transition and saved-record count.
Use a fresh uniquely named fixture if the testing browser expires; missing
browser-only data in a new context does not show data loss in the old one.
