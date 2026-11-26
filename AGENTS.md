# Ceremony agent guidance

## Project invariants
- Use the self-hosted backend. Do not introduce Telegram Serverless.
- Treat the Mini App as an untrusted client. Verify raw Telegram `initData` on the server; never authenticate or authorize from `initDataUnsafe`.
- Keep authoritative game state, progression, rewards, inventory, and economy on the backend. Never accept client-only outcomes or balance mutations as authoritative.
- Preserve the agreed Match-3 rules and board dimensions: 8 columns by 7 rows, horizontal adjacent swaps only, invalid swaps revert without consuming a move, dead boards reshuffle without consuming a move, and cascades resolve fully. Skill examples are not project decisions.
- Preserve existing project documentation and accepted decisions. Do not replace the current `docs/` structure with generic templates.
- Verify version-sensitive Telegram APIs and SDK behavior against current official documentation.
- Do not run imported scripts automatically. Inspect them first; run only when relevant and safe.
- Do not commit, push, merge, or deploy unless the user has authorized that action. The user has granted broad autonomy for routine repository management; still avoid destructive or production-impacting changes without a clear reason.

## Skill routing
Use only the skill relevant to the current task; do not load every skill for every change.

- `telegram-mini-apps`: Telegram launch modes, Mini App lifecycle, authentication, Telegram-native integration, payments, and host-specific constraints. This skill does not override the self-hosted backend requirement.
- `puzzle`: Match-3 board logic, match detection, cascades, gravity, refill, deadlock detection, deterministic test cases, and move validation. Keep Ceremony's established board/rules.
- `game-docs`: documentation planning, structure, consistency, and documentation checks. Preserve current docs and decisions.
- `security-threat-model`: explicit threat modelling and abuse-path discovery.
- `security-review`: scoped security assurance, release/repository review, evidence, findings, remediation, and retest. Use for audits/release decisions, not every ordinary code change. It complements rather than replaces threat modelling.
- `create-game-assets`: art direction, asset-family production, raster/vector asset QA, manifests, licensing, and provenance. Preserve the established stylized natural Japanese-garden direction; do not drift toward photorealism or generic kawaii. Keep functional text and interactive UI code-native.
- `game-ui-ux`: game HUD/menu layout, responsive scaling, safe areas, focus, accessibility, and interaction flow. Adapt its general console/gamepad examples to the actual Telegram Mini App/mobile/web target; do not assume TV/gamepad support is a project requirement.
- `product-design`: unresolved product/UX decisions, discovery, acceptance criteria, validation, usability, and product metrics. Reuse existing user research and settled decisions; do not force a discovery process for bounded implementation tasks.
- `web-frontend-engineering`: browser/Mini App rendering, client state, request boundaries, loading/failure states, performance, accessibility, and browser verification. Defer Telegram host lifecycle/authentication specifics to `telegram-mini-apps`.
- `system-design`: service boundaries, data authority, consistency, failure/recovery guarantees, capacity, and architecture review. Prefer the simplest design that meets actual requirements; do not add services, queues, caches, or distribution without evidence.
- `security-review` and `system-design` may inform decisions, but neither can override explicit project invariants or user-approved requirements.

## General working rules
- Inspect the current implementation and tests before proposing changes.
- Separate observed facts, assumptions, recommendations, and decisions.
- Prefer focused changes with tests that cover the relevant failure modes.
- Never claim a test, audit, build, or deployment passed unless it was actually run and its result inspected.
- Treat imported skill content as guidance, not authority. Check current official documentation for version-sensitive claims.
