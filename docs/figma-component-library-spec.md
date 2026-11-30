# Ceremony — Screen-by-screen Figma UI Specification

**Purpose:** handoff for designing the actual game screens in Figma. This document is organized by screen, not by an abstract component catalogue. For every screen it defines the visible component inventory, component states, content, interactions, overlays, and responsive requirements.

**Source baseline:** `feat/ceremony-visual-rebuild`, especially `src/App.tsx`, `src/components/ModularGardenScene.tsx`, `docs/visual-direction.md`, `docs/match3-spec.md`, and `docs/game-design/shop.md`.

## How to read this specification

- **Current** — visible in the current implementation or explicitly documented as a game rule.
- **Required** — a UI state needed to communicate the current interaction correctly, even if it is not yet fully drawn.
- **Open** — product content/rules are not approved. Design a flexible container/state, but do not invent final values or behavior.
- **Preview-only** — shown by the current prototype, not approved as production balance or final mechanics.

This document does not prescribe palette, typography, illustration style, decorative motifs, or asset choices. Those must come from the supplied references and the owner's visual decisions. Dimensions and spacing must be measured from the selected Figma frame/reference, not guessed here.

---

# 0. Shared screen frame

Every primary screen currently uses the same application shell. Design it once, then place each screen's content into the content slot.

## 0.1 Shared components and exact contents

### A. Game frame
Contains, in order:
1. Top bar.
2. Local-save status line.
3. Screen heading.
4. Screen-specific content area.
5. Contextual notice/toast when needed.
6. Persistent bottom navigation.

Properties: active screen, content height/scroll mode, optional screen-level subheading, bottom-nav visibility (only hide if a full-screen gameplay mode is explicitly designed).

States:
- normal screen;
- content overflowing vertically / scrollable;
- notice visible;
- narrow viewport;
- safe-area inset at top and bottom.

### B. Top bar
Current contents:
- Ceremony brand mark and wordmark at left;
- level indicator at right;
- coin wallet at right.

Subcomponents:
- Brand lockup: mark + name + optional subtitle.
- Level badge: current level text.
- Wallet counter: currency symbol/icon + numeric amount.

States:
- default;
- updated value (brief feedback after a reward);
- long numeric value;
- compact width;
- loading/unknown only if the underlying data is genuinely unavailable.

Notes:
- The current implementation shows LV. 1 and preview coins. Treat the displayed level and currency presentation as current shell content, but do not assume the level progression UI is fully specified.
- Do not add a profile/avatar, settings, notifications, energy, or extra currencies without a product decision.

### C. Local-save status
Current text indicates that progress is saved on this device.

States:
- saved/local;
- saving (only if an actual asynchronous save status exists);
- save unavailable/error (only if the runtime exposes it).

Do not design cloud-sync or account states as though they already exist. The current branch persists locally in the browser.

### D. Screen heading
Contains screen title. Homebase currently also shows a field-count label.

Properties: title, optional trailing metadata, optional back action (only for a nested/full-screen route).

States:
- standard;
- title wrapping/long title;
- optional metadata present/absent.

### E. Bottom navigation
Six destinations, in this order:
1. Homebase
2. Workshop
3. Meadow
4. Orders
5. Shop
6. Tea book

Each item contains icon, text label, active indicator, and optional locked treatment.

Item states:
- active/current;
- inactive;
- locked (Meadow before the first completed order);
- pressed;
- focus-visible for keyboard navigation.

Navigation behavior:
- Selecting an available item opens that screen.
- Selecting Meadow before unlock routes to Orders and displays an explanatory notice.
- Forest and Plantation are Match-3 locations, not bottom-nav destinations.
- Do not add notification dots/counts unless a real notification source is implemented.

### F. Notice / toast
Current implementation uses a bottom-area live notice for action feedback.

Required states:
- hidden;
- success/informational;
- warning/action rejected;
- long message wrapping;
- dismissed/replaced by a newer notice.

Content is dynamic text. The notice must not cover the main action or make the bottom navigation unusable. It is not a permanent screen card.

---

# 1. Homebase screen

## Screen purpose
The player's garden. It is the entry screen and the place where the player plants, waters, waits for growth, and harvests green tea.

## Screen composition (top to bottom)

