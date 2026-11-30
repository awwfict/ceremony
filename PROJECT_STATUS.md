# Ceremony — Project Status

**Last verified:** 2026-11-30  
**Status type:** Repository snapshot, not a release-readiness sign-off  
**Default branch:** `main`  
**Working branch for this documentation:** `docs/project-operating-state`

## Product direction currently recorded in the repository

The accepted architecture decision on `main` is `docs/architecture/PRODUCT-ARCHITECTURE-DECISION.md`.

- Ceremony is a standalone web game.
- The Telegram Mini App is another client surface for the same game, not a separate game.
- The Telegram bot is a companion launch, identity, notification, and engagement interface.
- Clients share backend services, authoritative rules, accounts, persistence, progression, economy, and player data.
- The backend must remain deployable on the owner's server infrastructure; serverless is not a default requirement.
- Telegram authentication is supported but must not be the only possible identity provider.

Treat that architecture decision as the current recorded product direction unless a later owner decision explicitly supersedes it.

## Repository baseline

The GitHub repository is private and the default branch is `main`. At the time of this snapshot, the root README on `main` contains only the repository title. The accepted product architecture document exists on `main`. The ten PRs listed below are open and unmerged in the snapshot reviewed on 2026-11-30.

**Important:** the ten PRs do not form one linear stack and do not all target `main`. Their base branches differ. Do not merge them in numerical order or assume that a green CI run makes a PR safe to merge.

## Open pull requests — verified snapshot

| PR | Topic | Base ← head | CI result | Current interpretation |
|---|---|---|---|---|
| #1 | Integrate project agent skills | `release/self-hosted-backend-foundation` ← `integrate/agent-skills` | Failed: unit tests | Investigate test failures before integration |
| #2 | Validate unsupported garden actions | `release/self-hosted-backend-foundation` ← `fix/garden-unsupported-action-validation` | Passed | Independent garden-state fix; review against current domain implementation |
| #3 | Integrate extended project agent skills | `release/self-hosted-backend-foundation` ← `integrate/extended-agent-skills` | Failed: unit tests | Investigate test failures; compare overlap with #1 |
| #4 | Ceremony web game foundation | `design-contents` ← `feat/ceremony-web-game` | Passed | Main game foundation; base is not `main` |
| #5 | Visual rebuild using supplied garden and Match-3 art | `feat/ceremony-web-game` ← `feat/ceremony-visual-rebuild` | Passed | Descendant of #4; compare carefully with owner-authored UI/reference work in #10 |
| #6 | Self-hosted web backend foundation | `feat/ceremony-visual-rebuild` ← `feat/web-backend-foundation` | Failed: backend dependency installation; web-client checks passed | Backend test/typecheck/build did not run in this CI attempt |
| #7 | Harden local preview save restoration | `feat/ceremony-visual-rebuild` ← `fix/preview-save-validation` | Passed | Parallel descendant of #5 |
| #8 | Bound Match-3 cascade resolution | `fix/preview-save-validation` ← `fix/match3-cascade-safety` | Passed | Descendant of #7 |
| #9 | Correct product architecture: standalone web game and bot-launched Mini App | `architecture/telegram-surfaces-and-self-hosted-backend` ← `fix/accepted-product-architecture` | Failed: Telegram platform compatibility baseline | Independent architecture branch; compare its changes with the accepted architecture document already on `main` |
| #10 | Apply owner-authored UI kit and map visual references | `feat/ceremony-visual-rebuild` ← `feat/ceremony-owned-reference-assets` | Passed | Parallel descendant of #5; owner reference source must be preserved and compared with #5 |

### PR dependency map

- #1, #2, and #3 share the base branch `release/self-hosted-backend-foundation`; they are not descendants of the game UI stack.
- #4 is based on `design-contents`.
- #5 is based on #4's head branch.
- #6, #7, and #10 are parallel descendants of #5.
- #8 descends from #7.
- #9 is based on the separate `architecture/telegram-surfaces-and-self-hosted-backend` branch.

This map describes the PR base/head relationships observed in GitHub; it is not a recommended merge order.

## CI evidence captured

The following GitHub Actions workflow runs were attached to the PR head commits:

| PR | Run | Conclusion | Failed step |
|---|---:|---|---|
| #1 | [45738492646](https://github.com/awwfict/ceremony/actions/runs/45738492646) | Failure | Run unit tests |
| #2 | [45738646951](https://github.com/awwfict/ceremony/actions/runs/45738646951) | Success | — |
| #3 | [45739791648](https://github.com/awwfict/ceremony/actions/runs/45739791648) | Failure | Run unit tests |
| #4 | [45868992281](https://github.com/awwfict/ceremony/actions/runs/45868992281) | Success | — |
| #5 | [45871441808](https://github.com/awwfict/ceremony/actions/runs/45871441808) | Success | — |
| #6 | [45946190141](https://github.com/awwfict/ceremony/actions/runs/45946190141) | Failure | Install backend dependencies |
| #7 | [45954403759](https://github.com/awwfict/ceremony/actions/runs/45954403759) | Success | — |
| #8 | [45980543287](https://github.com/awwfict/ceremony/actions/runs/45980543287) | Success | — |
| #9 | [46006885437](https://github.com/awwfict/ceremony/actions/runs/46006885437) | Failure | Check Telegram platform compatibility baseline |
| #10 | [46029529686](https://github.com/awwfict/ceremony/actions/runs/46029529686) | Success | — |

The available job summaries identify the failed step names, but did not expose raw log output or the detailed exception text. Do not infer the underlying root cause from the step name alone. For #6, the web-client job passed; the backend job stopped during dependency installation, so backend tests and build were skipped. For #1 and #3, typecheck and preceding checks passed before unit tests failed. For #9, later validation/build steps were skipped after the Telegram compatibility check failed.

## Known gaps — not yet resolved

1. No reviewed, validated integration plan exists for bringing these ten PRs onto a single release path.
2. The exact failure causes for #1, #3, #6, and #9 still need full logs or local reproduction.
3. The relationship between #1 and #3 needs an overlap review before both are integrated.
4. The architecture changes in #9 must be compared with the accepted architecture decision already present on `main`.
5. The visual implementation in #5 must be compared against the owner-authored UI kit and visual reference map in #10; neither should be discarded by assumption.
6. The #6 backend implementation must be evaluated against the self-hosted deployment requirement and the final product architecture.
7. Test coverage, security posture, Telegram authentication, data migration, save compatibility, and release/version policy need a consolidated review after the integration target is chosen.

## Immediate next work

1. Inspect the full diffs and descriptions of all ten PRs, including overlapping paths and branch ancestry.
2. Compare the PR heads against `main` and determine which branches contain unique work, superseded work, or conflicting assumptions.
3. Obtain the raw CI failure details or reproduce the four failing checks.
4. Produce a reviewed integration matrix and explicit merge/rebase/cherry-pick plan.
5. Only then integrate changes into a dedicated release/integration branch and run the complete test/security/build suite there.

## Update discipline

Update this file whenever a material project decision, PR state, CI result, architecture choice, or integration milestone changes. Record the date, evidence link, and whether a statement is verified, proposed, or unresolved. Keep owner decisions distinct from technical recommendations.
