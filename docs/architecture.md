# Architecture and product boundaries

## Product surfaces

- **Telegram Widget** is the primary game surface. The Match-3 board is embedded directly in a bot message and runs in Telegram's Widget sandbox.
- **Telegram Mini App** is reserved for the recipe book / collection.
- The bot's Telegram Serverless project is the backend and persistent data store for the first version. A separate VPS or external database is not required for the initial release.

The Widget and Mini App are different Telegram products and must not be treated as interchangeable. The Widget is a self-contained HTML document with strict size and runtime limits. It cannot make network requests or load external assets. It sends compact player actions to the bot using `TelegramWidget.request()`.

## Authentication and account identity

Ceremony uses the Telegram account itself as the single player identity. There is no separate Ceremony password, email login, or client-selected user ID.

- **Telegram Widget:** each `widget_query` contains Telegram-authenticated `from` data. The handler validates the private-chat context and binds the game session to that sender's Telegram ID.
- **Telegram Mini App:** the Mini App calls Telegram Serverless endpoints through `Telegram.WebApp.Serverless.call()`. Telegram Serverless validates the Mini App `initData` before invoking an endpoint and supplies the verified user as `ctx.initData.user`. The endpoint must use this context value, never a user ID supplied in the request body or `initDataUnsafe` on the client.
- **Canonical player:** `players.telegram_user_id` is the primary key. Widget sessions and all future progression tables reference this same Telegram ID. A first interaction creates the profile; later interactions refresh public profile metadata without changing the account key or creation date. Telegram Serverless currently runs SQLite with foreign-key enforcement disabled, so relationships use ordinary ID columns and must be enforced by application-level ownership checks.
- **No extra login screen:** when Ceremony is opened inside Telegram, authentication is automatic. A browser preview outside Telegram is not an authenticated game session. The separate Telegram Login Widget / OAuth flow is unnecessary for this Telegram-hosted Mini App.

The bot token and Serverless credentials remain server-side. They must never be embedded in the Mini App bundle, Widget HTML, or client requests.

## Trust and state boundaries

The backend is authoritative for all game state and rewards: board state, remaining moves, score, inventory, coins, XP, orders, unlocks, and discovered recipes. The client sends only an action (for example, a horizontal swap); it never submits a score or reward to be trusted.

Telegram authenticates the sender of a `widget_query`. The handler must validate the action against the current persisted game session and associate the session with the authenticated Telegram user and the correct chat/message context. Malformed, stale, unsupported, and replayed actions must not award anything.

Every Widget query must be answered through `answerWidgetQuery` within 15 seconds, including rejected actions. The answer is returned to that Widget only. Persistent Widget display state is synchronized separately through `editMessageWidgetData`.

The database is authoritative. Each action acquires a short-lived per-session lease. For a valid move, the backend first updates the Widget projection, then commits the move with a conditional version-and-lease check, following Telegram's documented order. If the edit fails, the move is not consumed; if the database commit fails, the previous projection is restored best-effort. The query answer returns the authoritative session to the active Widget. A `sync` action remains available for explicit display-state repair. The Widget does not issue it automatically on startup: its initial `chat_data` is authoritative, and the message handler activates the Widget only after the database session is committed. An unchanged `editMessageWidgetData` result is treated as success.



## Serverless backend

Telegram Serverless provides the bot runtime, Bot API SDK, and SQLite-backed persistent database. Deployed backend modules live under `tgcloud/`:

- `tgcloud/handlers/`: flat update-handler directory, including `message.js` and `widget_query.js`.
- `tgcloud/lib/`: shared domain logic and backend services.
- `tgcloud/schema.js`: database schema, including the per-player `discovered_recipes` table with a unique `(telegram_user_id, recipe_key)` constraint.

Only JavaScript modules inside `tgcloud/` are deployed. The Match-3 engine therefore lives in `tgcloud/lib/match3.js`; frontend TypeScript imports that same module through a thin typed re-export. This avoids maintaining two independent implementations of game rules.

Code deployment and database migrations are separate operations. Schema changes must be reviewed and migrated deliberately; a code push must not be treated as a database migration.

The persistence model now separates four concerns: `players` is the canonical Telegram identity; `player_game_states` is one versioned JSON state row per player, updated with compare-and-swap; `game_sessions` is a per-Widget-message Match-3 projection; and `discovered_recipes` is the durable recipe collection. Widget `chat_data` remains a compact display projection and must never become the full game-state store. All relationships are validated in application code because SQLite foreign-key enforcement is disabled in this runtime.

## Frontend foundation

React + TypeScript + Vite is used for local development and the Mini App collection surface. The root `tgcloud.jsonc` points Telegram Serverless static hosting at the Vite `dist/` build and enables SPA fallback routing. The build output is deployed with the backend modules; the Mini App URL is assigned by Telegram after deployment. Telegram-specific integration belongs in small platform adapters, not inside domain logic. The Widget itself remains a standalone HTML document and must obey Telegram's sandbox and compressed-size limits. Its JavaScript must use only APIs supported by Telegram's documented Widget runtime profile.

## Suggested code domains

