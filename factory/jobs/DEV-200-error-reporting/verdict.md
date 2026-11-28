# Verdict: accept
One clear outcome (unhandled errors reach Sentry and PostHog), testable with make check, fits devnotes.
Risk: medium. Two new dependencies and a change to src/server.ts. Off unless SENTRY_DSN / POSTHOG_KEY are set.
