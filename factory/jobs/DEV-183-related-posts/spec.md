# DEV-183: Related posts
Risk: low (one read-only query, one list)

## Goal
After a post, a reader finds more on the same subject.

## Acceptance criteria
- AC1: relatedPosts(id) returns other published posts that share a tag, newest first, at most 3.
- AC2: a post is never related to itself, and drafts are never related.
- AC3: the post page lists them under "Related". No related posts: no "Related" heading.

## Out of scope
- Ranking by number of shared tags.

## Files likely to change
- src/db/index.ts, src/routes/posts.ts, src/views/post.ejs

## Open questions

## Evidence
- page: /posts/streams_in_node_without_the_pain
- see: "Testing Express routes with Vitest" on the page
