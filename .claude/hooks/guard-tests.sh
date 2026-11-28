#!/usr/bin/env bash
# PreToolUse (Edit|Write): who may edit which files, by stage.
file=$(grep -o '"file_path": *"[^"]*"' <<< "$(cat)")
stage=$(cat factory/stage 2>/dev/null || echo none)

if [ "$stage" != tests ] && grep -qE '[\\/]test[\\/]' <<< "$file"; then
  echo "Blocked: test/ is locked. The tests are the spec." >&2
  echo "Make the code pass. If a test is wrong, stop and say why." >&2
  exit 2
fi
if [ "$stage" = tests ] && grep -qE '[\\/]src[\\/]' <<< "$file"; then
  echo "Blocked: in the tests stage, src/ is locked." >&2; exit 2
fi
if grep -qE 'factory[\\/](stage|tests-base)' <<< "$file"; then
  echo "Blocked: only make changes the stage." >&2; exit 2
fi
exit 0