1. Shared top bar.
2. Local-save status.
3. Screen heading: “Homebase” + current field count metadata.
4. Garden scene / location stage.
5. Interactive garden bed target inside the scene.
6. Two world sign/path controls: Workshop and the next available destination (Meadow after unlock; Orders before unlock).
7. Contextual garden action panel below the scene.
8. Seed picker panel when requested and the bed is empty.
9. Location footer / contextual helper.
10. Shared notice and bottom navigation.

## Components and states

### 1. Garden scene
Purpose: establish the Homebase environment and locate the player's bed.

Contains:
- scene illustration/background;
- optional scene caption;
- stage/location label;
- interactive garden-bed hit area;
- two world signs/path destinations.

States:
- default scene;
- scene with empty bed;
- scene with planted crop;
- scene with growing crop;
- scene with harvest-ready crop;
- scene while seed picker is open;
- narrow/mobile crop (preserve the bed and both important navigation targets).

The illustration itself is not a button. Interactive targets must have separate hit areas and visible feedback.

### 2. Garden bed / plot
One starting bed is currently documented.

States:
- **Empty** — no crop; bed can be selected.
- **Selected, empty** — selected target; seed selection can be opened.
- **Planted, needs watering** — crop is visible; one watering action is available.
- **Growing** — crop is watered; remaining time is displayed; watering is no longer available.
- **Ready to harvest** — growth timer is complete; harvest action is available.
- **Harvest feedback** — short visual feedback after harvesting.
- **Empty after harvest** — crop removed; bed returns to empty state.

Component content:
- plot base/bed asset;
- crop illustration where present;
- selection/interaction affordance;
- optional state marker or action hint.

Rules:
- Current starting setup: one bed and 10 green tea seeds.
- Crop loop: empty → select → plant → water once → grow → harvest → empty.
- Do not add fertilizer, disease, seasons, extra watering stages, or additional crop stages.

### 3. Garden action panel
This panel changes according to the selected bed's state. It is not four unrelated panels.

States and contents:
- **Empty:** status label “Empty planting bed”; available seed count; primary action “Choose seed”.
- **Seed selected:** selected seed identity and quantity; primary action “Plant selected seed”.
- **Planted / needs watering:** crop name; status “Needs one watering”; primary action “Water once”.
- **Growing:** crop name; countdown/remaining time; disabled or non-action timer presentation. No watering button.
- **Ready:** crop name; “Ready to harvest”; primary action “Harvest”.
- **No seed available:** empty/disabled selection state and unavailable plant action. Do not invent a store shortcut unless approved.
- **Action rejected/error:** concise explanation (for example, bed is not ready); show through notice, not as a permanent extra card.

### 4. Seed picker
Opens only when the bed is empty and the player chooses seeds.

Contains:
- panel heading “Seeds”;
- close control;
- seed option row/card;
- seed illustration;
- seed name;
- optional short descriptor;
- available quantity;
- selected marker;
- primary plant action.

Seed option states:
- default/unselected;
- selected;
- unavailable (quantity 0);
- pressed/focus-visible.

Picker states:
- closed;
- open with available seed;
- open with no available seed;
- open with selected seed;
- closing.

Current known seed: Green tea, marked as the starting crop. The exact full seed catalogue is open.

### 5. World sign / location link
Two links appear inside the garden scene:
- Workshop;
- Orders before Meadow unlock, then Meadow.

States:
- default;
- pressed;
- destination locked / alternate destination label;
- focus-visible.

Do not add Forest or Plantation links here unless navigation is redesigned.

### 6. Location footer
Current helper communicates that Homebase grows ingredients for the Workshop.

States:
- default;
- optional helper copy changed by progression (only if specified later).

## Homebase interaction prototype
Prototype these transitions:
1. Empty bed → open seed picker.
2. Select Green tea → selected seed state.
3. Plant → planted/needs-water state; seed count decreases.
4. Water once → growing state with timer.
5. Timer completes → ready-to-harvest state.
6. Harvest → empty bed; harvested ingredient is added to shared basket.
7. Selecting Workshop navigates to Workshop.
8. Selecting locked Meadow routes to Orders and shows why it is locked.

---

# 2. Workshop screen

## Screen purpose
The Workshop is where harvested ingredients are processed and tea is prepared. It is separate from the Shop.

## Screen composition (top to bottom)

