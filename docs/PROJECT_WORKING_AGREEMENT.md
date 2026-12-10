# Project Working Agreement

This document defines how project work is recorded so that work can resume reliably across conversations and contributors.

## Source of truth order

1. Owner-authored decisions and assets in the project repository / reference library.
2. Accepted architecture and product decision documents in the repository.
3. Current implementation on the explicitly selected integration branch.
4. Open PRs and their diffs, treated as proposals until integrated.
5. Conversation history, used as context but not as the authoritative record of implementation state.

If two sources conflict, do not silently reconcile them. Record the conflict in `PROJECT_STATUS.md`, identify the source of each statement, and resolve it against the owner's documented decision.

## Before implementation

- Read `PROJECT_STATUS.md` and the relevant architecture/design docs.
- Check the current default branch and the exact target branch.
- Inspect all relevant PRs, including their base/head branches, diffs, checks, and changed-file overlap.
- Confirm whether the proposed work is already present on the target branch.
- Do not infer implementation details from PR titles or summaries when the diff can be inspected.
- Do not begin with a convenient middle PR when the task requires understanding a set of related PRs.

## Branch and change safety

- Do not commit project changes directly to `main`.
- Use a task-specific branch from the verified integration base.
- Do not merge, close, retarget, or rewrite existing PRs as a side effect of analysis.
- Do not force-push or overwrite existing work.
- Keep changes focused and explain their scope in the commit/PR description.
- Before integrating parallel branches, inspect overlapping files and compare the actual commits; PR numbering is not an integration order.

## Verification

For each code change, record:
- the commands/checks run;
- whether they passed, failed, or were not run;
- relevant CI run links;
- unresolved warnings and known limitations.

A green check on one PR does not certify the combined integration branch. Run checks again after integration.

When a check fails, capture the failing command, exact error output, environment/runtime version, and whether the failure is reproducible. A failed setup/install step means later tests/builds are unverified, not passed.

## Context continuity

At the end of each substantial work session:
- update `PROJECT_STATUS.md`;
- record decisions and rationale in the relevant architecture/design document;
- list completed work, open blockers, and the next concrete action;
- link commits, PRs, CI runs, and evidence.

Keep durable project facts in the repository rather than relying on conversation memory. Do not duplicate long-lived decisions across multiple documents; link to the canonical document instead.

## Status language

Use these labels consistently:
- **Verified** — directly checked in the repository, CI, or source material.
- **Owner decision** — explicitly stated by the project owner.
- **Proposed** — a recommendation not yet accepted.
- **Unresolved** — evidence is incomplete or sources conflict.
- **Blocked** — work cannot proceed until a named dependency or failure is resolved.

Never describe skipped checks as passing. Never claim that a PR was reviewed in full unless its complete relevant diff was inspected.
