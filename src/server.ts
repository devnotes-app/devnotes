import './instrument';
import * as Sentry from '@sentry/node';
import express, { type ErrorRequestHandler } from 'express';
import { fileURLToPath } from 'node:url';
import { db } from './db';
import { posthog } from './lib/posthog';
import { renderMarkdown } from './lib/markdown';
import { noteRoutes } from './routes/notes';
import { postRoutes } from './routes/posts';
import { tagRoutes } from './routes/tags';
import { dashboardRoutes } from './routes/dashboard';
import { hookRoutes } from './routes/hooks';
import { feedRoutes } from './routes/feed';
import { searchRoutes } from './routes/search';

export function createApp() {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', fileURLToPath(new URL('./views', import.meta.url)));
  app.locals.markdown = renderMarkdown; // views call markdown(body)
  app.use(express.urlencoded({ extended: false }));

  app.get('/', (_req, res) => res.redirect('/posts'));
  app.use(noteRoutes(db));
  app.use(postRoutes());
  app.use(tagRoutes());
  app.use(dashboardRoutes());
  app.use(hookRoutes());
  app.use(feedRoutes());
  app.use(searchRoutes());

  app.use((_req, res) => {
    res.status(404).render('404');
  });
  // Sentry and PostHog get the error. The reader never sees a stack trace.
  Sentry.setupExpressErrorHandler(app);
  const onError: ErrorRequestHandler = (err, req, res, _next) => {
    console.error(err);
    posthog?.captureException(err, {
      properties: { method: req.method, path: req.path },
    });
    res.status(500).send('Something went wrong.');
  };
  app.use(onError);
  return app;
}

if (!process.env.VITEST) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, (err) => {
    if (err) throw err;
    console.log(`devnotes listening on http://localhost:${port}`);
  });
}
