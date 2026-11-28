import { slugify } from './slugify';

export const MAX_TAGS = 5;

// "Node JS, sqlite" -> ['node_js', 'sqlite']: tags are slugs, so they work in URLs.
// At most MAX_TAGS per post; extra tags are dropped (DEV-190).
export function parseTags(input: unknown): string[] {
  if (typeof input !== 'string') return [];
  const tags = new Set(input.split(',').map((t) => slugify(t)).filter(Boolean));
  return [...tags].slice(0, MAX_TAGS);
}
