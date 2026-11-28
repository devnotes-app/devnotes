import { escapeHtml } from './html';

// Wraps every match of q in <mark>, ignoring case. Everything is escaped (DEV-184).
export function highlight(title: string, q: string): string {
  if (!q) return escapeHtml(title);
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  let out = '';
  let last = 0;
  for (const m of title.matchAll(re)) {
    out += `${escapeHtml(title.slice(last, m.index))}<mark>${escapeHtml(m[0])}</mark>`;
    last = m.index + m[0].length;
  }
  return out + escapeHtml(title.slice(last));
}
