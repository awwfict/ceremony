# Skills Usage Guide

## Purpose

This guide explains how to retrieve and apply skills from the Ceremony repository. Skills are stored in Git, but they are not automatically loaded into every ChatGPT conversation. Their content must be fetched and read in the session where they are needed.

## Required lookup procedure

For every substantial Ceremony task:

1. Open the `skills-library` branch.
2. Read [SKILLS_README.md](../../SKILLS_README.md) and [SKILLS_INDEX.md](../../SKILLS_INDEX.md).
3. Identify the skill or small group of skills relevant to the requested work.
4. Read each selected `SKILL.md` in full before acting.
5. Follow links or file references inside the skill. Read relevant supporting material from `references/`, `assets/`, and `scripts/` rather than assuming it is already in context.
6. Apply the skill's workflow, while treating the current project documentation and the user's explicit instructions as the source of truth for Ceremony-specific decisions.
7. If a skill conflicts with explicit project requirements, surface the conflict and follow the project requirements unless the user directs otherwise.

Do not claim a skill was applied unless its instructions were actually retrieved and read in the current session.

## Selection by task

| Task | First skills to inspect |
|---|---|
| Game mechanics, puzzle rules, progression | game-docs, puzzle, level-design, game-jam |
| Game UI, interaction, navigation | game-ui-ux, product-design |
| Art direction, asset production, asset validation | create-game-assets |
| Feedback, animation feel, responsiveness | game-feel |
| Architecture and technical planning | system-design, architecture-patterns |
| Frontend implementation | web-frontend-engineering, modern-javascript-patterns |
| API/backend work | api-design-principles, architecture-patterns |
| Testing and QA | javascript-testing-patterns, webapp-testing |
| Security review | security-review, security-threat-model, security-best-practices |
| Performance and rendering | performance-optimization, shader-programming |
| Platform-specific work | telegram-mini-apps, supabase-postgres-best-practices, phaser-arcade-physics |

This table is a starting point, not a requirement to load every listed skill. Select only what the task needs.

## Repository layout

- `.agents/skills/<skill-name>/SKILL.md` is the entry point.
- `references/` contains longer explanations, checklists, and examples.
- `assets/` contains skill-specific templates or assets.
- `scripts/` contains helper scripts and their dependency notes.
- [SKILLS_INDEX.md](../../SKILLS_INDEX.md) is the catalogue.

Skill folders stay directly under `.agents/skills/` so common agent skill discovery conventions can find them.

## Import and maintenance policy

- Keep new, unreviewed materials in `skills-inbox` or `skill-import`.
- Review source, scope, licensing/provenance, completeness, and compatibility before adding a new skill to this library.
- Preserve supporting references, scripts, assets, and license files. Do not copy only the main `SKILL.md`.
- Deduplicate identical skills by retaining one canonical copy and documenting the source branches.
- Do not overwrite an existing skill silently when importing a newer version. Compare versions and record the source and changes.
- Keep original import branches intact as provenance and recovery points.
- The archive at `sources/archives/ceremony-skills.zip` is retained as a source artifact. Its binary contents were not extractable through the available GitHub text connector, so it is not counted as a separately verified set of skills.

## Important project-specific rule

A skill provides methods and technical guidance; it does not define Ceremony's creative decisions by itself. Do not invent game mechanics, tile identities, visual direction, or content that is not supported by the project's current design documentation or the user's explicit decisions.