1. Shared top bar.
2. Local-save status.
3. Screen heading: “Workshop”.
4. Workshop location scene.
5. World sign/path links: Homebase and Meadow (or Orders before Meadow unlock).
6. Workshop console:
   - shared basket summary;
   - processing station rail;
   - ingredient shelf;
   - contextual processing action, when raw ingredients exist;
   - tea-mixing/preparation row, when processed tea exists;
   - delivery action, when finished tea matches the active first order.
7. Preview caveat / helper note while processing rules remain provisional.
8. Shared notice and bottom navigation.

## Components and states

### 1. Workshop scene
Contains scene illustration, location label, and world sign links.

States:
- default;
- scene crop at narrow viewport;
- navigation target pressed/focus-visible.

The current implementation reuses the Homebase scene artwork with a different crop. That is an implementation detail, not a requirement for the final Figma design. Do not invent a separate building illustration unless it exists in the approved assets/references.

### 2. Shared basket summary
Contains:
- section label “Shared basket”;
- total item count;
- basket icon/marker.

States:
- empty (0 items);
- contains one item;
- contains multiple item types;
- large quantity / long count.

The count is the sum of all item quantities, not the number of distinct item rows.

### 3. Processing station rail
Current preview labels: Wash, Dry, Ferment.

Contains:
- ordered step marker/number;
- step label;
- optional state indicator.

States per step:
- upcoming;
- current/selected;
- complete;
- unavailable/locked (only if actual process rules use it).

**Open:** final green-tea processing route, meaning of each stage, number of steps, and step actions are not approved. Keep the rail data-driven. Do not encode Wash → Dry → Ferment as finalized production rules just because these labels appear in the preview.

### 4. Ingredient shelf
Contains:
- section label “Ingredients”;
- list of basket item rows OR empty-state copy.

Ingredient row contains:
- item illustration/icon;
- readable item name;
- processing stage/status;
- quantity.

States:
- shelf empty;
- one row;
- multiple rows;
- long item name;
- high quantity;
- selected row only if ingredient selection becomes interactive.

Current known basket stages: raw, processed, finished tea. The current preview shows raw/processed ingredient labels and finished tea. Do not create quality, rarity, freshness, or spoilage states without rules.

### 5. Processing action
Shown when raw green tea leaves exist.

Contains:
- action label;
- primary action button;
- optional selected ingredient/quantity summary if the final processing interaction requires it.

States:
- hidden (no raw ingredient);
- available;
- disabled (insufficient quantity or invalid process state);
- processing/in-progress only if production processing becomes asynchronous;
- completed feedback.

Current preview action is labelled “Try preview processing”. It moves raw green tea to processed green tea in one action. This is explicitly preview-only; do not present it as final process behavior.

### 6. Tea mixing / preparation row
Shown when processed tea exists.

Contains:
- section label “Tea mixing”;
- tea name (“Hot green tea” in the first-order preview);
- short descriptor (“No additions · served warm”);
- Prepare action.

States:
- hidden (no processed tea);
- available;
- disabled (no required ingredient);
- prepared/complete feedback.

Current first recipe is hot green tea without additions. Keep the recipe data-driven for future tea types and additions.

### 7. Finished tea / delivery action
Shown when a finished tea matching the active order exists.

Contains:
- finished tea identity/count (where needed);
- primary “Deliver first order” action.

States:
- hidden (no matching finished tea);
- available;
- disabled if order is no longer active;
- completed feedback.

### 8. Preview caveat
A small helper note communicates that exact processing route, quantities, and timings are not approved.

States:
- visible in prototype/design handoff while rules remain open;
- hidden only after final rules are approved and the note is no longer needed.

## Workshop interaction prototype
1. Empty basket → empty shelf.
2. Harvested raw green tea appears in shelf; basket count updates.
3. Raw ingredient enables preview processing action.
4. Processing action changes ingredient stage and basket rows.
5. Processed tea enables preparation row.
6. Prepare creates finished tea and discovers recipe.
7. Finished tea enables order delivery.
8. Navigation links return to Homebase or route to Orders/Meadow as allowed.

---

# 3. Meadow screen (Match-3)

## Screen purpose
A gathering location with a Match-3 board. Meadow unlocks after the first completed order.

## Screen composition (top to bottom)

