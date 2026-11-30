# Shop

## Role in the game

The Shop is the game's purchasing interface. It is separate from the Workshop:

- **Shop:** purchase seeds and other items.
- **Workshop:** process ingredients and prepare tea.

The Shop is organized into three fixed tabs. The exact presentation and item catalog are still to be designed.

## Shop tabs

### 1. Seeds

This tab contains seeds and garden-related consumables or boosts.

- Seeds are the source of plantable crops for Homebase.
- The seed catalog is intended to be mostly static rather than fully randomized with each stock refresh.
- Exceptional or limited-time seed availability may be added later.
- Possible additional products include fertilizers and watering-can boosts or upgrades. These are examples, not confirmed items.

The exact seed list, prices, unlock conditions, and any consumable/boost catalog remain open.

### 2. Items

This tab contains purchasable items and cosmetic skins, especially tea-related objects.

Examples discussed:
- Cups and cup skins.
- Teapots.
- Other dishware and tea accessories.

These examples establish the intended direction of the tab, not a finalized catalog.

### 3. Furniture

This tab contains furniture and decorative objects used to customize the player's spaces.

Examples discussed:
- Garden fences and other boundary pieces.
- Furniture.
- Decorations and other environment props.

The exact placement rules, supported spaces, and catalog remain open.

## Screen presentation and visual references

The Shop is opened from the game interface; it is not a navigable physical location in the world. Its screen may nevertheless be visually framed as a small market stall or shop counter, with a display/window that presents the goods.

The screen has three selectable tabs: **Seeds**, **Items**, and **Furniture**. Selecting a tab changes the displayed shop presentation and the products shown, rather than merely filtering an unchanged generic list.

Relevant supplied references in the asset archive:
- `ui/screens/market.jpg` — a direct shop-screen reference: a stall-like counter with goods displayed on shelves/crates, item prices and quantities, and a visible offer-refresh timer. Treat it as interface/layout inspiration, not a requirement to copy its exact structure.
- `landscape/asssets/buildings/shop.jpg` — a small standalone shop-stall visual. This can inform the illustrated shop/vitrine framing even though the Shop itself opens as a screen.
- `experience/market & finance/128a4566c4770cab9219efe11ea1d3eb.jpg` — a market interior with produce displays and shelving; useful as a reference for arranging visible goods.

These are references, not final approved art or a decision that the player physically visits a shop building.

## Rotating offers

In addition to the mostly static seed catalog, the Shop has a rotating selection of **three featured purchasable items**.

The described selection procedure is:

1. Randomly select three item categories.
2. Randomly select one concrete item from each selected category.
3. Display the resulting three items as the rotating offers.
4. Repeated items are allowed; the same item may appear more than once.

The Shop stock refreshes periodically. A refresh every 12 hours was mentioned as an example, not a final decision.

The relationship between the three fixed Shop tabs and the categories used by the random-offer generator is not yet fully specified. Do not assume that the three offer categories must be the same thing as the three tabs; the offer categories may be more granular.

## Open decisions

1. What is the final refresh interval and schedule?
2. Are the three offer categories selected from all Shop tabs, from a separate category pool, or from subcategories within the tabs?
3. Can an offer be selected from the Seeds tab, or are seeds only in its mostly static catalog?
4. Are featured offers always purchasable with coins, or can some use another currency?
5. Does each offer have a fixed quantity or purchase limit?
6. Can the same item appear more than once in one refresh, as the current rule allows, and should duplicates have any special presentation?
7. Which items are permanent, limited-time, unlock-gated, or seasonal?
8. What are the final item catalogs, prices, and unlock conditions for each tab?

## Confirmed design boundary

The Shop is separate from the Workshop and has three tabs: Seeds, Items, and Furniture. Seeds are primarily a stable catalog, with possible exceptional availability. The Shop also presents three randomly generated offers: categories are selected randomly, then one item is selected from each category; duplicates are allowed. The refresh interval is not final; 12 hours was only an example. Item examples and the exact relationship between tabs and random-offer categories remain open.
