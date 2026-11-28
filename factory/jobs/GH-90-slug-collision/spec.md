# GH-90: Two titles with the same slug crash POST /posts
Risk: low (one route, covered by tests)

## Acceptance criteria
- AC1: a post whose slug is taken gets the slug with _2.
- AC2: the next one gets _3.
- AC3: the existing post keeps its slug.

## Out of scope
- Changing slugs of posts that already exist.
- The 50-character cap on the suffixed slug.

## Open questions

## Evidence
- None: no page changes. RAN: make check.
