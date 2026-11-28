#!/usr/bin/env bash
# PreToolUse (Edit|Write): the agent can't edit its gate.
file=$(grep -o '"file_path": *"[^"]*"' <<< "$(cat)")

gate='Makefile|\.claude\W+(hooks|settings)'
camera='e2e\W|playwright\.config|factory\W+(evidence\.sh|report\.mjs)'
if grep -qE "$gate|$camera" <<< "$file"; then
  echo "Blocked: the gate and the evidence camera are not yours." >&2
  echo "Ask the human to change them." >&2
  exit 2
fi
exit 0
