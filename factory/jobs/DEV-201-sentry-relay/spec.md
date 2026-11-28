# DEV-201: Relay Sentry issue webhooks to GitHub
Risk: medium (new public endpoint, holds a secret)

## Acceptance criteria
- AC1: a signed "issue created" becomes a prod-error dispatch with source, id, title, where and url.
- AC2: a bad signature gets 401 and sends nothing.
- AC3: events that are not a new issue get 204 and send nothing.

## Out of scope
- Other Sentry resources (alerts, comments, installations).
- Retrying a failed dispatch.

## Open questions

## Evidence
- None: no page changes. RAN: make check (test/hooks.test.ts).
