// factory/dashboard.mjs: a read-only view of the factory (make dashboard).
// It only reads files, so it shows the same thing after any restart.
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const read = (p, d = '') => {
  try { return readFileSync(p, 'utf8').trim(); } catch { return d; }
};
const cfg = Object.fromEntries(
  [...read('factory/config.yaml').matchAll(/^(\w+):\s*([^\s#]+)/gm)].map((m) => [m[1], m[2]]),
);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function job({ job, after = [], why }) {
  const dir = `factory/jobs/${job}`, run = `${dir}/run`;
  const started = Number(read(`${run}/started`, '0'));
  const finished = Number(read(`${run}/finished`, '0'));
  const result = JSON.parse(read(`${run}/result.json`, '{}'));
  const waiting = after.filter(
    (a) => read(`factory/jobs/${a}/status`) !== 'staged');
  let state = why ? 'held' : read(`${dir}/status`, 'missing');
  if (state === 'specced') {
    state = finished ? 'checks' : started ? 'building'
      : waiting.length ? 'waiting' : 'ready';
  }
  const secs = started ? (finished || Date.now() / 1000) - started : 0;
  return {
    job, state, waits: why ? 'a human' : waiting.map((w) => w.slice(0, 7)).join(', '),
    risk: JSON.parse(read(`${dir}/risk.json`, '{}')).risk ?? '',
    cost: result.total_cost_usd,
    mins: started ? Math.round(secs / 60) : null,
  };
}

function page() {
  const plan = JSON.parse(read('factory/plan.json', '{"jobs":[]}'));
  const held = plan.held ?? [];
  // the plan's jobs, plus any job started on its own with /factory run JOB
  const extra = readdirSync('factory/jobs')
    .filter((j) => existsSync(`factory/jobs/${j}/run`) && !plan.jobs.some((p) => p.job === j))
    .map((j) => ({ job: j }));
  const jobs = [...plan.jobs, ...extra, ...held].map(job);
  const total = jobs.length - held.length;
  const cost = jobs.reduce((a, j) => a + (j.cost ?? 0), 0);
  const count = (s) => jobs.filter((j) => j.state === s).length;
  const rows = jobs.map((j) => `<tr><td>${esc(j.job)}</td><td class="${j.state}">${j.state}</td>
    <td>${esc(j.waits)}</td><td>${esc(j.risk)}</td>
    <td>${j.cost == null ? '' : '$' + j.cost.toFixed(2)}</td>
    <td>${j.mins == null ? '' : j.mins + ' min'}</td></tr>`).join('');
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="5">
<title>devnotes factory</title>
<style>body{font:15px system-ui;margin:2rem;background:#111;color:#eee}
td,th{padding:.4rem .8rem;text-align:left}.building{color:#6cf}.checks{color:#fc6}
.staged{color:#6d6}.blocked,.held{color:#f66}.waiting,.ready{color:#999}
.tiles b{display:inline-block;margin-right:1rem;padding:.6rem 1rem;background:#222}</style>
<h1>Release ${esc(plan.release ?? '')}</h1>
<p class="tiles"><b>Building ${count('building')} of ${esc(cfg.concurrency ?? '')}</b>
<b>Staged ${count('staged')} of ${total}</b><b>Blocked ${count('blocked')}</b>
<b>Cost $${cost.toFixed(2)}</b></p>
<table><tr><th>Job</th><th>State</th><th>Waits for</th><th>Risk</th><th>Cost</th>
<th>Time</th></tr>${rows}</table>`;
}

const port = Number(cfg.dashboard_port ?? 4000);
createServer((_req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(page());
}).listen(port, () => console.log(`factory dashboard on http://localhost:${port}`));
