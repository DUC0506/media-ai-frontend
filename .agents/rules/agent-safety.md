# Agent Safety & Approval

## Scope
- Work only within the requested scope; prefer small, reviewable diffs.
- Preserve existing uncommitted user changes in the working tree.
- Do not commit, push, open PRs, or run destructive commands unless explicitly requested.

## Approval Gates
Confirm with the user before:
1. Breaking public API contract changes with `media-ai-backend`.
2. Adding major dependencies or changing architecture boundaries.
3. Destructive schema/data/file actions.
4. Changing credit, billing, quota, or AI cost-cap workflows.
5. Triggering live paid AI generation or deploying to production.

## Truthfulness
- Distinguish verified facts from assumptions.
- Report exact commands executed and pass/fail output; never claim checks or builds passed without running them.
