# Ceremony — Figma Component Library Specification

**Document type:** component-library / UI-kit handoff  
**Status:** implementation-oriented specification; unresolved product rules are explicitly marked  
**Repository basis:** `feat/ceremony-visual-rebuild`  
**Runtime basis:** browser-only React + TypeScript + Vite; mobile-first, iPhone Safari target; local preview persistence. No Telegram SDK, remote account state, or server-authoritative gameplay is assumed by this branch.

## 0. Scope

This document specifies **what to build in Figma as reusable components**, their hierarchy, properties, variants, and interaction states. It does not prescribe an art style, palette, illustration technique, or visual redesign. Those decisions belong to the separate visual-direction/reference material.

The library must support the current implemented screens: Homebase, Workshop, Meadow, Orders, Shop, and Tea book. It must not turn prototype settings or unresolved game-design questions into permanent UI rules.

### Status labels used below

- **[CURRENT]** Present in the current branch or its documented game rules.
- **[REQUIRED UI]** A component/state needed to represent current behavior clearly.
- **[OPEN]** Product behavior or content is not decided; make the component structurally flexible, but do not invent its final data or behavior.
- **[OPTIONAL]** Useful reusable primitive only if it is actually used in a screen.

## 1. Figma file structure

Create one Figma file with these pages, in this order:

1. **00 — Read me**: scope, status labels, component naming, links to source docs.
2. **01 — Foundations**: variables/tokens, text styles, spacing, radii, strokes, elevation, icon sizing. Define neutral semantic tokens only as variables; do not impose a new visual direction in this task.
3. **02 — Primitives**: buttons, icon buttons, labels, badges, dividers, fields, progress indicators, tooltips.
4. **03 — Navigation & Shell**: app shell, top bar, resource display, bottom navigation, screen header.
5. **04 — Game Components**: garden plot, crop state, inventory item, processing stage, match tile, board cell, order item, shop item, recipe item.
6. **05 — Overlays & Feedback**: modal, drawer/sheet, popover, toast, confirmation, loading, empty, error.
7. **06 — Screen Assemblies**: component compositions for each current screen; these are examples, not detached one-off artwork.
8. **07 — Responsive & State Matrix**: narrow/mobile and wider browser behavior, state coverage, QA checklist.
9. **08 — Deprecated / Exploration**: experiments only; never mix unapproved variants into production components.

Use Figma components and component properties rather than duplicating detached groups. Use Auto Layout for all content-driven structures. Use variables for repeated values. Keep text editable and localizable; do not bake labels into raster assets.

## 2. Component naming and component API

Use slash-separated component names and explicit state/property names.

Examples:
- `Button/Primary`
- `Button/Secondary`
- `Button/Icon`
- `Navigation/BottomItem`
- `Resource/Counter`
- `Garden/Plot`
- `Garden/Crop`
- `Match3/Tile`
- `Match3/Cell`
- `Order/Card`
- `Shop/ProductCard`
- `Recipe/Card`
- `Overlay/Modal`

Use component properties for:
- **Variant**: structural or visual mode (e.g. `kind=primary|secondary`).
- **State**: interaction/runtime state (e.g. `state=default|pressed|disabled`).
- **Boolean**: optional adornment (icon, badge, counter, selected marker).
- **Text**: editable labels and values.
- **Instance swap**: icon or contained illustration where the source is interchangeable.

Do not create a separate component for every possible text/value combination. Do create distinct components when hierarchy, layout, or behavior differs.

## 3. Shared foundations and primitives

### 3.1 Layout and spacing variables

Create a documented spacing scale and use it consistently. Exact numerical values are to be derived from the approved screen frames and reference measurements, not guessed in this specification. Include:
- page/screen inset;
- section spacing;
- component internal padding;
- compact and regular gaps;
- touch-target minimum;
- safe-area insets for browser/mobile shell.

Use Auto Layout with Hug / Fill / Fixed sizing intentionally. Avoid fixed-height text containers where localization or wrapping can change content.

### 3.2 Typography styles

