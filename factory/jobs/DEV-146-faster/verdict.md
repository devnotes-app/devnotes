# DEV-146: Make the app faster
Verdict: accept

First pass: needs-info. "Faster" had no target, so done could not be checked.
The reporter answered the questions (see ticket.md).

## Scope
- Goal: GET /notes responds in under 300 ms with 3,000 notes.
- Likely fix: an index for the notes list query in src/db.

Risk: high. An index is a schema migration under the rubric.
