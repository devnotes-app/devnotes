#!/usr/bin/env bash
# PreToolUse (Edit|Write): the agent can't edit its gate.
file=$(grep -o '"file_path": *"[^"]*"' <<< "$(cat)")

gate='Makefile|\.claude\W+(hooks|settings)'
camera='e2e\W|playwright\.config|factory\W+(evidence\.sh|report\.mjs)'
merge='factory\W+(merge|rules)\.sh|agents\W+approver\.md'
if grep -qE "$gate|$camera|$merge" <<< "$file"; then
  echo "Blocked: gates, camera and merge rules are not yours." >&2
  echo "Ask the human to change them." >&2
  exit 2
fi
exit 0
