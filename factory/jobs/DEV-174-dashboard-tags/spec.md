# DEV-174: Tags in the dashboard
Risk: low (one column, an existing query)

## Goal
In /dashboard/posts I see each post's tags and can open a tag page.

## Acceptance criteria
- AC1: each tag shows as a link to /tags/<tag>.
- AC2: a post with no tags shows an empty Tags cell.

## Out of scope
- Editing tags from the dashboard.

## Files likely to change
- src/views/dashboard.ts

## Open questions

## Evidence
- page: /dashboard/posts
- see: "git" in the row "Notes on git worktrees"
- see: no "git" in "A slug bug I keep meeting"
