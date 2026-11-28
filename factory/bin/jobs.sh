#!/usr/bin/env bash
# The factory's spine: moves jobs between stages. No judgement here.
#   jobs.sh list | ready | slots | sync | start JOB | staged JOB | blocked JOB WHY
set -euo pipefail
cfg() { sed -n "s/^$1: *\([^ #]*\).*/\1/p" factory/config.yaml; }
J=factory/jobs WT=../devnotes-wt

status() { cat "$J/$1/status" 2>/dev/null || echo missing; }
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

start() {  # one worker: a worktree off staging, then claude -p
  local job=$1 r=$J/$1/run budget port
  [ "$(status "$job")" = specced ] || { echo "$job is not specced"; exit 1; }
  [ ! -d "$r" ] || { echo "$job already started"; exit 1; }
  budget=$(cfg max_budget_usd)
  port=$(( $(cfg base_port) + 10#${job:5:2} ))  # DEV-181 -> 3081
  mkdir -p "$r"; echo $$ > "$r/pid"; date +%s > "$r/started"
  make worktree-add NAME="$job" PORT="$port" \
    BASE="$(cfg staging)" > "$r/setup.log" 2>&1
  ( cd "$WT/$job" && claude -p "/factory run $job" \
      --output-format json --max-budget-usd "$budget" \
      --permission-mode acceptEdits \
      --allowedTools "Bash(make *)" "Bash(git *)" \
  ) > "$r/result.tmp" 2> "$r/worker.log" || true
  mv "$r/result.tmp" "$r/result.json"; date +%s > "$r/finished"
  echo "$job finished"
}

staged() {  # the merger is done: record it on staging, remove the worktree
  echo staged > "$J/$1/status"
  git commit -q -m "${1:0:7}: staged" -- "$J/$1/status"
  make worktree-remove NAME="$1"
}

blocked() {  # hand the job to a human, with the reason
  local job=$1; shift
  echo blocked > "$J/$job/status"; printf '%s\n' "$@" > "$J/$job/blocked.md"
  git add "$J/$job/blocked.md"
  git commit -q -m "${job:0:7}: blocked" -- "$J/$job/status" "$J/$job/blocked.md"
}

cmd=${1:-list}; shift || true
case $cmd in
  list|ready|slots|sync|running) "$cmd" ;;
  start|staged|blocked) "$cmd" "$@" ;;
  *) sed -n 3p "$0" >&2; exit 2 ;;
esac
