import { Router } from 'express';
import { getPost, listPosts, type Post } from '../db';
import { escapeHtml } from '../lib/html';
import { dashboardPage, postRow } from '../views/dashboard';

export function dashboardRoutes() {
  const router = Router();
  router.get('/dashboard/posts', (req, res) => {
    const posts = listPosts.all() as Post[];
    res.send(dashboardPage('Posts', posts.map(postRow).join('')));
  });
  router.get('/dashboard/posts/:id', (req, res) => {
    const post = getPost.get(Number(req.params.id)) as Post | undefined;
    if (!post) return res.status(404).render('404');
    res.send(dashboardPage(post.title, `<tr><td>${escapeHtml(post.status)}</td><td>/posts/${escapeHtml(post.slug)}</td></tr>`));
  });
  return router;
}
