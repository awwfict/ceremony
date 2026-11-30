# Ceremony Companion and World Presence

**Status:** Product direction / exploration, not a release commitment  
**Recorded:** 2026-11-30  
**Release boundary:** This direction is not part of the 2026-12-14 release scope unless separately selected and planned.

## Product premise

Ceremony is a standalone game world, not a Telegram game. The primary game remains its own platform-independent web experience with its own identity, progression, and core gameplay.

Telegram can become an additional place where the world of Ceremony reaches the player. The intended feeling is that messages and small interactions come from the game world itself, rather than from developers sending generic marketing broadcasts. Telegram should feel like a companion surface or an extension of the world, not a separate product and not a mandatory gateway.

The experience should preserve continuity: when a player begins an interaction in a Telegram chat, small actions should be possible there without abruptly forcing the player into another app or context. More involved activities can open the same web game or a focused web experience when appropriate.

## Experience surfaces

### 1. Main game

The full browser game remains the canonical experience for substantial gameplay and systems, including Match-3, full garden development, progression, and other complex interactions.

### 2. Telegram message widgets

Where Telegram's widget capabilities and platform constraints allow, use interactive message content for small, self-contained actions and state previews. These are not intended to reproduce the entire game inside a message.

Potential examples:
- Claim a daily gift or bonus.
- View a small snapshot of the player's garden.
- Interact with a compact garden bed: choose a seed, plant it, or water it, if the widget interaction model supports the required action safely.
- Collect a ready harvest.
- Make a small choice or acknowledge an in-world event.
- Preview a newly appeared flower, gift, or other change.

A widget action must affect the player's actual Ceremony state through an authoritative, validated flow. It must not create a separate Telegram-only garden, inventory, economy, or progression track.

### 3. Telegram Mini App and focused web experiences

Use the same web client for larger interactions inside Telegram Mini App where suitable. Focused web experiences can also be opened from links on any supported platform, for example:
- A postcard or keepsake generated from the player's own garden.
- A seasonal gift or short event scene.
- A brief tea ritual or other small interactive moment.
- A personal collection view for saved memories and items.

These experiences should reuse the same underlying player/game state where such state synchronization is implemented. They should not become parallel clients with duplicated game rules.

## Communication principles

- Messages should feel diegetic: the game world is communicating, not a developer account advertising the game.
- Notifications should be contextual, meaningful, optional where possible, and restrained. Avoid generic engagement spam and artificial daily obligations.
- A message should offer a useful or delightful interaction, not merely demand that the player return.
- Telegram is optional. Core game access and progression must not depend on Telegram.
- The standalone game must continue to function if Telegram is unavailable or a player does not use it.
- Keep the same world, visual identity, and rules across browser, Mini App, and message-level interactions.

## Example experience

1. A Telegram message presents an in-world observation: a new flower has appeared in the player's garden.
2. The message widget previews the flower and offers a small interaction, such as viewing or collecting it, if supported by the widget API.
3. The player can complete the simple action in the message without leaving the chat.
4. A more elaborate animated scene or keepsake can optionally open as a focused web experience.
5. The result is reflected in the player's actual Ceremony world and collection, rather than stored in a Telegram-only state.

This is an illustrative flow, not a finalized mechanic or technical specification.

## Platform and architecture principles

- Keep the web game platform-independent and canonical.
- Treat Telegram as an optional presentation and interaction surface, not an architectural dependency.
- Reuse shared game state and domain rules; do not duplicate gameplay logic in bot handlers or widgets.
- Validate all state-changing actions on a trusted server before introducing online/shared player state. Do not trust client- or widget-supplied values for inventory, rewards, progression, or economy.
- Design graceful fallbacks: unsupported clients should receive a normal link or a clear route to the web experience.
- Respect the actual constraints of Telegram message widgets; reserve complex interactions and gameplay for the full web client or Mini App.
- Do not assume Apple App Clips or Android instant-app equivalents are required for this direction. A cross-platform web experience is the practical initial path.

## Premium identity extensions (exploratory)

If Ceremony later has a suitable Telegram Premium / bot integration and the platform's current rules permit it, consider a dedicated set of custom emoji or sticker assets created for the game.

Possible uses:
- Expressive in-world bot messages and notifications.
- Small status or collection indicators where supported.
- Community-facing identity and player expression.
- Consistent decorative language across Telegram surfaces.

This is an optional brand and presentation extension, not a gameplay requirement. Do not make the game dependent on Premium, custom emoji availability, or paid Telegram features. Verify current platform requirements before implementation.

## Scope and sequencing

This is a longer-term product direction, not a commitment to ship all of these capabilities by 2026-12-14.

Recommended sequence:
1. Preserve the standalone game and its independent identity.
2. Define a shared, authoritative player-state contract before implementing cross-surface actions.
3. Prototype one small, meaningful Telegram interaction (for example, a garden snapshot or daily gift) and verify the actual widget constraints.
4. Add a focused web/Mini App experience only when it provides value beyond the message widget.
5. Expand into garden interactions, keepsakes, seasonal scenes, and collections based on quality and player value rather than feature count.
6. Explore custom emoji/sticker packs as a separate visual identity initiative.

## Product guardrails

- No multiplayer requirement, leaderboards, or competitive social layer is implied by this direction.
- No separate Telegram game or bot-only gameplay loop.
- No forced Telegram login or Telegram-exclusive progression.
- No notification spam or retention mechanics that turn the game into a chore.
- No assumption that every feature belongs in a message widget; Match-3 and other complex gameplay remain in the full game.
- No commitment to a native App Clip or native mobile app as part of this concept.
