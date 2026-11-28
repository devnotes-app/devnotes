# DEV-170: One escape function
Risk: low (rename only, no behaviour change)

## Goal
Reviewers and agents see one name for HTML escaping: escapeHtml.

## Acceptance criteria
- AC1: src/lib/html.ts no longer exports esc.
- AC2: no file under src/ uses esc; make check passes.
- AC3: /dashboard/posts renders exactly as before.

## Out of scope
- Changing how escapeHtml escapes.

## Files likely to change
- src/lib/html.ts, src/views/dashboard.ts, src/routes/dashboard.ts

## Open questions

## Evidence
- page: /dashboard/posts
- see: "Draft" in the row "Notes on git worktrees"
- see: no "Draft" in "Streams in Node without the pain"
