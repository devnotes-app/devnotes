#!/usr/bin/env bash
# make evidence: a script observes. No agent writes this part.
job=$1; step=$2; out=factory/jobs/$job/evidence; fail=0
mkdir -p "$out"; : > "$out/$step-ran.txt"
if [ "$step" = after ] && [ -n "$(git status --porcelain -- src)" ]; then
  echo "Commit src/ first. Evidence is pinned to a commit." >&2; exit 1
fi
ran() {  # run it, keep its log, record its exit code
  "$@" > "$out/$step-$2.log" 2>&1; local code=$?
  echo "$* -> exit $code" >> "$out/$step-ran.txt"; return $code
}
if [ "$step" = after ]; then
  ran make check || fail=1
  ran make review || fail=1
fi
JOB=$job STEP=$step ran npx playwright test --reporter=json || fail=1
[ "$step" = before ] && exit 0
node factory/report.mjs "$job" > "$out/report.md"
exit $fail
