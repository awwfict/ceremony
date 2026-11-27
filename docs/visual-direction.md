# Ceremony Visual Direction

Status: working specification, derived from the supplied reference archive and the owner's note. This is a translation guide, not a replacement moodboard. Do not introduce a generic "cozy game" style over the references.

## Source-of-truth references

The archive is organized by intended use. Preserve that organization when reviewing or creating assets:

- `landscape/scenes`: world composition, scene structure, modular map blocks, fields, and environment graphics.
- `landscape/asssets`: environment assets, farm elements, buildings, and nature.
- `experience/gardering`: gardening interactions and presentation.
- `experience/cooking` and `experience/cooking/items : icons`: cooking presentation and ingredient/item icon language.
- `experience/market & finance`: shop and economy presentation.
- `match 3/blocks`, `match 3/items`, `match 3/ui`: puzzle pieces, board treatment, and puzzle interface.
- `ui/screens`, `ui/inspo`, `ui/inspo/components`, `ui/icon`, `ui/assets`: screen composition, reusable interface components, icons, and visual assets.
- `aesthetic`, `aesthetic/ui`, `aesthetic/cup inspo`: supporting aesthetic references, object inspiration, and decorative language.
- `anim`, `anim/items idle`, `anim/environment`: motion references.

The supplied `note.txt` is an explicit instruction: the owner likes designs that read as separate visual "blocks" and wants that language carried throughout the project. Items marked with 💟 are especially liked; their accompanying filenames/notes explain what was liked. Treat those marked references as priority evidence, not as optional decoration.

PuffPals is explicitly named in the note as a graphics reference. Use it as a reference point, not as a direction to copy.

## Core art direction

Ceremony should read as a deliberately art-directed game world, not as a photographic scene with UI placed on top and not as a generic bright, candy-coloured farming game.

Translate the owner's nature references into a stylized, game-readable environment:
- Keep the natural Japanese garden atmosphere, plant life, flowers, and seasonal character.
- Keep forms illustrated and intentionally simplified. Avoid photorealistic foliage, photographic backgrounds, and realism-heavy materials.
- Use soft, considered colour and light. The nature mood can be quiet and atmospheric without making the scene blurry or low-contrast.
- Keep the world legible as a game: interaction targets, paths, plots, buildings, and objects must have clear silhouettes and readable states.
- Let the visual language remain playful and crafted. The game should still feel like a game.

## The unifying "block" principle

"Block-based" is a project-wide visual principle, not a requirement that every object be a literal cube or that every screen use a rigid grid.

Apply it consistently:
- **World:** build scenes from readable, composable environmental chunks, platforms, plots, paths, and grouped scenery.
- **Locations:** make each location feel assembled from distinct, understandable modules that can be rearranged or expanded.
- **Objects:** give items clear silhouettes and contained visual footprints; group related objects into coherent sets.
- **UI:** use distinct panels, cards, trays, slots, badges, and framed regions. Keep hierarchy and spacing deliberate.
- **Match-3:** make pieces feel like a coherent family of tactile, clearly separated game blocks. Preserve fast recognition and board readability.

Organic plants, flowers, branches, and water may have organic silhouettes. The block principle applies to their composition, grouping, and presentation rather than forcing square geometry onto nature.

## Nature and environment

Use the landscape references as the primary guide for environment structure and the user's nature/aesthetic references as atmosphere guidance.

- Stylized garden scenes with layered depth and clear foreground/midground/background separation.
- Distinct terrain and scene modules; edges and transitions should look intentional.
- Trees, flowering shrubs, flowers, and crops should be designed as game assets with controlled silhouettes and readable clusters.
- Use atmospheric softness through palette, value grouping, and gentle lighting—not photographic blur or heavy fog that obscures gameplay.
- Avoid overly realistic texture overlays, photographic grass, and excessive micro-detail.
- Keep environmental decoration subordinate to gameplay affordances.

## Objects, ingredients, and tea ware

Use the supplied cup/teapot and object references as shape and decoration inspiration, not as a demand to reproduce a real product.

