---
name: JSX test configuration boundaries
description: Why a custom TSX test configuration can still yield React-is-not-defined errors across packages
---

A custom TSX configuration must explicitly include tested dependency source trees
outside its own directory, not just select the automatic JSX transform.

**Why:** Changing the JSX transform and passing the custom config alone did not
apply it to cross-package component sources. Those files fell back to nearby
preserve-JSX configuration and produced false `React is not defined` failures.
Including the external source trees made the existing rendering tests pass
without adding React imports to application code or weakening assertions.

**How to apply:** When extending the shared test command to another source tree,
check configuration inclusion before treating a JSX-loader error as a component
regression. Keep this test-only; preserve Vite's existing application transform.

## Confirm that diagnostic eval code actually runs

Do not treat a zero exit code from TSX eval as proof that a diagnostic executed.

**Why:** In this environment, `tsx --tsconfig tsconfig.tests.json -e` returned zero
without printing even an unconditional marker. Eval without the custom config
executed, and file-based `--test` with the custom config executed correctly.

**How to apply:** Prefer real test files with the configured test runner. If using
eval for a probe, include an observable marker and verify its output before drawing
conclusions. Keep the custom configuration for cross-package JSX tests.
