import { slugify } from './slugify';

// "Node JS, sqlite" -> ['node_js', 'sqlite']: tags are slugs, so they work in URLs.
export function parseTags(input: unknown): string[] {
  if (typeof input !== 'string') return [];
  return [...new Set(input.split(',').map((t) => slugify(t)).filter(Boolean))];
}
