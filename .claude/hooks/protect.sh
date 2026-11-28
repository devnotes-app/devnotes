#!/usr/bin/env bash
# PreToolUse (Edit|Write): the agent can't edit its gate.
file=$(grep -o '"file_path": *"[^"]*"' <<< "$(cat)")

if grep -qE 'Makefile|\.claude\W+(hooks|settings)' <<< "$file"; then
  echo "Blocked: the Makefile and hook files are the gate." >&2
  echo "Ask the human to change them." >&2
  exit 2
fi
exit 0
