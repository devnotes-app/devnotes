import './env';
import * as Sentry from '@sentry/node';

// Loaded first, before Express. No SENTRY_DSN, no reporting:
// tests and dev machines send nothing.
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? 'development',
});
