import { tagsForPost } from '../db';
import { esc } from '../lib/html';

// One link per tag, each to /tags/<tag>. No tags: empty string.
export function tagLinks(postId: number) {
  return tagsForPost(postId)
    .map((t) => `<a class="tag" href="/tags/${esc(t)}">${esc(t)}</a>`)
    .join(' ');
}