Create semantic text styles rather than styling each text node independently:
- `Display / Screen title`
- `Heading / Section`
- `Heading / Card`
- `Body / Primary`
- `Body / Secondary`
- `Label / Control`
- `Label / Metadata`
- `Numeric / Resource`
- `Numeric / Timer`

Do not define the actual typeface or art direction here. Ensure styles support long labels, variable values, and localization.

### 3.3 Icon component

**Component:** `Icon`  
**Properties:** `name` (instance swap), `size` (supported size variants), `state` where needed.  
**Rules:** icons must remain separate from text labels; do not use emoji as production icons. Use the project's supplied SVG icon assets where applicable. Do not redraw existing generic icons without a reason.

### 3.4 Buttons

Create:
- `Button/Primary`
- `Button/Secondary`
- `Button/Tertiary` (only where a low-emphasis action is used)
- `Button/Icon`
- `Button/Tab` (for tab-like selection; distinct from navigation item)

**Properties:** `label`, `leadingIcon`, `trailingIcon`, `fullWidth`, `size=compact|regular`, `state=default|pressed|disabled|loading`.  
**Required behavior states:** enabled, pressed, disabled; loading only for actions that actually wait on an operation.  
**Do not imply:** hover is a core mobile state; include hover only in the wider-browser prototype where mouse input is supported.

### 3.5 Badges, labels, and status chips

**Components:** `Badge`, `Status/Chip`, `Label/Section`.  
**Properties:** editable text, optional leading icon, semantic status.  
**Status set:** only use statuses backed by the screen's data (e.g. locked, ready, completed). Do not assign arbitrary colors or invent status taxonomies.

### 3.6 Progress and time

Create:
- `Progress/Bar` — determinate progress with editable current/total or percentage.
- `Progress/Steps` — ordered process steps.
- `Timer/Inline` — compact remaining-time display.
- `Timer/CountdownCard` — only where a larger timer is needed.

States: empty/zero, partial, complete; loading/unknown only if the underlying value can genuinely be unavailable. Never communicate an exact growth or cooldown duration as a final value until game balance is approved.

### 3.7 Fields

Create `Field/Text` and `Field/Quantity` only if a current screen requires user-entered text or numeric quantity. Include default, focused, invalid, disabled states. Do not add generic form components without an actual use case.

## 4. Application shell and navigation

### 4.1 `Shell/GameFrame`

A reusable screen frame containing:
- safe-area-aware top inset;
- `Navigation/TopBar`;
- optional `Resource/ResourceRow`;
- screen content slot;
- `Navigation/BottomBar`.

Properties: `screen`, `showResources`, `showBottomNavigation`, `contentMode`. Avoid duplicating the shell separately for every screen.

### 4.2 `Navigation/TopBar`

Slots:
- left: screen back/action or brand mark (context-dependent);
- center: screen title or identity;
- right: profile/menu/action slot only when supported by the actual screen.

Do not invent a profile/account feature. If the current browser-only build has no account identity, use the existing brand/title treatment rather than a fake avatar/profile control.

### 4.3 `Resource/Counter` and `Resource/ResourceRow`

Counter fields:
- resource icon;
- numeric value;
- optional cap or secondary value;
- optional affordance to open the related resource destination (only if implemented).

Build row composition from counters; do not make a single flattened image. Values must be text layers.

Resource types must be data-driven. Do not hard-code a final resource roster beyond resources already exposed by current game state.

### 4.4 `Navigation/BottomItem` and `Navigation/BottomBar`

Current destinations [CURRENT]:
- Homebase
- Workshop
- Meadow
- Orders
- Shop
- Tea book

Item properties: `destination`, `label`, `icon`, `state=active|inactive|locked`, optional notification count only if implemented.

The current documented unlock rule is Meadow after the first completed order. Forest and Plantation are Match-3 location unlocks, not additional bottom-nav destinations in the current six-item shell. Do not add tabs for them unless screen navigation is changed in code.

Include:
- active destination;
- inactive destination;
- locked destination (Meadow before first completed order);
- pressed feedback.

### 4.5 `Screen/Header`

