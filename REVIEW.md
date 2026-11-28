# Review guidelines for devnotes
devnotes is a TypeScript notes and blog app (Express, SQLite).

## Verdict
- FAIL only for real bugs, security issues or a broken rule below.
- Style and naming are notes, never a FAIL.

## House rules
- Anything written into HTML goes through escapeHtml (src/lib/html.ts).
- SQL goes through src/db with parameters. No string building.
- Errors never show a stack trace to the reader.
- No new dependency without a reason in the commit message.
- Judge tests against factory/jobs/<id>/spec.md, not the code.
- A change under test/ after the tests were locked is a FAIL.
