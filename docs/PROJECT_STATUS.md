# Ceremony Project Status

**Snapshot date:** 2026-11-30 (updated with owner clarification)  
**Release target:** 2026-12-14  
**Status:** Release-readiness audit in progress  
**Working branch:** `chore/release-readiness-2026-12-14`  
**Branch base:** PR #5 head `0a980eb44b3c5aefb04bd9314598b0affc5c84a9`

This document is the operational source of truth for the current release effort. Update it after each substantial implementation, review, or release decision. Repository code and accepted decision documents remain authoritative for implementation facts.

## 1. Product direction

The accepted target architecture is recorded in PR #9's `docs/architecture/PRODUCT-ARCHITECTURE-DECISION.md`:

- Ceremony is a complete standalone browser game.
- There is one game: a standalone web game that is also opened inside Telegram as a Mini App. The Mini App is the same web client running in Telegram's WebView, not a second game or a separately developed client.
- The Telegram bot is only the Telegram-side entry/launch mechanism for that same Mini App. It is not a second product, gameplay interface, or parallel feature track.
- The browser version and the Telegram-embedded version share the same client, game rules, backend, account, saves, progression, and economy.
- Telegram-specific code should be limited to the small integration needed to open the game in Telegram and securely establish the Telegram-provided identity. The game itself remains platform-independent.
- The backend is self-hosted. Telegram Widgets and Telegram Serverless are legacy paths, not the target architecture.

**Integration note:** PR #9 is still open and is based on a separate architecture branch. Its accepted decision must be brought into the release line before architecture-dependent implementation is finalized.

## 2. Current implementation baseline

The selected release line starts from PR #5, whose ancestry includes PR #4.

- PR #4 supplies the React + TypeScript + Vite browser game shell, domain modules, 8×7 Match-3 rules, local preview save, and domain tests.
- The current game shell is still a local preview: it stores progress in browser localStorage and does not provide online accounts or cross-device persistence.
- Preview values are isolated in `src/game/preview-config.ts`; they are explicitly not approved production balance.
- PR #5 replaces the previous procedural SVG modular terrain with a single supplied raster scene reused with different crops for Homebase, Workshop, and Meadow. This is a material visual trade-off against the project requirement for distinct, composable environment blocks and must be resolved during visual review.
- PR #10 adds the owner-authored UI token layer and a visual-reference map. It does not yet integrate the owner's binary field/plant assets into the runtime.
- PR #6 adds only a backend service foundation. Its own scope explicitly leaves authentication, player/game-state endpoints, and database schema for later work. It is not yet a complete online backend.

## 3. Pull request inventory

All ten PRs were observed as **open and unmerged** in the 2026-11-30 audit. Do not treat an open PR's synthetic merge SHA as evidence that it has been merged.

| PR | Purpose | Base / dependency | Latest observed CI | Initial disposition |
|---|---|---|---|---|
| #1 | Core project skills and agent guidance | `release/self-hosted-backend-foundation` | Failed: one garden-state unit assertion | Useful documentation; reconcile shared `AGENTS.md` with #3 and fix/test failure on the integrated line |
| #2 | Garden unsupported-action validation order | Same release base as #1/#3 | Passed | Focused fix for the exact failing assertion in #1/#3; legacy `tgcloud` path, so confirm whether that runtime is still intentionally retained |
| #3 | Extended project skills and agent guidance | Same release base as #1/#2 | Failed: one garden-state unit assertion | Useful skills; overlaps #1 at `AGENTS.md`; reconcile rather than merge blindly |
| #4 | Browser game foundation | `design-contents` | Passed | Current game implementation ancestor; still local-preview scope |
| #5 | Supplied raster visual rebuild | PR #4 head | Passed | Draft; requires visual review because scene implementation becomes one raster image with per-location crops |
| #6 | Self-hosted backend foundation | PR #5 head | Failed: backend dependency installation | Draft; backend package requests unavailable `@fastify/helmet@^12.1.0`; no auth/player APIs/schema yet |
| #7 | Local save restoration validation | PR #5 head | Passed | Useful client hardening; review edge cases and retain |
| #8 | Bounded Match-3 cascades | PR #7 head | Passed | Useful gameplay safety fix; verify deterministic fallback remains playable and tests cover pathological RNG |
| #9 | Accepted product architecture documentation | Separate `architecture/telegram-surfaces-and-self-hosted-backend` line | Failed: Telegram compatibility baseline check | Required architecture decision; CI says reviewed Bot API 10.4 while current baseline is 10.5, requiring changelog review before updating |
| #10 | Owner UI kit and visual-reference map | PR #5 head | Passed | Useful visual foundation; draft; still needs viewport review and runtime asset integration |

