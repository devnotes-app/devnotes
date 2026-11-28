// factory/monday.mjs: the Monday one-page report (make monday).
// Every number comes from logs/ and git. No agent writes any of it.
//   node factory/monday.mjs [2026-W50]    default: last week
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const DAY = 864e5;
const read = (p, d = '') => {
  try { return readFileSync(p, 'utf8'); } catch { return d; }
};
const json = (p) => {
  try { return JSON.parse(read(p)); } catch { return {}; }
};
const usd = (n) => '$' + n.toFixed(2);
const sum = (xs) => xs.reduce((a, r) => a + r.cost, 0);

// ISO week: 2026-W50 is Monday 7 to Sunday 13 December 2026.
function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = t.getUTCFullYear();
  return `${y}-W${String(Math.ceil(((t - Date.UTC(y, 0, 1)) / DAY + 1) / 7)).padStart(2, '0')}`;
}
const week = process.argv[2] || isoWeek(new Date(Date.now() - 7 * DAY));
const [y, w] = week.split('-W').map(Number);
const jan4 = Date.UTC(y, 0, 4);
const mon = jan4 - ((new Date(jan4).getUTCDay() || 7) - 1) * DAY + (w - 1) * 7 * DAY;
const days = [...Array(7)].map((_, i) => new Date(mon + i * DAY).toISOString().slice(0, 10));
const sun = new Date(mon + 6 * DAY);
const span = `${new Date(mon).getUTCDate()}–${sun.getUTCDate()} ` +
  sun.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });

// Desk runs: logs/runs/<week>/<Day>-<HHMMSS>-<dept>.json, from run.sh.
const dir = `logs/runs/${week}`;
const runs = (existsSync(dir) ? readdirSync(dir) : []).filter((f) => f.endsWith('.json')).sort()
  .map((f) => {
    const [day, time, dept] = f.slice(0, -5).split('-');
    const r = json(`${dir}/${f}`);
    return { when: `${day} ${time.slice(0, 2)}:${time.slice(2, 4)}`, dept,
      cost: r.total_cost_usd ?? 0, subtype: r.subtype ?? 'no result',
      prompt: read(`${dir}/${f.slice(0, -5)}.txt`).trim() };
  });
const cap = Number(/^weekly_usd: *([\d.]+)/m.exec(read('factory/limits.yaml'))?.[1] ?? 0);
const depts = [...new Set(runs.map((r) => r.dept))].sort();
const stopped = runs.filter((r) => r.subtype !== 'success');

// Factory: what the week's commits say, plus jobs held for a human.
const log = execFileSync('git', ['log', `--since=${days[0]}T00:00`,
  `--until=${days[6]}T23:59`, '--format=%s', '--', 'factory/jobs'], { encoding: 'utf8' });
const keys = (word) => [...new Set([...log.matchAll(new RegExp(`^(DEV-\\d+): ${word}$`, 'gm'))]
  .map((m) => m[1]))].sort();
const held = (json('factory/plan.json').held ?? []).map((h) => `${h.job.slice(0, 7)}  ${h.why}`);

// Tool calls: logs/audit/<UTC date>.jsonl, from the hooks.
const audit = days.flatMap((d) => read(`logs/audit/${d}.jsonl`).split('\n').filter(Boolean))
  .map((l) => { try { return JSON.parse(l); } catch { return { tool: 'unreadable line' }; } });
const denied = audit.filter((a) => a.result === 'denied');
const ran = audit.filter((a) => a.result !== 'denied');
const DRAFT = /gmail-draft|make draft|DRAFT REPLY|manage_marketing_email|create_invoice|marketing\/drafts\//;
const drafts = ran.filter((a) => DRAFT.test(JSON.stringify([a.tool, a.input])));
const who = (a) => a.dept ?? 'human';
const at = (ts) => new Date(ts).toLocaleString('en-GB',
  { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).replace(',', '');

const out = [
  `# Monday report · ${week} (${span})`,
  'From logs/ and git by factory/monday.mjs. No agent wrote it.',
  '',
  '## Spend',
  `${usd(sum(runs))} of ${usd(cap)} weekly cap · ${runs.length} runs`,
  ...depts.map((d) => {
    const rs = runs.filter((r) => r.dept === d);
    return `  ${d.padEnd(10)} ${usd(sum(rs)).padStart(7)}  ${String(rs.length).padStart(3)} runs`;
  }),
  '',
  '## Factory',
  `done: ${keys('done').join(', ') || 'none'}`,
  `blocked: ${keys('blocked').join(', ') || 'none'}`,
  `held for a human: ${held.map((h) => h.slice(0, 7)).join(', ') || 'none'}`,
  '',
  '## Drafts made for you',
  `${drafts.length} drafts · ` + depts.map((d) => `${d} ${drafts.filter((a) => who(a) === d).length}`).join(' · '),
  '',
  '## Guardrails',
  `${ran.length} tool calls logged · ${denied.length} denied · ${stopped.length} stopped early`,
  '',
  '## Needs you',
  ...denied.map((a) => `- denied   ${at(a.ts)}  ${who(a).padEnd(9)} ${a.tool}: ${a.why ?? ''}`),
  ...stopped.map((r) => `- stopped  ${r.when}  ${r.dept.padEnd(9)} ${r.subtype}: ${r.prompt}`),
  ...keys('blocked').map((k) => `- blocked  ${k}  see its blocked.md`),
  ...held.map((h) => `- held     ${h}`),
];
if (out.at(-1) === '## Needs you') out.push('nothing this week');

mkdirSync('logs/monday', { recursive: true });
writeFileSync(`logs/monday/${week}.md`, out.join('\n') + '\n');
console.log(out.join('\n'));
