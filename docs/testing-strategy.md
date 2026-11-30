# Testing strategy

Ceremony is currently a browser-only game with local device persistence. Test coverage is focused on deterministic domain rules and the web client's build/type safety. No Telegram, Serverless, hosted API or database integration tests are part of this target.

## Domain tests

Keep deterministic tests in `tests/domain/` and `src/game/`:

- garden starts from explicit seed and bed data; planting consumes one seed; watering is one-time; harvest is readiness-gated;
- basket accepts only valid stages/quantities and transforms stock atomically;
- workbench follows the configured route and rejects wrong/locked stations;
- recipe identity is canonical and distinguishes hot/cold variants;
- orders select only discovered recipe keys, do not replace an active order, and validate delivery;
- Match-3 preserves the 8 × 7, horizontal-swap, rollback, cascade/refill and reshuffle rules;
- economy and progression helpers validate inputs and preserve their documented limits.

Use injectable clocks and random sources where supported. Do not add fixtures that appear to approve unresolved balance or content values.

## Web client checks

Run `npm run typecheck`, `npm test`, and `npm run build`. Inspect the responsive game shell at iPhone portrait width for safe-area spacing, readable controls and fixed bottom navigation. Check that browser reload retains local preview progress and that empty/corrupt local storage does not prevent the game from opening.

## Product boundaries

The browser save is local convenience, not online identity, cross-device synchronization or a trusted economy. Do not test or document server endpoints, Telegram launch validation, bot delivery, hosted functions, database migrations or online multiplayer as implemented in this branch.
