#!/usr/bin/env bash
# Stop hook: Claude can't finish until make check is green.
input=$(cat)

# Tests stage: red tests are the goal. Lint and types must pass.
if [ "$(cat factory/stage 2>/dev/null)" = tests ]; then
  make lint typecheck >&2 || exit 2
  exit 0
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
exit 2
