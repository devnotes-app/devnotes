#!/usr/bin/env bash
# PreToolUse (Edit|Write): company/ changes on a brain/ branch, via a PR.
file=$(grep -o '"file_path": *"[^"]*"' <<< "$(cat)")
grep -qE '\Wcompany[/\\]' <<< "$file" || exit 0

branch=$(git branch --show-current 2>/dev/null)
if [[ $branch != brain/* ]]; then
  echo "Blocked: company/ is the company brain. It changes on a" >&2
  echo "brain/<KEY>-<topic> branch, through a PR a human merges." >&2
  exit 2
fi
exit 0
