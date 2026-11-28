export function slugify(title: string, sep: '-' | '_' = '_') {
  const edges = new RegExp(`^${sep}+|${sep}+$`, 'g');
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, sep)
    .slice(0, 50)
    .replace(edges, '');
}
