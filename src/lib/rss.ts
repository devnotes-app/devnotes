import { escapeHtml } from './html';
import type { Post } from '../db';

// RSS 2.0 for a list of posts (DEV-182). site is the base URL, no trailing slash.
export function rss(channel: { title: string; path: string }, posts: Post[], site: string): string {
  const items = posts.map((p) => {
    const link = escapeHtml(`${site}/posts/${encodeURIComponent(p.slug)}`);
    const date = new Date(`${p.updated_at.slice(0, 10)}T00:00:00Z`).toUTCString();
    return [
      '  <item>',
      `    <title>${escapeHtml(p.title)}</title>`,
      `    <link>${link}</link>`,
      `    <guid>${link}</guid>`,
      `    <pubDate>${date}</pubDate>`,
      '  </item>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '<channel>',
    `  <title>${escapeHtml(channel.title)}</title>`,
    `  <link>${escapeHtml(site + channel.path)}</link>`,
    `  <description>${escapeHtml(channel.title)}</description>`,
    ...items,
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
}