1. Shared top bar.
2. Local-save status.
3. Screen heading: “Meadow”.
4. Scene strip with Meadow illustration, Homebase back link, and location label.
5. Gameplay HUD:
   - score;
   - board dimensions;
   - moves remaining when a run exists.
6. One of:
   - start state / run-complete state with start button;
   - active 8 × 7 Match-3 board.
7. Gameplay helper text and basket quantity.
8. Preview caveat while tile roster/rewards/balance remain open.
9. Shared notice and bottom navigation.

## Components and states

### 1. Meadow scene strip
Contains:
- location illustration;
- Homebase back link;
- label “Flowers · Herbs”.

States:
- default;
- back link pressed/focus-visible;
- narrow crop preserving the back link and location identity.

### 2. Gameplay HUD
Subcomponents:

**Score display**
- label “Score”;
- numeric score.
States: zero, positive, large number. The current score display is present, but scoring rules and score-to-reward conversion are unresolved.

**Board size display**
- label “Field”;
- fixed value “8 × 7”.
States: standard. This is a fixed board constraint, not a player-adjustable setting.

**Moves display**
- label “Moves”;
- remaining move count.
States: absent before a run; positive count; zero/run complete. The exact production starting move count is open. The preview value must not be treated as approved balance.

### 3. Match-3 board
Exactly 8 columns × 7 rows.

Contains:
- board frame/container;
- 56 cells;
- tile illustration inside each occupied cell;
- selection feedback on the currently selected tile.

Board states:
- not started (board hidden);
- active;
- tile selected;
- valid swap feedback;
- invalid/non-adjacent swap feedback;
- no-match swap reverted;
- match detected;
- clearing;
- falling/refill;
- cascade;
- no legal moves → reshuffle;
- run complete / moves exhausted.

Cell/tile states:
- default;
- selected;
- pressed/focus-visible;
- clearing/matched;
- falling/refilling;
- disabled after run ends.

Rules:
- Horizontal neighbouring swaps only.
- Cross-row, non-adjacent, and out-of-range swaps are rejected.
- A no-match swap is reverted and consumes no move.
- A valid match consumes a move and resolves matches/cascades/refill.
- Moves never become negative.
- A finished run rejects additional swaps.
- If no legal horizontal move remains after resolution, reshuffle without consuming a move.
- Board initialization has no matches and at least one legal move.

Tile identity:
- Current implementation has six tile art positions/types (IDs 0–5).
- The semantic tile catalogue, names, spawn weights, and drop quantities are not approved. In Figma label them by stable IDs or neutral placeholders until the roster is confirmed. Do not invent names or item meanings.

### 4. Start / run-complete panel
Contains:
- short instruction/context copy;
- primary start/restart action.

States:
- not started: “Gather flowers and herbs” + “Start gathering”;
- run complete: “Gathering complete” + “Start another gathering”;
- action pressed/disabled while a run-start operation is pending, only if applicable.

Current run ends when moves reach zero. No approved victory condition, target score, reward screen, or separate level-goal panel exists. Do not invent one.

### 5. Gameplay instruction
Current helper: tap a tile, then its left or right neighbour.

States:
- visible before/during active play;
- optional concise feedback after invalid action;
- hidden only if the interaction becomes self-evident or an onboarding system replaces it.

### 6. Basket mini-counter
Contains basket label and quantity of gathered Meadow preview ingredient.

States:
- zero;
- positive quantity;
- quantity updated after a match.

The current drop mapping is preview-only and unapproved. Keep the component generic and do not hard-code a production reward conversion.

### 7. Preview caveat
Communicates temporary move count, generic ingredient drop mapping, and unresolved tile/reward rules.

States: visible while those values are provisional; removable once approved rules replace preview behavior.

## Meadow access states
- Locked: before first completed order. Bottom-nav item is visibly locked; selecting it routes to Orders with an explanatory notice.
- Unlocked, no run started.
- Active run.
- Run complete.
- New run started after a previous run.

## Other Match-3 locations
Forest unlocks at level 10; Plantation unlocks at level 20; Plantation fruit set changes daily. These are location rules, not bottom navigation tabs. Their exact screen compositions and tile catalogues are not sufficiently specified here. Do not create complete Forest/Plantation screens by extrapolation; make them separate screen specifications when their gameplay/content is confirmed.

