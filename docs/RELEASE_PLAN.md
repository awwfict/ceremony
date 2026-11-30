# Ceremony Release Plan — 2026-12-14

**Created:** 2026-11-30  
**Target date:** 2026-12-14  
**Planning mode:** Deadline-driven, evidence-based

## Release objective

Prepare one coherent, secure game release. Ceremony is the web game; the Telegram Mini App is that exact same web game running inside Telegram's WebView. The bot is only the entry/launch mechanism. Do not build a second client, separate bot gameplay, or parallel bot feature set. The standalone browser and Telegram-embedded game use the same self-hosted backend and persistent player account.

The target is not to merge every open PR. The target is to assemble and verify the smallest complete product architecture that meets the accepted requirements without silently dropping the game's defining visual or gameplay requirements.

## Work sequence

### 30 Nov – 2 Dec: Establish the release line

- [ ] Finish reviewing the full diffs and CI evidence for PRs #1–#10.
- [ ] Reconcile the branch graph and file-level overlaps.
- [ ] Integrate the accepted architecture decision from PR #9 into the selected game line.
- [ ] Integrate the client hardening changes from #7 and #8 after review.
- [ ] Review #10 against the actual owner UI kit and asset references.
- [ ] Decide whether #5's raster scene replacement is acceptable or must be revised to preserve modular environment composition.
- [ ] Produce a single release-line CI baseline.

**Exit condition:** one identified branch contains the intended game client, accepted architecture, visual direction, and passing client checks.

### 3 – 5 Dec: Backend and account foundation

- [ ] Fix backend dependency installation and lock the dependency graph reproducibly.
- [ ] Define the player/account identity model and session lifecycle for standalone Web and Telegram.
- [ ] Implement server-side Telegram `initData` verification using raw signed data and current official Telegram documentation.
- [ ] Add database schema and migrations for accounts, linked identities, and versioned player saves.
- [ ] Add authenticated player/session endpoints and server-authoritative save/load boundaries.
- [ ] Add backend tests for authentication, invalid signatures, expiry/replay policy, authorization, malformed payloads, and database failure behavior.

**Exit condition:** a player can authenticate through the supported entry paths and load the same server-owned account/save without trusting browser state.

### 6 – 9 Dec: Game integration and Telegram embedding

- [ ] Connect game commands to authoritative backend state; do not accept client-supplied rewards, balances, unlocks, or Match-3 outcomes as truth.
- [ ] Add only the minimal Telegram integration: bot launch configuration and WebView initialization for the existing web game.
- [ ] Ensure the standalone browser path works independently and does not require Telegram.
- [ ] Add safe loading, offline/error, retry, and session-expiry states.
- [ ] Integrate the approved visual assets and location composition without breaking gameplay readability.
- [ ] Verify the exact same game client and account progression work in a standalone browser and embedded Telegram WebView.

**Exit condition:** end-to-end account and gameplay flows work on both surfaces against the same backend.

### 10 – 12 Dec: Hardening and release candidate

- [ ] Run full web and backend CI from the release branch.
- [ ] Run dependency/security audits and a focused threat-model/security review.
- [ ] Test corrupted/old saves, concurrent updates, retries, expired sessions, and unauthorized state changes.
- [ ] Review mobile safe areas, touch targets, responsive desktop layout, reduced motion, and visual consistency.
- [ ] Test opening the existing web game through the bot in Telegram and verify WebView sizing, safe areas, input, and authentication on a real Telegram client.
- [ ] Verify production environment variables, database backup/restore, health checks, logging, rate limits, and rollback steps.

**Exit condition:** release candidate passes automated checks and documented manual smoke tests; no unresolved critical/high security or data-loss issues.

### 13 Dec: Release rehearsal

- [ ] Deploy to staging or the production-like environment.
- [ ] Exercise migration and rollback procedure.
- [ ] Run browser and Telegram smoke tests using release configuration.
- [ ] Verify monitoring and backup recovery.
- [ ] Freeze scope except for release blockers.

### 14 Dec: Release target

- [ ] Deploy the approved release.
- [ ] Run post-deploy health and gameplay smoke tests.
- [ ] Confirm account continuity between standalone Web and the same game opened inside Telegram.
- [ ] Record release commit, build identifiers, known limitations, and rollback reference.

## Priority policy

**P0 — release blockers:** account security, authoritative backend state, data integrity, Telegram launch/auth, broken core loop, failing build/tests, production configuration or deployment safety.

**P1 — release quality:** visual coherence, owner-authored assets, mobile/desktop usability, error recovery, performance, accessibility, backup/restore evidence.

**P2 — post-release candidates:** nonessential content breadth, additional decorative assets, balance tuning that is not needed to validate the core loop, optional polish that does not affect usability or product identity.

Do not demote a project-defining requirement merely to make the schedule look achievable. If a P0 item cannot be completed by its planned exit date, raise it immediately and re-plan scope transparently.

## Daily operating rhythm

- Start from the latest `docs/PROJECT_STATUS.md`, not conversational recollection.
- Work in small, reviewable changes on the release branch or short-lived branches based on it.
- Run the narrow relevant tests after each change and full CI at integration points.
- Update `PROJECT_STATUS.md` after each meaningful merge/fix and keep this plan's checkboxes honest.
- Keep a short list of today's P0 blockers; do not parallelize changes that depend on unresolved contracts.
