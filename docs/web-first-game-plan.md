# Ceremony Web-First Game Plan

## Product direction

Ceremony is a mobile-first web game designed for iPhone Safari. The website is the complete primary game client; a native App Store build is outside this first playable iteration. The game can be opened as a normal webpage without a Telegram client or sign-in. At this prototype stage it is a browser-only application with a local device save. It does not require or use any backend, Telegram runtime, hosted function, Serverless product, or database service.

The site at https://web-kitchen.lovable.app is a functional-flow reference only: garden/workshop navigation, a readable interactive garden grid, visible inventory and compact mobile navigation. Do not copy its assets, title, bento theme, wallpaper or unapproved mechanics such as accelerated watering, fertilizer, locked paid plots or starting coin values. Ceremony's supplied `teagardenceremony.zip`, its `note.txt`, and `docs/visual-direction.md` govern art direction: illustrated game-world environments, coherent crafted objects, legible modular blocks, natural plant silhouettes, wooden directional signposts and accurate English/Japanese accents. Do not ship archive images as assets unless their rights are separately cleared.

## Preserve the game specification

The core loop remains: grow garden ingredients; gather additional ingredients in Match-3 locations; process ingredients; freely mix hot/cold tea; automatically record discovered recipes; fulfil orders or sell finished tea; gain XP/coins and unlock progression. Starting state is one planting bed, ten green tea seeds, basic workshop stations and the first hot-green-tea order. The first order is completed before Meadow unlocks. Forest unlocks at level 10; Plantation at level 20. Match-3 remains 8×7, accepts horizontal neighbouring swaps only, reverts no-match swaps without consuming a move, resolves cascades/gravity/refill and reshuffles without a move if no legal horizontal swap remains. Garden, basket, processing, recipe identity, orders, shop, economy and progression keep their documented domain rules.

Do not turn open design questions into production decisions. Crop/processing durations, Match-3 move count and rewards, tile/resource catalogues, shop pools, item values, XP thresholds, order cooldown, refrigerator unlock and detailed screen layouts remain open. Any temporary value needed for a playable local preview must be isolated in a named preview configuration, visibly disclosed in the UI, replaceable without changing domain algorithms, and never described as approved balance.

## Implementation approach

Continue the existing React + TypeScript + Vite application in this isolated worktree. Reuse platform-independent scripts from the previous codebase by placing the game rules under `src/game/domain/`; do not import application code from legacy Telegram/Serverless directories. The web client is self-contained and uses local browser storage only for its current preview. There is no server to deploy or configure in this phase, and no Serverless wrapper is an accepted target.

The game shell covers Homebase, Workshop/shared basket, Match-3 location scenes after their unlock, recipe collection, orders, shop and progression. Build mobile-first with touch-friendly controls, accessible labels, safe-area insets, responsive layouts and reduced-motion behavior. Do not load Telegram SDKs. PWA/Home Screen support can be added with original Ceremony artwork and a manifest; it does not change the browser-only architecture.

## Main project areas

- `src/App.tsx` and `src/styles.css`: responsive game shell and themed screen components.
- `src/game/domain/`: pure reusable domain modules (garden, basket, workbench, recipes, orders, Match-3, economy and progression), with no network or platform dependency.
- `tests/domain/` and `src/game/match3.test.ts`: unit coverage of reusable game rules.
- `docs/game-design/`: authoritative gameplay design and open-decision log.
- Legacy platform/runtime code is not part of this web-game branch's active application.

## Build order

1. Browser-only game shell and local preview save, respecting iPhone safe areas and touch input.
2. Homebase's single initial bed and the seed → plant → water once → wait → harvest cycle.
3. Starting workshop/basket, ingredient-specific processing, freeform hot/cold mixing, recipe discovery and the first hot green tea order. Where processing decisions are still open, any prototype shortcut is clearly labelled.
4. Order completion, disclosed preview rewards, recipe book and Meadow unlock.
5. Meadow Match-3 scene using the existing 8×7 engine and horizontal-only interaction; isolate temporary move/reward settings until approved.
6. Implement remaining systems from the written specification without inventing permanent catalogues or balance; ask the owner only when an unresolved decision blocks the next feature.

## Delivery boundary

The next iteration is a working iPhone-oriented browser game prototype in this new branch, not a production release, not a native App Store binary, not an online service, and not a deployed backend migration. Do not commit, push or deploy without the owner's direction. Validate build, unit tests and mobile viewport behavior; verify real iPhone Safari/Add to Home Screen later on device. Preserve `/home/ubuntu/ceremony-playable` and other existing worktrees unchanged.

## Reference observation

`web-kitchen.lovable.app` was reviewed on 2026-11-26. It shows a compact garden-first screen, four visible planting plots plus locked expansion cells, fixed bottom navigation and a bright repetitive wave-pattern backdrop. Borrow straightforward location access and explicit action hints, but use Ceremony's own references and game specification instead of its visual system, labels or unrelated game mechanics.


## Online-service transition (2026-11-27)

The original delivery boundary above describes the local-only preview. The next phase now includes a separately deployed, self-hosted HTTP API and PostgreSQL service, documented in [online-backend-foundation.md](online-backend-foundation.md). This does not change the product boundary: the browser is the game client, and Telegram/Serverless are excluded. Do not expose player mutations or claim cross-device saves until authentication, server-authoritative game commands and database migrations are implemented.
