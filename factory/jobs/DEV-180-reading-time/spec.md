# DEV-180: Reading time on post pages
Risk: low (one helper, one line in a view)

## Goal
A reader sees how long a post takes to read before starting it.

## Acceptance criteria
- AC1: readingMinutes(body) is the words in the body divided by 200,
  rounded: 400 words -> 2, 1,000 words -> 5.
- AC2: /posts/:slug shows "N min read" after the date.

## Out of scope
- Reading time anywhere but the post page.

## Files likely to change
- src/lib/reading-time.ts (new), src/routes/posts.ts, src/views/post.ejs

## Open questions

## Evidence
- page: /posts/streams_in_node_without_the_pain
- see: "0 min read" on the page