---

# 4. Orders screen

## Screen purpose
Show the active tea request, its requirements, reward preview, and the delivery action. The first documented order is Hot green tea without additions.

## Screen composition (top to bottom)

1. Shared top bar.
2. Local-save status.
3. Screen heading: “Orders”.
4. Order board/card:
   - order marker/number;
   - guest/context label;
   - recipe/order title;
   - status chip;
   - request sentence;
   - requested tea item row;
   - reward row;
   - preview caveat;
   - contextual primary action or delivered confirmation.
5. Shared notice and bottom navigation.

## Components and states

### 1. Order board
Container for one order. Must support a single active order now and a flexible list/stack if multiple orders are introduced later; do not draw multiple active orders as current behavior without confirmation.

States:
- active/open;
- delivered/completed;
- unavailable/expired only if such rules are later defined;
- loading/empty only if order data can genuinely be absent.

### 2. Order header
Contains:
- order marker/number;
- guest/context label (“First guest” in the current first-order screen);
- order title;
- status chip.

States:
- open;
- done;
- other statuses only when product rules define them.

### 3. Request description
Current first order: “One hot green tea, with no additions.”

States:
- short request;
- long/wrapped request.

### 4. Requested item row
Contains:
- tea/item icon or illustration;
- item name;
- preparation descriptor (Hot; no additional ingredients);
- quantity.

States:
- requirement not yet fulfilled;
- fulfilled/ready for delivery;
- missing/invalid item only if order validation exposes that state.

Current first order requirement: one Hot green tea, no additions.

### 5. Reward summary
Contains:
- label “Delivery reward”;
- coin amount;
- XP amount.

States:
- reward preview;
- reward granted/claimed only if a separate claim step exists.

The current displayed coin and XP values are preview configuration, not approved production balance. Do not set final numbers in Figma.

### 6. Primary order action
States:
- **Ingredients/tea not ready:** “Go to Homebase” (current preview routes to the production chain from Homebase).
- **Matching finished tea available:** “Deliver order”.
- **Delivered:** replace action with delivered confirmation strip (“Meadow is now open” in the first-order flow).
- disabled/loading only if actual asynchronous delivery exists.

### 7. Delivered confirmation
Contains completion status and unlock message.

States:
- hidden before delivery;
- visible after first order is completed.

Current effect: first completed order unlocks Meadow. Reward values remain provisional.

## Orders interaction prototype
1. Active order with no finished tea → show Go to Homebase.
2. User produces the requested tea → action changes to Deliver order.
3. Deliver → order becomes delivered, reward is applied, Meadow unlocks.
4. Bottom-nav Meadow changes from locked to available.
5. Selecting Meadow after delivery opens Meadow.

---

# 5. Shop screen

## Screen purpose
Purchase seeds, tea-related items, and furniture/decor. Shop is a screen, not the Workshop and not necessarily a physical location the player walks into.

## Screen composition (top to bottom)

1. Shared top bar.
2. Local-save status.
3. Screen heading: “Shop”.
4. Shop presentation/display area (current preview has shelf treatment).
5. Rotating offers heading.
6. Three featured offer slots.
7. Three-tab selector: Seeds / Items / Furniture.
8. Active tab catalogue area.
9. Empty/loading/error or product grid state.
10. Shared notice and bottom navigation.

## Components and states

### 1. Shop display / shelf frame
Decorative/structural region framing the shop. Current implementation shows three shelf-like elements.

States:
- default;
- narrow viewport/cropped presentation.

The shop may be framed as a small stall/counter display. This is layout inspiration, not a requirement to depict a literal physical location.

### 2. Rotating offers header
Contains:
- label “Rotating offers”;
- optional refresh metadata/timer.

States:
- standard;
- timer visible only when the refresh interval and schedule are confirmed;
- refresh pending only if actual refresh operation exists.

### 3. Featured offer slots (exactly three)
Each slot contains:
- slot marker/index;
- item illustration;
- item name;
- price/currency;
- optional quantity/limit;
- purchase affordance.

Current preview uses three unconfigured placeholders. The final offer data is open.

Slot states:
- unconfigured placeholder (current preview);
- populated/available;
- purchased/limit reached (only if limits exist);
- unavailable/locked (only if unlock rules exist);
- duplicate item (duplicates are allowed by the currently described selection procedure; decide whether duplicates remain visually identical or receive a distinct treatment only when specified);
- refresh transition.

