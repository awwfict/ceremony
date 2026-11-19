# Telegram Match-3 Widget

The game board is a Telegram Widget embedded directly in a bot message. It is not a Mini App.

- The Widget is the primary game surface.
- The Mini App is reserved for the recipe book / collection.
- `match3.html` is the current mechanics prototype: 8 columns × 7 rows, horizontal-only drag swaps, placeholder tile types, a placeholder 20-move run, placeholder scoring, and gravity. The move count, tile/resource catalog, scoring, and reward conversion are not agreed game rules and must be replaced only after those decisions are made.
- The prototype uses inline CSS and JavaScript, system fonts, and emoji tiles. It has no network calls or external assets.
- It is not yet connected to the backend and its local score/state must never be used as an authoritative game result.

## Widget constraints and integration

A Widget is a self-contained HTML document with strict uncompressed and compressed size limits. It runs in Telegram's sandbox: no network requests and no external scripts, styles, fonts, or images. Keep assets inline or use compact built-in/system rendering. Use only APIs documented in Telegram's Widget runtime profile; do not assume that every browser DOM method is available.

The Widget sends compact actions through `TelegramWidget.request(data)`. For Match-3, the client sends only a requested horizontal swap; it must not send or decide the resulting score, inventory, or rewards. When the Widget opens in the private chat, it also sends a small background `sync` request to refresh its state from the authoritative database.

The bot receives `widget_query` updates. The handler must validate the authenticated Telegram user, chat/message context, current persisted session, and requested move. It must answer every query within 15 seconds, including invalid or stale actions. Persistent Widget display data is changed separately from the query answer.

The database is authoritative. Each action acquires a short-lived per-session lease. A valid move updates Telegram's Widget data first, then commits through a conditional version-and-lease check. If the edit fails, no move is consumed; if the database commit fails, the handler attempts to restore the previous Widget data. An open-time `sync` request repairs persistent state after an interrupted request. An unchanged Widget data edit is treated as success.



Before sending, measure the exact HTML with `zlib.compress(html.encode(), 9)` and check Telegram's current Widget limits. The final implementation must be tested in the real Telegram iOS client; a browser preview is not a substitute for Telegram's sandbox.

## Current status

- `match3.html`: standalone mechanics prototype.
- `tgcloud/lib/match3.js`: shared authoritative Match-3 rules.
- `tgcloud/lib/widget-actions.js`: compact action parsing, ownership/version validation, optimistic session updates, and Widget state synchronization.
- `tgcloud/lib/widget-html.js`: production Widget HTML, which reads server-owned chat state, requests a sync when it opens, and sends versioned swap requests.
- `tgcloud/schema.js`: persistent Match-3 session table.
- `tgcloud/handlers/message.js`: sends a new game Widget on `/start` or `/play` and creates its session.
- `tgcloud/handlers/widget_query.js`: validates swaps and sync requests, updates the session and Widget state, and answers each query.
- `src/game/match3.ts`: typed frontend re-export of the shared Match-3 implementation.

The code is committed but not deployed to Telegram Serverless. The bot still needs a real deployment, database migration, and a real Telegram iOS test before this can be called playable.
