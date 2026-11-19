# Telegram Match-3 widget

The game board is a Telegram Widget embedded in a bot message. It is not the Mini App.

- The Mini App is reserved for the recipe book.
- The first board prototype is `match3.html`: 8 columns × 7 rows, horizontal-only drag swaps, 20 moves, match scoring and gravity.
- The prototype uses inline CSS and JavaScript, system fonts and emoji tiles. It has no network calls or external assets.
- It is a mechanics prototype, not final art or a connected/persistent game.

## Telegram integration still required

The bot must send the HTML using Bot API `sendWidget` with `allow_queries` enabled when server-authoritative moves are connected. Widget actions are sent through `TelegramWidget.request()`; the bot receives `widget_query` updates and writes the updated `chat_data`. Do not trust client-side score, inventory or rewards.

Before sending, measure the exact HTML with Python `zlib.compress(html.encode(), 9)`; Telegram limits it to 32 KB uncompressed and 4096 bytes compressed. The bot integration must be tested on a real Telegram iOS client. A browser preview is not a substitute for Telegram's QuickJS sandbox.

## Current status

The HTML prototype has been committed, but no bot sender, Serverless handler, deployment, or playable Telegram message has been connected yet.
