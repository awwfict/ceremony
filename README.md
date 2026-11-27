# Ceremony — Web-First Game Design Specification

**Ceremony** is a mobile-first web game about growing ingredients, gathering resources, processing and blending tea, discovering recipes, and developing a personal tea garden. It is designed first for iPhone Safari and can be added to the iPhone Home Screen; a native App Store release is not required for the first playable build.

The website is the primary game surface: it contains Homebase, Workshop, Match-3 locations, orders, shop, inventory, and the recipe collection. Telegram is not loaded by the current branch. Any optional future account linking or notification feature is a separate decision and must not introduce Serverless functions.

The platform change does not change the established gameplay rules. The browser client remains the primary game surface. A separate self-hosted API and PostgreSQL foundation is now being added in `server/`; until account and cloud-save integration is complete, the playable client continues to use its local preview save. See [the backend foundation](docs/online-backend-foundation.md), [the web-first plan](docs/web-first-game-plan.md) and [architecture](docs/architecture.md).

---

## 1. Core gameplay loop

1. Grow tea bases and other crops in the garden.
2. Gather additional ingredients through Match-3.
3. Process ingredients at the appropriate stations.
4. Freely combine ingredients and choose whether the tea is hot or cold.
5. Discover new recipes. Discovered recipes are saved automatically to the collection.
6. Fulfil orders or sell finished tea directly.
7. Earn coins and XP to unlock new crops, locations, and items.

The player is not limited to fulfilling orders: tea can also be created and sold independently.

## 2. Garden

The garden is available from the beginning of the game.

- The player starts with one garden bed and 10 green tea seeds.
- Each bed can grow one crop at a time.
- Additional beds can be purchased with coins.
- The player can plant any crop already unlocked through progression.
- New crops become available gradually as the player progresses.
- Seeds may appear in the daily shop.

**Growing cycle:** plant a seed → water once → wait → harvest.

A growing plant does not need to be watered again. Growing times should be relatively short.

Harvested crops are used as ingredients. Crops cannot be sold directly.

Before Match-3 is unlocked, the player has access only to basic ingredients and simple recipes.

## 3. Exploration and Match-3

Match-3 is the main way to obtain additional ingredients. Each location has its own visual theme and resource pool.

### Locations and unlock conditions

| Location | Resources | Unlock condition |
|---|---|---|
| Meadow | Flowers and herbs | After the first completed order |
| Forest | Berries and forest plants | Level 10 |
| Plantation | Fruits and citrus | Level 20 |

The garden is a separate system and is not considered a Match-3 location.

### Mode rules

- The player can continue playing while moves remain.
- When all moves are used, the current run ends.
- The player can then start a new run.
- Each location has its own theme and resource pool.
- If no valid horizontal swap remains, the board is reshuffled without consuming a move.
- In Plantation, the available fruit set changes daily.

## 4. Workshop and ingredient processing

The workshop is an open workspace for working with ingredients, not a list of predefined recipes.

The player chooses ingredients and performs the processing steps appropriate for them. After processing, the ingredients must be mixed separately to create tea.

### Inventory

One shared basket is used for:
- raw ingredients;
- processed ingredients;
- finished tea.

There is no separate storage for finished products.

### Stations

| Station | Purpose | Availability |
|---|---|---|
| Basket | Shared inventory | From the start |
| Washing | Washing ingredients | From the start |
| Drying / Fermentation | Drying and fermenting | From the start |
| Cutting | Cutting ingredients | Unlocks with fruit / Plantation progression |
| Refrigerator | Preparing cold tea | Unlocks later; condition not decided yet |

Not every ingredient goes through every station. Its processing route depends on the ingredient itself: for example, fruit is washed and cut, while tea leaves are dried or fermented.

### Mixing tea

After processing, the player:
1. Chooses a tea base.
2. Adds additional ingredients.
3. Chooses the tea type — hot or cold.
4. Receives the resulting blend.

Mixing is freeform: the player experiments with combinations. The game should not force a long chain of mandatory actions or require the player to choose from a predefined list of unlocked recipes.

## 5. Recipes and collection

- A new ingredient combination discovers a recipe.
- Choosing hot or cold tea affects the result and is part of the recipe.
- The same ingredient combination in hot and cold versions may unlock two different recipes.
- The processing method does not affect recipe uniqueness.
- All newly discovered recipes are saved to the collection automatically.
- The collection lets the player browse recipes they have already discovered.
- Orders are generated only from recipes the player has already unlocked.

Making a known recipe again with higher-level or rarer ingredients may increase the tea's value, but it does not discover a new recipe.

## 6. Orders

Orders are presented in a dedicated request box.

Main flow:
1. The player opens the box.
2. They see one random order.
3. They prepare the requested tea or use tea they already have.
4. They submit the order.
5. They receive coins and XP.

Rules:
- Only one order can be active at a time.
- An order can require only a recipe the player has already discovered.
- Orders have no deadline.
- Orders cannot be skipped or replaced.
- After an order is completed, the next one appears only after a cooldown.
- The cooldown duration has not been decided yet.

The first order is **hot green tea with no additional ingredients**. It introduces the starting tea base and basic tea preparation. Completing it unlocks Meadow.

## 7. Shop and tea sales

Finished tea can be sold directly through the shop for immediate coins. Selling does not require waiting for a customer or managing a separate queue.

Tea value should take into account:
- ingredient level;
- ingredient rarity;
- combination complexity and number of components;
- properties of the resulting tea and its type.

