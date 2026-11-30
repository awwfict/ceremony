# Ceremony Game Systems

This guide describes how the current browser-only client connects the gameplay systems. Detailed constraints remain in the individual game-design documents linked from the README.

## Core loop

Homebase grows tea and other crops. The player gathers additional ingredients in unlocked Match-3 locations, processes ingredients through their configured routes, freely mixes hot or cold tea, discovers recipes, fulfils one active order or sells finished tea, and gradually unlocks content through progression.

## Browser architecture

`src/App.tsx` is the game shell. It calls platform-independent rules under `src/game/domain/` and stores prototype progress locally on the device. No Serverless function, hosted backend, Telegram SDK, remote database or API service is part of the current target. Local browser data is not an authoritative online account or cross-device save.

## Domain responsibilities

- **Garden:** initial bed/seed inventory, planting, one-time watering, configured readiness, harvest. Crops enter the shared basket and cannot be sold directly.
- **Match-3:** 8 × 7 board, horizontal adjacent swaps, match detection, no-match rollback, cascades, gravity, refill and no-move reshuffle.
- **Basket:** one inventory for raw ingredients, processed ingredients and finished tea.
- **Workbench:** ingredient-specific processing routes. Route choices and durations remain open unless explicitly configured.
- **Recipes:** base + order-independent additional ingredient multiset + hot/cold type; processing path and ingredient quality do not alter identity.
- **Orders:** one active order; order selection is restricted to discovered recipe keys; delivery checks the requested recipe.
- **Economy and progression:** finished-tea sales and location gates are reusable rules; all open prices, XP curves and rewards remain unconfigured.

## Unlocks and starting state

The player starts with one planting bed and 10 green tea seeds. The first order is hot green tea without additions and must be completed before Meadow opens. Forest unlocks at level 10; Plantation unlocks at level 20. Match-3 moves, catalogue, scoring and resource conversion are still design questions.

## Preview-only parameters

The application may use isolated, visibly disclosed preview values to let a local cycle be played. These are not production balance. They must not be embedded into the reusable rule modules as approved choices. See [the decision log](decisions.md) for unresolved values.
