import { Router, type Request } from 'express';
import { latestPublished, publishedByTag, type Post } from '../db';
import { rss } from '../lib/rss';

const site = (req: Request) => `${req.protocol}://${req.get('host')}`;

export function feedRoutes() {
  const router = Router();
  router.get('/feed.xml', (req, res) => {
    const posts = latestPublished.all() as Post[];
    res.type('application/rss+xml').send(rss({ title: 'devnotes', path: '/posts' }, posts, site(req)));
  });
  router.get('/tags/:tag/feed.xml', (req, res) => {
    const { tag } = req.params;
    const posts = publishedByTag.all(tag) as Post[];
    if (posts.length === 0) return res.status(404).render('404');
    res.type('application/rss+xml')
      .send(rss({ title: `devnotes: ${tag}`, path: `/tags/${encodeURIComponent(tag)}` }, posts, site(req)));
  });
  return router;
}
