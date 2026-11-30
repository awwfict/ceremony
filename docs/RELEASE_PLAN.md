# Ceremony Release Plan — 2026-12-14

**Updated:** 2026-11-30  
**Target date:** 2026-12-14  
**Planning mode:** Deadline-driven; standalone web release first

## Release objective

The 2026-12-14 deliverable is a complete, usable **standalone web game** that opens from a normal browser URL. The game must not depend on Telegram being ready.

The current product architecture documents define the first release as a browser-only React/Vite game with a local device save, no sign-in, no API server, and no database. Preserve this scope unless the owner explicitly changes it. Deploying the static web client is not the same as building an application backend.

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
- [ ] Inspect the built app's requirements and choose static hosting: owner's existing server or a managed static/edge host such as Cloudflare.
- [ ] Verify the documented local-save behavior and ensure it survives refresh/reopen without corrupting player progress.
- [ ] Produce a single release-line CI baseline.

**Exit condition:** one identified branch contains the intended game client, approved visual direction, tested local-save behavior, and passing client checks.

### 3 – 5 Dec: Complete the browser game

- [ ] Fix any client dependency or build issues and keep the lockfile reproducible.
- [ ] Complete the required gameplay systems from the written design: garden, Match-3, workshop, ingredient processing, tea mixing, recipe discovery, orders, shop, collection, progression and economy.
- [ ] Integrate the approved visual assets and location composition without breaking gameplay readability.
- [ ] Keep unresolved design/balance values isolated as preview configuration and clearly disclosed; do not silently present guesses as approved production balance.
- [ ] Add or strengthen tests for core domain rules, save restoration, malformed/old saves, and pathological Match-3 states.
- [ ] Do not add accounts, online synchronization, a database, Telegram auth, or a backend unless the owner changes the documented browser-only release scope.

**Exit condition:** the complete documented core loop works in the browser, local progress is restored safely, and client checks pass.

### 6 – 9 Dec: Static deployment

- [ ] Configure the selected hosting target for the Vite production build.
- [ ] Deploy a staging build to a stable URL.
- [ ] Verify asset paths, client-side routing/fallbacks, environment configuration, caching, compression, and HTTPS.
- [ ] Verify that the deployed app works without Telegram, sign-in, or a server API.
- [ ] Run end-to-end gameplay and refresh/reopen checks on the deployed staging URL.
- [ ] Test mobile-first layout on iPhone Safari and representative desktop browsers.

**Exit condition:** the complete web game is accessible at a stable staging URL and core gameplay works in a normal browser.

### 10 – 12 Dec: Hardening and release candidate

- [ ] Run full web CI from the release branch: dependency audit, typecheck, unit tests, and production build.
- [ ] Review client-side data handling and local-save validation; do not treat local browser data as secure or cross-device account storage.
- [ ] Review mobile touch targets, responsive desktop layout, reduced motion, accessibility basics, performance, and visual consistency.
- [ ] Verify static hosting configuration, HTTPS, cache behavior, asset paths, client-side routing fallback, and deployment/rollback steps.
- [ ] Test the deployed game on representative mobile and desktop browsers.
- [ ] Fix release blockers; freeze nonessential scope.

**Exit condition:** release candidate passes automated checks and documented browser smoke tests; no unresolved critical gameplay, data-loss, or deployment issues.

### 13 Dec: Release rehearsal

- [ ] Deploy the release candidate to the production-like environment.
- [ ] Exercise deployment and rollback procedure.
- [ ] Run browser smoke tests using release configuration and the final public URL.
- [ ] Verify the local save survives refresh and reopening the app.
- [ ] Freeze scope except for release blockers.

### 14 Dec: Web release target

- [ ] Deploy the approved standalone web game.
- [ ] Run post-deploy availability and gameplay smoke tests.
- [ ] Confirm the public URL works on mobile and desktop browsers.
- [ ] Record release commit, build identifiers, known limitations, and rollback reference.

## Deferred work: Telegram and presentation site

These are explicitly outside the critical path for the 2026-12-14 web release unless the web release is already complete and stable.

- [ ] Telegram Mini App: load the same deployed web client in Telegram's WebView.
- [ ] Telegram bot: configure only the launch/deep-link entry point.
- [ ] Telegram identity: add secure Telegram initData verification only if Telegram sign-in is later chosen.
- [ ] Telegram viewport/safe-area and real-client smoke tests.
- [ ] Full landing/marketing website with game presentation, screenshots, feature description, and launch CTA.
- [ ] Online accounts and cross-device cloud saves, if later approved as a separate product capability.

Telegram work must reuse the same game client and must not fork gameplay, progression, saves, or economy.

## Priority policy

**P0 — web release blockers:** broken core game loop, failing build/tests, corrupted or lost local saves, broken deployed URL, critical mobile usability defects, missing required game systems, or serious visual defects that undermine the project's identity.

**P1 — release quality:** visual coherence, owner-authored assets, mobile/desktop usability, error recovery, performance, accessibility basics, robust local-save restoration.

**P2 — deferred:** Telegram Mini App and bot launch integration, full marketing landing page, online accounts/cloud synchronization, nonessential content breadth, additional decorative assets, optional polish that does not affect usability or product identity.

Do not demote a project-defining requirement merely to make the schedule look achievable. If a P0 item cannot be completed by its planned exit date, raise it immediately and re-plan scope transparently.

## Daily operating rhythm

- Start from the latest docs/PROJECT_STATUS.md, not conversational recollection.
- Work in small, reviewable changes on the release branch or short-lived branches based on it.
- Run the narrow relevant tests after each change and full CI at integration points.
- Update PROJECT_STATUS.md after each meaningful merge/fix and keep this plan's checkboxes honest.
- Keep a short list of today's P0 blockers; do not parallelize changes that depend on unresolved contracts.
