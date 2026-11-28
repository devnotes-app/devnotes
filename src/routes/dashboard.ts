import { Router } from 'express';
import { getPost, listPosts, tagsForPost, type Post } from '../db';
import { escapeHtml } from '../lib/html';
import { readingMinutes } from '../lib/reading-time';
import { dashboardPage, postRow } from '../views/dashboard';
import { postHead } from '../views/post';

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
  // A draft, rendered as readers will see it once it's published (DEV-186).
  router.get('/dashboard/posts/:id/preview', (req, res) => {
    const post = getPost.get(Number(req.params.id)) as Post | undefined;
    if (!post) return res.status(404).render('404');
    res.render('post', {
      post, tags: tagsForPost(post.id), head: postHead(post),
      minutes: readingMinutes(post.body), preview: true,
    });
  });
  return router;
}
