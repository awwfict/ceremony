# Ceremony Project Status

**Snapshot date:** 2026-11-30 (updated with owner clarification)  
**Release target:** 2026-12-14  
**Status:** Release-readiness audit in progress  
**Working branch:** `chore/release-readiness-2026-12-14`  
**Branch base:** PR #5 head `0a980eb44b3c5aefb04bd9314598b0affc5c84a9`

This document is the operational source of truth for the current release effort. Update it after each substantial implementation, review, or release decision. Repository code and accepted decision documents remain authoritative for implementation facts.

## 1. Product direction

**Release priority clarified by the owner on 2026-11-30:** the 2026-12-14 deliverable is the standalone web game. Telegram is an optional distribution/launch surface and must not block the web release.

- Ceremony is one web game and one web client. The required release surface is a normal browser URL that works independently of Telegram.
- Hosting is a deployment decision, not a second product architecture. Candidate targets include the owner's existing server or a managed static/edge platform such as Cloudflare; select only after checking the actual client, backend, routing, storage, and operational requirements.
- A separate marketing landing page is not required for the game to function or ship. A simple entry page or direct game URL is sufficient for the initial release. A fuller presentation/marketing site is a separate, deferrable workstream.
- Telegram Mini App is an optional way to open the same web client inside Telegram. The bot is only an entry/launch mechanism. No separate bot gameplay, second client, Telegram-specific game logic, or Telegram launch dependency is in the 2026-12-14 critical path.
- If Telegram integration is not ready by the target date, ship the standalone web version and continue Telegram embedding afterward.
- The current product architecture documents define the first web release as a browser-only game with a local device save, no sign-in, no API server, and no database. Preserve that scope unless the owner explicitly changes it.
- Hosting the static web client is separate from adding an application backend. Do not build accounts, online synchronization, or Telegram identity infrastructure as an assumed release requirement.
- Keep the client platform-independent so the same deployed web app can optionally be embedded in Telegram later.

**Architecture note:** PR #9's Telegram/self-hosted architecture material may still contain reusable decisions, but its Telegram release requirements are not binding for this deadline. Reconcile it against this owner clarification before adopting it.

## 2. Current implementation baseline

The selected release line starts from PR #5, whose ancestry includes PR #4.

- PR #4 supplies the React + TypeScript + Vite browser game shell, domain modules, 8×7 Match-3 rules, local preview save, and domain tests.
- The current game shell stores progress in browser localStorage. The repository's `docs/architecture.md` and `docs/web-first-game-plan.md` explicitly define this browser-only, local-save model as the current first-release scope; online accounts and cross-device persistence are not part of that scope.
- Preview values are isolated in `src/game/preview-config.ts`; they are explicitly not approved production balance.
- PR #5 replaces the previous procedural SVG modular terrain with a single supplied raster scene reused with different crops for Homebase, Workshop, and Meadow. This is a material visual trade-off against the project requirement for distinct, composable environment blocks and must be resolved during visual review.
- PR #10 adds the owner-authored UI token layer and a visual-reference map. It does not yet integrate the owner's binary field/plant assets into the runtime.
- PR #6 is a separate proposed backend foundation and is not part of this selected browser-only release line. The active branch's `package.json`, `docs/architecture.md`, and `docs/web-first-game-plan.md` contain no application backend requirement. Do not integrate #6 unless the owner changes the product scope.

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
3. **Static web deployment is not yet configured or demonstrated.** The current app is a React/Vite browser client with no backend runtime. Select a host for the built static assets and verify the deployed URL. Telegram embedding and bot launch are explicitly optional after the web release, not release blockers.
4. **Visual implementation needs owner-reference review.** PR #5's single-image crop approach may not satisfy the modular/block-based world requirement; PR #10 is only a token/reference pass.
5. **Preview values are not release balance.** They must not be silently promoted to production values.
6. **The default GitHub branch `main` was observed to contain only a minimal README.** The actual implementation is on feature branches; the release line must be deliberately assembled and validated rather than assuming `main` contains the game.

## 6. Release gate

A release candidate is not ready until all applicable items are evidenced:

- [ ] A deployment target for the standalone web game is selected and documented.
- [ ] Web game builds and core domain tests pass.
- [ ] Save validation and Match-3 cascade safety are integrated and tested.
- [ ] Backend dependencies install reproducibly; audit, typecheck, tests, and build pass.
- [ ] The save/account model required by the standalone web release is implemented and tested; local-only persistence is used only if explicitly accepted for the release scope.
- [ ] Any backend endpoints used by the web game enforce authorization and validate state-changing commands server-side.
- [ ] The standalone web game is deployed to a stable public URL and passes browser smoke tests.
- [ ] Optional: the same web client can later be embedded in Telegram without a separate game implementation; Telegram auth/launch checks are not part of the 2026-12-14 release gate.
- [ ] Server-side game commands validate inputs, authorization, progression, inventory, and economy.
- [ ] Visual review confirms the required modular scene language and owner UI kit on target mobile and desktop viewports.
- [ ] Static hosting configuration, HTTPS, cache behavior, asset paths, client-side routing fallback, and deployment/rollback procedure are checked.
- [ ] Release smoke tests pass on the standalone browser at the deployed URL.

## 7. Working rules

- Keep this status document current; record decisions with dates.
- Separate observed facts, assumptions, and recommendations.
- Do not merge a PR solely because its CI is green.
- Do not update external API compatibility baselines without reviewing the official changelog and recording the review.
- Do not promote preview balance to production without an explicit design decision.
- Never claim a test, audit, build, or deployment passed unless it was run and its result inspected.
