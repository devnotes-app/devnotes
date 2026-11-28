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
