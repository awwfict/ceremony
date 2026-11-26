# Homebase and garden

## Role in the game

- **Location type:** player's starting garden and main home location.
- **Purpose:** introduces plant growing and provides the space where the player maintains their garden.
- **Availability:** accessible from the start of the game.

Homebase is the player's persistent garden, separate from the Match-3 gathering locations. Its central activity is growing plants in farm fields. The garden is the starting point of the resource loop: plants are grown here, while natural ingredients are gathered through the separate Match-3 locations.

## Starting state

- The garden starts with **one planting bed**.
- The player starts with **10 green tea seeds**.
- All 10 starting seeds are for the green tea crop.
- Each bed can grow one crop at a time.
- Each bed holds one plant type at a time.
- Additional beds can be purchased with coins.
- The player can plant any crop already unlocked through progression.
- New crops become available gradually as the player progresses.
- Seeds are sold through the Shop. The seed catalog is intended to be mostly static, with possible exceptional or limited-time availability; see [Shop](shop.md).

Green tea is the selected starting tea base; the 10 starting seeds allow the player to grow its crop in Homebase.

## Growing cycle

The established growing sequence is:

1. Plant a seed.
2. Water the planted crop once.
3. Wait for it to grow.
4. Harvest it.

A growing plant does not need to be watered again. Growing times should be relatively short. Growth time is tied to seed rarity/availability: starting and more common seeds grow faster; seeds unlocked later in progression take longer.

Harvested crops are used as ingredients and cannot be sold directly. Their exact downstream uses and conversion rules belong in the relevant workshop, recipe, or economy design and remain to be specified.

## Flower-bed interaction

The Craft design notes specify this interaction sequence:

1. The player taps an empty bed.
2. A small side panel opens and shows the seeds currently available in the player's inventory.
3. The player selects a seed and plants it in the bed.
4. The player waters the bed using a watering can.
5. If the watering can does not contain enough water, the player must go to the well and refill it before watering.
6. Once the bed has been watered, a small clock indicator appears above it and shows the remaining growing time.
7. When the crop is ready, the player harvests it.

A bed holds one plant at a time; only one plant type can be grown in that bed.

## Watering can and well

The watering can has its own water level. The well is the refill point.

The following details remain open:
- Exact watering-can capacity.
- Exact amount of water consumed per bed.
- Whether water consumption is fixed per bed or varies by crop.
- Whether multiple beds can be watered during one visit, depending on remaining water.
- Whether the well refills the can fully or has a refill limit/cost.

## Progression and economy

- Homebase is available at the beginning of the game.
- Farm fields are the defining interactive feature of this location.
- Additional beds can be purchased with coins.
- Crops can be planted only if their seeds are available/unlocked.
- Seeds are sold through the Shop; see [Shop](shop.md).
- Crop growth duration is related to seed rarity/availability.
- Harvested crops cannot be sold directly.

The number of additional beds, field upgrades, crop timers, watering changes, and garden expansion requirements have not yet been defined.

## Workshop connection

Homebase is connected to workshop progression. The exact relationship between harvested garden crops and workshop processing—including which crops are used in which recipes and whether any additional preparation is required—remains open.

## Visual and environment direction

Homebase should follow the project's stylized, illustrated natural art direction and supplied visual references. It should read as the player's own garden and home area, with clear visual distinction between planting beds, growing plants, paths, and decorative environment elements. Keep forms readable and composition modular where useful, without forcing plants into literal cubes.

The exact layout, landmarks, planting-bed appearance, seasonal details, and decorative set remain open. The detailed shared art direction is maintained in [../visual-direction.md](../visual-direction.md).

## Open decisions

1. Which additional crops can be grown in Homebase, and how are their seeds obtained?
2. What are the growth durations and crop-specific differences?
3. What are the unlock or cost requirements for additional beds?
4. What are the exact uses of harvested crops in workshop processing and recipes?
5. Which garden interactions, upgrades, and decorative features become available over progression?
6. What are the final Homebase layout, landmarks, and environment details?
7. Can a planted crop be removed or replaced before harvest?

## Confirmed design boundary

Homebase is the starting location; it contains farm fields; the initial garden has one planting bed and 10 green tea seeds; all 10 starting seeds are for the green tea crop; each bed holds one plant type at a time; crops are planted, watered once, grown, and harvested; harvested crops cannot be sold directly. A watering can with a water level and a well for refilling are part of the garden interaction notes. Exact crop identities beyond the starting green tea crop, timers, water quantities, expansion rules, downstream uses, and detailed environment design remain open.

---
Source migration: this document incorporates the Homebase collection item from the Craft document “Match-3 & Resource Design” / “Match-3 Locations” collection. The original item was retained as a distinct location entry rather than folded into the Match-3 location roster, because Homebase is explicitly a separate garden system.
