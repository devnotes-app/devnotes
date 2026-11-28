// bump-only.mjs A...B: exit 0 if package.json only moved versions inside
// their major (0.x: inside their minor). No package added, removed or moved.
import { execFileSync } from 'node:child_process';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
const [a, b] = process.argv[2].split('...');
const pkg = (rev) => JSON.parse(git('show', `${rev}:package.json`));
const before = pkg(git('merge-base', a, b)), after = pkg(b);

const major = (v = '') => {
  const [x, y] = v.replace(/^\D*/, '').split('.');
  return x === '0' ? `0.${y}` : x;
};
const deps = (p) => ({ ...p.dependencies, ...p.devDependencies });
const shape = (p) => JSON.stringify({ ...p,  // everything but the versions
  dependencies: Object.keys(p.dependencies ?? {}),
  devDependencies: Object.keys(p.devDependencies ?? {}) });

const x = deps(before), y = deps(after);
const ok = shape(before) === shape(after)
  && Object.keys(y).every((n) => major(x[n]) === major(y[n]));
process.exit(ok ? 0 : 1);
