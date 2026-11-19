# Architecture and product boundaries

## Product targets

- Telegram Mini App as the primary in-app experience.
- Installable PWA on iPhone through Safari.
- One account and one saved game across both entry points.

## Frontend foundation

React + TypeScript + Vite. The frontend is kept independent of the Telegram container wherever possible so the same application can run as a PWA. Telegram-specific integration belongs in a small platform adapter, not inside gameplay components.

## Backend boundary

The client must never be authoritative for coins, inventory, XP, orders, unlocks, or recipe discovery. Those changes must be validated and persisted by the backend.

Telegram Mini App authentication must validate Telegram `initData` on the server. The PWA sign-in flow must resolve to the same account identity. Never trust a Telegram user ID sent by the browser without verified authentication.

The exact serverless runtime, database provider, and deployment route are intentionally left for a separate implementation decision after checking the available hosting environment. Do not put bot tokens or private credentials in frontend environment variables.

## Suggested code domains

- `garden`: beds, seeds, planting, watering, harvest.
- `exploration`: match-3 locations, moves, resource drops.
- `workbench`: ingredient processing and tea mixing.
- `recipes`: discovered recipe collection.
- `orders`: one active order, completion, cooldown.
- `shop`: daily stock and direct tea sales.
- `progression`: XP, levels, unlocks, rewards.
- `platform`: Telegram Mini App and PWA integration.
- `shared`: domain types, validation schemas, API contracts.

Keep content data-driven where practical: locations, ingredients, processing rules, recipes, shop stock pools, and rewards should be extendable without rewriting the core flow.

## Agreed gameplay outline

### Starting state

- 10 basic seeds and one garden bed.
- Only the starting ingredients and basic tea recipes are available initially.
- One basic order is available at the beginning.

### Core loop

Grow tea bases and other garden crops; gather additional ingredients in match-3 locations; process ingredients at the appropriate stations; freely mix a tea base with additional ingredients and choose hot or cold; automatically save newly discovered recipes; fulfill orders or sell finished tea directly.

Processing route depends on the ingredient. Recipe identity depends on the ingredient combination and hot/cold type, not on the processing method.

### Garden

- One crop per bed; additional beds can be purchased with coins.
- Plant, water once, wait, harvest.
- Harvested crops are ingredients, not direct sale goods.

### Exploration locations

- Meadow: flowers and herbs; opens after the first completed order.
- Forest: berries and forest plants; opens at level 10.
- Plantation: fruits and citrus, with a changing daily fruit set; opens at level 20.
- Match-3 runs continue while moves remain. A new run can be started after moves run out.

### Workbench

- Shared basket inventory for raw ingredients, processed ingredients, and finished teas.
- Starting stations: basket, washing, drying/fermentation.
- Cutting unlocks with fruit/plantation progression.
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
- Coins do not directly buy match-3 ingredients.

### Visual direction

Follow the supplied visual references closely rather than inventing a new art direction. Preserve the reference layouts, proportions, palette, materials, and lighting when implementing corresponding screens. Use wooden directional signposts for location navigation. The interface uses English with Japanese accents. Add short, smooth, non-blocking animations to interactive game elements.

## Not decided yet

- Exact visual assets and screen layouts from the reference set.
- Ingredient names, processing times, crop times, prices, XP curve, order cooldown.
- Refrigerator unlock level.
- Backend runtime, database, hosting, and deployment details.
