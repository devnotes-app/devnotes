# DEV-147: Export a note as Markdown
Risk: low (from risk.json)
## Goal
A reader can download any note as a .md file.
## Acceptance criteria
- AC1 GET /notes/:id/export returns 200, text/markdown
- AC2 Body is "# <title>", a blank line, then the body
- AC3 Content-Disposition: attachment; filename=<slug>.md
- AC4 "Hello, World!" downloads as hello_world.md
- AC5 An unknown id returns 404 and no file
- AC6 The note page shows a "Download .md" link
## Out of scope
- Exporting all notes at once, PDF, posts, tags
## Files likely to change
- src/routes/notes.ts, src/views/note.ejs
- test/notes.test.ts
## Open questions
- none