Reusable title + optional subtitle + optional trailing action slot. Use for screens and in-screen sections; do not force every screen into the same heading composition.

## 5. Game component library

### 5.1 Homebase — Garden

#### `Garden/Plot`

A plot is a stateful game object, not a decorative card.

**Properties:** `state`, `crop` (instance swap or linked illustration), `selected`, `showActionHint`.  
**Current lifecycle [CURRENT]:**
1. `empty`
2. `selected-empty` (selection context; seed choice is presented)
3. `planted` / `growing` (after planting and one watering action)
4. `ready-to-harvest`
5. `harvested-empty` (returns to empty state after harvest)

The documented starting setup is one garden bed and 10 green tea seeds. The crop loop is plant → water once → wait → harvest. Do not add fertilizer, disease, multiple watering stages, seasonal effects, or additional crop stages unless game design is updated.

#### `Garden/Crop`

Nested within a plot or used in inventory where appropriate. Properties: `cropType`, `growthState`, optional `progress`. Keep crop illustration separate from plot base so the crop can change without rebuilding the plot.

#### `Garden/PlotActionPanel`

Contextual action area shown for the selected plot. It may present:
- seed selection when the plot is empty;
- plant action when a seed is selected;
- water action after planting, if not yet watered;
- wait/timer information while growing;
- harvest action when ready.

Only show actions valid for the current state. Exact labels and timing values come from the game state/configuration, not from Figma defaults.

#### `Inventory/SeedItem` and `Inventory/IngredientItem`

Properties: `itemIcon`, `name`, `quantity`, `selected`, `disabled`, optional `quality` only if a quality system exists.  
Use the same item presentation pattern where the data semantics are the same; keep seed and ingredient variants distinct if their actions differ.

### 5.2 Workshop

#### `Workshop/IngredientSlot`

States: `empty`, `occupied`, `selected`, `unavailable`. Properties: item instance, quantity, selection. Empty slots must remain visually distinguishable from unavailable slots.

#### `Workshop/IngredientCard`

Displays ingredient illustration, name, amount, and relevant processing status. Must support long names and multiple quantities.

#### `Workshop/ProcessStep`

Represents a processing step in a sequence. Properties: `label`, `state=upcoming|current|complete|unavailable`, optional icon. Compose into `Workshop/ProcessRail`.

Important: current Workshop preview includes Wash / Dry / Ferment as a visual rail, but the final processing route and step semantics are not approved. Keep the component generic and do not treat these labels as finalized game rules.

#### `Workshop/RecipePanel`

Shows the selected preparation, required ingredients, available quantities, and primary action. States: `ready`, `missing-ingredients`, `in-progress`, `complete` only where supported by actual recipe/preparation logic.

#### `Workshop/TeaResult`

A result/presentation component for the prepared tea. Content should be data-driven (tea name, ingredient/result image, additions if applicable). Do not hard-code the first preview recipe as the only possible recipe.

### 5.3 Meadow — Match-3

#### `Match3/Board`

A board container with exactly **8 columns × 7 rows** [CURRENT]. Build as a grid of reusable cells, not a single flattened image. Keep the board dimensions fixed in the component properties unless the game rules are deliberately changed.

#### `Match3/Cell`

Properties: `row`, `column`, `state`, `tile`. States:
- `normal`
- `selected`
- `valid-target` (only if the interface provides target feedback)
- `resolving` (motion/prototype state)
- `empty/refill` (transient only if visible during resolution)

Only horizontal swaps between neighbouring cells are valid. Invalid, cross-row, non-adjacent, malformed and out-of-range swaps do not change the board or move count. A valid swap that creates no match is reverted and consumes no move. These are interaction rules, not additional permanent tile art variants.

#### `Match3/Tile`

Current implementation clamps tile type to 0–5, and the sprite strip is addressed as six positions. Therefore create **six tile instances/variants**, but label them by stable type IDs until the authoritative semantic tile roster is confirmed. Do not invent six item names or rewards.

Properties: `typeId=0…5`, `state=normal|selected|matched`. Use a separate overlay/selection treatment rather than baking selection into each tile asset.

