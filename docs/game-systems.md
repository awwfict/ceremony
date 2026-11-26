# Game systems specification

This document expands the design in the root README. It records agreed behavior; unresolved values remain explicit configuration decisions.

## Product boundaries

The backend is authoritative for identity, rules, progression, economy, persistence, and rewards. Bot messages and keyboards handle navigation and short actions. Telegram Widgets render focused scenes. The Mini App is a separate WebView for richer browsing, including the recipe collection.

The Telegram Widget has no direct internet connection. It must not call the backend, use fetch or WebSocket, or load remote assets. It sends compact intents through Telegram's Widget request mechanism; the bot update receiver routes those intents to backend services. The Mini App may call the self-hosted API using server-verified Telegram launch data.

## Player state domains

| Domain | Authoritative data | Actions |
|---|---|---|
| Profile | Telegram identity, level, XP, coins | Initialize/read profile |
| Garden | Beds, crop, planting/watering times, readiness | Buy bed, plant, water, harvest |
| Exploration | Unlocks, active run, board, moves, score | Start, swap, resume |
| Basket | Raw, processed, and finished item quantities | Add, consume, transform |
| Workbench | Unlocked stations and processing state | Process next valid step |
| Recipes | Discovered recipe keys | Mix, discover, browse |
| Orders | Active order, history, next availability | Generate, deliver |
| Shop | Daily stock, purchases, owned cosmetics | Refresh, buy |
| Progression | XP thresholds, levels, unlocks, rewards | Award XP, level up |

This is a domain map, not a finalized database schema.

## Garden

A bed contains at most one crop. Planting consumes an eligible seed and records planting time. Watering is allowed once per planting. Harvest is allowed only after the server-calculated readiness time and adds the yield to the shared basket. Crops are ingredients, not direct sale goods. Additional beds cost coins. Crop identities, durations, quantities, and yields are data-driven and unresolved unless specified elsewhere.

## Exploration and Match-3

Meadow unlocks after the first completed order; Forest at level 10; Plantation at level 20. Each location has its own visual theme and resource pool. Plantation's available fruit set changes daily. A run continues while moves remain. When moves are exhausted, it ends. A board without a legal horizontal neighbouring swap is reshuffled without consuming a move. See match3-spec.md for the detailed rules. Starting moves, scoring, reward conversion, tile catalogues, and drop rates remain unresolved.

## Basket and workbench

One shared basket stores raw ingredients, processed ingredients, and finished tea. Inventory operations reject negative quantities and insufficient stock. Processing consumes the input stage and creates the next stage atomically. Routes are ingredient-specific; not every ingredient uses every station. Washing and drying/fermentation are available from the start. Cutting unlocks with fruit/Plantation progression. Refrigerator unlock conditions are unresolved. No universal processing sequence or duration is assumed.

## Mixing and recipe discovery

The player selects a tea base, additional ingredients, and hot or cold. Mixing is freeform. New valid combinations are saved automatically. Recipe identity consists of the tea base, the order-independent multiset of additional ingredients, and hot/cold type. Ingredient order, processing route, and quality do not create a distinct recipe. Hot and cold versions are distinct. Quality may affect sale value without changing recipe identity.

## Orders, shop, and sales

Only one order may be active. It may request only a discovered recipe. Orders have no deadline and cannot be skipped or replaced. Completion grants coins and XP; the next order appears after a configured cooldown. Cooldown and rewards are unresolved.

The daily shop contains exactly three randomly selected items and refreshes once per day. Possible categories include seeds, cups and cup skins, furniture, decorations, and basic garden items. Previously purchased items may reappear. Purchases use coins.

Finished tea can be sold directly for coins; selling consumes finished-tea inventory. The valuation should consider ingredient level, rarity, blend complexity, and tea properties. Exact formula and prices are unresolved.

## Progression

XP is earned by completing orders. XP thresholds increase with level and each level grants a reward. Agreed location gates are Meadow after the first order, Forest at level 10, and Plantation at level 20. Exact thresholds and rewards remain unresolved.

## Cross-system invariants

- A player cannot mutate another player's state.
- Clients submit intents; the backend calculates rewards, balances, readiness, and legal transitions.
- Purchases, harvests, processing, order delivery, and sales are atomic.
- Duplicate or replayed requests cannot duplicate rewards or consume inventory twice.
- A failed Telegram message edit must not silently grant or consume a reward.
- Reopening a surface reloads canonical persisted state.
- Time and randomness are injectable for deterministic tests.

See game-balance.md for the unresolved numerical and content parameters.
