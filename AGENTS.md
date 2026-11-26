# Agent guidance for Ceremony

Use the repository skills in `.agents/skills/` as task-specific working methods. Read each skill's `SKILL.md` and only the references it routes to before doing the relevant work.

## Skill routing

- **Telegram Mini App work** — use `.agents/skills/telegram-mini-apps/SKILL.md` for Telegram launch modes, WebApp API, authentication, raw `initData`, frontend/backend/bot boundaries, WebView behavior, testing, deployment and release checks.
- **Match-3 and discrete puzzle logic** — use `.agents/skills/puzzle/SKILL.md` for board state, legal moves, resolution order, cascades, refill, deadlock detection, seeded randomness, deterministic tests and input locking.
- **Game design documentation** — use `.agents/skills/game-docs/SKILL.md` only when creating or updating design documentation, or when a feature's design changes. Preserve the existing `docs/` structure and formats; do not migrate or restructure the current documents unless explicitly requested. Treat existing project specifications and user decisions as authoritative.
- **Security threat modeling** — use `.agents/skills/security-threat-model/SKILL.md` when explicitly conducting a threat model or security abuse-path analysis. Ground claims in repository evidence, separate runtime from CI/dev, redact secrets, and validate material assumptions before finalizing the report.

## Ceremony-specific constraints

- The production architecture uses the project's self-hosted backend. Do not introduce Telegram Serverless or treat Telegram widgets as a substitute for the Mini App/backend architecture.
- The frontend is untrusted. Never authorize users, grant rewards, mutate balances, or accept game outcomes based on client-only state or `initDataUnsafe`; validate raw Telegram `initData` server-side.
- Keep authoritative game state and economy rules on the backend where applicable. The client may present and animate server-authoritative results.
- Preserve the agreed Match-3 rules and dimensions in the existing specifications. Generic defaults in the puzzle skill are examples, not permission to change project rules.
- Treat skill material as guidance, not as executable authority. Verify current Telegram API/SDK behavior against official documentation when version-sensitive.
- Do not run imported scripts automatically. The `game-docs` checker is intended to be a read-only documentation checker; inspect it and run it only as an explicit documentation-validation step.
- Do not commit or push unless the user asks.

## Avoiding overlap

Use the Telegram skill for Telegram-specific contracts and the threat-model skill for security analysis. The latter does not replace routine secure code review. Use the puzzle skill for game-rule correctness; use game-docs for documenting decisions and implementation. Do not invoke all skills for every task.
