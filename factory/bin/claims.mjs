// Every number in a marketing draft must come from its source data.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dir = 'marketing/drafts';
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
const NUM = /\d[\d,]*(?:\.\d+)?(?:%|x\b)?/g;
const value = (token) => token.replace(/[,%x]/g, '');
const read = (f) => (f && existsSync(f) ? readFileSync(f, 'utf8') : '');
const drafts = readdirSync(dir).filter((f) => f.endsWith('.md'));
let bad = 0;
for (const name of drafts) {
  const [, head = '', body = ''] = read(`${dir}/${name}`).match(FRONT) ?? [];
  const source = head.match(/^source: *(\S+)/m)?.[1];
  const known = new Set((read(source).match(NUM) ?? []).map(value));
  const unknown = (body.match(NUM) ?? []).filter((t) => !known.has(value(t)));
  for (const t of unknown) console.error(`${name}: "${t}" is not in ${source}`);
  bad += unknown.length;
}
if (bad) console.error(`claims: ${bad} with no source. Quote the data or drop it.`);
else console.log(`claims: ${drafts.length} drafts, every number has a source`);
process.exit(bad ? 1 : 0);
