import { Router, type Request } from 'express';
import { latestPublished, type Post } from '../db';
import { rss } from '../lib/rss';

const site = (req: Request) => `${req.protocol}://${req.get('host')}`;

export function feedRoutes() {
  const router = Router();
  router.get('/feed.xml', (req, res) => {
    const posts = latestPublished.all() as Post[];
    res.type('application/rss+xml').send(rss({ title: 'devnotes', path: '/posts' }, posts, site(req)));
  });
  return router;
}
