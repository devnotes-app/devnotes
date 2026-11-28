# DEV-187: Delete old drafts
Risk: high (deletes data)

## Goal
Old abandoned drafts stop cluttering the dashboard.

## Acceptance criteria
- AC1: purgeDrafts() deletes drafts whose updated_at is more than 90 days ago.
- AC2: published posts are never deleted, whatever their age.
- AC3: it returns the number of posts deleted.

## Out of scope
- Running it on a schedule.
- A trash or undo.

## Files likely to change
- src/db/index.ts

## Open questions

## Evidence
- None: no page changes. RAN: make check.
