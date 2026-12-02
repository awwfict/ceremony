# Ceremony Asset Set Map

**Purpose:** organize the existing art references and future production assets by game location and asset family. This document does not define the visual design of any location. Visual direction, composition, palette, and final selection remain art decisions made by the user.

## 1. Location boundaries

Ceremony has two different kinds of location content. Keep them separate:

- **Match-3 locations:** Meadow, Forest, and Plantation. Each is a themed playfield environment with its own environment assets and its own location-specific Match-3 tile family.
- **Home location:** the player's personal home and garden, reached from the shared menu. This is not Meadow and must not be used as Meadow's background or environment.
- **Other game screens:** Kitchen, Craft Room, and Shop. These are separate screen/location asset sets, not Match-3 biomes.

## 2. Shared asset families

These families can be reused where appropriate, but reuse does not mean every location should look the same.

| Asset family | Contents | Current reference pool |
|---|---|---|
| Shared visual system | Common material/rendering rules, scale references, edge treatment, lighting consistency | `assets style reference/`; `global world concept/` |
| Natural ground components | Ground surfaces, terrain pieces, grass/soil/stone/water components, edge pieces | `world outside/ground/textures/`; `own/assets/ground components/` |
| Vegetation library | Trees, bushes, grass, leaves, flowers and other plant components | `world outside/trees and grass assets/`; `own/assets/plants to grow/` |
| Match-3 base components | Common tile construction references, tile proportions, block construction and shared gameplay props | `match 3 style/blocks/`; `match 3 style/widget/`; `own/assets/match 3 props/` |
| Containers and harvest props | Baskets, boxes and reusable collection containers | `own/assets/boxes or baskets/` |
| Shared UI | Buttons, icons, frames and interface elements | `ui/`; `own/ui kit/` |

A shared family is a source library. Each location should only include the pieces that have actually been selected for it.

## 3. Match-3 location sets

Each Match-3 location receives its own bundle. The bundle structure stays consistent, while the actual contents and visual treatment remain location-specific.

### Meadow

- **Environment set:** the location's background/environment layers and framing elements.
- **Ground set:** the selected terrain, surface, edge and transition pieces.
- **Vegetation set:** the plants and natural details selected for Meadow.
- **Location props:** non-tile objects that belong to this playfield.
- **Match-3 tile set:** the complete Meadow-specific family of playable tiles, including any required variants and states.
- **Effects set:** location-specific tile clears, matches, cascades or ambient effects, if used.

Candidate source pools to review; not yet approved as Meadow assets:
- `world outside/ground/`
- `world outside/trees and grass assets/`
- `world outside/block references 15.36.24/`
- `match 3 style/blocks/`
- `own/assets/match 3 props/`

### Forest

- **Environment set**
- **Ground set**
- **Vegetation set**
- **Location props**
- **Match-3 tile set**
- **Effects set**

The same asset families apply, but Forest must have its own selected set. Do not copy Meadow's bundle wholesale. No dedicated Forest folder or approved Forest asset assignment was identified in the current Dropbox structure.

### Plantation

- **Environment set**
- **Ground set**
- **Vegetation / cultivated-plant set**
- **Location props**
- **Match-3 tile set**
- **Effects set**

The same asset families apply, but Plantation must have its own selected set. The existing `game locations/farm/` material is a candidate reference pool only; it is not automatically assigned to Plantation. The user must decide whether those references belong to the home farm, Plantation, or both in different forms.

## 4. Home location set

The player's home and garden form a separate bundle:

- **Home environment:** the home location's main environment and background layers.
- **Ground and garden structure:** yard surfaces, plots, paths, boundaries and other structural pieces.
- **House and architectural pieces:** the home itself and its architectural components.
- **Growable plants:** plant stages and plant-specific variants.
- **Garden props:** tools, containers, baskets, harvest objects and decorative pieces.
- **Home interactions:** visual assets for gardening, collecting, upgrading and other home interactions.

Current source pools:
- `own/locations or screens/own field _ farm/` — includes `field.png`.
- `own/assets/ground components/`.
- `own/assets/plants to grow/`.
- `own/assets/boxes or baskets/`.
- `game locations/farm/fields landscape/` and `game locations/farm/farm props/` — keep as an unassigned farm reference pool until their intended use is confirmed.

The home location may share individual plant, ground or container assets with other systems, but its complete environment is separate from all Match-3 locations.

## 5. Other screen sets

Keep these as independent screen bundles:

| Screen | Asset families to collect |
|---|---|
| Kitchen | Kitchen environment, work surfaces, cooking equipment, ingredients, dishes, interaction props |
| Craft Room | Room environment, work surfaces, craft tools, materials, storage and interaction props |
| Shop | Shop environment, display/storage props, product presentation and interaction props |

Existing Dropbox reference folders:
- `game locations/kitchen/`
- `game locations/craft room/`
- `game locations/shop/`

## 6. Existing reference inventory

The current Dropbox structure already contains these useful source groups:

- `world outside/ground/textures/`
- `world outside/ground/backgrounds or map/`
- `world outside/trees and grass assets/`
- `world outside/block references 15.36.24/`
- `match 3 style/blocks/`
- `match 3 style/blocks/other match 3 props/`
- `match 3 style/widget/`
- `own/assets/match 3 props/`
- `own/assets/ground components/`
- `own/assets/plants to grow/`
- `own/assets/boxes or baskets/`
- `game locations/farm/fields landscape/`
- `game locations/farm/farm props/`
- `own/locations or screens/own field _ farm/`

The Dropbox note also records two broad preferences: the visual references should feel block-based, and items marked with a 💟 were especially liked. These are reference-selection cues, not permission to assign every marked item to every location.

## 7. Production tiers

Use the project's existing five-tier art production structure when tracking work:

1. **Base assets:** basic forms, base textures, reusable natural elements and repeated components.
2. **Environment and game elements:** terrain, surfaces, paths, location pieces and Match-3 tiles.
3. **Props:** dishes, furniture, tools, plants, resources and interactive objects.
4. **Characters and special objects.**
5. **Unique art:** illustrations, rare objects, unique scenes and collectible artwork.

## 8. Asset status

Use these statuses in the working inventory:

- **Reference:** source image saved for consideration.
- **Candidate:** potentially useful for a particular set, not selected yet.
- **Selected:** explicitly chosen for that location or screen.
- **To create:** required asset with no suitable source yet.
- **In production:** currently being authored or edited.
- **Ready for review:** exported and awaiting visual/technical checks.
- **Approved:** checked at intended game scale and accepted.
- **Rejected / archived:** not to be used in the current direction.

Do not mark an asset as selected or approved based only on its folder name or a generated preview.

## 9. Technical handoff

Keep editable source files separate from runtime exports. Preserve transparent source masters where appropriate, then prepare optimized runtime formats and atlases by asset family or location. Use lowercase, hyphen-separated filenames; do not use underscores. Record source/provenance and license information for every production asset.

The current asset-format note recommends lossless PNG masters, compressed WebP/AVIF runtime images, SVG for simple scalable UI ornaments, and separate atlases for simultaneously used asset groups. Confirm final export settings against the actual renderer and build pipeline before production.

## 10. Open assignments

These are intentionally left open rather than guessed:

- Which existing natural-world references belong specifically to Meadow, Forest or Plantation.
- Whether the current farm landscape and farm-prop references belong to the home location, Plantation, or are only visual references.
- The exact tile/object roster for each Match-3 location.
- Which shared natural assets should be reused and which should have location-specific variants.
