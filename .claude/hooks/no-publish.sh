#!/usr/bin/env bash
# PreToolUse (mcp__.*): agents draft, a human publishes.
tool=$(grep -o '"tool_name": *"[^"]*"' <<< "$(cat)" | cut -d'"' -f4)

if grep -qiE 'publish|schedule|send|enroll|subscribe' <<< "$tool"; then
  echo "Blocked: $tool. Agents draft, a human publishes." >&2
  echo "Keep it a draft and open an approval ticket." >&2
  node .claude/hooks/log-denied.mjs "$tool" publish
  exit 2
fi
exit 0
