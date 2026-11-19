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

### 2. Backend handler tests
Run handlers with mocked Telegram SDK and mocked storage:
- /start creates or loads the correct player state;
- widget_query payloads are validated and routed;
- one player's update cannot read or modify another player's state;
- malformed, oversized, stale and unsupported requests fail safely;
- duplicate/replayed requests do not award resources twice;
- storage failures return a safe error and do not partially apply rewards;
- successful moves persist the authoritative board, moves, score and earned resources.

### 3. Persistence tests
- a saved game can be loaded after a fresh handler invocation;
- concurrent/repeated updates cannot duplicate a move or reward;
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

Use a TypeScript-compatible test runner for domain and handler tests. Finalise the runner and handler test harness after confirming the exact Telegram Serverless SDK/runtime APIs, rather than guessing at undocumented mocks.
