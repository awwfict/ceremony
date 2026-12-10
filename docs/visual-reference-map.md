# Visual reference map

This document maps the owner's latest ceremony export archive to the existing game surfaces. The archive's directory structure is meaningful and should be preserved when assets are migrated. The note at its root states that the block-like composition is a game-wide preference; filenames prefixed with 💟 identify especially liked references.

## Owner-authored material

| Archive path | Role | Implementation guidance |
|---|---|---|
| own/ui kit/typographic.md | Typography, colors, button and stage rules | Primary source for UI tokens; translated into src/styles/owner-reference.css |
| own/ui kit/preview.png | Approved tea-bush motion preview | Motion reference, not a finished game screen |
| own/ui kit/motion/approved-tea-plant.png | Tea plant illustration | Owner-supplied plant asset; preserve transparent background |
| own/ui kit/motion/animation guide.md | Tea-bush idle motion | Use restrained 5.2s breeze loop, pivot near ground contact, pause support, visibility pause and reduced-motion handling |
| own/ui kit/motion/tea-bush-idle.html | Motion prototype | Inspect implementation details before adapting; prototype is not automatically production-ready |
| own/ui kit/icons svg/ | Tabler-based UI icon selection | Use these exact supplied SVGs where their meaning fits; do not replace them with unrelated emoji |
| own/locations or screens/own field : farm/field.png | Owner-created farm-field composition | Strong candidate for the Homebase field surface; its portrait composition and five-column plot should be preserved |

## World and location references

| Archive path | Surface | Visual evidence |
|---|---|---|
| garden/ | Homebase garden | Small, readable raised garden plots, paths, flowering trees, planted islands and compact scenery |
| game locations/farm/fields landscape/ | Homebase / farm | Garden plots and orchards; use for field layout and crop placement |
| game locations/farm/farm props/ | Farm assets | Individual plant, crop and prop silhouettes; coordinate camera angle and scale |
| world outside/block references 15.36.24/ | Shared overworld language | Modular terrain islands, distinct block edges, tile variation and small environmental landmarks |
| world outside/trees and grass assets/ | Shared environment assets | Grouped foliage assets with controlled silhouettes |
| world outside/ground/backgrounds or map/ | World map | Soft top-down paths and forest clearings; keep playable routes readable |
| game locations/craft room/ | Workshop | Compact illustrated workbench and ingredient arrangement |
| game locations/kitchen/ | Tea preparation | A dedicated cooking/tea-making scene with clear work surface and tools |
| game locations/shop/ | Shop | Warm wooden stall, modular shelves and clearly grouped offers |

## Match-3 references marked 💟

The highlighted Match-3 set establishes several complementary directions:
- A framed, tactile board with separated pieces and soft dimensional edges.
- Chunky, readable pieces rather than flat generic symbols.
- Ingredient and reward pieces that belong to the same illustrated object family.
- Wooden crates, trays, jelly-like pieces and framed containers as distinct gameplay objects.
- A game board should remain the focus; decorative UI must not compete with piece recognition.

Primary paths:
- match 3 style/gameplay ui concept.jpeg
- match 3 style/blocks/
- match 3 style/blocks/other match 3 props/

The match 3 style/widget/widget.jpg file is retained as a historical visual reference only. Widgets are not part of the accepted core product architecture.

## Ingredient and object references marked 💟

The highlighted object references include produce, drinks, pastries, containers and small kitchen objects. Their useful shared qualities are:
- A strong, instantly recognizable silhouette.
- A contained, sticker-like footprint with enough volume to read at small sizes.
- Soft but deliberate highlights and shadows.
- A consistent camera angle and detail density within each asset family.

Primary path: assets style reference/.

These are reference images, not licensed runtime assets. New production art should be original and informed by their visual properties.

## Moodboard boundaries

The moodboard/ directory is supporting atmosphere rather than a replacement for the game's gameplay-art references. It includes photography, room/interior references, character sketches and softer aesthetic cues. Do not use the photographic images as game environment backgrounds. Keep the actual game world illustrated and game-readable.

## Existing implementation alignment

The current visual-rebuild branch already has:
- React + TypeScript + Vite web client.
- Separate game-domain modules for garden, basket, Match-3, recipes, orders, workbench and progression.
- A modular scene component and raster Match-3 tile rendering.
- A local-only preview save and explicit labels for temporary balance values.

The next visual implementation should replace the remaining generic CSS-drawn placeholders with original modular scene and item assets, screen by screen. Preserve gameplay rules and the existing domain boundaries while doing so.

## Rights and provenance

The archive mixes owner-authored material with third-party visual references and exported skill/document bundles. Only clearly owner-created assets or assets with confirmed distribution rights should enter the runtime bundle. Keep third-party references in the design archive and create original production assets from them.
