# DEV-215: Update dependencies inside their ranges
Risk: low (lockfile only) · Lane: fleet

## Acceptance criteria
- AC1: npm update; only package-lock.json changes.
- AC2: every version stays inside its range in package.json (bump-only.mjs).
- AC3: make check passes with no test changes.

## Out of scope
- Raising any range in package.json.
- Major version upgrades.

## Open questions

## Evidence
- None: no page changes. RAN: make check.
