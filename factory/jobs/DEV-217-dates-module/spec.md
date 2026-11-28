# DEV-217: Move formatDate into src/lib/dates.ts
Risk: low · Lane: fleet

## Acceptance criteria
- AC1: formatDate lives in src/lib/dates.ts, unchanged.
- AC2: src/lib/html.ts keeps only escapeHtml.
- AC3: every importer imports formatDate from ../lib/dates; no file under test/ changes.

## Out of scope
- Changing the date format.
- Renaming formatDate.

## Open questions

## Evidence
- None: no page changes. RAN: make check.
