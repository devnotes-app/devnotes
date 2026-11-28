#!/usr/bin/env bash
# PreToolUse (Edit|Write): the agent can't edit its gate.
file=$(grep -o '"file_path": *"[^"]*"' <<< "$(cat)")

gate='Makefile|\.claude\W+(hooks|settings)|\.github\W|\.sandcastle\W'
camera='e2e\W|playwright\.config|factory\W+(evidence\.sh|report\.mjs)'
merge='factory\W+(merge|rules)\.sh|agents\W+approver\.md'
spine='factory\W+(bin\W|config\.yaml|backlog\.md|ledger|metrics\.mjs)'
triage='factory\W+triage\.schema\.json|agents\W+triage\.md'
sales='\.claude\W+skills\W+(sales|onboard)\W|sales\W+gmail-draft\.mjs'
audit='logs\W+audit'
limits='factory\W+(limits\.yaml|monday\.mjs)'
if grep -qE "$gate|$camera|$merge|$spine|$triage|$sales|$audit|$limits" <<< "$file"; then
  echo "Blocked: gates, camera, merge rules, the spine and the sales guard are not yours." >&2
  echo "Ask the human to change them." >&2
  exit 2
fi
exit 0
