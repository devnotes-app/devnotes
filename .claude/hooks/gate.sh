#!/usr/bin/env bash
# Stop hook: Claude can't finish until make check is green.
input=$(cat)
# Every "no" goes in the job's event log (for the ledger), then exit 2.
no() { bash factory/bin/event.sh "$(basename "$PWD")" gate-fail; exit 2; }

# Tests stage: red tests are the goal. Lint and types must pass.
if [ "$(cat factory/stage 2>/dev/null)" = tests ]; then
  make lint typecheck >&2 || no
  exit 0
fi

# Build stage: no passing evidence for the latest code, no stop.
if [ "$(cat factory/stage 2>/dev/null)" = build ]; then
  rep="factory/jobs/$(basename "$PWD")/evidence/report.md"
  code=$(git log -1 --format=%h -- src/)
  if ! grep -q "^Commit: $code · Result: PASS" "$rep" 2>/dev/null; then
    grep -q '"stop_hook_active": *true' <<< "$input" && exit 1
    echo "No passing evidence for $code. Run make evidence," >&2
    echo "then read $rep." >&2
    no
  fi
fi

if out=$(make check 2>&1); then
  exit 0
fi
if grep -q '"stop_hook_active": *true' <<< "$input"; then
  echo "make check still red after a retry." >&2
  exit 1
fi
echo "make check failed. Fix the code, not the tests:" >&2
echo "$out" | tail -n 30 >&2
no
