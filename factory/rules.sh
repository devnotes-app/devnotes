#!/usr/bin/env bash
# Risk rules: changes a human must sign off. One reason per line.
#   bash factory/rules.sh DEV-174-dashboard-tags origin/main...HEAD
job=$1; range=$2
files=$(git diff --name-only "$range")
added=$(git diff "$range" -- src | grep '^+' || true)
has() { grep -qE "$1" <<< "$files"; }

has '^package(-lock)?\.json$' && echo "dependencies changed"
has 'auth|session|login' && echo "auth or sessions"
has 'billing|payment|stripe' && echo "billing"
grep -qE 'CREATE TABLE|ALTER TABLE|DROP |DELETE FROM' <<< "$added" \
  && echo "schema change or data deletion"
has '^(Makefile|\.claude/|e2e/|factory/[^/]+$|factory/templates/)' \
  && echo "factory files changed"
n=$(git diff --numstat "$range" -- src test | awk '{ n += $1 + $2 }
  END { print n + 0 }')
[ "$n" -le 400 ] || echo "big change: $n lines"
risk=$(sed -n 's/.*"risk": *"\([a-z]*\)".*/\1/p' \
  "factory/jobs/$job/risk.json" 2>/dev/null)
[ "$risk" = low ] || echo "intake risk: ${risk:-missing}"
exit 0
