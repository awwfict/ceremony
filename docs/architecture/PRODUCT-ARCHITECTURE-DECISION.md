# Product Architecture Decision: Standalone Web Game with Telegram Mini App

**Status:** Accepted  
**Scope:** Product direction, client surfaces, Telegram integration, accounts, backend, and release planning

## Product direction

Ceremony is a complete standalone web game. It must run directly in desktop and mobile browsers without requiring Telegram. Telegram is an additional way to launch and play the same game, not the architecture that defines or limits the product.

The Telegram experience consists of **one Telegram bot with the game opened inside it as a Telegram Mini App**. The bot is the Telegram entry point and integration required to launch the Mini App. The Mini App is the actual game interface within Telegram. These are not two separate game products, and the bot is not a separate companion game/interface that duplicates the Mini App.

## Platform and account model

Use the explicit product grouping **Web + Telegram + Mini App + Account**. These terms describe distinct responsibilities, not four separate game products:

- **Web:** the standalone browser game.
- **Telegram:** the Telegram bot and its Bot API integration; it is the entry point used to open the game inside Telegram.
- **Mini App:** the actual game client running inside Telegram, launched from the bot.
- **Account:** the player's persistent identity and progression, shared between standalone Web and Telegram + Mini App. The account must not be synonymous with a Telegram user ID.

The Telegram route is therefore **Telegram + Mini App + Account**: the bot launches the Mini App, and the player signs into or links to their persistent Ceremony account. The bot is not a second gameplay interface.

## Client surfaces

- **Standalone web app:** The complete game, accessible directly through a browser without Telegram.
- **Telegram bot + Mini App:** One Telegram bot provides the entry point (for example, /start and an Open/Play button) and launches the Telegram Mini App. The Mini App presents the same complete game experience inside Telegram's WebView, adapted to its viewport, safe areas, input, and platform capabilities.
- **Shared game client:** The standalone web app and Telegram Mini App use the same game client and gameplay implementation. Platform-specific behavior belongs in thin adapters; do not fork gameplay or build a reduced Telegram-only version.

Bot commands, launch buttons, and Telegram-native messaging/notifications are part of the Telegram integration around the Mini App. They do not constitute a separate companion product or a second game UI.

## Shared platform

Both client surfaces use the same backend, authoritative game rules, account model, persistence, progression, economy, and player data. Progress must remain consistent when a player switches between the standalone browser and Telegram.

The account model must not require Telegram. Telegram authentication is the identity provider used when launching through Telegram; the standalone web app must support an appropriate non-Telegram authentication/session path. Additional identity providers may be added without changing the player model.

## Architectural constraints

1. Core gameplay and account ownership must not depend on Telegram APIs or Telegram WebView.
2. Do not fork gameplay logic or maintain separate progression/save systems for web and Telegram.
3. Keep Telegram launch/auth validation, viewport and safe-area handling, haptics, and bot messaging in integration/adaptation layers.
4. Treat the standalone web app as a first-class product, not merely a preview or fallback for the Mini App.
5. The Telegram bot is the launch and messaging integration for the Mini App; do not model it as a separate companion game or separate client surface.
6. Keep the backend deployable on the project's own server infrastructure; do not introduce a serverless requirement by default.
7. Design responsive input and layout for desktop browsers, mobile browsers, and Telegram's Mini App environment.

## Terminology

Use **Web** for the standalone browser game; **Telegram** for the bot and Telegram integration; **Mini App** for the game client running inside Telegram; and **Account** for the persistent player identity and progress shared across Web and Telegram + Mini App. Use the grouping **Telegram + Mini App + Account** when describing the Telegram experience as a whole.

Describe the Telegram route as "open the game in the bot" or "launch the Mini App from the bot." Avoid describing the bot and Mini App as two separate products, or Ceremony as a Telegram-only game with a web port.

## Migration rule

Where older documents describe Telegram Widgets as the primary game surface, a Telegram-native/bot-first product, a Telegram-only identity model, or a web client as a wrapper/prototype, replace that framing with this decision. Preserve technical details that remain valid, but move Telegram-specific concerns into the integration layer. Mark obsolete implementation-specific plans (such as Telegram Widgets or Telegram Serverless) as historical/deprecated unless they are explicitly retained as a supported requirement.