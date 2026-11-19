# Ceremony — Game Design Specification

**Ceremony** is a cozy game about growing ingredients, gathering resources, processing and blending tea, discovering recipes, and developing a personal tea garden.

The game runs inside Telegram and uses two connected interfaces:
- **Telegram Widget** in a bot message — the primary game screen, including Match-3.
- **Telegram Mini App** — a separate screen for the collection and recipe book. It is a read-only collection view, not a second game screen.

Both interfaces share one Telegram account and one game progression. Authentication is automatic when the Mini App is opened inside Telegram: Telegram verifies its launch data before the backend endpoint runs. There is no separate Ceremony password or login form. A Widget and a Mini App are different technologies with different capabilities and constraints.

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

- The player starts with one garden bed and 10 basic seeds.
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

The first order is a simple basic tea. Completing it unlocks Meadow.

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
- 10 basic seeds;
- basic ingredients and simple recipes;
- one initial order;
- basic workshop stations.

Completing the first order unlocks Meadow. The player then gradually unlocks new locations and ingredients through level progression.

## 11. Interface and visual direction

### Overall aesthetic

A cozy, contemporary world inspired by a Japanese tea garden. This is not a strict historical reconstruction: the priority is a cohesive atmosphere, soft lighting, natural materials, and expressive game objects.

Main visual references:
- milky and cream tones;
- sage and muted greens;
- dusty pink and muted red accents;
- wood, ceramic, and paper labels;
- botanical illustrations and small decorative stamps.

**The supplied project visual references are the primary source of truth.** When implementing the corresponding screens, preserve their composition, proportions, palette, materials, and lighting instead of inventing a different visual style.

Background scenes may be more painterly, while game objects — cups, plants, fruit, ingredients, and Match-3 tiles — should be dimensional, crisp, and easy to distinguish. Do not force every element into one rendering technique.

### Languages

The primary interface language is English. Japanese is used as a secondary decorative and thematic layer: short labels, names, and accents. Japanese text must be accurate and contextually appropriate.

Examples:
- Garden — 庭
- Workshop — 工房
- Collection — 図鑑
- Shop — お店
- Tea — 茶

### Navigation

Navigation between game locations uses wooden directional signposts with arrows, integrated into the environment. These should not look like ordinary flat tabs.

Signposts should feel like game objects: dimensional wood, rounded edges, soft shadows, neat English labels, and small Japanese subtitles. Locked locations remain visible but visually muted.

### Animations

Animate elements wherever it improves the feeling of a living world:
- new items and rewards appearing;
- harvesting;
- location unlocks;
- interactions with signposts and objects;
- transitions between screens.

Animations should be short, smooth, and non-blocking.

---

## 12. Open design decisions

The following parameters are intentionally not finalized:
- The exact identities and distribution of the 10 starting seeds.
- The exact composition and tea type of the first basic-tea recipe/order.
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

Application boundaries, Telegram Mini App authentication and PWA, code structure, and separation of client and server logic are described in [docs/architecture.md](docs/architecture.md).

## Version checks

Automated dependency updates, periodic compatibility checks, and update rules are described in [docs/version-policy.md](docs/version-policy.md).

## Running the project

The Mini App frontend uses React, TypeScript, and Vite. `tgcloud.jsonc` configures Telegram Serverless to host the production build from `dist/` as a single-page app. Node.js 20.19+ or 22.12+ is required.

```bash
npm install
npm run dev
```

This starts a local development preview, not the complete game in Telegram. The current Telegram Widget is still a Match-3-only prototype: its bot delivery, server-owned session, and resume flow are implemented in code, but the full multi-screen game, content catalogs, deployment, database migration, and real Telegram iOS validation are not complete.

The current server-side foundation includes a shared Match-3 engine, canonical Telegram player profiles, authenticated Mini App profile and recipe-collection endpoints, a persistent discovered-recipe table, a versioned per-player game-state store, a single active Match-3 run per player, resumable through `/start` or `/play`, and a `widget_query` handler. A data-driven garden lifecycle module now covers planting, one-time watering, readiness, and harvesting; crop durations and crop definitions are supplied by server-owned catalog data and are not hard-coded. A canonical recipe identity module now uses the tea base, additional ingredient multiset, and hot/cold choice; processing route and ingredient quality do not create duplicate recipes. An order domain module selects only discovered recipes, refuses to replace an active order, checks delivery against the requested recipe, and accepts the cooldown duration as configuration rather than inventing one. Location progression now encodes the agreed Meadow, Forest, and Plantation unlock milestones without inventing an XP curve. A shared basket module keeps raw ingredients, processed ingredients, and finished tea in one inventory and supports atomic stage transformations without imposing capacity or item values. Ingredient-specific processing routes now validate the next required workstation and the player's station unlocks without hard-coding one route for every ingredient. Direct tea sales now consume finished-tea inventory and credit coins using a server-configured unit price; the valuation formula is still open. It has not yet been deployed to Telegram Serverless. Before the first live run, the database migration must be applied, handlers must be deployed, and the game must be tested in a real Telegram iOS client.
