# Architecture and product boundaries

## Product surfaces

Ceremony is a Telegram-native game with several complementary interfaces. They share one player identity and one authoritative game state, but each surface has a distinct job.

- **Bot messages and inline keyboards** are the navigation layer and the default way to access ordinary game actions. The bot sends the main menu, location choices, shop stock, order cards, confirmations, status updates, and notifications. Buttons use callback queries or message links as appropriate. The bot should edit an existing menu/message when that is clearer than sending another message, so the chat does not become cluttered.
- **Telegram Widget** hosts compact, interactive game scenes directly in bot messages. The Match-3 board is one Widget scene. The garden is another suitable Widget scene: it can show the player's beds and support planting, watering, and harvesting. Additional focused scenes can be added when they benefit from direct interaction. A Widget is not the whole game shell and should not be forced to contain every menu or system.
- **Telegram Mini App** is a separate, richer surface for content that benefits from browsing and a larger canvas. The recipe book and collection live here. It can grow to include other reference/browsing screens when there is a clear need, but it is not the mandatory home for all gameplay.
- **The Telegram bot** launches the experience, handles commands, routes callbacks, sends notifications, and delivers Widgets.
- **The self-hosted backend** is the single authority for authentication, game rules, progression, economy, persistence, and coordination between all Telegram surfaces. Telegram Serverless is not part of the target architecture.

The interfaces are complementary, not interchangeable. Use a normal bot message or keyboard for navigation and short decisions; use a Widget for a focused interactive scene; use the Mini App for richer browsing and collection views. Avoid duplicating game rules in clients.

## Authentication and account identity

Ceremony uses the Telegram account itself as the single player identity. There is no separate Ceremony password, email login, or client-selected user ID.

- **Bot messages and callback queries:** the backend validates the Telegram update and uses the authenticated sender's Telegram ID. Callback payloads identify an action or target, never the player identity.
- **Telegram Widget:** each Widget query is bound to Telegram-authenticated sender data. The handler validates the private-chat context and associates the action with that sender and the expected chat/message/session.
- **Telegram Mini App:** the Mini App sends Telegram's raw launch `initData` to the self-hosted backend. The backend validates its signature and freshness using the bot token before trusting the user identity. Never trust `initDataUnsafe`, a client-supplied Telegram ID, or an unverified user object.
- **Canonical player:** `players.telegram_user_id` is the stable player key. Bot interactions, Widget sessions, and Mini App requests resolve to the same player. A first valid interaction creates the profile; later interactions may refresh public profile metadata without changing the account key or creation date.
- **No extra login screen:** when Ceremony is opened inside Telegram, authentication is automatic after server-side validation. A browser preview outside Telegram is not an authenticated game session.

The bot token and all database credentials remain server-side. They must never be embedded in the Mini App bundle, Widget HTML, callback data, or client requests.

## Trust and state boundaries

The backend is authoritative for all game state and rewards: board state, remaining moves, crop readiness, beds, seeds, inventory, coins, XP, orders, unlocks, and discovered recipes. Clients submit intents (for example, a horizontal swap, plant seed, water bed, collect harvest, buy item, or open a collection); they never submit trusted scores, balances, rewards, crop timers, or ownership.

Every incoming Telegram update is validated and routed by the backend. For every action, the backend derives the player from Telegram-authenticated data, checks ownership and current state, validates the action, applies domain rules, persists the result, and only then returns or publishes the updated view. Malformed, stale, unsupported, duplicate, and replayed actions must not award anything.

Widget queries must be answered within Telegram's required response window, including rejected actions. The response is scoped to the originating Widget. Persistent Widget display state is synchronized separately through the appropriate Bot API operation. Keep Widget payloads compact: they are a display projection, not the canonical game-state store.

Callback query handlers must acknowledge callbacks promptly, enforce ownership, validate callback payloads, and make mutations idempotent. Do not place secrets or authoritative state in callback data; callback data is only a compact action reference.

The database is authoritative. Mutations that can race (Match-3 moves, purchases, harvests, order delivery, or station transformations) must use transactions or versioned compare-and-swap / idempotency protections. A Telegram message edit failing must not silently grant or consume a reward. Recovery should reload and republish the authoritative state.

## Self-hosted backend

The game backend runs on the user's existing server. It is a conventional application service, independent of Telegram Serverless. The implementation should keep the HTTP/API layer, Telegram update transport, domain services, and persistence adapters separated.

Target responsibilities:

- **HTTP API:** authenticated endpoints for Mini App reads and actions, health checks, and operational/admin functions where needed.
- **Telegram update receiver:** a webhook endpoint (or a separately managed polling process if deployment requires it) for bot updates, callback queries, and Widget queries. Use one deliberate update-delivery strategy; do not run webhook and polling simultaneously for the same bot.
- **Bot delivery adapter:** sends and edits messages, inline keyboards, and Widget messages through Telegram Bot API. Telegram-specific formatting stays in this adapter.
- **Domain services:** Match-3, garden, basket, workbench, recipes, orders, shop, economy, and progression. These modules remain independent of HTTP frameworks, Telegram SDKs, and database drivers.
- **Persistence:** a database adapter implementing explicit repository contracts. Keep schema migrations separate from application deployment, and preserve player ownership constraints and transactional guarantees.
- **Background work:** scheduled shop refreshes, crop readiness notifications, order cooldowns, and other delayed tasks run as backend jobs, not as client timers.

The exact server framework and database are deployment choices and must not be guessed from the repository. Select adapters to fit the existing host and operational setup. Do not introduce a second hosting platform or managed Serverless runtime without a specific requirement.

Only platform adapters should know about Telegram SDK/API details. Domain modules receive dependencies through explicit interfaces and remain testable with in-memory repositories and deterministic clocks/randomness.

## Frontend and Widget foundation

React + TypeScript + Vite remains the development foundation for the Mini App collection surface. Its production assets are served from the user's own server (or the user's existing static hosting setup), not Telegram Serverless. The Mini App talks to the self-hosted API through a small platform adapter. The backend validates Telegram `initData` on every authenticated session establishment and derives the player identity itself.

The Telegram Widget remains a self-contained HTML document and must obey Telegram's documented sandbox, runtime, and payload-size constraints. It must not contain domain rules or secrets. It sends compact action intents through Telegram's Widget request mechanism; the bot update receiver forwards those intents to the same domain services used by other surfaces.

Bot menus and ordinary messages are also part of the product UI. Keep their copy, keyboard layouts, callback identifiers, and navigation state organized as a bot presentation layer rather than scattering strings and callback parsing through domain modules.

The shared Match-3 engine remains a single source of truth imported by the Widget/backend-compatible modules; do not maintain a second implementation of game rules in the browser. The garden Widget should likewise render server-provided bed/crop state and submit actions, while crop definitions, growth timestamps, seed consumption, and harvest validation remain server-owned.

## Migration notes for the current repository

The current repository still contains Telegram Serverless-specific packaging and adapters under `tgcloud/`, plus Mini App calls that target the old runtime. Those paths describe the implementation being migrated, not the target deployment architecture above. Do not treat the existing `tgcloud.jsonc` or SDK imports as requirements for the self-hosted backend.

During migration, preserve and extract the existing domain modules and their tests. Replace the Serverless handler/database adapters with ordinary Telegram Bot API update handling, a self-hosted HTTP API, and a database adapter selected for the user's existing server. Keep the Widget message/query lifecycle and the bot's menu/callback layer, but route their actions into the same domain services and canonical player-state repository. The exact backend framework, database engine, and process manager remain deployment decisions until the existing server environment is inspected.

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
