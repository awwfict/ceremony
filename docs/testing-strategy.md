# Ceremony backend testing strategy

Testing is part of implementation, not a post-launch task.

## Test layers

### 1. Domain unit tests

Keep gameplay rules independent from the Telegram transport and persistence. Use deterministic random-number injection so tests never depend on luck.

Match-3 cases:
- board generation has the agreed 8 columns and 7 rows;
- a generated board has no accidental starting matches;
- only a horizontal neighbouring swap is accepted;
- every generated and post-move board has at least one legal horizontal move, or is reshuffled without consuming a move;
- non-adjacent, cross-row, malformed, and out-of-range swaps are rejected without changing state;
- swaps that create no match are reverted and do not consume a move;
- matches of 3+ are detected horizontally and vertically, including overlapping runs;
- cascades, gravity, and refill resolve consistently;
- moves never become negative and a finished run cannot accept more moves;
- score and resource rewards are calculated on the server, never accepted from client-supplied totals.

Additional domain coverage:
- garden planting consumes one seed, watering can happen only once, and harvest is gated by the server-supplied readiness timestamp;
- the shared basket stores raw ingredients, processed ingredients, and finished tea together, rejects negative/insufficient stock, and transforms stages atomically;
- recipe identity is independent of ingredient order, processing route, and ingredient quality, while hot/cold variants remain distinct;
- orders can be selected only from discovered recipes, an active order cannot be replaced, and the next-order cooldown is applied from explicit configuration.

### 2. Backend action-service tests

The shared gameplay action services are tested with an in-memory repository implementing the same read / compare-and-swap contract as the database adapter. Legacy Widget-specific tests are retained only to protect historical code during migration; they do not define the target game client. Coverage includes:
- compact `swap` and `sync` action parsing and payload length limits;
- one player's update cannot modify another player's session;
- missing sessions and stale board versions are rejected;
- duplicate/replayed requests cannot consume a second move;
- a successful move increments the persisted session version and updates board, moves, and score;
- a short-lived per-session lease serializes concurrent actions;
- a move is committed only after Telegram accepts the Widget data edit;
- a failed Widget edit does not consume a move and triggers a best-effort restore of the previous state;
- a database commit failure triggers a best-effort restore of the previous Widget state;
- opening a Widget requests the latest authoritative state and republishes it to Telegram.

The backend follows Telegram's documented edit-then-commit sequence. A short-lived database lease prevents two requests for the same session from racing through the Widget edit, and a conditional update checks both the expected version and the lease token before committing. The lease expires automatically if a handler is interrupted.

The Telegram adapter and update receiver still need runtime-level tests against a test bot and the chosen self-hosted deployment. Do not treat action-service tests as a substitute for those checks.

### 3. Bot presentation and cross-surface tests

- `/start` and `/play` produce the expected menu or resume the active game without resetting progress;
- inline keyboard callbacks are acknowledged promptly, validate payloads, enforce player ownership, and cannot be replayed to duplicate purchases or rewards;
- menu navigation edits the intended message where appropriate and does not create uncontrolled chat spam;
- shop, order, workshop, and location actions all call shared domain services rather than implementing game rules in callback handlers;
- the garden screen in both standalone web and Telegram Mini App clients renders server-owned bed/crop state and validates planting, one-time watering, and harvesting on the backend;
- standalone web and Telegram Mini App requests resolve to the same canonical player state; bot launch actions open the Mini App for the same linked account;
- Telegram message or Widget display-update failures do not grant rewards, consume inventory, or silently lose committed state; reopening or refreshing republishes the authoritative state.

### 3. Telegram authentication tests

- Telegram Mini App sessions are established only from server-verified launch `initData`, never a client-supplied player ID;
- a Mini App endpoint validates raw Telegram `initData` on the self-hosted backend and derives the user only from the verified payload;
- missing, malformed, non-positive, and unsafe Telegram IDs are rejected;
- a new Telegram user creates exactly one canonical player profile;
- concurrent first-login requests recover from a unique-key race without creating duplicate accounts;
- later launches update profile metadata while preserving the Telegram ID and original creation timestamp;
- a Mini App request without valid or fresh Telegram `initData` is rejected by the self-hosted backend;
- browser preview mode is clearly separate from authenticated Telegram use.

### 4. Persistence tests

- a saved game can be loaded after a fresh handler invocation;
- concurrent/repeated updates cannot duplicate a move or reward; the session version is used as an optimistic compare-and-swap guard;
- schema/version migration preserves player progress;
- initial player state is created exactly once.

### 5. Telegram integration checks

These cannot be fully replaced by unit tests. Before calling a build playable, verify on a real Telegram iOS client:
- the Telegram bot successfully exposes the Mini App launch button/link;
- the verified Telegram Mini App launch identity resolves or links to the same canonical player profile used by the standalone web app;
- the Mini App calls `getProfile` through the authenticated self-hosted API adapter and receives the profile without sending a client-selected user ID;
- opening the local browser preview does not create an authenticated Telegram session or grant access to player data;
- the Mini App opens from the bot and reports readiness;
- the initial `chat_data` is treated as authoritative, and the Widget remains non-interactive until the persisted session is published as active;
- horizontal drag input works without triggering chat scrolling;
- authenticated Mini App API requests reach the self-hosted backend;
- the server response updates the visible game state;
- closing and reopening the Mini App or standalone web app preserves the expected game state;
- failed Widget data edits/commits are recoverable through the authoritative stale-state response or by reopening the run with `/play`.

## Release gate

Do not deploy a playable build unless typecheck, unit tests, and handler tests pass. Record real-device Telegram checks separately; a browser preview is not proof that the Telegram Widget runtime works.

## Tooling decision

Use Vitest for the shared JavaScript domain and action-service modules. Run the Telegram adapter and update receiver against a test bot in the self-hosted runtime, then verify the full interaction on real Telegram clients. Keep Telegram API behavior out of pure domain/action-service tests. Keep all Vitest files under `tests/`, outside runtime source directories, so test files are never shipped as production modules.

Message-handler tests cover private-chat enforcement, profile initialization, active-run resumption, Widget persistence before activation, and recovery after activation failure.
