# Game balance and content configuration

This file registers numerical tuning and content values. TBD means the design has not approved a value; implementation must not silently invent a production value.

## Confirmed structural values

| Parameter | Value | Notes |
|---|---:|---|
| Starting garden beds | 1 | One crop per bed |
| Starting seeds | 10 | Exact identities/distribution TBD |
| Daily shop slots | 3 | Random selection |
| Match-3 columns | 8 | Fixed width |
| Match-3 rows | 7 | Fixed height |
| Meadow unlock | First completed order | Progression gate |
| Forest unlock | Level 10 | Progression gate |
| Plantation unlock | Level 20 | Progression gate |
| Active orders | 1 | No skip/replacement |
| Watering per planting | 1 | One-time action |

## Unresolved values

| Area | Parameter | Status |
|---|---|---|
| Match-3 | Moves per run | TBD |
| Match-3 | Score calculation | TBD |
| Match-3 | Match/reward conversion | TBD |
| Match-3 | Piece catalogue, spawn weights, drops | TBD |
| Garden | Starting seed identities | TBD |
| Garden | Growth durations, harvest yields | TBD |
| Garden | Additional bed prices | TBD |
| Workbench | Processing durations | TBD |
| Workbench | Refrigerator unlock | TBD |
| Orders | Cooldown, coin rewards, XP rewards | TBD |
| Economy | Tea sale valuation formula | TBD |
| Economy | Item prices | TBD |
| Progression | XP thresholds and level rewards | TBD |
| Shop | Category pools and selection weights | TBD |
| Content | Ingredient rarity and levels | TBD |

## Configuration principles

- Keep tunable values in validated, versioned game configuration or catalogues. The current prototype reads these values in the browser; they are not trusted online authority.
- Validate ranges and references in CI or when loading the local configuration.
- Use deterministic configuration snapshots where changing values mid-session could affect outcomes.
- Inject clocks and random-number sources for reproducible tests.
- Separate stable content identifiers from prices, durations, and weights.
- Do not present browser-supplied prices, XP, score, rewards, crop readiness, or inventory totals as authoritative online state. A separately approved conventional online service would need its own validation design.

## Tuning workflow

Implement the core loop with explicit configuration fields; simulate for runaway coin generation, stalled progression, dominant recipes, and resource bottlenecks; tune configuration and run regression/economy tests; record approved changes here and in decisions.md. Do not imply that the browser-only prototype has telemetry or a server-side configuration service.

This is a parameter register, not approval to choose arbitrary values. Numerical proposals remain proposed until approved.
