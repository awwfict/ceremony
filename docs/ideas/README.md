# Ideas and Explorations

This directory is an isolated product-ideas area. It is intentionally outside the game's implementation, architecture, and release-planning sources of truth.

## Non-authoritative by default

Everything recorded here is an idea, hypothesis, wish, or speculative direction unless it is explicitly promoted through the process below.

Ideas in this directory MUST NOT:
- change game rules, domain models, APIs, persistence, economy, progression, UI requirements, or architecture;
- create implementation tasks or release commitments by implication;
- override approved product/architecture decisions or existing project documentation;
- be treated as approved merely because they are written down, detailed, or discussed repeatedly.

The implementation and release teams should not use this directory as a specification.

## Promotion process

An idea can affect the active project only after an explicit review and promotion decision. Before promotion:

1. Clarify the player value and the problem it solves.
2. Check compatibility with the current product vision, architecture, security, and release constraints.
3. Identify dependencies, costs, risks, and alternatives.
4. Decide whether to reject, keep exploring, defer, or promote.
5. If promoted, write a separate approved specification in the appropriate authoritative location and update architecture/release documents only where required.

Promotion must be explicit. Silence, enthusiasm, brainstorming, or a request to "write this down" does not count as approval.

## Idea states

- **Inbox** — raw thought; intentionally incomplete.
- **Exploring** — being clarified or researched; not approved.
- **Parked** — potentially useful later; no active work.
- **Rejected** — reviewed and intentionally not pursued.
- **Promoted** — explicitly approved and moved into authoritative project documentation. The exploratory note remains as history.

## Separation rule

Keep exploratory material in this directory. Do not import it into source code, runtime configuration, migrations, tests, production data, or authoritative design documents. Only a separately reviewed and promoted specification may cross that boundary.
