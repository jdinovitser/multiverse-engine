# Public-release readiness review

> **Historical pre-Kiro review — December 2, 2026.** Its private-access,
> NOASSERTION and unimplemented-Kiro findings describe that checkpoint, not the
> current public repository. The current correction, public MIT detection and
> remaining gates are in [final submission validation](final-submission-validation.md);
> actual Kiro implementation is in [the contribution write-up](KIRO-CONTRIBUTION.md).
> Historical scan and licensing findings below have not been silently cleared.

Reviewed December 2, 2026. **Decision at that time: keep private; not submission-ready yet.**
This is a readiness report, not a security, legal or eligibility certificate.
No application behavior, repository visibility, publishing configuration, user
data or Git history was changed by this review.

## Release blockers recorded at the historical checkpoint

| Gate | State recorded at that checkpoint | Action then, or subsequent evidence |
| --- | --- | --- |
| Actual Kiro work | Only preparation specifications had been reviewed at this pre-implementation checkpoint. This is not the current Kiro status. | Subsequently implemented: reusable foundation/starter, Phase 1 architecture and Phase 2 causal extension. See [verified contribution records and commits](KIRO-CONTRIBUTION.md). |
| Code availability | GitHub repository remains private on main; remote main is behind the reviewed Replit revision | Review/synchronize the intended submission revision privately, then recheck it; public GitHub access requires separate explicit approval |
| Judge access | Current deployment is private; all four anonymous page requests returned HTTP 307 to replit.com | Arrange unrestricted judge testing through the end of judging; do not submit a workspace-preview URL as the public demo |
| License recognition | GitHub still reports NOASSERTION | Review/synchronize the local canonical MIT cleanup; confirm GitHub's license API and About badge actually report MIT |
| Dependencies | One critical, one high and one moderate advisory | Resolve compatible dependency updates and verify affected tools/storage before release |
| Distribution rights | Four packages report Unknown; final artwork/notice inventory is incomplete | Verify applicable vendor/package terms and media provenance; preserve required notices |
| Presentation and origins | No public video was verified; repository timestamps cannot prove the origin of every file/asset | Supply the real contribution/history disclosure, working demo and public YouTube URL |

## Official rules, rechecked

