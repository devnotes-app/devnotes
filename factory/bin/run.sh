#!/usr/bin/env bash
# One door for every desk: limits, a run log, then claude -p.
#   bash factory/bin/run.sh support "Use the support agent..." [claude flags]
set -euo pipefail
cfg() { sed -n "s/^$1: *\([^ #]*\).*/\1/p" factory/limits.yaml; }
dept=$1 prompt=$2; shift 2
usd=$(cfg "${dept}_usd") turns=$(cfg "${dept}_turns")
cap=$(cfg weekly_usd)
[ -n "$usd" ] && [ -n "$turns" ] || { echo "no limits for $dept"; exit 2; }

# The week's spend so far, from the run logs. At the cap, nothing starts.
dir=logs/runs/$(date +%G-W%V); mkdir -p "$dir"
spent=$(node -e '
  const fs = require("fs"), d = process.argv[1]; let s = 0;
  for (const f of fs.readdirSync(d).filter((f) => f.endsWith(".json")))
    try { s += JSON.parse(fs.readFileSync(d + "/" + f)).total_cost_usd || 0 } catch {}
  console.log(s.toFixed(2))' "$dir")
if ! node -e 'process.exit(+process.argv[1] < +process.argv[2] ? 0 : 1)' "$spent" "$cap"
then echo "STOP  weekly cap: \$$spent of \$$cap spent. A human decides."; exit 3; fi

# No --bare: it skips project hooks, and hooks are the guardrails.
out=$dir/$(date +%a-%H%M%S)-$dept
echo "$prompt" > "$out.txt"
COMPANY_DEPT=$dept MSYS_NO_PATHCONV=1 claude -p "$prompt" "$@" \
  --output-format json --max-budget-usd "$usd" --max-turns "$turns" \
  > "$out.json" || true
node -e '
  let r = {}; try { r = JSON.parse(require("fs").readFileSync(process.argv[1])) } catch {}
  console.log(process.argv[2].padEnd(10), ("$" + (r.total_cost_usd || 0).toFixed(2)).padStart(6),
    " ", r.subtype || "no result")' "$out.json" "$dept"
