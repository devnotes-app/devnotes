#!/usr/bin/env bash
# PreToolUse (mcp__stripe__.*): agents make drafts. Humans move money.
tool=$(grep -o '"tool_name": *"[^"]*"' <<< "$(cat)" | cut -d'"' -f4)

money='finalize|send|pay|refund|void|cancel|delete|subscription'
if grep -qiE "$money" <<< "$tool"; then
  echo "Blocked: $tool sends, charges or refunds." >&2
  echo "Leave the invoice as a draft. A human finalizes it in Stripe." >&2
  node .claude/hooks/log-denied.mjs "$tool" money
  exit 2
fi
exit 0
