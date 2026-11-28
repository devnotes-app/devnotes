#!/usr/bin/env bash
# PreToolUse (Bash|mcp__.*): agents write drafts. A human sends.
input=$(cat)
tool=$(grep -o '"tool_name": *"[^"]*"' <<< "$input" | cut -d'"' -f4)

# Any tool that sends, schedules, enrolls, publishes or changes subscriptions
if grep -qiE 'send|schedule|enroll|publish|subscri' <<< "$tool"; then
  echo "Blocked: $tool. Agents draft. A human sends." >&2
  node .claude/hooks/log-denied.mjs "$tool" "send, enroll or publish"
  exit 2
fi
# The same thing through the shell: Gmail's send endpoints
if grep -qE 'drafts/send|messages/send' <<< "$input"; then
  echo "Blocked: Gmail send from the shell. Leave it as a draft." >&2
  node .claude/hooks/log-denied.mjs "$tool" "Gmail send from the shell"
  exit 2
fi
exit 0
