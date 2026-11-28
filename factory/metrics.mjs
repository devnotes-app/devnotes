// factory/metrics.mjs: make metrics. One row per worker run, from the ledger
// that jobs.sh writes. Outcomes, not activity: what a *finished* job cost.
import { existsSync, readFileSync } from 'node:fs';

const file = process.argv[2] || 'factory/ledger.csv';
if (!existsSync(file)) {
  console.log(`No ${file} yet. Finish a job, or: make metrics LEDGER=factory/ledger.example.csv`);
  process.exit(0);
}
const [head, ...lines] = readFileSync(file, 'utf8').trim().split(/\r?\n/);
const keys = head.split(',');
const runs = lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v])));

const done = (r) => r.result === 'staged' || r.result === 'merged';
const usd = (n) => `$${n.toFixed(2)}`;
const spend = (rs) => rs.reduce((a, r) => a + Number(r.cost), 0);
const avg = (rs, k) => {  // '-': runs from before the ledger counted it
  const n = rs.filter((r) => r[k] !== '-');
  return n.length ? (n.reduce((a, r) => a + Number(r[k]), 0) / n.length).toFixed(1) : '-';
};
const print = (rows, w) => rows.forEach((r) => console.log(
  r.map((c, i) => (i < 2 ? String(c).padEnd(w[i]) : String(c).padStart(w[i]))).join(' ').trimEnd()));

print([['JOB', 'MODELS', 'COST', 'MIN', 'TURNS', 'GATE', 'REVIEW', 'RESULT'],
  ...runs.map((r) => [r.job, r.models, usd(Number(r.cost)), r.min, r.turns, r.gate, r.review, r.result])],
[26, 13, 6, 4, 5, 4, 6, 7]);

const groups = [...new Set(runs.map((r) => `${r.lane} ${r.models}`)), 'all'];
console.log('');
print([['LANE MODELS', '', 'RUNS', 'DONE', 'SPEND', 'PER DONE', 'GATE', 'REVIEW'],
  ...groups.map((g) => {
    const rs = g === 'all' ? runs : runs.filter((r) => `${r.lane} ${r.models}` === g);
    const d = rs.filter(done).length;
    return [g, '', rs.length, d, usd(spend(rs)), d ? usd(spend(rs) / d) : '-', avg(rs, 'gate'), avg(rs, 'review')];
  })],
[21, 0, 4, 4, 6, 8, 4, 6]);
console.log('GATE and REVIEW: average fails per run. PER DONE: spend / finished jobs.');
