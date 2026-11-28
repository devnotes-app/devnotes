// Writes the evidence report for one job from logs. No agent text goes in.
//   node factory/report.mjs DEV-162-draft-badge > factory/jobs/DEV-162-draft-badge/evidence/report.md
// WROTE comes from git, RAN from exit codes, OBSERVED from Playwright.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const job = process.argv[2];
const dir = `factory/jobs/${job}`;
const out = `${dir}/evidence`;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd();
const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');

// The commit the evidence is pinned to: the latest one that touched src/.
const code = git('log', '-1', '--format=%h', '--', 'src/').trim();
let base = 'main';
try { git('rev-parse', '--verify', '--quiet', 'origin/main'); base = 'origin/main'; } catch { /* no remote */ }
const wrote = git('diff', '--stat', `${base}...${code}`, '--', 'src/', 'test/').split('\n').filter((l) => l.includes('|'));

// RAN: every command evidence.sh ran, with its exit code.
const ran = read(`${out}/after-ran.txt`).trim().split('\n').filter(Boolean);

// OBSERVED: each check from evidence.json against Playwright's JSON report.
const ev = JSON.parse(read(`${dir}/evidence.json`));
const log = read(`${out}/after-playwright.log`);
let report = null;
try { report = JSON.parse(log.slice(log.indexOf('{'), log.lastIndexOf('}') + 1)); } catch { /* no report */ }
// eslint-disable-next-line no-control-regex -- strip ANSI colour codes
const plain = (s) => s.replace(/\u001b\[[0-9;]*m/g, '');
const errors = [];
const walk = (suite) => {
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      for (const r of t.results ?? []) {
        for (const e of r.errors ?? []) errors.push(plain(e.message ?? ''));
        if (r.error && !(r.errors ?? []).length) errors.push(plain(r.error.message ?? ''));
      }
    }
  }
  for (const s of suite.suites ?? []) walk(s);
};
for (const s of report?.suites ?? []) walk(s);
const ranTest = (report?.stats?.expected ?? 0) + (report?.stats?.unexpected ?? 0) > 0;

const observed = ev.checks.map((c) => {
  // A check without a row looks at the whole page.
  const where = c.row ? `"${c.row}"` : 'page';
  const label = c.count > 0 ? `${where} has "${c.text}"` : c.row ? where : `page, no "${c.text}"`;
  if (!ranTest) return { ok: false, line: `FAIL  ${label}: no Playwright result` };
  const err = errors.find((m) => (c.row ? m.includes(c.row) : m.includes(c.text)));
  if (!err) return { ok: true, line: `PASS  ${label}: expected ${c.count}, saw ${c.count}` };
  const saw = /Received:\s*(\d+)/.exec(err)?.[1] ?? '?';
  return { ok: false, line: `FAIL  ${label}: expected ${c.count}, saw ${saw}` };
});

const pass = ran.length > 0 && ran.every((l) => l.endsWith('exit 0')) && observed.every((o) => o.ok);
const lines = [
  `# Evidence: ${job}`,
  `Commit: ${code} · Result: ${pass ? 'PASS' : 'FAIL'}`,
  'Written by factory/report.mjs from logs. No agent text.',
  '',
  `## WROTE  (git diff --stat ${base}...${code})`,
  ...wrote,
  '## RAN',
  ...ran,
  '## OBSERVED',
  ...observed.map((o) => o.line),
  `before: evidence/before-${ev.name}.png`,
  `after:  evidence/after-${ev.name}.png`,
];
console.log(lines.join('\n'));
process.exit(pass ? 0 : 1);
