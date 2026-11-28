import { escapeHtml } from '../lib/html';
import { toPlainText } from '../lib/markdown';
import type { Post } from '../db';

export function toExcerpt(body: string, max = 160) {
  const text = toPlainText(body).replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > 0 ? cut.slice(0, sp) : cut) + '…';
}

export function postHead(post: Pick<Post, 'title' | 'body'>) {
  const excerpt = escapeHtml(toExcerpt(post.body));
  return [
    `<title>${escapeHtml(post.title)} · devnotes</title>`,
    excerpt && `<meta name="description" content="${excerpt}">`,
  ].filter(Boolean).join('\n');
}
