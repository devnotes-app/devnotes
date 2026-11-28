# DEV-147: Export a note as Markdown
Verdict: accept

One clear outcome: a download link on the note page that returns the
note as a .md file named after its title.

## Scope
- One new route next to the note page in src/routes/notes.ts.
- A link in src/views/note.ejs.
- The filename comes from slugify, like post URLs.

Risk: low (see risk.json).
