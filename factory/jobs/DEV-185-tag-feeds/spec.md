# DEV-185: A feed per tag
Risk: low (reuses the DEV-182 feed)

## Goal
Readers can follow a single tag in a feed reader.

## Acceptance criteria
- AC1: /tags/<tag>/feed.xml is the /feed.xml RSS with only published posts that have the tag.
- AC2: a tag with no published posts returns 404.
- AC3: the tag page links to its feed with the text "Feed for this tag".

## Out of scope
- A list of every tag feed.

## Files likely to change
- src/routes/feed.ts, src/db/index.ts, src/views/tag.ejs

## Open questions

## Evidence
- page: /tags/node_js
- see: "Feed for this tag" on the page
