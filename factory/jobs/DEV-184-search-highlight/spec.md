# DEV-184: Highlight search matches
Risk: low (one helper, escaped output)

## Goal
In search results I see at a glance why each post matched.

## Acceptance criteria
- AC1: highlight(title, q) wraps every match of q in <mark>, ignoring case,
  and keeps the title's own case.
- AC2: everything else in the title is escaped.
- AC3: an empty q returns the escaped title with no <mark>.
- AC4: /search?q=node shows <mark>Node</mark> in "Streams in Node without the pain".

## Out of scope
- Highlighting in post bodies.

## Files likely to change
- src/lib/highlight.ts (new), src/views/search.ejs

## Open questions

## Evidence
- page: /search?q=node
- see: "Node" (the <mark>) in the row "Streams in Node without the pain"