- `garden`: beds, seeds, planting, watering, harvest. `tgcloud/lib/garden.js` implements the crop lifecycle with explicit server-owned definitions and timestamps. `tgcloud/lib/garden-state.js` applies those actions to the canonical player-state snapshot and credits harvested ingredients to the shared basket. The caller persists the returned state through the versioned compare-and-swap repository. Crop names, seed distribution, and growing durations remain configuration decisions.
- `exploration`: Match-3 locations, moves, resource drops.
- `workbench`: ingredient processing and tea mixing. `tgcloud/lib/basket.js` implements the shared basket for raw ingredients, processed ingredients, and finished tea, with validated add/remove operations and atomic transformations between item stages. It does not impose an inventory capacity or item values. `tgcloud/lib/workbench.js` applies the next step from each ingredient's server-owned processing route and checks that the selected station is unlocked. The module does not assume a universal station sequence or processing duration.
- `recipes`: discovered recipe collection. `tgcloud/lib/recipes.js` provides the canonical recipe key: tea base + order-independent additional ingredient multiset + hot/cold type. It intentionally excludes processing route and ingredient quality, so improving ingredients changes value but does not create a new recipe. `tgcloud/lib/player-recipes.js` persists first discoveries idempotently, and `tgcloud/endpoints/getCollection.js` exposes only the authenticated player's saved recipes to the Mini App.
- `orders`: one active order, completion, cooldown. `tgcloud/lib/orders.js` selects only already-discovered recipe keys, refuses to replace an active order, checks the delivered recipe, and calculates the next availability boundary from an explicitly supplied cooldown. Reward values and cooldown duration remain configuration decisions.
- `shop`: daily stock and purchases.
- `economy`: `tgcloud/lib/economy.js` sells finished tea for a server-configured unit price. It consumes only finished-tea inventory and credits coins atomically; the tea valuation formula remains unconfigured.
- `progression`: player levels, XP, unlocks, rewards. `tgcloud/lib/progression.js` implements only the agreed location gates: Garden and Workshop from the start, Meadow after the first completed order, Forest at level 10, and Plantation at level 20. XP thresholds and reward values remain unconfigured.
- `platform`: Telegram Widget and Mini App integration.
- `shared`: domain types, validation, and contracts.

Keep content data-driven where practical: locations, ingredients, processing rules, recipes, shop stock pools, and rewards should be extendable without rewriting the core flow.

## Agreed gameplay outline

### Starting state

- 10 basic seeds and one garden bed.
- Only starting ingredients and basic tea recipes are available initially.
- One basic order is available at the beginning.

### Core loop

Grow tea bases and other garden crops; gather additional ingredients in Match-3 locations; process ingredients at the appropriate stations; freely mix a tea base with additional ingredients and choose hot or cold; automatically save newly discovered recipes; fulfil orders or sell finished teas directly.

### Garden

- One crop per bed; additional beds can be purchased with coins.
- Plant, water once, wait, harvest.
- Harvested crops are ingredients, not direct sale goods.

### Exploration locations

- Meadow: flowers and herbs; opens after the first completed order.
- Forest: berries and forest plants; opens at level 10.
- Plantation: fruits and citrus, with a changing daily fruit set; opens at level 20.
- Match-3 runs continue while moves remain. If no valid horizontal swap remains, the board is reshuffled without consuming a move. A new run can be started after moves run out.

### Workbench

- Shared basket inventory for raw ingredients, processed ingredients, and finished teas.
- Starting stations: basket, washing, drying/fermentation.
- Cutting unlocks with fruit/Plantation progression.
- Refrigerator unlock point is not decided yet.
- Processing and mixing are separate stages.

### Orders and sales

- One active order at a time, selected from already discovered recipes.
- Submit a matching tea for coins and XP.
- No deadline and no skip/replace action.
- The next order appears after a cooldown; its duration is not decided.
- Finished tea can also be sold directly for coins.

### Daily shop and economy

- Three random items each day; categories are randomly selected.
- Possible stock includes seeds, cup skins, furniture, and decorations.
- Orders and tea sales earn coins. Coins buy garden beds, seeds, and cosmetics/decor.
- Coins do not directly buy Match-3 ingredients.

## Visual direction

Follow the supplied visual references closely. Preserve reference layouts, proportions, palette, materials, and lighting when implementing corresponding screens. Use wooden directional signposts for location navigation. The interface uses English with Japanese accents. Add short, smooth, non-blocking animations.

## Not decided yet

- The starting seed catalog and how the 10 basic seeds are distributed.
- The initial basic-tea recipe required by the first order.
- Exact visual assets and screen layouts from the reference set.
- Ingredient names, processing times, crop times, prices, XP curve, order cooldown.
- Refrigerator unlock level.
- The exact initial player-state payload and the full content catalogs for crops, ingredients, processing routes, orders, shop stock, and rewards.


Match-3 session lifecycle: one active run per Telegram player. Reopening `/play` rebinds the existing run to a fresh Widget message without resetting progress; a new run is created only after the previous run has finished.

Widget initialization is two-phase: `sendWidget` carries an `initializing` chat state, the backend creates or rebinds the session row, and only then publishes the `active` chat state with `editMessageWidgetData`. The widget disables input until that state arrives. This avoids accepting a tap before its session exists in the database. The initial chat state is authoritative, so the widget does not issue an automatic startup sync.
