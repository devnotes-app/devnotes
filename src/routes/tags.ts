import { Router } from 'express';
import { postsByTag, type Post } from '../db';

export function tagRoutes() {
  const router = Router();
  router.get('/tags/:tag', (req, res) => {
    const tag = req.params.tag;
    const posts = postsByTag.all(tag) as Post[];
    if (posts.length === 0) return res.status(404).render('404');
    res.render('tag', { tag, posts });
  });
  return router;
}
