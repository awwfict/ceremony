# Product Architecture Decision: Ceremony as a Standalone Web Game

**Status:** Accepted  
**Scope:** Product, client architecture, platform integrations, authentication, and release planning

## Product direction

Ceremony is a standalone web game. Telegram is one of its distribution, launch, identity, and engagement platforms—not the product's architectural home and not the container that defines the game.

The web game is the canonical game client and must be usable independently in a browser. Telegram provides a bot and a Telegram Mini App that launch and integrate with the same game service.

## Client surfaces

- **Standalone web app:** Full game experience in desktop and mobile browsers, independent of Telegram.
- **Telegram Mini App:** The same game experience adapted responsively for Telegram's mobile and desktop WebView environment. It is not a separate or reduced game with duplicated gameplay logic.
- **Telegram bot:** A companion interface for launching the Mini App, notifications, reminders, events, account entry points, invitations, and other messaging-native interactions. The bot is not the game client.

## Shared platform

All clients use the same backend, authoritative game rules, account model, persistence, progression, economy, and player data. A player's progress must remain consistent when switching between the standalone web app and Telegram.

Telegram authentication is one supported identity provider. The account model must not require Telegram and should permit additional identity providers in the future.

## Architectural constraints

1. Do not make core gameplay or account ownership dependent on Telegram APIs or Telegram WebView.
2. Do not fork gameplay logic or maintain separate progression/save systems for web and Telegram.
3. Keep platform-specific concerns—Telegram launch/auth validation, viewport behavior, safe areas, haptics, and bot messaging—in integration/adaptation layers.
4. Treat the standalone web app as a first-class product surface, not merely a preview or fallback for the Mini App.
5. Keep the backend deployable on the project's own server infrastructure; do not introduce a serverless requirement by default.
6. Design responsive input and layout for desktop browsers, mobile browsers, and Telegram Mini App.

## Terminology

Use **standalone web game / standalone web app** for the browser product; **Telegram Mini App** for the in-Telegram game client; and **Telegram bot** for the companion messaging interface.

Avoid describing Ceremony as a Telegram game with a web version, a bot-first game, or a Telegram-only application.

## Migration rule for existing documentation

Where older documents describe Telegram as the primary game platform or the web client as a wrapper, prototype, secondary surface, or later port, replace that framing with this decision. Preserve technical details that remain valid, but reinterpret platform-specific implementation as an integration layer around the standalone web game and shared backend.
