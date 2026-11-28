#!/usr/bin/env bash
# checks.sh JOB: may this job merge into staging? Facts, not opinions.
# exit 0: merge it · 1: this job can't merge · 3: the factory is broken
set -uo pipefail
cfg() { sed -n "s/^$1: *\([^ #]*\).*/\1/p" factory/config.yaml; }
job=$1 st=$(cfg staging) r=factory/jobs/$1/run wt=../devnotes-wt/$1 fail=0
ok()  { echo "  ok    $*"; }
bad() { echo "  FAIL  $*"; fail=1; }
echo "checks $job"

# The merger stages its conflict fixes with git add. Anything else
# lying around in this checkout would ride along. Clean, or no merge.
if [ "$(git branch --show-current)" != "$st" ] \
   || [ -n "$(git status --porcelain)" ]; then
  echo "  STOP  this checkout must be on $st and clean:"
  git status --short | sed 's/^/        /'
  exit 3
fi

grep -q '"is_error": *false' "$r/result.json" 2>/dev/null \
  && ok "worker finished" || bad "worker did not finish cleanly"
n=$(git rev-list --count "$st..$job" 2>/dev/null || echo 0)
[ "$n" -gt 0 ] && ok "$n commits ahead of $st" \
  || bad "no commits: nothing to review or merge"
s=$(git show "$job:factory/jobs/$job/status" 2>/dev/null || echo missing)
[ "$s" = done ] && ok "status on the branch: done" \
  || bad "status on the branch: $s"
if [ -f "$wt/factory/jobs/$job/evidence.json" ]; then
  c=$(git log -1 --format=%h "$job" -- src/)
  rep=$wt/factory/jobs/$job/evidence/report.md
  grep -q "^Commit: $c · Result: PASS" "$rep" 2>/dev/null \
    && ok "evidence: PASS for $c" || bad "no passing evidence for $c"
fi
make -C "$wt" check > "$r/checks.log" 2>&1 \
  && ok "make check in the worktree" || bad "make check: see $r/checks.log"
exit $fail
