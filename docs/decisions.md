# Ceremony decision log

This document separates agreed constraints from unresolved questions. Update it when a decision is approved or superseded.

## Agreed platform decisions

The current target is browser-only. The old Telegram-first assumptions are superseded for this branch.

| ID | Decision | Status |
|---|---|---|
| PLAT-01 | The primary game surface is a mobile-first website designed first for iPhone Safari; browser play does not require Telegram. | Agreed |
| PLAT-02 | The first playable preview may persist local-only progress on the device; it is not an authoritative online economy or cross-device save. | Agreed for prototype |
| PLAT-03 | The current prototype is browser-only and uses no API server, database service, Telegram runtime, or Serverless functions. | Agreed |
| PLAT-04 | Existing React + TypeScript + Vite and the documented domain modules are retained as implementation foundation. | Agreed |
| PLAT-05 | Online multiplayer/economy rewards require server validation; never trust client-supplied identity, score, balances, or rewards. | Agreed |
| PLAT-06 | Optional future account linking/server synchronization needs a separate decision and must not use a Serverless runtime. | Agreed |
| PLAT-07 | No production hosting/backend migration or Git commit/push is implied by the prototype work. | Agreed |

## Agreed gameplay decisions

| ID | Decision | Status |
|---|---|---|
| GAME-01 | Start with one garden bed and 10 green tea seeds. | Agreed |
| GAME-02 | One crop per bed; plant, water once, wait, harvest. | Agreed |
| GAME-03 | Harvested crops become ingredients and cannot be sold directly. | Agreed |
| GAME-04 | Meadow unlocks after first completed order; Forest at level 10; Plantation at level 20. | Agreed |
| GAME-05 | Match-3 board is 8 × 7; only horizontal neighbouring swaps. | Agreed in current specification/tests |
| GAME-06 | No-match swap is reverted and consumes no move. | Agreed in current specification/tests |
| GAME-07 | No legal horizontal move causes reshuffle without move cost. | Agreed |
| GAME-08 | One basket stores raw, processed, and finished items. | Agreed |
| GAME-09 | Processing routes are ingredient-specific. | Agreed |
| GAME-10 | Tea mixing is freeform: base + additional ingredients + hot/cold. | Agreed |
| GAME-11 | Recipe identity ignores order, processing route, and quality; hot/cold variants differ. | Agreed |
| GAME-12 | One active order; only discovered recipes; no deadline, skip, or replacement. | Agreed |
| GAME-13 | Finished tea can be sold directly for coins. | Agreed |
| GAME-14 | Daily shop has exactly three random items. | Agreed |
| GAME-15 | XP comes from completed orders and levels grant rewards. | Agreed; values TBD |

## Visual direction constraints

The supplied reference archive and notes are the primary visual source. Ceremony should be stylized, illustrated, readable, and art-directed, not photorealistic. Avoid a generic cozy/pastel/kawaii template or uniformly pink palette. Translate the natural Japanese garden atmosphere into game-ready forms. Location navigation uses wooden directional signposts with arrows. English is the primary UI language; Japanese is a secondary decorative layer and must be accurate. PuffPals is a graphics reference, not a target to copy. See [visual-direction.md](visual-direction.md).

## Implementation constraints

- The browser client uses `src/game/domain/` for shared game rules and local device persistence for the prototype.
- No Serverless function, hosted runtime, Telegram SDK, API server, or database service is included in the current target.
- Do not mistake local browser state for trusted online progression. Any future online economy must have a separately approved conventional backend and server-side validation.
- Keep temporary preview timings, shortcuts, move limits, yields, and reward values visibly labelled and isolated from domain algorithms.

## Open decisions

| ID | Question | Status |
|---|---|---|
| OPEN-01 | Which crops/items make up the 10 starting seeds? | Resolved: all 10 are green tea seeds. |
| OPEN-02 | What is the first tea recipe and order? | Resolved: hot green tea with no additional ingredients. |
| OPEN-03 | How many moves per Match-3 run? | Unresolved |
| OPEN-04 | How are score and matches converted into resource rewards? | Unresolved |
| OPEN-05 | What are location tile catalogues, spawn weights, and drop quantities? | Unresolved |
| OPEN-06 | What are crop growth durations and harvest yields? | Unresolved |
| OPEN-07 | What are processing durations? | Unresolved |
| OPEN-08 | What unlocks the refrigerator? | Unresolved |
| OPEN-09 | What is the order cooldown? | Unresolved |
| OPEN-10 | What is the tea sale valuation formula? | Unresolved |
| OPEN-11 | What are item and additional-bed prices? | Unresolved |
| OPEN-12 | What are XP thresholds and level rewards? | Unresolved |
| OPEN-13 | What are daily shop pools and selection weights? | Unresolved |

Unresolved questions remain open and are not approved by this document. Test fixtures and temporary prototype balance values must be clearly labelled and must not be mistaken for design decisions.
