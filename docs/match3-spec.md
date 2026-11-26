# Ceremony Match-3 Rules

This document records established Match-3 behavior. It does not invent scoring, resource rewards, special-piece, blocker, or booster mechanics.

## Board and input

The board is exactly 8 columns × 7 rows. Only a horizontal swap between neighbouring cells is valid; cross-row, non-adjacent, malformed and out-of-range swaps leave the board and move count unchanged. A valid swap that creates no match is reverted and consumes no move.

A starting board has no accidental matches and at least one legal horizontal move. Randomness is injectable for deterministic tests. Detect horizontal and vertical runs of three or more, including overlaps; resolve matches through cascades, gravity and refill. If no legal horizontal move remains after resolution, reshuffle the board without consuming a move.

## Run lifecycle

A run continues while moves remain; moves never become negative and a finished run rejects additional swaps. The player may start a new run after a previous run ends. The exact move count per run is still undecided; a preview configuration must label any value as temporary.

The current game is browser-only and stores preview progress on the device. There is no Serverless handler, Telegram Widget flow, remote session authority or online score/reward submission. The client calls the shared game engine in `src/game/domain/match3.js`; it does not maintain a second implementation.

## Location unlocks

- Meadow: flowers and herbs; unlocks after the first completed order.
- Forest: berries and forest plants; unlocks at level 10.
- Plantation: fruits and citrus; unlocks at level 20; available fruit set changes daily.

Tile catalogues, spawn weights, drop quantities, score rules and score-to-reward conversion remain unresolved and must not be invented as permanent rules.

## Required rule coverage

1. Board dimensions are exactly 8 × 7.
2. Initial board has no matches and at least one legal move.
3. Invalid, cross-row, non-adjacent and out-of-range swaps leave state unchanged.
4. A no-match swap is reverted and consumes no move.
5. Horizontal, vertical and overlapping runs of length 3+ are detected.
6. Cascades, gravity and refill are deterministic under a fixed random source.
7. Moves never become negative; completed runs reject new moves.
8. Reshuffle consumes no move.

## Explicitly unspecified

No special pieces, boosters, blockers, obstacles, level goals, undo, hints, time limit or alternate mode is specified. Starting moves, scoring, reward conversion, spawn weights and exact resolution tie-breaking remain open.
