#!/usr/bin/env bash
# The factory's spine: moves jobs between stages. No judgement here.
#   jobs.sh list | ready | slots | sync | start JOB | staged JOB | blocked JOB WHY
#           merged JOB | ship JOB | retry JOB | ledger JOB RESULT
set -euo pipefail
cfg() { sed -n "s/^$1: *\([^ #]*\).*/\1/p" factory/config.yaml; }
J=factory/jobs WT=../devnotes-wt LEDGER=factory/ledger.csv

status() { cat "$J/$1/status" 2>/dev/null || echo missing; }
lane() {  # release or fleet, from intake's risk.json. Unsure: release.
  local l; l=$(sed -n 's/.*"lane": *"\([a-z]*\)".*/\1/p' "$J/$1/risk.json" 2>/dev/null)
  echo "${l:-release}"
}
plan() {  # one line per job: "job dep dep ..."
  node -e 'for (const j of require("./factory/plan.json").jobs)
    console.log(j.job, ...j.after)'
}
running() {  # started, no result yet
  for r in "$J"/*/run; do
    [ -d "$r" ] && [ ! -f "$r/result.json" ] && basename "$(dirname "$r")"
  done; true
}
ready() {  # specced, never started, everything it waits for is staged
  plan | while read -r job deps; do
    [ "$(status "$job")" = specced ] && [ ! -d "$J/$job/run" ] || continue
    for d in $deps; do [ "$(status "$d")" = staged ] || continue 2; done
    echo "$job"
  done
}
slots() { echo $(( $(cfg concurrency) - $(running | wc -l) )); }

list() {
  printf '%-26s %-8s %-9s %7s %4s\n' JOB STATUS WORKER COST MIN
  plan | while read -r job _; do
    r=$J/$job/run w=- c=- m=-
    if [ -f "$r/result.json" ]; then w=finished
      c=$(grep -o '"total_cost_usd": *[0-9.]*' "$r/result.json" | grep -o '[0-9.]*$') \
        && c=$(printf '$%.2f' "$c") || c=-
    elif [ -d "$r" ]; then w=building; fi
    [ -f "$r/started" ] && m=$(( ($(cat "$r/finished" 2>/dev/null \
      || date +%s) - $(cat "$r/started")) / 60 ))
    printf '%-26s %-8s %-9s %7s %4s\n' "$job" "$(status "$job")" "$w" "$c" "$m"
  done
}

sync() {  # after a restart: in-flight work starts again from scratch
  for job in $(running); do
    if kill -0 "$(cat "$J/$job/run/pid" 2>/dev/null)" 2>/dev/null; then
      echo "still running: $job"; continue
    fi
    echo "interrupted: $job (restarts from scratch)"
    git worktree remove --force "$WT/$job" 2>/dev/null || true
    git branch -D "$job" > /dev/null 2>&1 || true
    rm -rf "${J:?}/$job/run"
  done
}

start() {  # one worker: a worktree, then claude -p on this job's model
  local job=$1 r=$J/$1/run budget turns port base build
  [ "$(status "$job")" = specced ] || { echo "$job is not specced"; exit 1; }
  [ ! -d "$r" ] || { echo "$job already started"; exit 1; }
  budget=$(cfg max_budget_usd) turns=$(cfg max_turns)
  build=$(bash factory/bin/model.sh build "$job")
  base=$(cfg staging); [ "$(lane "$job")" = fleet ] && base=origin/main
  port=$(( $(cfg base_port) + 10#${job:5:2} ))  # DEV-181 -> 3081
  mkdir -p "$r"; echo $$ > "$r/pid"; date +%s > "$r/started"
  echo "$build/$(bash factory/bin/model.sh review "$job")" > "$r/models"
  make worktree-add NAME="$job" PORT="$port" \
    BASE="$base" > "$r/setup.log" 2>&1
  ( cd "$WT/$job" && claude -p "/factory run $job" \
      --model "$build" --output-format json \
      --max-budget-usd "$budget" --max-turns "$turns" \
      --permission-mode acceptEdits \
      --allowedTools "Bash(make *)" "Bash(git *)" \
  ) > "$r/result.tmp" 2> "$r/worker.log" || true
  mv "$r/result.tmp" "$r/result.json"; date +%s > "$r/finished"
  echo "$job finished"
}

ledger() {  # one CSV row per worker run. make metrics reads it.
  local job=$1 r=$J/$1/run ev=$WT/$1/factory/jobs/$1/events
  local cost turns min risk gate=- review=-
  [ -f "$r/result.json" ] || return 0
  num() { grep -o "\"$1\": *[0-9.]*" "$r/result.json" | grep -o '[0-9.]*$' || true; }
  cost=$(printf '%.2f' "$(num total_cost_usd)") turns=$(num num_turns)
  min=$(( ($(cat "$r/finished") - $(cat "$r/started")) / 60 ))
  if [ -f "$ev" ]; then  # written by the Stop gate and make review
    gate=$(grep -c gate-fail "$ev" || true)
    review=$(grep -c review-fail "$ev" || true)
  fi
  risk=$(sed -n 's/.*"risk": *"\([a-z]*\)".*/\1/p' "$J/$job/risk.json")
  [ -f "$LEDGER" ] || echo job,lane,risk,models,cost,min,turns,gate,review,result > "$LEDGER"
  echo "$job,$(lane "$job"),$risk,$(cat "$r/models" 2>/dev/null || echo -),$cost,$min,${turns:--},$gate,$review,$2" >> "$LEDGER"
}

