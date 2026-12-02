# Meadow — Visual Direction Draft

**Status:** Exploratory proposal — not approved  
**Scope:** First playable location and the visual foundation for Ceremony's environment art.

## Purpose

The Meadow is the player's first outdoor location. It should feel welcoming and alive, but it must not become a generic pastel garden. It introduces the visual language of the world while leaving room for the Forest and Plantation to develop clearly different identities.

This document is a proposal for discussion. It does not finalize the location layout, asset list, palette values, or rendering technology.

## Player impression

A quiet, open place at the edge of a small tea-growing world: soft morning light, gently rolling ground, clusters of meadow flowers, grasses moving in a breeze, and a few carefully placed human-made details. The space feels cared for, but not manicured into a formal park.

The player should feel that this is a place to explore and gather simple plants, not a decorative background behind a menu.

## Visual identity

### Shape language

- Use soft, rounded silhouettes for hills, shrubs, stones, and flower heads.
- Keep grass and flower stems slender enough to create contrast against the rounded environment.
- Avoid excessive tiny details. Major objects must remain readable at normal gameplay scale.
- Use small asymmetries and natural clusters; avoid evenly spaced rows that make the Meadow feel like a plantation.

### Colour roles

The palette should be fresh and warm, with restrained pastel accents rather than an all-pink scene.

- **Ground:** warm spring greens, with a few cooler green shadows.
- **Foliage:** several distinct greens; do not rely on one flat green.
- **Flowers:** limited accents such as soft cream, pale yellow, lavender, and muted pink.
- **Natural hard surfaces:** warm stone, muted earth, and light wood.
- **Highlights:** warm sunlight, used sparingly.

Exact HEX values should be chosen on a shared visual target rather than guessed in this draft.

### Light and atmosphere

- Soft daylight with readable, gentle shadows.
- A warm key light and subtle cool ambient fill.
- Keep the environment bright enough for ingredient and Match-3-related objects to stand out.
- Avoid heavy bloom, strong depth-of-field, or photographic surface detail.

### Materials and rendering

- Stylized, game-like 3D or 2.5D presentation; not photorealistic.
- Materials should have simple, legible surface response: soft foliage, matte earth, lightly textured stone, and warm wood.
- The supplied concept references suggest rounded forms and a crafted miniature-world feeling. Treat them as visual direction, not as a requirement to reproduce any one reference literally.
- The final camera angle and projection remain open until checked against the actual gameplay layout.

## What makes the Meadow distinct

The Meadow's identity comes from openness and low-growing life:

- A broad, readable ground plane with gentle rises rather than dense vertical scenery.
- Wildflower patches and grasses grouped irregularly.
- Small stones, soft paths, and occasional water or damp ground only where they support the composition.
- Sparse trees and shrubs; the Forest must own dense tree cover and stronger vertical silhouettes.
- No orchard rows or cultivated fruit trees; those belong to the Plantation.

## Gameplay readability

The environment must support play, not compete with it.

- Keep interactive objects separated from decorative clusters by silhouette, value, or a subtle ground marker.
- Reserve calmer areas for the garden plot, gathering points, and navigation landmarks.
- Do not place high-contrast flowers directly behind important UI or small collectible objects.
- Use distinct silhouettes for gatherable plants; colour alone must not communicate their identity.
- Leave enough negative space for touch interaction on mobile.

## Location differentiation rules

| Dimension | Meadow | Forest | Plantation |
|---|---|---|---|
| Spatial feeling | Open and airy | Enclosed and layered | Ordered and cultivated |
| Vegetation | Low grasses and wildflowers | Dense trees, undergrowth, shade | Fruit-bearing plants and deliberate rows |
| Vertical silhouettes | Low, occasional trees | Dominant canopy and trunks | Repeated medium-height plants |
| Ground | Soft grass and earth | Leaf litter, roots, darker soil | Maintained paths and cultivated soil |
| Light | Broad, warm daylight | Filtered, cooler light | Clear, sunlit patches |

These are identity boundaries, not a final production specification.

## Asset-production approach

Create one representative visual target before producing a large asset family. It should show:

1. A small environment patch with ground, grass, and flower clusters.
2. One recognizable gatherable plant.
3. One simple prop made from wood or stone.
4. A gameplay-scale object or UI fragment to test readability.
5. A small palette with named colour roles.

Only after the target is reviewed should we produce related assets in batches.

For the technical pipeline, keep editable source art separate from runtime exports. Preserve transparent PNG masters where appropriate, then generate optimized WebP/AVIF runtime variants. Use SVG for simple scalable UI ornaments and icons, not detailed painted scenery. Pack related sprites into atlases only after their silhouettes and dimensions are stable.

## Explicit non-goals

- Do not make the Meadow look like the Forest with a lighter colour filter.
- Do not make it a formal Japanese garden; the wider game's Japanese influence should not erase the distinct ecology of each location.
- Do not turn the environment into a photorealistic diorama.
- Do not finalize a detailed prop or collectible list from the composition reference alone.
- Do not treat this proposal as approval to generate or import production assets.

## Open decisions for discussion

1. **Camera:** isometric / three-quarter view, or a more level third-person-like view?
2. **World construction:** a continuous small landscape, or modular terrain pieces arranged into a compact playable area?
3. **Signature landmark:** should the Meadow have a small shelter, a distinctive flowering tree, a stream, or no major landmark yet?
4. **Density:** should the first screen feel spacious and quiet, or more richly filled with plants and small discoveries?

## Approval gate

This direction becomes approved only after a representative target is viewed at actual gameplay scale and compared with the Forest and Plantation concepts. Until then, treat every visual statement here as a working proposal.
