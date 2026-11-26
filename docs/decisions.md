# Ceremony decision log

This document separates agreed constraints from unresolved questions. Update it when a decision is approved or superseded.

## Agreed platform decisions

| ID | Decision | Status |
|---|---|---|
| PLAT-01 | Bot messages, Telegram Widgets, and Mini App are complementary surfaces. | Agreed |
| PLAT-02 | Backend is self-hosted on the user's existing server. | Agreed |
| PLAT-03 | Telegram Serverless is excluded from target architecture. | Agreed |
| PLAT-04 | Telegram Widget has no direct internet connection and must not call backend or load remote assets. | Agreed |
| PLAT-05 | Mini App is a separate WebView and may call the self-hosted API using server-verified launch data. | Agreed |
| PLAT-06 | Telegram account is canonical identity; no separate Ceremony password/login. | Agreed |
| PLAT-07 | Backend owns rules, player state, progression, economy, persistence, and rewards. | Agreed |

## Agreed gameplay decisions

| ID | Decision | Status |
|---|---|---|
| GAME-01 | Start with one garden bed and 10 basic seeds. | Agreed |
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

The supplied reference archive and notes are the primary visual source. Ceremony should be stylized, illustrated, readable, and art-directed, not photorealistic. Avoid a generic cozy/pastel/kawaii template or uniformly pink palette. Translate the natural Japanese garden atmosphere into game-ready forms. Location navigation uses wooden directional signposts with arrows. English is the primary UI language; Japanese is a secondary decorative layer and must be accurate. PuffPals is a graphics reference, not a target to copy. See visual-direction.md.

## Implementation constraints

- Backend is the authority for transitions and rewards.
- Widget uses Telegram's Widget request/update lifecycle and has no direct network access.
- Mini App sends raw Telegram initData for server-side verification; never trust initDataUnsafe or a client-supplied Telegram ID.
- Mutations require ownership checks, validation, replay protection, and transaction or versioned concurrency control.
- Backend framework and database must fit the user's existing server; do not assume a stack from the old prototype.
- Bot, Widget, and Mini App actions use the same domain services.

## Open decisions

| ID | Question | Status |
|---|---|---|
| OPEN-01 | Which crops/items make up the 10 starting seeds? | Unresolved |
| OPEN-02 | What is the first tea recipe and order? | Unresolved |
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

No proposals are approved by this document. Test fixtures may use clearly labelled temporary values but must not be mistaken for design decisions.
