# DEV-186: Preview link for drafts
Risk: low (one link, one read-only route)

## Goal
Before I publish a draft, I can see it the way readers will.

## Acceptance criteria
- AC1: in /dashboard/posts every draft has a "Preview" link to /dashboard/posts/<id>/preview.
- AC2: published posts have no Preview link.
- AC3: the preview renders the post page with a "Draft preview" note. Unknown id: 404.

## Out of scope
- Sharing preview links outside the dashboard.

## Files likely to change
- src/views/dashboard.ts, src/routes/dashboard.ts, src/views/post.ejs

## Open questions

## Evidence
- page: /dashboard/posts
- see: "Preview" in the row "Notes on git worktrees"
- see: no "Preview" in "Streams in Node without the pain"
