import { PostHog } from 'posthog-node';

// Server-side PostHog, for error tracking. Off unless POSTHOG_KEY is set.
export const posthog = process.env.POSTHOG_KEY
  ? new PostHog(process.env.POSTHOG_KEY, {
    host: process.env.POSTHOG_HOST ?? 'https://eu.i.posthog.com',
  })
  : undefined;
