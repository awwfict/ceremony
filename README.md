# Ceremony — Game Design Specification

**Ceremony** is a standalone browser game about growing ingredients, gathering resources, processing and blending tea, discovering recipes, and developing a personal tea garden.

The game is played directly in a web browser on desktop and mobile. The browser client is the presentation and interaction layer; the self-hosted backend owns persistent player data, game rules, progression, rewards, inventory, and economy. The game is not designed around Telegram, a chat bot, Mini Apps, or embedded Widgets.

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

A growing plant does not need to be watered again. Growing times should be relatively short. Harvested crops are used as ingredients. Crops cannot be sold directly.

Before Match-3 is unlocked, the player has access only to basic ingredients and simple recipes.

## 3. Exploration and Match-3
Match-3 is the main way to obtain additional ingredients. Each location has its own visual theme and resource pool.

| Location | Resources | Unlock condition |
|---|---|---|
| Meadow | Flowers and herbs | After the first completed order |
| Forest | Berries and forest plants | Level 10 |
| Plantation | Fruits and citrus | Level 20 |

The garden is a separate system and is not considered a Match-3 location.

Mode rules:
- The player can continue playing while moves remain.
- When all moves are used, the current run ends and a new run can be started.
- Each location has its own theme and resource pool.
- If no valid horizontal swap remains, the board is reshuffled without consuming a move.
- In Plantation, the available fruit set changes daily.

## 4. Workshop and ingredient processing
The workshop is an open workspace for working with ingredients, not a list of predefined recipes. The player chooses ingredients and performs the processing steps appropriate for them. After processing, the ingredients must be mixed separately to create tea.

One shared basket is used for raw ingredients, processed ingredients, and finished tea. There is no separate storage for finished products.

| Station | Purpose | Availability |
|---|---|---|
| Basket | Shared inventory | From the start |
| Washing | Washing ingredients | From the start |
| Drying / Fermentation | Drying and fermenting | From the start |
| Cutting | Cutting ingredients | Unlocks with fruit / Plantation progression |
| Refrigerator | Preparing cold tea | Unlock condition not decided yet |

Not every ingredient goes through every station. Its processing route depends on the ingredient itself: for example, fruit is washed and cut, while tea leaves are dried or fermented.

After processing, the player chooses a tea base, adds additional ingredients, chooses hot or cold, and receives the resulting blend. Mixing is freeform; the game should not force a long chain of mandatory actions or require choosing from a predefined list of unlocked recipes.

## 5. Recipes and collection
- A new ingredient combination discovers a recipe.
- Choosing hot or cold tea affects the result and is part of the recipe.
- The same ingredient combination in hot and cold versions may unlock two different recipes.
- The processing method does not affect recipe uniqueness.
- Newly discovered recipes are saved to the collection automatically.
- The collection lets the player browse recipes already discovered.
- Orders are generated only from recipes the player has already unlocked.
- Making a known recipe again with higher-level or rarer ingredients may increase its value, but it does not discover a new recipe.

## 6. Orders
Orders are presented in a dedicated request box. The player opens it, sees one random order, prepares or selects the requested tea, submits it, and receives coins and XP.

- Only one order can be active at a time.
- An order can require only a recipe the player has already discovered.
- Orders have no deadline and cannot be skipped or replaced.
- After an order is completed, the next one appears only after a cooldown; its duration is not decided.
- The first order is a simple basic tea. Completing it unlocks Meadow.

## 7. Shop and tea sales
Finished tea can be sold directly through the shop for immediate coins. Selling does not require waiting for a customer or managing a separate queue.

Tea value should take into account ingredient level, ingredient rarity, combination complexity and number of components, and properties of the resulting tea and its type. The price should not simply equal the sum of ingredient prices. The exact pricing formula and quality categories have not been decided.

## 8. Daily shop
The shop refreshes its stock once a day.
- Exactly 3 random items are available each day.
- Item categories are also selected randomly.
- Possible categories include seeds, cups and cup skins, furniture, decorations, and basic garden items.
- All items are purchased with coins.
- Already purchased items may appear again.