#### `Match3/MoveCounter`

Shows remaining moves as a data value. The exact starting move count is unresolved; do not bake the preview value into the component.

#### `Match3/ScoreDisplay`

Optional component only if the score is actually shown in the screen assembly. Score rules and score-to-reward conversion are unresolved.

#### `Match3/LocationHeader`

Data-driven location title and unlock state. Current location progression documented:
- Meadow: flowers and herbs; unlock after first completed order.
- Forest: berries and forest plants; unlock at level 10.
- Plantation: fruits and citrus; unlock at level 20; available fruit set changes daily.

Do not create new location mechanics or claim that all locations are available from the current bottom navigation.

#### `Match3/RunEndPanel`

A generic completion panel with a title, result summary and action slot. Current engine ends a run when moves are exhausted; exact rewards and result copy are not finalized. Do not invent a victory condition, reward bundle, or bonus scoring.

### 5.4 Orders

#### `Order/Card`

Properties:
- order title;
- requested product/recipe;
- ingredient requirements;
- progress or completion state;
- reward slot;
- primary action slot.

States: `open`, `ready-to-deliver` (only if the ingredients/preparation satisfy the order), `completed`. Include disabled action when requirements are not met.

The current first order is Hot green tea without additions. Reward values and cooldown are preview/configuration values and are not approved production balance.

#### `Order/RequirementRow`

Ingredient/result icon + required quantity + owned/fulfilled quantity. States: `missing`, `partial`, `fulfilled`.

#### `Order/RewardSummary`

Flexible reward slot; currency/XP values are supplied by runtime data. Do not bake preview values into artwork.

### 5.5 Shop

#### `Shop/TabBar`

Three current tabs [CURRENT]: Seeds, Items, Furniture. Selected/unselected states.

#### `Shop/ProductCard`

Properties: item illustration, title, description (optional), price, currency icon, quantity/limit (optional), purchase state. States:
- `available`
- `unaffordable` (only when the game exposes affordability)
- `sold-out` (only if stock/limits exist)
- `purchased` / confirmation (only if current behavior needs it)
- `locked` (only where unlock conditions exist)

#### `Shop/FeaturedOfferCard`

Three rotating featured purchasable items are documented. Use a reusable card with flexible item category and optional timer/quantity. Duplicate offers are allowed by the current design note. The refresh interval, category pool, prices, limits and currency are unresolved; keep all these values data-driven and optional.

#### `Shop/OfferGrid`

Composition for the current tab's product cards or featured offer cards. Do not assume a final catalogue size.

### 5.6 Tea book

#### `Recipe/Card`

Displays recipe illustration, name, tea type/category and discovery/availability state. Use an instance-swap illustration slot and editable text.

#### `Recipe/DetailPanel`

Slots: large recipe/tea image, title, description, ingredient list, preparation information, optional additions. The exact content fields depend on recipe data. Do not invent extra recipe attributes.

#### `Recipe/IngredientRow`

Ingredient image, name, quantity/amount if the data model provides one.

#### `Recipe/DiscoveryState`

States: `discovered`, `not-yet-discovered` only if undiscovered recipes are actually represented in the interface. Current code supports recipe discovery/listing; do not create an elaborate collection rarity system without product requirements.

## 6. Overlays, feedback, and system states

Build these shared patterns only once:

### 6.1 `Overlay/Modal`

Properties: title, body slot, footer slot, close affordance. Variants: compact / standard / wide (only as required by content). States: open; closing is a prototype transition, not a static component state.

### 6.2 `Overlay/BottomSheet`

Mobile-friendly contextual panel for plot actions, item details, or other short contextual tasks. Must support content-driven height and scroll when content exceeds viewport. Do not duplicate as a different component for every screen.

### 6.3 `Overlay/Popover`

For small anchored explanations or compact choices. Ensure it stays inside the viewport and has a non-hover interaction on touch devices.

### 6.4 `Feedback/Toast`

Short-lived acknowledgement or error. Variants should be semantic (success / warning / error / neutral) only when those messages are used. Do not rely on color alone; include an icon or text label.

