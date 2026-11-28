# DEV-200: Report production errors to Sentry and PostHog
Reporter: Rizwan

When devnotes throws in production, nobody knows until a reader complains. Send every unhandled error to Sentry (stack traces) and to PostHog error tracking (the product side already uses it). Readers keep seeing the same 500 message.
