#!/usr/bin/env bash
# triage-act.sh triage.json: the agent decided, this script acts.
# new: an issue (+ ai-ready unless high) · duplicate: a comment · noise: a log line
set -euo pipefail
t=$1 sig=factory/triage/signal.json
get() { jq -r ".$1 // empty" "$t"; }
seen="Signal: $(jq -r '"\(.source) \(.id // "") \(.url // "")"' "$sig")"

case $(get decision) in
  new)
    url=$(gh issue create --title "$(get title)" \
      --body "$(get body)"$'\n\n'"$seen" \
      --label prod-error --label "severity:$(get severity)")
    n=${url##*/}
    if [ "$(get severity)" = high ]; then
      gh issue edit "$n" --add-label needs-human
      echo "opened #$n: high severity, waiting for a human"
    else
      gh issue edit "$n" --add-label ai-ready
      echo "opened #$n: ai-ready"
    fi ;;
  duplicate)
    n=$(get duplicate_of)
    [ -n "$n" ] || { echo "duplicate, but of what?" >&2; exit 1; }
    gh issue comment "$n" --body "Seen again. $seen"
    echo "duplicate of #$n" ;;
  noise)
    echo "noise: $(get reason)" ;;
esac
