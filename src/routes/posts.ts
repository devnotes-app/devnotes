import { Router } from 'express';
import {
  insertPost, listPublished, postBySlug, relatedPosts, tagPost, tagsForPost, type Post,
} from '../db';
import { slugify } from '../lib/slugify';
import { parseTags } from '../lib/tags';
import { readingMinutes } from '../lib/reading-time';
import { postHead } from '../views/post';

export function postRoutes() {
  const router = Router();

  router.get('/posts', (req, res) => {
    res.render('posts', { posts: listPublished.all() as Post[] });
  });

  router.post('/posts', (req, res) => {
    const { title, body, tags } = req.body;
    if (typeof title !== 'string' || !slugify(title)) return res.status(400).send('A title is required.');
    const slug = uniqueSlug(slugify(title));
    const info = insertPost.run({ slug, title, body: typeof body === 'string' ? body : '' });
    for (const tag of parseTags(tags)) tagPost.run(info.lastInsertRowid, tag);
    res.redirect(`/posts/${slug}`);
  });

  router.get('/posts/:slug', (req, res) => {
    const post = postBySlug.get(req.params.slug) as Post | undefined;
    if (!post) return res.status(404).render('404');
    res.render('post', {
      post, tags: tagsForPost(post.id), head: postHead(post), minutes: readingMinutes(post.body),
      related: relatedPosts.all({ id: post.id }) as Post[],
    });
  });

  return router;
}

// "Hello World" and "Hello, World!" share a slug. The second gets _2 (GH-90).
function uniqueSlug(base: string): string {
  let slug = base;
  for (let n = 2; postBySlug.get(slug); n++) slug = `${base}_${n}`;
  return slug;
}