## 9. Levels, XP, and economy
XP is earned by completing orders. Accumulated XP increases the player's level; the XP requirement increases with each level and every level has a reward. Rewards gradually become more valuable without causing excessive economic inflation. Early levels give small amounts of coins and basic items; mid-levels give more coins, new seeds, furniture, and cosmetic items; high levels give rare seeds, unusual decorations, and valuable sets.

Coins can be earned by completing orders and selling finished tea directly. Coins can be spent on additional garden beds, seeds, cup skins, furniture, and decorations. Coins cannot be used to buy Match-3 ingredients directly. Additional ingredients are gathered in locations, while growable crops come from the garden.

## 10. Game start and progression
Starting state: one garden bed, 10 basic seeds, basic ingredients and simple recipes, one initial order, and basic workshop stations.

Completing the first order unlocks Meadow. The player then gradually unlocks new locations and ingredients through level progression.

## 11. Interface and visual direction
The supplied reference archive and its note.txt are the primary visual source of truth. The owner prefers a project-wide visual language built from distinct, readable blocks; references marked with 💟 are priority examples, and filenames/notes may explain why each image was saved. PuffPals is a graphics reference, not something to copy.

Ceremony should remain clearly a game: stylized, illustrated, readable, and intentionally art-directed. The natural Japanese garden atmosphere should be translated into game-ready forms rather than photographic backgrounds or photorealistic assets. The block principle applies across environment composition, locations, objects, browser UI panels, and Match-3 pieces; it does not mean forcing organic plants into literal cubes.

Do not impose a generic cozy/pastel/kawaii template, a uniformly pink palette, or one rendering technique on every asset. See [docs/visual-direction.md](docs/visual-direction.md). Use the original references—not invented substitutes—as the authority when producing screens and assets.

The primary interface language is English. Japanese is a secondary decorative and thematic layer: short labels, names, and accents. Japanese text must be accurate and contextually appropriate.

Examples: Garden — 庭; Workshop — 工房; Collection — 図鑑; Shop — お店; Tea — 茶.

Navigation between game locations uses wooden directional signposts with arrows integrated into the environment, not ordinary flat tabs. Their shape, materials, and detail level must follow the supplied UI and environment references.

Animations should be purposeful, readable, and non-blocking, with small idle motion and clear feedback for meaningful player actions.

## 12. Open design decisions
- Exact identities and distribution of the 10 starting seeds.
- Exact composition and tea type of the first basic-tea recipe/order.
- Match-3 starting moves per run, score rules, and score-to-resource reward conversion.
- Exact tile/resource catalog and drop rules for each location.
- Names and properties of starting crops and ingredients.
- Exact growing and processing times.
- Tea pricing formula.
- Prices of items and additional garden beds.
- XP curve and specific level rewards.
- Cooldown duration between orders.
- Refrigerator unlock condition.
- Exact visual layouts for screens based on the supplied references.

## Technical documentation
- [Architecture](docs/architecture.md) — browser client, self-hosted backend, API, persistence, trust boundaries, and deployment decisions.
- [Game systems](docs/game-systems.md) — authoritative responsibilities and cross-system behavior.
- [Match-3 rules](docs/match3-spec.md) — board, input, resolution, run lifecycle, and required tests.
- [Game balance](docs/game-balance.md) — confirmed structural values and unresolved tuning parameters.
- [Decision log](docs/decisions.md) — agreed decisions, technical constraints, and open questions.
- [Visual direction](docs/visual-direction.md) — reference-derived art direction.
- [Version policy](docs/version-policy.md) — dependency updates and compatibility checks.

## Running the project
The browser client uses React, TypeScript, and Vite. Node.js 20.19+ or 22.12+ is required.

```bash
npm install
npm run dev
```

This starts the local browser development server. The production frontend and backend are intended to run on the owner's existing server. The exact deployment procedure must be based on that server's actual environment, not assumptions about a hosting platform.

The repository contains an evolving browser client and backend foundation. Do not assume a feature is complete merely because a domain module exists: verify the API route, persistence path, authorization, UI integration, and tests before describing it as end-to-end. Authentication, database integration, and deployment details must be taken from current implementation and accepted architecture decisions; do not reintroduce Telegram identity or Telegram-specific runtime requirements.
