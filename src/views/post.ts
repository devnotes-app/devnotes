import { escapeHtml } from '../lib/html';
import type { Post } from '../db';

export function toExcerpt(body: string, max = 160) {
  return body.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function postHead(post: Pick<Post, 'title' | 'body'>) {
  const excerpt = toExcerpt(post.body);
  return [
    `<title>${escapeHtml(post.title)} · devnotes</title>`,
    excerpt && `<meta name="description" content="${excerpt}">`,
  ].filter(Boolean).join('\n');
}
