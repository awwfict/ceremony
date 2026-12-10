# Online backend foundation

## Product boundary

Ceremony is a browser-first web game. Telegram, Telegram Mini Apps, HTML Widgets, bots and Telegram Serverless are not runtime dependencies. The browser client communicates with the self-hosted HTTP API over HTTPS. Guest/local preview behavior remains available until account and cloud-save flows are deliberately integrated.

## Initial stack

- Node.js 22.12+ and TypeScript.
- Fastify 5 HTTP API.
- PostgreSQL 17.
- Drizzle ORM with the postgres.js driver.
- Docker Compose for the API and database.
- Caddy or an existing reverse proxy terminates TLS; the API is not exposed directly to the public internet.
- Vitest for server tests.

## Runtime boundaries

- `src/` remains the existing browser game.
- `server/` is an independently built API service.
- The API owns authenticated player state and validates all mutations. The browser is an untrusted client.
- The domain modules under `src/game/domain/` are currently browser-imported JavaScript modules. They must not be imported directly by the server until they are moved into a shared, platform-neutral package and covered by parity tests.
- PostgreSQL is private to the Docker network. Only the API connects to it.
- The API exposes liveness and readiness separately. Readiness checks PostgreSQL; liveness does not.
- No credentials are committed. Root deployment configuration is supplied through an untracked `.env` file.

## Security baseline

- Strict configured CORS origin; no wildcard origin.
- Helmet security headers.
- Global request rate limit and a 64 KiB request body limit.
- Structured request logging; secrets and authentication payloads must never be logged.
- Graceful shutdown closes HTTP and PostgreSQL connections.
- Database is not published to the host by Compose.
- Authentication, session storage, CSRF strategy, account recovery, and data-retention policy are intentionally not invented in this foundation. They must be designed before player endpoints are exposed.

## Next implementation gates

1. Establish migration tooling and the first schema only after the player/account model and save format are specified.
2. Design guest-to-account upgrade and email/password or passwordless sign-in; no auth mechanism is assumed yet.
3. Move reusable game rules into a shared package without duplicating behavior, then test client/server parity.
4. Define versioned API contracts and transactional command handling with idempotency for economy-changing actions.
5. Add integration tests against a real disposable PostgreSQL instance.
6. Add deployment proxy configuration, backups, restore drills, monitoring and release rollback.

## Local development

Copy `server/.env.example` to `server/.env`, set a local PostgreSQL URL, then run:

```bash
cd server
npm install
npm run typecheck
npm test
npm run dev
```

The Compose file is a production-shaped service boundary, not a complete public deployment recipe. Set `POSTGRES_PASSWORD` and `WEB_ORIGIN` in a root `.env` file before starting it. Add the reverse proxy and domain-specific TLS configuration before exposing the service.
