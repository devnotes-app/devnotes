#!/usr/bin/env bash
# Stop hook: Claude can't finish until make check is green.
input=$(cat)

# Green: Claude may stop.
if out=$(make check 2>&1); then
  exit 0
fi

# Red, and already sent back once: hand over to a human.
if grep -q '"stop_hook_active": *true' <<< "$input"; then
  echo "make check still red after a retry." >&2
  exit 1
fi

# Red: block the stop and show Claude the failure.
echo "make check failed. Fix the code, not the tests:" >&2
echo "$out" | tail -n 30 >&2
exit 2