- Build a consistent illustrated asset family for cups, teapots, bowls, trays, jars, tools, ingredients, and harvests.
- Preserve the distinctive shapes and decorative motifs that make individual references appealing.
- Establish consistent camera angle, scale, light direction, shadow softness, edge treatment, and detail density across each asset family.
- Keep ingredient icons immediately distinguishable at small sizes.
- Do not make every object pink, floral, or Japanese-patterned. Motifs should be selected per object and remain balanced.

## Interface language

The interface should feel assembled from designed components rather than a generic app template.

- Use modular panels and cards with consistent spacing, corner treatment, borders, and shadows.
- Make buttons and controls visually distinct from decorative stickers.
- Use the supplied icon and sticker references as evidence for the appropriate level of detail and visual personality.
- Keep typography legible at standalone mobile sizes and within Telegram Mini App viewport constraints.
- Japanese decorative text must be accurate; do not generate pseudo-Japanese glyphs or use decorative Japanese text as meaningless filler.
- Keep the same component language across bot message cards, Widget scenes, and Mini App screens, while adapting density to each surface.

## Match-3

Match-3 is allowed its own specialized presentation, but it must belong to Ceremony:
- Reuse the project's shared block language, edge treatment, material cues, and colour logic.
- Prioritize immediate piece recognition, clear swap affordance, match feedback, and board contrast.
- Do not copy another game's exact piece art or UI.
- Treat the current 8-column by 7-row board and horizontal-swipe-only interaction as existing gameplay constraints; visual work must not silently change them.

## Motion

Use the supplied animation references to define motion character:
- Small, restrained idle motion for plants and decorative objects.
- Clear, short feedback for harvest, watering, crafting, matching, and rewards.
- Cooking sequences should communicate stages and completion without delaying routine play.
- Keep loops seamless where appropriate and avoid constant motion on every element.
- Motion must respect reduced-motion preferences where the platform supports them.

## Cross-surface consistency

The same game visual identity and component system must work in both supported client environments:

- Standalone web app: desktop and mobile browser layouts.
- Telegram Mini App: the same game UI adapted to Telegram's WebView, viewport, safe areas, and platform interaction conventions.
- Telegram bot messages: concise launch, status, and notification messages that lead players into the Mini App; they are not a second gameplay UI.

Do not design separate game interfaces or duplicate screens for web and Telegram. Reuse the same game components and visual tokens, adapting layout and input only where the host environment requires it. Telegram Widgets are not part of the current target gameplay architecture.
## Asset production rules

Before producing a large batch, create a small approved style set containing:
1. one environment module,
2. one flowering plant,
3. one garden plot,
4. one tea cup,
5. one teapot,
6. one ingredient icon,
7. one UI panel,
8. one Match-3 piece.

Review the set together at actual intended display sizes. Only then scale production.

Every production asset should have:
- a named purpose and owning category;
- documented dimensions, transparent/opaque background, and export format;
- consistent camera/view angle and lighting with its family;
- source/editable file retained where possible;
- optimized runtime export;
- a clear filename and stable asset identifier.

Do not replace or discard source references. Do not use unlicensed reference images as shipped game assets. Create original assets informed by the references.

## Explicit non-goals

- Photorealistic or near-photographic environment art.
- A generic pastel/kawaii/cozy farming-game template.
- Uniform pink treatment across the entire game.
- Literal cubes or rigid square geometry imposed on every organic object.
- A collage of unrelated art techniques without shared rules.
- Copying PuffPals or any other referenced game.

## Acceptance checks

A visual change is ready when:
- it clearly belongs to the intended reference category;
- it respects the project-wide block/composition principle;
- it remains stylized and game-readable rather than photographic;
- it shares coherent scale, lighting, edge, and detail rules with neighbouring assets;
- it works at its actual Telegram/mobile display size;
- it does not reduce gameplay clarity or change gameplay rules;
- it feels like Ceremony across bot, Widget, and Mini App surfaces.
