# Match-3 rules specification

This document records established Ceremony Match-3 behavior. It does not invent scoring, reward, special-piece, blocker, or booster mechanics.

## Board

- Dimensions are 8 columns by 7 rows.
- The board model is authoritative; the Widget is a presentation and input surface.
- A generated starting board contains no accidental matches and has at least one legal horizontal neighbouring swap.
- If no legal move exists after resolution, reshuffle without consuming a move.
- Randomness must be injectable so tests are deterministic.

## Input

Only a horizontal swap between neighbouring cells is valid. Cross-row, non-adjacent, malformed, and out-of-range swaps are rejected without changing state. A swap that creates no match is reverted and consumes no move. The client submits an intent and expected session/board version; it does not submit trusted score or rewards.

## Match detection and resolution

Detect runs of three or more pieces horizontally and vertically, including overlapping runs. Resolve cascades, gravity, and refill deterministically for a given board and random sequence. After resolution, check for legal horizontal moves and reshuffle if none remain.

The precise simultaneous-match removal policy, refill ordering, and random draw contract must be fixed by engine implementation and tests before being treated as final design.

## Run lifecycle

A run continues while moves remain; moves never become negative; a finished run rejects further swaps. A new run may start after the previous run ends. The current design specifies one active Match-3 run per player. Reopening /play resumes the existing run rather than resetting it.

## Locations

- Meadow: flowers and herbs; unlocks after the first completed order.
- Forest: berries and forest plants; unlocks at level 10.
- Plantation: fruits and citrus; unlocks at level 20; available fruit set changes daily.

Piece catalogues, spawn weights, drop quantities, and score-to-reward conversion are unresolved.

## Server authority

The backend validates ownership, active run, expected version, coordinates, swap legality, remaining moves, and resulting state. Score and rewards are calculated by trusted game logic. The Widget sends compact intents through Telegram's Widget request flow; it does not call the backend directly. Stale versions are rejected and the client is synchronized from canonical state. Duplicate/replayed requests cannot grant a second move or reward.

## Required tests

1. Board dimensions are exactly 8 × 7.
2. Initial board has no matches and at least one legal move.
3. Invalid, cross-row, non-adjacent, and out-of-range swaps leave state unchanged.
4. A no-match swap is reverted and consumes no move.
5. Horizontal, vertical, and overlapping runs of length 3+ are detected.
6. Cascades, gravity, and refill are deterministic under a fixed random source.
7. Moves never become negative; completed runs reject new moves.
8. Client-supplied score, reward, board, or player identity is never trusted.
9. Concurrent actions cannot both commit against the same expected version.
10. Replayed requests cannot duplicate a move or reward.
11. Reshuffle consumes no move.
12. Reopening restores persisted board and move count.

## Explicitly unspecified

No special pieces, boosters, blockers, obstacles, level goals, undo, hints, time limit, or alternate mode is specified. Do not add generic Match-3 conventions without a design decision. Starting moves, scoring, reward conversion, spawn weights, and exact resolution tie-breaking remain open.
