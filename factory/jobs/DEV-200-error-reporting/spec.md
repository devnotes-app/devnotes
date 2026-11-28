# DEV-200: Report production errors to Sentry and PostHog
Risk: medium (new dependencies, touches src/server.ts)

## Acceptance criteria
- AC1: no report without a key: without SENTRY_DSN and POSTHOG_KEY, nothing is sent.
- AC2: the reader sees the same 500 message ("Something went wrong.").
- AC3: with the keys set, unhandled errors reach Sentry and PostHog error tracking.

## Out of scope
- Performance tracing and session replay.
- Client-side (browser) error reporting.

## Open questions

## Evidence
- None: no page changes. RAN: make check.
