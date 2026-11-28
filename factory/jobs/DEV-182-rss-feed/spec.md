# DEV-182: RSS feed of published posts
Risk: medium (new public route, escaped XML)

## Goal
Readers can follow devnotes in a feed reader.

## Acceptance criteria
- AC1: /feed.xml is RSS 2.0 (application/rss+xml) with one item per published post,
  newest first, at most 20.
- AC2: each item has title, link to /posts/<slug>, guid and pubDate.
- AC3: titles are escaped.
- AC4: drafts are never in the feed.
- AC5: the header links to /feed.xml with the text "Feed".

## Out of scope
- Post bodies in the feed.
- Atom.

## Files likely to change
- src/routes/feed.ts (new), src/lib/rss.ts (new), src/db/index.ts, src/server.ts,
  src/views/header.ejs

## Open questions

## Evidence
- page: /posts
- see: "Feed" on the page (the header link)
