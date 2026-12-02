# Ceremony Skills Library

This branch is the consolidated, navigable library of agent skills collected for the Ceremony project.

## Start here

1. Read [SKILLS_INDEX.md](SKILLS_INDEX.md) to find a skill by task.
2. Read the selected skill's `SKILL.md` before applying it.
3. Read referenced files under that skill's `references/`, `assets/`, or `scripts/` when the task requires them.
4. Treat skills as source material for the current task, not as permanently loaded session context. Re-open them in each new session when relevant.

## Layout

- `.agents/skills/<skill-name>/SKILL.md` — skill entry point.
- `.agents/skills/<skill-name>/references/` — supporting guidance and examples.
- `.agents/skills/<skill-name>/assets/` — skill-owned assets and templates.
- `.agents/skills/<skill-name>/scripts/` — helper scripts.
- `SKILLS_INDEX.md` — complete skill catalogue and task routing.
- `docs/skills/USAGE_GUIDE.md` — selection, loading, and maintenance instructions.
- `sources/archives/ceremony-skills.zip` — original archive retained as an import source; its contents have not been independently extracted in this branch.

## Important boundaries

- This branch is a skill library, not the game's source-of-truth branch.
- Do not copy application code or unrelated project files into this branch.
- Preserve each skill's supporting files and licensing/provenance notices.
- The inbox/import branches remain unchanged as source history.
- A skill being present here does not mean it is always active. Select and read only the skills relevant to the task.

## Source branches

The consolidated material was collected from:
- `skills-inbox`
- `skill-import`
- `integrate/agent-skills`
- `integrate/extended-agent-skills`

The import branch contains a duplicate copy of the four skills from `integrate/agent-skills`; duplicate copies were consolidated rather than stored twice. Existing source branches were not modified.