Known selection concept: choose three item categories randomly, then one item from each; duplicates are allowed. The relationship between these categories and the three Shop tabs is unresolved. The refresh interval is not final; 12 hours was only an example. Do not hard-code a timer or prices.

### 4. Shop tab bar
Three fixed tabs:
- Seeds
- Items
- Furniture

Tab states:
- active;
- inactive;
- pressed;
- focus-visible.

Selecting a tab changes the shop presentation and product content, not merely a filter on an unchanged generic grid.

### 5. Product card
Required reusable card for populated catalogues.

Contains:
- item image;
- item name;
- optional short description;
- price and currency;
- optional quantity/stock;
- purchase action.

States:
- available/purchasable;
- selected/focused;
- insufficient currency;
- out of stock/unavailable only if stock rules exist;
- purchased/limit reached only if limits exist;
- locked only if unlock conditions exist.

Do not invent prices, item names, stock counts, rarity tiers, discounts, or currencies.

### 6. Catalogue area
Tab-specific content:
- Seeds: primarily stable seed catalogue; possible limited-time seeds/consumables are not confirmed.
- Items: tea-related objects, cups/cup skins, teapots, dishware/accessories are examples, not a final catalogue.
- Furniture: furniture, fences, decorations/environment props are examples, not a final catalogue.

States:
- populated grid/list;
- empty/unconfigured (current preview);
- loading only if catalogue data loads asynchronously;
- error only if a real loading failure can occur.

### 7. Shop empty state
Current preview message: catalogue is not configured; no items or prices have been invented.

States:
- empty/unconfigured;
- no matching items only if filtering is later introduced.

## Shop interaction prototype
1. Select each of the three tabs.
2. Verify active-tab treatment and tab-specific catalogue frame.
3. Show all three offer slots in unconfigured state.
4. Show populated offer/product-card variants as Figma data examples, but mark sample names/prices as dummy content, not approved game data.
5. Prototype purchase feedback only after currency and purchase rules are confirmed. Until then, do not draw a falsely functional buy flow.

---

# 6. Tea book screen

## Screen purpose
Collection of recipes discovered by preparing tea in the Workshop.

## Screen composition (top to bottom)

1. Shared top bar.
2. Local-save status.
3. Screen heading: “Tea book”.
4. Recipe discovery count.
5. One of:
   - recipe list/grid;
   - empty collection state with Workshop shortcut.
6. Shared notice and bottom navigation.

## Components and states

### 1. Collection counter
Contains:
- discovered recipe count;
- label “Recipes found”.

States:
- zero;
- one or more;
- large count.

### 2. Recipe card / row
Current implementation uses a list row.

Contains:
- recipe illustration/icon;
- recipe name;
- discovery status/metadata.

States:
- discovered;
- selected (only if opening details is implemented);
- locked/undiscovered only if the full recipe catalogue and discovery rules are defined.

Current metadata: “Recipe discovered · saved on this device”.

### 3. Empty collection state
Contains:
- title “No recipes found”;
- explanatory copy that tea must be prepared in the Workshop;
- primary action “Go to Workshop”.

States:
- empty, no recipes;
- transition after first recipe discovery.

### 4. Recipe detail panel — open
A detail view is a reasonable extension only if the Tea book is intended to open individual recipes. Its content fields and interaction are not currently specified by the implementation. Keep it marked **Open**, and do not assume ingredients, preparation steps, effects, rarity, story text, or recipe bonuses. If designed as a future component, allow flexible fields and an optional close/back action.

## Tea book interaction prototype
1. Zero recipes → empty state.
2. Go to Workshop → prepare first tea.
3. Return to Tea book → count increments and discovered recipe row appears.
4. Recipe detail interaction remains unprototyped until its content and behavior are approved.

---

# 7. Cross-screen component state inventory

This is a completeness check, not a replacement for the screen specifications above.

