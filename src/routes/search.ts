import { Router } from 'express';
import { searchPosts, type Post } from '../db';
import { formatDate } from '../lib/dates';
import { highlight } from '../lib/highlight';

// % and _ are LIKE wildcards: escape them so they match themselves.
const like = (q: string) => `%${q.replace(/[\\%_]/g, '\\$&')}%`;

export function searchRoutes() {
  const router = Router();
  router.get('/search', (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const posts = q ? (searchPosts.all(like(q)) as Post[]) : [];
    res.render('search', { q, posts, formatDate, highlight });
  });
  return router;
}