finish() {  # log the run, record the result, remove the worktree
  ledger "$1" "$2"; echo "$2" > "$J/$1/status"
  git commit -q -m "${1:0:7}: $2" -- "$J/$1/status"
  make worktree-remove NAME="$1"
}
staged() { finish "$1" staged; }  # the merger merged it into staging
merged() { finish "$1" merged; }  # fleet: the merge gate merged it into main

blocked() {  # hand the job to a human, with the reason
  local job=$1; shift
  ledger "$job" blocked
  echo blocked > "$J/$job/status"; printf '%s\n' "$@" > "$J/$job/blocked.md"
  git add "$J/$job/blocked.md"
  git commit -q -m "${job:0:7}: blocked" -- "$J/$job/status" "$J/$job/blocked.md"
}

retry() {  # a human cleared a blocked job: run it again from scratch
  git worktree remove --force "$WT/$1" 2>/dev/null || true
  git branch -D "$1" > /dev/null 2>&1 || true
  rm -rf "${J:?}/$1/run"; echo specced > "$J/$1/status"
  git commit -q -m "${1:0:7}: retry" -- "$J/$1/status"
}

ship() {  # fleet only: a PR to main, the approver, then the merge gate
  local job=$1 title
  [ "$(lane "$job")" = fleet ] || { echo "$job is not a fleet job"; exit 1; }
  cd "$WT/$job"
  title=$(sed -n '1s/^# //p' "$J/$job/ticket.md")
  git push -q -u origin HEAD
  gh pr create --base main --title "$title" \
    --body "Fleet job: make check, rules.sh and the approver decide." > /dev/null
  claude -p "Use the approver agent on $job." --model opus \
    --permission-mode acceptEdits \
    --allowedTools "Bash(git *)" "Bash(bash factory/rules.sh *)" > /dev/null
  bash factory/merge.sh "$job"  # exit 0 merged, 1 refused, 3 a human decides
}

cmd=${1:-list}; shift || true
case $cmd in
  list|ready|slots|sync|running) "$cmd" ;;
  start|staged|merged|blocked|retry|ship|ledger) "$cmd" "$@" ;;
  *) sed -n 3,4p "$0" >&2; exit 2 ;;
esac
