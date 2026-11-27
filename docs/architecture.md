# Web Application Architecture

## Product boundary
Ceremony is a standalone browser game. Players open it directly in desktop or mobile browsers. The browser client is not hosted inside Telegram and does not depend on a bot, Telegram Mini App, Telegram Widget, or Telegram identity.

The production application uses the owner's self-hosted backend on their existing server. The browser frontend and backend communicate through an explicit HTTP API. The database is the durable source of truth for player state.

## Responsibilities
### Browser client
- Render the game world, screens, HUD, inventory, garden, Match-3, workshop, collection, orders, and shop.
- Handle input, navigation, animation, responsive layout, and transient presentation state.
- Fetch game projections and submit player intents through the API.
- Display loading, empty, offline, validation, and recoverable error states.
- Never be trusted to decide balances, rewards, scores, ownership, progression, timers, or authoritative outcomes.

### Self-hosted backend
- Authenticate browser sessions and derive player identity from the verified session.
- Validate and authorize every state-changing request.
- Own game rules, progression, unlocks, inventory, orders, recipes, crop lifecycle, economy, and reward calculations.
- Persist state and coordinate concurrent or repeated actions safely.
- Expose health/readiness and operational diagnostics without leaking secrets or player data.
- Run scheduled work such as daily shop refreshes if and when those systems are implemented.

### Database
- Store canonical player profiles and durable game state.
- Enforce ownership relationships and uniqueness constraints.
- Support transactions or equivalent concurrency controls for purchases, harvests, crafting, order delivery, rewards, and game moves.
- Use explicit migrations. Do not rely on application startup to silently mutate production schema.

## Authentication and session model
The project must use a browser-appropriate authentication/session mechanism. Do not assume Telegram initData, Telegram IDs, bot tokens, or Telegram login. Do not invent a login provider or credential flow without checking current project decisions and deployment constraints.

Whichever mechanism is selected must be verified by the backend, bind every request to a server-derived player identity, protect session credentials in transit and at rest, support expiry and revocation, and use secure cookie settings and CSRF protection where required by the selected design.

Authentication remains an explicit architecture decision until confirmed by current code or owner approval. A local development preview may use a clearly isolated development identity, but it must never be mistaken for production authentication.

## API and trust boundaries
Clients submit intents, not outcomes. For example, the browser may request a horizontal tile swap, planting, watering, harvesting, processing, mixing, buying, selling, or order delivery. The backend loads current state, checks ownership and preconditions, executes domain rules, persists the mutation, and returns the authoritative result.

Validate all request bodies, path parameters, query parameters, and session context. Reject stale, malformed, unauthorized, unsupported, duplicate, and replayed mutations safely. Use idempotency keys or equivalent protections for operations that may be retried after a network failure. Use optimistic version checks or transactions where concurrent tabs/actions could conflict.

Do not accept client-supplied balances, rewards, scores, XP, unlocks, item ownership, crop readiness, or player IDs as authoritative. Avoid putting secrets or trusted state in client-visible identifiers.

## Domain boundaries
Keep game rules in framework-independent domain modules. HTTP handlers should validate/translate requests and call domain services; database adapters should implement explicit persistence contracts.

Suggested domains:
- garden: beds, seeds, planting, one-time watering, readiness, harvest.
- exploration: locations, Match-3 moves, resource drops, run lifecycle.
- workshop: ingredient-specific processing and tea mixing.
- basket: shared inventory for raw ingredients, processed ingredients, and finished tea.
- recipes: canonical recipe identity and discovered collection.
- orders: one active order, recipe eligibility, delivery, cooldown.
- shop: daily stock and purchases.
- economy: sales, coin mutations, configured valuation.
- progression: XP, levels, unlocks, rewards.
- identity: browser sessions and player ownership.
- platform: HTTP transport and infrastructure adapters only.

Keep React components free of persistence logic. Keep domain modules independent of React, HTTP framework details, and database drivers. Use explicit interfaces for clocks, random sources, repositories, and external services where deterministic tests require them.

## Gameplay invariants
- Match-3 board: 8 columns by 7 rows.
- Only horizontal adjacent swaps are allowed.
- Invalid swaps revert without consuming a move.
- Dead boards reshuffle without consuming a move.
- Cascades resolve fully.
- Garden cycle: plant, water once, wait, harvest.
- One crop per garden bed.
- One shared basket stores raw ingredients, processed ingredients, and finished tea.
- Processing route depends on the ingredient; do not impose a universal sequence.
- Recipe identity consists of tea base, order-independent additional ingredient multiset, and hot/cold choice. Processing method and ingredient quality do not create a new recipe.
- Orders may request only discovered recipes; one active order at a time.
- Meadow unlocks after the first completed order; Forest at level 10; Plantation at level 20.
- Do not invent values for unresolved prices, cooldowns, XP thresholds, drop rates, or content catalogs.

## Persistence and consistency
Use database transactions for multi-step mutations that must succeed or fail together. Examples include consuming ingredients and creating finished tea, consuming a seed and planting a crop, harvesting and crediting inventory, purchasing an item and debiting coins, or delivering an order and crediting rewards.

Protect against duplicate submissions and concurrent requests. A failed response after a committed transaction must not allow the same reward to be claimed twice. Store timestamps and calculate time-based eligibility on the server. The browser may display a countdown, but it cannot decide when a crop is ready or a cooldown has elapsed.

## Deployment
Deploy to the owner's existing server. Before writing host-specific instructions, inspect the actual OS, runtime versions, reverse proxy, TLS termination, process manager, database availability, firewall, backups, and existing services. Do not assume Docker, a particular Linux distribution, a managed platform, or a hosting provider unless verified.

Keep secrets in server-side environment configuration or an available secrets manager. Provide health/readiness checks, structured logs with sensitive fields redacted, database backup/restore procedures, migration/rollback guidance, and a documented update process. Never deploy or alter production infrastructure without explicit authorization.

## Testing
- Unit-test domain rules and deterministic edge cases.
- Integration-test API validation, authentication, authorization, persistence, transactions, and idempotency.
- Test concurrent/replayed mutations for purchases, harvesting, crafting, order delivery, and rewards.
- Test browser flows against API loading, offline, empty, and error states.
- Verify mobile and desktop layouts, keyboard/focus behavior, accessible controls, and reduced-motion handling.
- Run typecheck, tests, production build, and dependency/platform compatibility checks as applicable. Report actual command results; never infer success.
