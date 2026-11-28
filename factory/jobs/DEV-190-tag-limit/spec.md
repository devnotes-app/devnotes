# DEV-190: Cap tags at 5 per post
Risk: low (one function, covered by tests)

## Acceptance criteria
- AC1: parseTags returns at most 5 tags.
- AC2: it keeps the first 5 tags, in the order given.
- AC3: a repeated tag counts once toward the 5.

## Out of scope
- Trimming tags on posts that already exist.
- A message telling the writer that tags were dropped.

## Open questions

## Evidence
- None: no page changes. RAN: make check.
