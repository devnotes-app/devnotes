#!/usr/bin/env bash
# PreToolUse (Bash): agents never merge or approve by hand.
cmd=$(grep -o '"command": *"[^"]*"' <<< "$(cat)")

if grep -qE 'gh +pr +(merge|review)|git +push.*[ :]main\b' <<< "$cmd"
then
  echo "Blocked: only make merge merges, and only after its checks." >&2
  echo "Stop and hand the job to the human." >&2
  exit 2
fi
exit 0
