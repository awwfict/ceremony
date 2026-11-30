# Ceremony Project Status

**Snapshot date:** 2026-11-30 (updated with owner clarification)  
**Release target:** 2026-12-14  
**Status:** Release-readiness audit in progress  
**Working branch:** `chore/release-readiness-2026-12-14`  
**Branch base:** PR #5 head `0a980eb44b3c5aefb04bd9314598b0affc5c84a9`

This document is the operational source of truth for the current release effort. Update it after each substantial implementation, review, or release decision. Repository code and accepted decision documents remain authoritative for implementation facts.

## 1. Product direction

**Confirmed product architecture:** Ceremony is one platform-independent web game. The same web client can be opened directly in a browser or embedded in Telegram as a Mini App. Telegram is not a separate game client.

**Release packaging is not yet decided.** The owner clarified on 2026-11-30 that all release-facing elements must be ready by 2026-12-14. The choice between a Telegram-led launch and an independent web launch affects presentation, distribution, domain/hosting, and the amount of landing-page work. Do not treat either option as already selected.

The two launch packages under consideration are:

1. **Independent web launch:** the game has its own public web presence and entry point. A landing/presentation page may be needed to introduce the game, show its identity and direct visitors into play. Telegram can also open the same game, but is not the primary front door.
2. **Telegram-led launch:** the game is hosted as a normal HTTPS web app, while Telegram's bot profile and Main Mini App entry point provide the primary discovery, presentation, and launch experience. A separate full marketing site may be reduced or omitted for the first release. The game remains a web client and should not become dependent on Telegram-specific gameplay code.

A hybrid is also possible: publish the same game at its own URL and use Telegram as the primary launch surface, with a compact branded web landing page rather than a full marketing site.

**Decision required promptly:** choose the 14 December launch package before committing to presentation-page scope and final deployment configuration. Until then:
- Keep the game client platform-independent.
- Do not build a second client, separate bot gameplay, or duplicate game logic.
- Do not assume a full landing page is unnecessary, and do not assume it is mandatory.
- Do not treat Telegram integration as automatically deferred; its scope depends on the selected launch package.
- Keep the browser game directly reachable at a stable HTTPS URL in every option.

The current product architecture documents define the existing implementation baseline as a browser-only React/Vite game with a local device save, no sign-in, no API server, and no database. Preserve that implementation scope unless the owner explicitly changes it. Hosting the static web client is separate from adding an application backend.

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
3. **Release packaging is unresolved.** Static web deployment is required in every option; landing-page scope and Telegram Main Mini App/bot setup depend on the launch package selected by the owner.
4. **Visual implementation needs owner-reference review.** PR #5's single-image crop approach may not satisfy the modular/block-based world requirement; PR #10 is only a token/reference pass.
5. **Preview values are not release balance.** They must not be silently promoted to production values.
6. **The default GitHub branch `main` was observed to contain only a minimal README.** The actual implementation is on feature branches; the release line must be deliberately assembled and validated rather than assuming `main` contains the game.

## 6. Release gate

A release candidate is not ready until all applicable items are evidenced:

- [ ] The launch package (independent web, Telegram-led, or hybrid) is selected and documented.
- [ ] A deployment target for the public HTTPS web client is selected and documented.
- [ ] The selected presentation/landing-page scope and Telegram launch scope are completed.
- [ ] Web game builds and core domain tests pass.
- [ ] Save validation and Match-3 cascade safety are integrated and tested.
- [ ] Backend dependencies install reproducibly; audit, typecheck, tests, and build pass.
- [ ] The save/account model required by the standalone web release is implemented and tested; local-only persistence is used only if explicitly accepted for the release scope.
- [ ] Any backend endpoints used by the web game enforce authorization and validate state-changing commands server-side.
- [ ] The standalone web game is deployed to a stable public URL and passes browser smoke tests.
- [ ] The selected launch surface is configured and smoke-tested: standalone landing/entry flow, Telegram Main Mini App/bot launch flow, or both, according to the agreed release package.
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
