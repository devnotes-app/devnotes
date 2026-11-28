# DEV-189: Reading time shows "0 min read"
Risk: low (one helper)

## Goal
Reading time never says a post takes no time to read.

## Acceptance criteria
- AC1: readingMinutes never returns less than 1: an empty body and a
  one-sentence body are 1.
- AC2: longer posts are unchanged: 400 words -> 2, 1,000 words -> 5.

## Out of scope
- Changing the 200 words per minute.

## Files likely to change
- src/lib/reading-time.ts

## Open questions

## Evidence
- page: /dashboard/posts
- see: "1 min read" in the row "Streams in Node without the pain"
- see: no "0 min read" in "Streams in Node without the pain"
