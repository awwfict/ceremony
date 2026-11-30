# Ceremony Companion and World Presence

**Status:** Exploratory / unapproved  
**Captured:** 2026-11-30  
**Release commitment:** None. Not part of the 2026-12-14 release scope.

> This document records brainstorming only. It is not a product specification, architecture decision, implementation request, or source of truth. No item below may alter core game logic or release scope unless explicitly reviewed and promoted.

## Initial concept

Ceremony remains a standalone game with its own identity and canonical web client. Telegram could optionally provide a companion surface through which the game world communicates with the player. The intended feeling is that messages come from the world of Ceremony itself, rather than developers sending generic promotional broadcasts.

The appeal is continuity: the player can encounter the game world inside Telegram and perform small, meaningful interactions without necessarily leaving the chat. This is a direction to explore, not a decision to implement.

## Possible experience surfaces

### Main game
The full game remains the place for substantial gameplay such as Match-3, garden development, and complex progression. No changes to the current game scope are implied.

### Telegram message widgets
Possible experiments, only if supported by the actual platform capabilities and security model:
- Claiming a daily gift.
- Viewing a small snapshot of the player's garden.
- A compact garden-bed interaction, such as selecting a seed, planting, or watering.
- Collecting a ready harvest.
- A small choice or acknowledgement connected to an in-world event.
- Previewing a newly appeared flower or gift.

These are examples, not approved mechanics. Any future state-changing action would require a separately designed, trusted, validated server-side flow and must affect the same canonical player state—not create a Telegram-only garden, inventory, economy, or progression.

### Telegram Mini App and focused web experiences
Possible future surfaces for more involved interactions:
- A postcard or keepsake based on the player's garden.
- A seasonal gift or short event scene.
- A brief tea ritual or other small interactive moment.
- A personal collection view.

These are exploratory examples, not launch requirements. Match-3 and other complex gameplay are expected to remain in the full game unless a future design review decides otherwise.

## Communication principles to evaluate

- Messages should feel diegetic: the game world is communicating, not a developer account advertising the game.
- Notifications should be contextual, meaningful, optional where possible, and restrained.
- Avoid generic engagement spam and artificial daily obligations.
- A message should offer a useful or delightful interaction, not merely demand that the player return.
- Telegram should remain optional; the core game must not depend on it.
- Keep the same world identity and canonical game state across surfaces if this direction is ever approved.

## Illustrative flow (not a specification)

1. A Telegram message presents an in-world observation: a new flower has appeared in the player's garden.
2. A message-level interaction previews the flower and may offer a simple action, if the platform supports it.
3. A more elaborate animated scene or keepsake could optionally open as a web experience.
4. Any result would be reflected in the player's canonical Ceremony state, if and when shared state exists.

This is only an example to help explore the idea. It does not define a required flow or mechanic.

## Optional identity extension: custom emoji and stickers

A future Telegram integration might use a dedicated set of Ceremony emoji or stickers, potentially in connection with Telegram Premium or bot capabilities if the current platform rules allow it.

Possible uses include expressive in-world messages, status indicators, collection references, and a recognizable visual language. This is an optional branding idea, not a gameplay requirement. Do not make Ceremony dependent on Premium or paid Telegram features.

## Guardrails for this exploration

- No multiplayer requirement, leaderboards, or competitive social layer is implied.
- No separate Telegram game or bot-only gameplay loop.
- No forced Telegram login or Telegram-exclusive progression.
- No notification spam or retention mechanics that turn the game into a chore.
- No assumption that every feature belongs in a message widget.
- No commitment to a native App Clip, native mobile app, or platform-specific implementation.
- No change to the current architecture, data model, backend, or release plan.

## Questions for a future review

- Which interactions genuinely benefit from staying inside a Telegram message?
- Which interactions need a Mini App or the full game?
- What current Telegram widget capabilities are actually available, and what are their production constraints?
- What shared-state and server-side validation would be required?
- Would this add meaningful value for players who do not use Telegram?
- Is a custom emoji/sticker set worth the production and maintenance cost?

## Promotion criteria

This concept may be promoted only after an explicit product review. Any approved subset must receive its own implementation specification, security review where relevant, and release planning. Until then, this document is a parking place for ideas—not a roadmap.
