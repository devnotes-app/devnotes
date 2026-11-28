# devnotes: rules for every agent

Notes and blog app: TypeScript, Express, SQLite.

## Done means
`make check` passes. All of it, not one test file.
Run it before you say a task is finished.

## Commands
- `make setup`      install dependencies
- `make test`       unit tests (Vitest)
- `make lint`       ESLint
- `make typecheck`  tsc --noEmit
- `make check`      all three, same as CI

## Rules
- Never edit a test just to make it pass. Fix the code.
- No new dependencies without asking.
- SQL lives in src/db as prepared statements.
- Small changes, one concern per commit.

## Parallel work
- One job, one worktree, one branch named after the Jira key.
- In a fresh worktree, run `make setup` first.
- Use the PORT in your worktree's .env. Never assume 3000.
- Before editing, check open PRs for the same files:
  `gh pr list` then `gh pr diff <n> --name-only`.
- If another PR touches your files, say so before you start.

## Factory jobs
- Every ticket gets a folder: factory/jobs/<KEY>-<slug>/
- status is one of: new, needs-info, rejected,
  accepted, specced, building, done.
- Never build a job unless status is specced
  and Open questions in spec.md is empty.
- risk.json is written by intake. Never edit it by hand.