The price should not simply equal the sum of the ingredient prices. This helps prevent repeatedly exploiting one very profitable basic combination.

The exact pricing formula and quality categories have not been decided yet.

## 8. Daily shop

The shop refreshes its stock once a day.

- Exactly 3 random items are available each day.
- Item categories are also selected randomly. For example, the stock might contain two crops and one cup, or three furniture items.
- Possible categories include seeds, cups and cup skins, furniture, decorations, and basic garden items.
- All items are purchased with coins.
- Already purchased items may appear again.

## 9. Levels, XP, and economy

XP is earned by completing orders. Accumulated XP increases the player's level.

- The XP requirement increases with each level.
- Every level has a reward.
- Rewards gradually become more valuable without causing excessive economic inflation.
- Early levels give small amounts of coins and basic items.
- Mid-levels give more coins, new seeds, furniture, and cosmetic items.
- High levels give rare seeds, unusual decorations, and valuable sets.

### Coins

Coins can be earned by:
- completing orders;
- selling finished tea directly.

Coins can be spent on:
- additional garden beds;
- seeds;
- cup skins;
- furniture and decorations.

Coins cannot be used to buy Match-3 ingredients directly. Additional ingredients are gathered in locations, while growable crops come from the garden.

## 10. Game start and progression

Starting state:
- one garden bed;
- 10 green tea seeds;
- basic ingredients and simple recipes;
- one initial order;
- basic workshop stations.

Completing the first order unlocks Meadow. The player then gradually unlocks new locations and ingredients through level progression.

## 11. Interface and visual direction

The supplied reference archive and its `note.txt` are the primary visual source of truth. The owner explicitly prefers a project-wide visual language built from distinct, readable "blocks"; references marked with 💟 are priority examples, and filenames/notes may explain the reason each image was saved. PuffPals is named as a graphics reference, not as something to copy.

Ceremony should remain clearly a game: stylized, illustrated, readable, and intentionally art-directed. The natural Japanese garden atmosphere should be translated into game-ready forms rather than photographic backgrounds or photorealistic assets. The block principle applies across environment composition, locations, objects, UI panels, and Match-3 pieces; it does not mean forcing organic plants into literal cubes.

Do not impose a generic cozy/pastel/kawaii template, a uniformly pink palette, or one rendering technique on every asset. The exact visual rules are documented in [docs/visual-direction.md](docs/visual-direction.md), based on the supplied reference archive. Use the original references—not newly invented substitute references—as the authority when producing screens and assets.

### Languages

The primary interface language is English. Japanese is used as a secondary decorative and thematic layer: short labels, names, and accents. Japanese text must be accurate and contextually appropriate.

Examples:
- Garden — 庭
- Workshop — 工房
- Collection — 図鑑
- Shop — お店
- Tea — 茶

### Navigation

Navigation between game locations uses wooden directional signposts with arrows, integrated into the environment. These should not look like ordinary flat tabs. Their final shape, materials, and detail level must follow the supplied UI and environment references.

### Animations

Use the supplied animation references to establish motion character. Animations should be purposeful, readable, and non-blocking, with small idle motion and clear feedback for meaningful player actions.

---

## 12. Open design decisions

The following parameters are intentionally not finalized:
- The exact processing route and preparation steps for the first hot green tea order.
- Match-3 starting moves per run, score rules, and how score converts into resource rewards.
- The exact tile/resource catalog and drop rules for each location.
- Names and properties of starting crops and ingredients;
- exact growing and processing times;
- tea pricing formula;
- prices of items and additional garden beds;
- XP curve and specific level rewards;
- cooldown duration between orders;
- refrigerator unlock condition;
- exact visual layouts for screens based on the supplied references.

---

## Technical documentation

The current browser-only target and domain-module responsibilities are described in [docs/web-first-game-plan.md](docs/web-first-game-plan.md) and [docs/architecture.md](docs/architecture.md).

## Version checks

Dependency update and CI rules are described in [docs/version-policy.md](docs/version-policy.md).

## Running the project

The web client uses React, TypeScript, and Vite. The self-hosted API is a separate Node.js 22.12+ service under `server/`, backed by PostgreSQL. The browser preview remains local-only until account and cloud-save integration is implemented.

```bash
npm install
npm run dev
```

This starts the local browser game preview. It is not yet a production release or native iOS binary. The project has no Telegram or Serverless dependency; the online API is developed and run separately.

Reusable game rules now live in `src/game/domain/`: Match-3, garden lifecycle, shared basket, ingredient-specific workbench, recipe identity, order validation, progression and economy functions. They run in-process in the browser and do not require an HTTP backend. Preview-only timings, processing shortcuts and rewards are disclosed in the UI; they are not approved balance.


## Online backend

The self-hosted API foundation, PostgreSQL service boundary, security baseline and next integration gates are documented in [docs/online-backend-foundation.md](docs/online-backend-foundation.md). The API is not yet connected to player accounts or game saves.

## Detailed game specifications

- [Game systems](docs/game-systems.md) — authoritative responsibilities and cross-system behavior.
- [Match-3 rules](docs/match3-spec.md) — board, input, resolution, run lifecycle, and required tests.
- [Game balance](docs/game-balance.md) — confirmed structural values and unresolved tuning parameters.
- [Decision log](docs/decisions.md) — agreed decisions, technical constraints, and open questions.