### 6.5 `State/Empty`, `State/Loading`, `State/Error`

Reusable state containers with title, explanation, optional illustration/icon and optional action. Provide screen-specific content as editable text. Use loading only when a real asynchronous wait exists; do not add fake loading states to local synchronous interactions.

### 6.6 `Feedback/Confirmation`

For irreversible or costly actions only if the game actually asks for confirmation. Do not introduce confirmation friction for every tap.

## 7. Responsive behavior

The current app is mobile-first and supports a browser width down to 320 CSS px in its global styles. The shell uses safe-area insets. Design the component library to work at:
- narrow phone width (320–359 px);
- standard phone width (360–430 px);
- wider browser/tablet-like width (above the phone range).

These are QA ranges, not a mandate to create three visually unrelated designs.

Rules:
- Preserve content order and hierarchy; reflow rather than shrink text to illegibility.
- Use Fill/Hug and wrapping for text-heavy cards.
- Bottom navigation must remain reachable and respect safe-area insets.
- Overlays must fit the viewport; long content scrolls within the overlay.
- Match-3 board must preserve square cells and remain fully operable; scale the board to available width without cropping columns.
- Resource counters may compact or wrap, but values must remain readable.
- Do not use hover as the only way to expose information or actions.
- Provide visible focus state for keyboard navigation in browser.
- Text must remain editable and tolerate localization/longer labels.

## 8. Interaction prototype requirements

Create Figma prototype connections for representative flows, using the same components:
1. Homebase: empty plot → select plot → choose seed → plant → water → growing/timer → ready → harvest → empty plot.
2. Workshop: choose ingredient → show selected slot → show process sequence → show tea preparation/result. Use placeholder labels for unresolved process steps.
3. Meadow: select tile → attempt adjacent horizontal swap → valid match/resolution feedback; demonstrate invalid swap reverting without consuming a move.
4. Orders: open order → unmet requirements → fulfilled/ready state → completed state.
5. Shop: switch among Seeds / Items / Furniture → open product → show available/unaffordable states where data supports them.
6. Tea book: browse recipe cards → open recipe details.

Prototype links illustrate behavior and state changes; they do not authorize mechanics not present in the game rules.

## 9. Component acceptance checklist

A component is ready for handoff when:
- it has a clear name and purpose;
- its content is editable and not baked into an image;
- it uses Auto Layout where appropriate;
- its variants and states are documented;
- optional elements are exposed as properties rather than duplicated components;
- it can be resized at its intended breakpoints;
- text wrapping and long values have been checked;
- touch and keyboard focus states are represented where relevant;
- disabled/locked is distinguishable from selected/inactive;
- it uses the shared component rather than a detached duplicate;
- it does not display a game rule or value that is still marked OPEN as though it were final.

## 10. Explicitly unresolved — do not encode as fixed component assumptions

The following are open in the current design documents:
- final crop list, crop timings, and production growth durations;
- exact Workshop processing route and finalized process-step semantics;
- Match-3 semantic tile roster, spawn weights, scoring, move count, drop quantities, reward conversion, special pieces, boosters, blockers, hints, undo, and level goals;
- order reward values, cooldown and final order catalogue;
- shop catalogue, prices, currency, refresh interval, offer category pool, purchase limits and unlock rules;
- final recipe detail fields and complete recipe catalogue;
- cross-device/account persistence or any Telegram integration.

Keep these as data/content slots or mark them OPEN. Do not make up labels, currencies, mechanics, or final numbers in the component library.

## 11. Source-of-truth references

Before changing a component's semantics, check:
- `docs/architecture.md`
- `docs/match3-spec.md`
- `docs/game-design/shop.md`
- `docs/visual-direction.md`
- `src/App.tsx`
- `src/game/domain/`
- `src/components/ModularGardenScene.tsx`
- `src/components/MatchTileArt.tsx`

If implementation and design documentation disagree, flag the discrepancy rather than silently choosing one. This specification describes the current branch and is not approval to add backend, account, Telegram, or new gameplay functionality.
