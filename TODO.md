# Ceremony Web-First Deliverables

Items remain open until implemented in this branch and supported by build/test evidence.

## 1. iPhone-first web-game shell

- Ceremony is a complete game experience in the browser and does not require Telegram to open or play.
- The web client uses the existing React, TypeScript and Vite foundation.
- The layout supports iPhone portrait touch use, safe-area insets and reduced-motion preferences.
- Navigation exposes Homebase, Workshop, locations, orders, shop and recipe collection without copying web-kitchen's unrelated systems or assets.
- The game opens and plays without Telegram; no Telegram SDK is loaded by this branch.
- An Add to Home Screen / PWA experience is provided after original brand icons are prepared.

## 2. Homebase and garden cycle

- A new player starts with one planting bed and 10 green tea seeds.
- One bed grows one crop at a time.
- The planting flow selects an available unlocked seed, plants it, allows watering once, waits until its configured readiness time, and then allows harvesting.
- Readiness and seed consumption use the existing garden domain functions; harvested crops become ingredients and cannot be sold directly.
- Any preview-only crop duration is isolated in a clearly labelled temporary configuration and is not recorded as approved balance.

## 3. Workshop, basket, recipes and first order

- One shared basket represents raw ingredients, processed ingredients and finished tea.
- Basic washing and drying/fermentation stations are available from the start; processing routes are ingredient-specific.
- Tea mixing is freeform: choose a base, zero or more additional ingredients, and hot or cold; hot/cold variants are distinct recipe identities.
- New recipe combinations are recorded automatically and processing method does not change recipe identity.
- The first active order is hot green tea with no additional ingredients; one active order is supported, it cannot be replaced or skipped, has no deadline, and is completed only by submitting matching tea.
- Completing the first order unlocks Meadow. Any temporary preview reward/cooldown values are isolated, disclosed and not treated as approved balance.

## 4. Match-3 locations and play

- Meadow provides flowers and herbs and unlocks only after the first completed order; Forest provides berries/wild plants and unlocks at level 10; Plantation provides fruits/citrus and unlocks at level 20.
- Match-3 uses the existing 8-column × 7-row engine and accepts horizontal neighbouring swaps only.
- A no-match swap reverts and costs no move. Matches resolve with cascades, gravity and refill. A board without a legal horizontal move is reshuffled without consuming a move.
- Runs end when configured moves are used; a new run may then start. Starting moves, tile roster, score rules and score-to-resource conversion remain unapproved until explicitly configured.
- Preview-only values are visibly marked and replaceable; the UI never describes them as final balance.

## 5. Remaining specified systems

- The shared basket, ingredient-specific processing, hot/cold freeform tea preparation, recipe collection, orders, direct finished-tea sales, daily shop, coins, XP, levels and level rewards are implemented according to existing game-design documents.
- The daily shop contains exactly three random items; categories are selected randomly, purchased with coins, and previously purchased items may appear again.
- Direct tea sales consume finished tea and grant coins; crops are not sold directly; Match-3 ingredients cannot be bought with coins.
- Progression unlocks Meadow after the first order, Forest at level 10 and Plantation at level 20.
- Do not invent open catalogues, prices, reward quantities, durations, cooldowns, XP thresholds, level rewards or refrigerator unlock conditions as permanent rules.

## 6. Progress storage and identity

- A local preview save may persist on the device to support repeat play and reload recovery; label the save as local-only.
- Never treat browser-supplied identity, score or local save as authoritative for an online economy.
- This branch's current play path has no API server, database service, Telegram runtime, or Serverless functions.
- Any future account linking or cross-device sync requires a separate decision and must not introduce a Serverless runtime.

## 7. Visual direction and supplied reference use

- Use `/home/ubuntu/upload/teagardenceremony.zip` and its `note.txt` as style/composition references, with `docs/visual-direction.md` as the translated guidance.
- Favor illustrated, game-readable scenes built from distinct modular blocks; retain natural plant silhouettes and a coherent crafted object family.
- Use wooden directional signposts for world/location navigation and accurate Japanese accents only.
- Do not use photorealistic environment art, generic cozy/kawaii templates, uniformly pink treatment, or copied web-kitchen/PuffPals art.
- Supplied reference images are not runtime assets unless their distribution rights are confirmed.
