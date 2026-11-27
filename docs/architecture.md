# Web-game architecture

## Current runtime: browser-only

Ceremony is a mobile-first React + TypeScript + Vite game for iPhone Safari. The current playable application runs entirely in the browser; it needs no Telegram WebApp SDK, Telegram Bot, webhook, hosted function, API server, database service or Serverless runtime. Progress is stored locally on the device and is explicitly not presented as cross-device or account-backed persistence.

No Serverless product is part of this target. Do not deploy or configure `tgcloud`, cloud functions, or serverless handlers for the website. In this branch the legacy Telegram/Serverless runtime and adapters have been removed; the independent source branch remains unchanged. A conventional backend or optional Telegram account-linking adapter would require a separate product decision and architecture review, not be silently added to this prototype.

## Application layers

- `src/App.tsx`: responsive game shell and browser-facing screens.
- `src/game/domain/`: platform-independent game rules reused from the existing codebase: garden lifecycle, shared basket, ingredient processing, recipes, orders, progression, economy and Match-3.
- `src/game/match3.ts`: typed export for the same shared Match-3 implementation used by its tests.
- `src/styles.css`: game art language and responsive interface, including iOS safe-area handling and reduced-motion support.
- `docs/game-design/`: product requirements and open balance/catalogue questions; this design remains authoritative over implementation guesses.

Browser storage is a convenience for the single-device preview only. A future conventional online service, if ever approved, must validate any shared account progress, economy, unlocks and rewards server-side. Do not treat data in localStorage, browser-supplied IDs, scores or balances as trusted online state.

## Game rules retained

The starting player has one garden bed and 10 green tea seeds. The crop cycle is plant → water once → wait → harvest; harvested crops enter the shared basket as ingredients and are not sold directly. Starting with a single order for hot green tea without additions, the player must complete that order before Meadow unlocks. Forest is gated at level 10; Plantation at level 20.

The Match-3 engine is 8×7 and permits only horizontal neighbouring swaps. A swap that produces no match reverts and consumes no move. Matches resolve with cascades, gravity and refill; a board without a legal horizontal move is reshuffled without consuming a move. The web client calls the common domain engine rather than duplicating these rules.

## Platform constraints

The browser is the default entry point and guest play works without sign-in. Telegram is not loaded as an SDK and is not needed to play. The current preview is not a native iOS App Store app and is not hosted online by this branch. A PWA/Home Screen installation flow can be added after original icon artwork is prepared. No commit, push or deployment is performed without the owner's direction.

## Explicitly unresolved

The exact green tea processing steps, crop and processing timings, Match-3 move count/reward rules/tile roster, order cooldown, prices, XP curve/rewards, shop pools and refrigerator unlock condition remain open in the design documents. Prototype-only settings must be visibly disclosed and kept separate from the rule modules. Their presence does not constitute approved production balance.


## Online backend transition (2026-11-27)

The browser-only/local-save description above documents the original web preview and is superseded for the next development phase by [the self-hosted backend foundation](online-backend-foundation.md). The browser remains the primary client, but a separate Node.js API and PostgreSQL service are now being introduced. Telegram and Serverless remain excluded. The API is not yet connected to player accounts or game state; local preview storage remains in place until that integration is implemented and tested.
