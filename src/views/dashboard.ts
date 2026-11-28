import { formatDate } from '../lib/dates';
import { escapeHtml } from '../lib/html';
import type { Post } from '../db';
import { readingMinutes } from '../lib/reading-time';
import { tagLinks } from './tag-list';

export function postRow(post: Post) {
  const badge = post.status === 'draft'
    ? '<span class="badge badge-draft">Draft</span> '
      + `<a class="preview" href="/dashboard/posts/${post.id}/preview">Preview</a>` : '';
  return `<tr>
    <td><a href="/dashboard/posts/${post.id}">${escapeHtml(post.title)}</a></td>
    <td>${badge}</td>
    <td>${tagLinks(post.id)}</td>
    <td>${readingMinutes(post.body)} min read</td>
    <td>${formatDate(post.updated_at)}</td>
  </tr>`;
}

export function dashboardPage(title: string, rows: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} · devnotes</title>
  <style>
    body { margin: 0; font: 16px/1.5 system-ui, sans-serif; background: #111214; color: #ececef; }
    header { padding: 14px 24px; border-bottom: 1px solid #2a2b30; }
    header a { color: #6ea0ff; text-decoration: none; margin-left: 16px; }
    main { max-width: 900px; margin: 0 auto; padding: 24px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #2a2b30; }
    td a { color: #ececef; text-decoration: none; }
    .badge { padding: 1px 8px; border-radius: 10px; font-size: 13px; }
    .badge-draft { background: #f5a623; color: #1d1d1f; }
    .tag { color: #6ea0ff; margin-right: 6px; }
    td a.preview { color: #6ea0ff; font-size: 13px; }
  </style>
</head>
<body>
<header><strong>devnotes</strong> · Dashboard <a href="/posts">View site</a></header>
<main>
  <h1>${escapeHtml(title)}</h1>
  <table>
    <thead><tr>
      <th>Title</th>
      <th>Status</th>
      <th>Tags</th>
      <th>Read</th>
      <th>Updated</th>
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>
</main>
</body>
</html>`;
}
