# DEV-188: Reading time column in the dashboard
Risk: low (one column, an existing helper)

## Goal
In the dashboard I see how long each post is.

## Acceptance criteria
- AC1: /dashboard/posts has a "Read" column.
- AC2: each row shows "N min read" from readingMinutes (DEV-180).

## Out of scope
- Sorting by reading time.

## Files likely to change
- src/views/dashboard.ts, src/db/index.ts

## Open questions

## Evidence
- page: /dashboard/posts
- see: "0 min read" in the row "Streams in Node without the pain"
