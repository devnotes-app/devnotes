# DEV-181: Search posts by title
Risk: medium (user input reaches SQL as a bound parameter)

## Goal
I can find a post by a word in its title.

## Acceptance criteria
- AC1: /search?q=node lists published posts whose title contains "node", ignoring case.
- AC2: drafts never show up.
- AC3: % and _ in q match themselves, not any text.
- AC4: no q, or a q with no matches, shows "No posts found".

## Out of scope
- Searching post bodies.
- Ranking results.

## Files likely to change
- src/routes/search.ts (new), src/views/search.ejs (new), src/db/index.ts, src/server.ts

## Open questions

## Evidence
- page: /search?q=node
- see: "12 Nov 2026" in the row "Streams in Node without the pain"
- see: no row "Notes on git worktrees" (a draft)
