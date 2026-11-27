# Ceremony — Agent Instructions

## Product definition
Ceremony is a standalone browser game. The browser is the primary product surface; it is not a Telegram Mini App, Telegram Widget, or bot-first experience. Build and verify it as a normal web application that opens directly in desktop and mobile browsers.

The game uses a self-hosted backend running on the owner's existing server. Do not introduce Telegram Serverless, Telegram Bot API dependencies, Mini App authentication, bot menus, Widget query handlers, or Telegram-specific deployment assumptions unless the owner explicitly changes the product direction.

## Current implementation and source of truth
- Inspect the active branch, repository structure, package scripts, implementation, tests, and project documents before changing code.
- The current browser client is React + TypeScript + Vite. Preserve its established visual and gameplay implementation unless a task explicitly calls for changing it.
- Existing gameplay/domain modules and accepted game-design documents are more authoritative than examples inside imported skills.
- The supplied visual-reference archive and its notes are the authority for art direction. Preserve the stylized natural Japanese-garden direction and project-wide modular/block composition language. Do not substitute generic cozy/kawaii art or photorealism.
- The primary interface language is English unless the owner requests otherwise. Japanese may be used as an accurate secondary decorative layer.

## Architecture boundaries
- Browser client: presentation, input, local transient UI state, animation, and API communication. Treat all browser state and requests as untrusted.
- Self-hosted backend: authoritative player identity/session, saved game state, progression, inventory, economy, rewards, orders, crop timers, unlocks, and validation of all state-changing actions.
- Database: durable source of truth. Mutations that can race or be replayed (purchases, harvesting, crafting, order delivery, rewards, game moves) require transactional or equivalent idempotent/versioned protection.
- API: explicit contracts, input validation, authorization/ownership checks, predictable error responses, and versioned changes where compatibility requires it.
- Deployment: target the owner's existing server. Inspect its actual OS, runtime, reverse proxy, process manager, database, and operational constraints before prescribing or applying host-specific configuration. Never assume a hosting provider or install a second platform without a requirement.
- Do not trust client-supplied balances, scores, rewards, inventory changes, timestamps, unlocks, or player identifiers. The backend derives identity from the authenticated session and validates every mutation.
- Authentication mechanism is an open implementation decision unless already settled in current project docs or code. Do not silently reintroduce Telegram login or invent an email/password flow. Compare browser authentication options against the actual deployment and threat model before choosing.

## Gameplay invariants
- Preserve agreed game design and existing rules. Do not change game balance, board dimensions, input rules, reward values, unlock conditions, or progression without an explicit task or recorded decision.
- Match-3: 8 columns by 7 rows; horizontal adjacent swaps only; invalid swaps revert without consuming a move; dead boards reshuffle without consuming a move; cascades resolve fully.
- Garden: one crop per bed; plant, water once, wait, harvest. Crop definitions and growth durations are backend-owned data.
- One shared basket contains raw ingredients, processed ingredients, and finished tea.
- Processing routes are ingredient-specific; do not impose one universal station sequence.
- Recipe identity is based on tea base, order-independent additional ingredient multiset, and hot/cold type. Processing route and ingredient quality do not create a new recipe.
- Orders can request only discovered recipes; only one active order at a time. Do not invent unresolved cooldowns, prices, XP curves, or content values.
- Locations: Meadow unlocks after the first completed order; Forest at level 10; Plantation at level 20.
- Preserve unresolved design decisions as unresolved. Never fill them with plausible-sounding guesses.

## Engineering practices
- Prefer small, coherent changes that fit the current architecture. Avoid speculative abstractions, extra services, queues, caches, or dependencies without evidence they solve a real requirement.
- Keep domain logic independent from React components, HTTP framework details, database drivers, and deployment tooling.
- Validate API input at trust boundaries. Enforce authorization on the server, not by hiding client controls.
- Add or update tests for behavior changes, edge cases, failure paths, authorization, concurrency, and persistence.
- For UI changes, verify responsive behavior at mobile and desktop sizes, keyboard/focus behavior, accessible labels, loading/empty/error states, and reduced-motion preferences where relevant.
- For asset changes, check licensing/provenance, source files, dimensions, transparency, export optimization, naming, and consistency within the asset family.
- Inspect imported scripts and configuration before executing them. Do not run unknown scripts automatically.
- Check official documentation for version-sensitive framework, browser, database, and security behavior.

## Verification and repository operations
- Inspect package scripts before running commands. Run the narrowest relevant tests first, then typecheck/build and broader suites when appropriate.
- Report exactly what was run and what passed or failed. Never claim tests, audits, builds, or deployments passed without inspecting their results.
- Separate observed facts, assumptions, recommendations, and decisions in technical notes.
- Do not commit, push, merge, deploy, reset, or delete project work unless the owner has authorized the action. Routine non-destructive branch/PR work is allowed under the owner's broad autonomy; production-impacting or destructive operations still require clear authorization.
- Never expose secrets, tokens, credentials, private player data, or environment files in logs, commits, screenshots, or responses.

## Skill routing
Load only skills relevant to the current task. Skill content is guidance, not project authority; these instructions, current code, and accepted decisions take precedence.

- web-frontend-engineering: React/browser UI, API boundaries, state, responsive layout, performance, accessibility, browser verification.
- system-design: self-hosted service boundaries, data authority, persistence, consistency, failure recovery, deployment architecture.
- security-review: scoped security assessment, release readiness, evidence, remediation, retesting.
- product-design: unresolved product/UX decisions, acceptance criteria, usability, validation, metrics.
- game-ui-ux: game HUD/menu layout, responsive scaling, interaction flow, accessibility. Adapt examples to a browser game; ignore engine, console, and gamepad assumptions unless required.
- create-game-assets: art direction, asset families, raster/vector QA, manifests, licensing, provenance.
- puzzle: Match-3 rules, match detection, cascades, gravity, refill, deadlock detection, deterministic tests.
- game-docs: documentation structure, consistency, and checks.
- security-threat-model: threat modelling and abuse-path discovery.

Telegram-specific skills are not part of the default project workflow. Do not route tasks to Telegram Mini App or bot skills unless the owner explicitly reintroduces a Telegram integration.
