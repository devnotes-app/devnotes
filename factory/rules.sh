#!/usr/bin/env bash
# Risk rules: changes a human must sign off. One reason per line.
#   bash factory/rules.sh DEV-174-dashboard-tags origin/main...HEAD
job=$1; range=$2
files=$(git diff --name-only "$range")
added=$(git diff "$range" -- src | grep '^+' || true)
has() { grep -qE "$1" <<< "$files"; }
lane=$(sed -n 's/.*"lane": *"\([a-z]*\)".*/\1/p' \
  "factory/jobs/$job/risk.json" 2>/dev/null)

# Fleet lane: versions may move inside their major. Nothing else.
if has '^package(-lock)?\.json$'; then
  [ "$lane" = fleet ] && node factory/bin/bump-only.mjs "$range" \
    || echo "dependencies changed"
fi
[ "$lane" = fleet ] && has '^test/' && echo "fleet job changed tests"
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
