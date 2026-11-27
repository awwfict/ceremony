# Ceremony testing strategy

Testing is part of implementation, not a post-launch task.

## Test layers

### 1. Domain unit tests

Keep gameplay rules independent from browser UI, HTTP transport, and persistence. Use deterministic random-number injection so tests never depend on luck.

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
- score and resource rewards are calculated by the backend, never accepted from client-supplied totals.

Additional domain coverage:
- garden planting consumes one seed, watering can happen only once, and harvest is gated by the backend readiness timestamp;
- the shared basket stores raw ingredients, processed ingredients, and finished tea together, rejects negative/insufficient stock, and transforms stages atomically;
- recipe identity is independent of ingredient order, processing route, and ingredient quality, while hot/cold variants remain distinct;
- orders can be selected only from discovered recipes, an active order cannot be replaced, and the next-order cooldown is applied from explicit configuration.

### 2. Backend API and action-service tests

Test API handlers and domain services with an in-memory repository implementing the same read/write or compare-and-swap contract as the database adapter. Cover:
- request schema validation, payload limits, and unsupported actions;
- one player's request cannot modify another player's state;
- missing sessions and stale state versions are rejected;
- duplicate/replayed requests cannot consume a second move or award a second reward;
- successful mutations update persisted state and its version;
- concurrent actions cannot race through purchases, harvesting, crafting, or order delivery;
- transaction/commit failures do not partially mutate state;
- failed responses can be retried safely without duplicating a committed operation;
- refreshing or reopening a game session returns the latest authoritative state.

### 3. Browser authentication and session tests

Once an authentication mechanism is selected, test that:
- every protected API request is bound to a server-verified session;
- client-supplied player identifiers cannot select or impersonate another account;
- missing, malformed, expired, revoked, and tampered session credentials are rejected;
- session cookies use appropriate secure settings when cookie-based sessions are selected;
- CSRF defenses are present where required by the selected session design;
- account initialization is idempotent under concurrent first-session requests;
- local development identity is isolated from production authentication and cannot grant production access.

### 4. Browser UI and end-to-end tests

- core navigation works at supported mobile and desktop viewport sizes;
- garden, Match-3, workshop, collection, orders, and shop load their authoritative data;
- user actions show pending, success, validation, and recoverable failure states;
- refreshing or reopening preserves persisted progress;
- offline/network interruption does not duplicate purchases, rewards, or item consumption;
- keyboard navigation, focus visibility, accessible names, and reduced-motion behavior are verified;
- browser storage is not treated as authoritative game state.

### 5. Persistence and integration tests

- saved game state can be loaded after a fresh API process/request;
- concurrent/repeated updates cannot duplicate a move, item consumption, or reward;
- schema/version migration preserves player progress;
- initial player state is created exactly once;
- transactions roll back fully on failure;
- backups can be restored in a non-production test environment.

## Release gate

Do not call a build release-ready unless typecheck, unit tests, backend integration tests, and production build pass. Record browser/device coverage separately. A local development preview is not proof that the production API, authentication, persistence, or deployment works.

## Tooling

Use the repository's configured test runner (currently Vitest) for domain and service modules. Use browser automation for end-to-end UI checks where configured. Keep test files outside runtime source directories so test files are never shipped as production modules.
