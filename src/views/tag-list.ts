import { tagsForPost } from '../db';
import { escapeHtml } from '../lib/html';

// One link per tag, each to /tags/<tag>. No tags: empty string.
export function tagLinks(postId: number) {
  return tagsForPost(postId)
    .map((t) => escapeHtml(t))
    .map((t) => `<a class="tag" href="/tags/${t}">${t}</a>`)
    .join(' ');
}