| Component | Required states |
|---|---|
| Top bar | default, compact, long value |
| Wallet counter | zero, positive, long value, updated feedback |
| Local-save status | saved/local; error only if supported |
| Screen heading | standard, optional metadata, wrapped title |
| Bottom-nav item | active, inactive, locked, pressed, focus-visible |
| Notice/toast | hidden, info/success, warning, long message |
| Primary action | default, pressed, disabled, loading only if asynchronous |
| Garden plot | empty, selected-empty, planted-needs-water, growing, ready, harvested-empty |
| Seed option | default, selected, unavailable |
| Basket summary | empty, one item, multiple items, large quantity |
| Ingredient row | raw, processed, finished tea; selected only if selectable |
| Process step | upcoming, current, complete, unavailable |
| Order card | open, delivered |
| Order requirement | missing, fulfilled |
| Offer slot | unconfigured, available, purchased/limited if applicable, unavailable if applicable, duplicate |
| Shop tab | active, inactive, pressed, focus-visible |
| Product card | available, insufficient currency, unavailable/locked only if supported |
| Recipe row | discovered; selected only if detail opens |
| Match-3 tile | default, selected, matched/clearing, falling/refill, disabled after run |
| Match-3 board | not started, active, resolving, reshuffle, run complete |
| Start/restart panel | not started, run complete |

For all interactive controls, include pressed and keyboard focus-visible states. Hover is supplemental for pointer devices, not a substitute for touch feedback.

---

# 8. Responsive and layout requirements

- Design mobile-first for iPhone Safari; preserve top and bottom safe areas.
- Check at least narrow 320–359 px, standard 360–430 px, and a wider browser frame.
- Keep primary actions visible and reachable; do not let the bottom navigation or notices cover them.
- Use vertical scrolling for content-heavy screens rather than shrinking text or controls.
- Homebase and Workshop: scene may crop responsively, but interactive targets must remain aligned to the correct world objects.
- Meadow: preserve 8 × 7 board geometry and equal cell sizing; do not change board dimensions to fit a viewport. If needed, scale the board uniformly or allow a controlled horizontal overflow rather than distorting cells.
- Shop: tabs remain usable at narrow widths; product cards reflow without changing their information hierarchy.
- Orders and Tea book: text and item rows must tolerate wrapping and longer localized strings.
- Include keyboard focus-visible states and reduced-motion behavior in the prototype.

---

# 9. Figma deliverable structure

Build pages in this order:

1. **00 — Screen map**: links between six screens, unlock flow, key screen states.
2. **01 — Shared shell**: top bar, save status, heading, notice, bottom navigation.
3. **02 — Homebase**: full screen plus every garden/seed state.
4. **03 — Workshop**: full screen plus empty/ingredient/processing/preparation states.
5. **04 — Meadow**: pre-run, active board, tile interaction, run-complete states.
6. **05 — Orders**: open order, ready-to-deliver, delivered.
7. **06 — Shop**: all three tabs, three offer placeholders, product-card states, empty catalogue.
8. **07 — Tea book**: empty collection, discovered recipe list, future detail marked Open.
9. **08 — Responsive QA**: screen-size frames and state coverage.
10. **09 — Explorations**: unapproved directions kept separate from production components.

Each screen page must contain:
- one assembled primary screen frame;
- component breakdown annotated with component names;
- all required states shown side by side;
- interaction/prototype links;
- notes for Open and Preview-only elements;
- source/reference links for supplied art assets used.

Use the supplied visual references and assets as the source for visual decisions. Do not replace them with a generic template or make independent art-direction decisions in the component handoff.

---

# 10. Explicitly open decisions — do not silently design them as facts

- Final crop catalogue and production growth durations.
- Final Workshop processing route, step meanings, ingredient quantities, and timings.
- Match-3 tile names/catalogue, spawn weights, scoring, move count, reward conversion, special pieces, boosters, goals, and run rewards.
- Whether Forest and Plantation need separate screen compositions now, beyond their unlock/location rules.
- Order catalogue beyond the first Hot green tea request; final reward and cooldown values.
- Shop product catalogues, prices, currencies, stock/limits, unlock conditions, featured-offer category pool, duplicate presentation, refresh interval/schedule.
- Tea book detail fields, full recipe catalogue, and recipe unlock/discovery rules.
- Account/cloud save/Telegram integration; current branch is browser-local and must not be represented as already implemented.

**Acceptance criterion:** a designer should be able to open each screen page and see every visible component, every required state, and the exact interaction that changes the state—without having to infer the screen composition from a generic component list.