### Verified failing CI details

- **PR #1:** `tests/serverless/garden-state.test.js`, test “rejects malformed catalogs, invalid timestamps, and unsupported actions”. Expected `UNSUPPORTED_ACTION`, received `BED_EMPTY`. The test failed at line 106. The same test failure is the reason PR #1's unit-test step failed.
- **PR #3:** the detailed job log confirms the same single assertion failure as #1: expected `UNSUPPORTED_ACTION`, received `BED_EMPTY`, at `tests/serverless/garden-state.test.js:106`. PR #2 changes the legacy garden handler's validation order to address exactly this case.
- **PR #6:** backend install failed with npm `ETARGET`: no matching version found for `@fastify/helmet@^12.1.0`. Backend audit/typecheck/tests/build were skipped. The separate web-client CI job passed.
- **PR #9:** `npm run check:platform` failed because the checked-in compatibility baseline says Telegram Bot API 10.4 while the check reports 10.5. This is a review gate, not permission to blindly bump the baseline.

PRs #2, #4, #5, #7, #8, and #10 had successful workflow runs in the observed snapshot. CI status can change; rerun checks after integration.

## 4. Dependency and integration map

The ten PRs are not one linear stack. Commit comparisons confirm that #6 is 21 commits ahead of #5 with no behind commits, #7 is one commit ahead of #5, #8 is three commits ahead of #7, and #10 is three commits ahead of #5. PR #9 is nine commits ahead of its separate architecture base. These comparisons establish the ancestry; they do not prove the branches are conflict-free when combined.



- #1, #2, and #3 share the `release/self-hosted-backend-foundation` base.
- #4 is based on `design-contents`.
- #5 is based on #4.
- #6, #7, and #10 are parallel descendants of #5.
- #8 descends from #7.
- #9 is on a separate architecture branch.

Expected integration order for the game line is therefore: #4 → #5 → reconcile #7 → #8, with #6 and #10 integrated as separately reviewed parallel changes. PR #9's architecture decision must be applied to that line. PRs #1 and #3 require a shared-file reconciliation; #2 is a legacy-path fix and should not be pulled into the web release automatically.

## 5. Confirmed risks and blockers

1. **Online identity and persistence are not implemented in the current game line.** The current save is local-only.
2. **The backend PR is only a foundation.** It currently has health checks and a database connection boundary, but no account/session model, Telegram `initData` verification, player endpoints, authoritative game commands, or migrations/schema.
3. **Telegram embedding is not yet demonstrated by the current browser-only game branch.** The required scope is to make the same web game run correctly inside Telegram's WebView and provide the minimal bot launch/configuration path—not to build a separate bot game or a second Mini App client.
4. **Visual implementation needs owner-reference review.** PR #5's single-image crop approach may not satisfy the modular/block-based world requirement; PR #10 is only a token/reference pass.
5. **Preview values are not release balance.** They must not be silently promoted to production values.
6. **The default GitHub branch `main` was observed to contain only a minimal README.** The actual implementation is on feature branches; the release line must be deliberately assembled and validated rather than assuming `main` contains the game.

## 6. Release gate

A release candidate is not ready until all applicable items are evidenced:

- [ ] Accepted architecture decision is present in the release branch.
- [ ] Web game builds and core domain tests pass.
- [ ] Save validation and Match-3 cascade safety are integrated and tested.
- [ ] Backend dependencies install reproducibly; audit, typecheck, tests, and build pass.
- [ ] Account/session model and database schema/migrations are implemented.
- [ ] Telegram authentication verifies raw `initData` server-side; untrusted client values never authorize progress or economy changes.
- [ ] Web and Telegram Mini App use the same account and authoritative backend state.
- [ ] The same web game loads and functions inside Telegram's WebView, with correct viewport/safe-area behavior and the minimal bot launch path.
- [ ] Server-side game commands validate inputs, authorization, progression, inventory, and economy.
- [ ] Visual review confirms the required modular scene language and owner UI kit on target mobile and desktop viewports.
- [ ] Production configuration, secrets, backups, health/readiness, logs, rate limits, and deployment/rollback procedure are checked.
- [ ] Release smoke tests pass on the standalone browser and the same game embedded in Telegram.

## 7. Working rules

- Keep this status document current; record decisions with dates.
- Separate observed facts, assumptions, and recommendations.
- Do not merge a PR solely because its CI is green.
- Do not update external API compatibility baselines without reviewing the official changelog and recording the review.
- Do not promote preview balance to production without an explicit design decision.
- Never claim a test, audit, build, or deployment passed unless it was run and its result inspected.
