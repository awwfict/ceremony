# Ceremony backend testing strategy

Testing is part of implementation, not a post-launch task.

## Test layers

### 1. Domain unit tests
Keep gameplay rules independent from Telegram Serverless and persistence. Use deterministic random-number injection so tests never depend on luck.

Match-3 cases:
- board generation has the agreed 8 columns and 7 rows;
- a generated board has no accidental starting matches;
- only a horizontal neighbouring swap is accepted;
- non-adjacent, cross-row, malformed and out-of-range swaps are rejected without changing state;
- swaps that create no match are reverted and do not consume a move;
- matches of 3+ are detected horizontally and vertically, including overlapping runs;
- cascades, gravity and refill resolve consistently;
- moves never become negative and a finished run cannot accept more moves;
- score and resource rewards are calculated on the server, never accepted from client-supplied totals.

### 2. Backend action-service tests
The shared widget action service is tested with an in-memory repository implementing the same read / compare-and-swap contract as the database adapter. It currently covers:
- compact widget action parsing and payload length limits;
- one player's update cannot modify another player's session;
- missing sessions and stale board versions are rejected;
- duplicate/replayed requests cannot consume a second move;
- a successful move increments the persisted session version and updates board, moves and score;
- the Widget state is published before a move is committed, so a failed Telegram edit does not consume a turn.

The Telegram SDK handler still needs runtime-level tests through `npx tgcloud run` and a test bot. Do not treat the action-service tests as a substitute for those checks.

### 3. Persistence tests
- a saved game can be loaded after a fresh handler invocation;
- concurrent/repeated updates cannot duplicate a move or reward; the session version is used as an optimistic compare-and-swap guard;
- schema/version migration preserves player progress;
- initial player state is created exactly once.

### 4. Telegram integration checks
These cannot be fully replaced by unit tests. Before calling a build playable, verify on a real Telegram iOS client:
- the bot sends the widget successfully;
- the widget opens and reports readiness;
- horizontal drag input works without triggering chat scrolling;
- valid widget requests reach the handler;
- the server response updates the visible board;
- closing and reopening preserves the expected game state.

## Release gate

Do not deploy a playable build unless typecheck, unit tests and handler tests pass. Record real-device Telegram checks separately; a browser preview is not proof that the Telegram Widget runtime works.

## Tooling decision

Use Vitest for the shared JavaScript domain and action-service modules. Use Telegram Serverless' `npx tgcloud run` for the SDK-bound handler, then verify the full interaction on a real Telegram iOS client. Keep SDK-specific behavior out of the pure action-service tests.
