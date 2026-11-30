# Ceremony Release Plan — 2026-12-14

**Updated:** 2026-11-30  
**Target date:** 2026-12-14  
**Planning mode:** Deadline-driven; standalone web release first

## Release objective

The 2026-12-14 deliverable is a complete, usable **standalone web game** that opens from a normal browser URL. The game must not depend on Telegram being ready.

Telegram Mini App is an optional distribution surface: it can later load the exact same web client inside Telegram's WebView, with the bot acting only as a launch entry point. Do not build a second client, separate bot gameplay, or Telegram-only game logic. If Telegram integration is not ready by the target date, ship the web game and defer Telegram.

A marketing landing page is useful for presenting the game but is not a prerequisite for the game itself. For the initial release, a polished entry screen or direct game URL is enough. A fuller landing site is a separate, deferrable task.

The target is not to merge every open PR. The target is to assemble, deploy, and verify one coherent web game with the visual and gameplay quality required by the project.

## Work sequence

### 30 Nov – 2 Dec: Establish the web release line

- [ ] Finish reviewing the full diffs and CI evidence for PRs #1–#10.
- [ ] Reconcile the branch graph and file-level overlaps.
- [ ] Select the coherent game implementation line and integrate client hardening changes from #7 and #8 after review.
- [ ] Review #10 against the actual owner UI kit and asset references.
- [ ] Decide whether #5's raster scene replacement is acceptable or must be revised to preserve modular environment composition.
- [ ] Inspect the actual runtime and server requirements before choosing deployment: owner's existing server versus a managed static/edge host such as Cloudflare.
- [ ] Define the standalone web release's save/account expectations. Do not make Telegram identity a prerequisite; do not assume local-only saves are acceptable without checking the intended player experience.
- [ ] Produce a single release-line CI baseline.

**Exit condition:** one identified branch contains the intended game client, approved visual direction, a documented persistence approach, and passing client checks.

### 3 – 5 Dec: Complete the web game's required services

- [ ] Fix backend dependency installation only if the selected web release architecture requires the backend; lock the dependency graph reproducibly.
- [ ] Implement the persistence/account/session scope required for the standalone browser release.
- [ ] Add database schema and migrations only for data the selected release actually needs.
- [ ] Ensure state-changing game commands validate inputs and cannot trust client-supplied rewards, balances, unlocks, or progression.
- [ ] Add focused tests for save/load, authorization where applicable, malformed payloads, concurrent updates, and database failure behavior.
- [ ] If the game can ship safely without online accounts, document the accepted save behavior and its limitations rather than building unnecessary account infrastructure under deadline.

**Exit condition:** the standalone game can reliably preserve the release-approved player state, with server-side validation wherever server-owned state exists.

### 6 – 9 Dec: Game integration and deployment

- [ ] Connect game flows to the selected persistence model.
- [ ] Integrate the approved visual assets and location composition without breaking gameplay readability.
- [ ] Ensure the standalone browser path works independently of Telegram.
- [ ] Add safe loading, offline/error, retry, and recovery states appropriate to the chosen architecture.
- [ ] Configure the selected hosting target and deploy a staging build to a stable URL.
- [ ] Verify asset paths, client-side routing/fallbacks, environment configuration, caching, HTTPS, and any required API/CORS configuration.
- [ ] Run end-to-end gameplay and persistence checks on the deployed staging URL.

**Exit condition:** the complete web game is accessible at a stable staging URL and its core gameplay and save flows work in a normal browser.

### 10 – 12 Dec: Hardening and release candidate

- [ ] Run full web and required backend CI from the release branch.
- [ ] Run dependency/security audits and a focused threat-model/security review.
- [ ] Test corrupted/old saves, refresh/reopen behavior, retries, concurrent updates, and unauthorized state changes as applicable.
- [ ] Review mobile touch targets, responsive desktop layout, reduced motion, accessibility basics, and visual consistency.
- [ ] Verify production environment variables, secrets, database backup/restore if persistent server data is used, health checks, logging, and rollback steps.
- [ ] Test the deployed game on representative mobile and desktop browsers.
- [ ] Fix release blockers; freeze nonessential scope.

**Exit condition:** release candidate passes automated checks and documented browser smoke tests; no unresolved critical/high security or data-loss issues.

### 13 Dec: Release rehearsal

- [ ] Deploy the release candidate to the production-like environment.
- [ ] Exercise deployment and rollback procedure.
- [ ] Run browser smoke tests using release configuration and the final public URL.
- [ ] Verify monitoring and backup recovery where applicable.
- [ ] Freeze scope except for release blockers.

### 14 Dec: Web release target

- [ ] Deploy the approved standalone web game.
- [ ] Run post-deploy health and gameplay smoke tests.
- [ ] Confirm the public URL works on mobile and desktop browsers.
- [ ] Record release commit, build identifiers, known limitations, and rollback reference.

## Deferred work: Telegram and presentation site

These are explicitly outside the critical path for the 2026-12-14 web release unless the web release is already complete and stable.

- [ ] Telegram Mini App: load the same deployed web client in Telegram's WebView.
- [ ] Telegram bot: configure only the launch/deep-link entry point.
- [ ] Telegram identity: add secure Telegram initData verification only when Telegram sign-in is implemented.
- [ ] Telegram viewport/safe-area and real-client smoke tests.
- [ ] Full landing/marketing website with game presentation, screenshots, feature description, and launch CTA.

Telegram work must reuse the same game client and must not fork gameplay, progression, saves, or economy.

## Priority policy

**P0 — web release blockers:** broken core game loop, failing build/tests, data loss or unsafe persistence, exploitable state changes, broken deployed URL, production secrets/configuration failures, critical visual or usability defects.

**P1 — release quality:** visual coherence, owner-authored assets, mobile/desktop usability, error recovery, performance, accessibility basics, backup/restore evidence where applicable.

**P2 — deferred:** Telegram Mini App and bot launch integration, full marketing landing page, nonessential content breadth, additional decorative assets, optional polish that does not affect usability or product identity.

Do not demote a project-defining requirement merely to make the schedule look achievable. If a P0 item cannot be completed by its planned exit date, raise it immediately and re-plan scope transparently.

## Daily operating rhythm

- Start from the latest docs/PROJECT_STATUS.md, not conversational recollection.
- Work in small, reviewable changes on the release branch or short-lived branches based on it.
- Run the narrow relevant tests after each change and full CI at integration points.
- Update PROJECT_STATUS.md after each meaningful merge/fix and keep this plan's checkboxes honest.
- Keep a short list of today's P0 blockers; do not parallelize changes that depend on unresolved contracts.
