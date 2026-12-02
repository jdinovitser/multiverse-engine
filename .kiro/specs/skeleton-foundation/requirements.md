# Skeleton foundation requirements

Status: Replit-authored implementation handoff; no verified Kiro execution.

1. A consumer MUST be able to define an unrelated strategy with typed input/output
   and run it through the public Possibility Engine core without changing core
   dispatch, importing an app UI, or using a built-in persisted mode.
2. The public contract MUST specify validation, normalization responsibility,
   reproducible seed handling, generation context, output checks and failures.
   Invalid results must fail explicitly rather than silently fall back.
3. Both existing generation strategies MUST exercise the shared runner, preserving
   their current seeded outputs and errors. Existing session/storage APIs,
   persisted Mode values, ownership and API/database contracts MUST remain stable.
4. A minimal runnable writing-warmup CLI MUST use only the public foundation API,
   validate input and produce deterministic exercises. It MUST run without the
   browser, save service, credentials, network or either application UI.
5. A fresh locked workspace install MUST discover and run the starter using
   documented commands and explicit dependencies.
6. Existing What If?, Make It Weird, optional lab, saves, history, Storyteller,
   visuals and Comic Lab MUST continue working on their current URLs.
7. Root .kiro MUST remain tracked. Actual contributions and test results MUST be
   recorded honestly; specifications alone do not establish Kiro use.
8. Repository visibility MUST remain private. No new branches, paid generation,
   schema migrations or publication are authorized by this specification.

Acceptance evidence: runner/consumer tests, fixed-seed baseline tests, import
boundary checks, builds, existing regressions, and a changed-flow preservation
check. Organizer eligibility is not something tests can guarantee.