Source: [Kiroween 2026 official rules](https://kiroween.devpost.com/rules).
Recheck again immediately before submission; the organizer determines eligibility.

- Submission closes **Friday, December 4, 2026, 2:00 p.m. Pacific / 5:00 p.m.
  Eastern / 22:00 UTC**. No extensions or late submissions.
- Submission work period starts October 30, 2026 at 9:00 a.m. Pacific.
  Projects must be new within the period; disclose other incorporated existing
  work. Visible local history begins November 27, but that is not proof of all
  source/asset origins.
- Skeleton Crew requires a lean reusable foundation and **two distinct
  applications in separate repository folders**. The current canonical roots
  are `apps/what-if/` and `apps/make-it-weird/`; the third equal flagship is
  `apps/comic-lab/`. The older artifact-contained locations at this historical
  review were superseded by the separately attributed source migration.
  See [current architecture](architecture.md).
- Meaningful Kiro usage is mandatory; insufficient use may disqualify an entry.
  Specs written in Replit are preparation, not evidence of Kiro execution.
- The GitHub repository must be public, contain required source/assets/run
  instructions, expose a detectable open-source license and retain root `.kiro`.
  Do not ignore that directory.
- A functional app URL and testing instructions are required. Rules permit a
  private app with necessary judge instructions/access supplied privately in
  Devpost, but the **repository still must be public**. A platform login redirect
  alone does not give judges access. Do not share personal Replit credentials,
  project secrets or source-control tokens.
- Testing must remain free of charge and unrestricted for judges through the
  end of judging: **January 29, 2027, 1:00 p.m. Pacific / 4:00 p.m. Eastern**.
- The demo should be **less than three minutes**, show the actual working app,
  be publicly visible on **YouTube**, and avoid unlicensed music/media/trademarks.
  English materials or English translations are required.

## Repository and credential-pattern review

Reviewed local HEAD `b03a225082a760b2d3d6bf9d126427db7b9c2427` and all locally
reachable refs: **56 commits, 524 unique historical blobs and 452 tracked files**.
GitHub listed only main at `9d199b510e9fc9931ac4087874d6fff064821fc0`, matching the
local origin/main ref included in that scan. No remote push or fetch was needed.

`python3 scripts/check-public-history.py` checked reachable blob/commit text,
current tracked and nonignored new files, and sensitive filenames throughout
history. It emitted **zero credential-pattern matches and zero sensitive filename
candidates**. Output contains rule/locator/line only, never matching secret text.
Self-checks verified detection, redaction, binary exclusion and safe environment
variable references. Current `.env`, nested environment files, credentials and
private-key filenames are ignored; root `.kiro` is tracked and not ignored.

Limits: this is a heuristic pattern review, not proof of absence. Binary contents,
unreachable objects, unavailable remote refs, unknown credential formats and App
Storage are not certified. Private drafts, personal content and commit identity
metadata also need an owner review before public disclosure. Ignoring a file
does not remove an earlier commit containing it. If a real credential is later
found, revoke/rotate it first; any destructive history cleanup needs explicit
approval.

## Security scanners

All three scanners completed successfully:

| Scanner | Critical | High | Moderate | Other findings |
| --- | ---: | ---: | ---: | ---: |
| Dependency audit (OSV) | 1 | 1 | 1 | 0 |
| Static source analysis | 0 | 0 | 0 | 0 |
| Privacy/dataflow analysis | 0 | 0 | 0 | 0 |

Advisories in `pnpm-lock.yaml`:

1. **Critical — cross-spawn 7.0.6**,
   [GHSA-ghv9-86vm-4v8m](https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-ghv9-86vm-4v8m).
   Reached through dev-only Orval → execa. Windows batch-file command injection
   with untrusted arguments; this does not establish Linux runtime exploitation.
   Auditor lists compatible fix 7.1.0.
2. **High — uuid 9.0.1**,
   [GHSA-w5hq-g745-h8pq](https://github.com/uuidjs/uuid/security/advisories/GHSA-w5hq-g745-h8pq).
   Runtime dependency of Google storage/auth HTTP clients. Affects v3/v5/v6
   caller-provided buffer bounds; vulnerable-method reachability was not proven
   here. Auditor lists 11.1.1, a major upgrade. Do not force that version into
   incompatible parents. Preserve the known-compatible Storage 7.x/auth 9.x
   family unless deliberately upgrading and validating the sidecar adapter.
3. **Moderate — postcss-selector-parser 6.0.10**,
   [GHSA-rj75-hqrm-r3gf](https://github.com/postcss/postcss-selector-parser/security/advisories/GHSA-rj75-hqrm-r3gf).
   Reached through both frontends' build-time Tailwind typography dependency.
   CPU exhaustion requires parsing untrusted selectors; ordinary trusted-source
   build use is not the described exposure. Auditor lists 6.1.5.

No dependency replacements were performed during this review. These are
prioritized remediation items, not claims of a demonstrated live compromise.
Zero static/dataflow findings are not a penetration-test result.

## License and asset review

Root LICENSE already granted MIT; additional third-party/absent-artwork prose
complicated recognition. The local fix preserves the existing MIT grant and
copyright holder, moves that prose verbatim to `THIRD_PARTY_NOTICES.md`, and
matches GitHub's canonical MIT body after whitespace/holder normalization.
GitHub's own [guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository#detecting-a-license)
recommends simplifying LICENSE and placing complexity elsewhere. **Remote
recognition has not changed yet:** no push was performed.

`pnpm licenses list --json` found four Unknown package records:
`@replit/connectors-sdk`, `@replit/vite-plugin-cartographer`,
`@replit/vite-plugin-dev-banner`, `@replit/vite-plugin-runtime-error-modal`.
Unknown metadata is not a finding that use is prohibited; confirm actual terms.
Also retain relevant notices for caniuse-lite (CC-BY-4.0), Lightning CSS (MPL-2.0),
Lucide and other dependencies. This is not a completed legal inventory.

The tracked studio WebP, machine GIF and still SVG were added during earlier
Replit work. Their source/generation provenance and redistribution rights still
need owner confirmation. Original procedural SVG/CSS code can be reviewed in
source, but source timestamps alone do not prove ownership.

Four featured paintings live in App Storage, not Git. Public-clone instructions
must distinguish optional read-only paintings/fallbacks from required assets.
Do not export real users' saved artwork/projects into a submission. Google Fonts
retain their separate font licenses and depend on network access. Absent legacy
Open Door assets are neither supplied nor cleared for reuse.

## Deployment/access evidence

Deployment metadata reports a successful autoscale build, private visibility and
**https://multiverse-engine.replit.app**. Anonymous requests to `/`,
`/apps/what-if/index.html`, `/apps/make-it-weird/index.html` and `/comic-lab/`
each returned 307 to replit.com. The actual production UI and latest app-entry
build could not be verified through that gate.

The Replit preview is distinct from production. A leftover frontend dev process
caused a port conflict after an earlier merge; it was stopped and the existing
managed workflow restarted. No routing/configuration changes were needed.
See [judge-access checks](judge-access.md) for the exact later smoke checklist.

## Required order before public disclosure

1. Complete actual Kiro implementation/evidence and disclose prior work.
2. Resolve the advisory, package/media-rights and clean-checkout gaps; rerun checks.
3. Review/synchronize the final revision privately and confirm MIT detection.
4. Obtain **separate explicit approval** for repository publication and published
   app access. Do not make the workspace, source repository or deployment public
   merely because this report exists.
5. Only after authorization, verify real judge access on the production revision,
   confirm the public YouTube demo, complete Devpost and retain access through
   judging. Never claim a signed-in preview proves public accessibility.
