#!/usr/bin/env bash
# make merge: the merge gate. Scripts decide; the approver advises.
set -euo pipefail
job=$1; dir=factory/jobs/$job
read -r pr head < <(gh pr view --json number,headRefOid \
  --jq '"\(.number) \(.headRefOid)"')

# 1. An approval pinned to this exact head, or nothing happens.
first=$(head -n 1 "$dir/approval.md" 2>/dev/null || true)
[[ $first == "Head: ${head:0:7} "* ]] || {
  echo "No approval for head ${head:0:7}. Run the approver." >&2
  exit 1; }

# 2. make check on the merged result, in a scratch worktree.
git fetch -q origin main "pull/$pr/head"
base=$(git rev-parse origin/main); tmp=../merge-$pr
log=$(mktemp); git worktree add -q --detach "$tmp" "$base"
trap 'git worktree remove --force "$tmp"; rm -f "$log"' EXIT
git -C "$tmp" merge -q --no-edit "$head" || {
  echo "Conflicts with main. Merge origin/main first." >&2; exit 1; }
cp .env "$tmp/.env"
echo "make check on main ${base:0:7} + PR #$pr ${head:0:7}"
make -C "$tmp" setup check > "$log" 2>&1 || {
  grep -E 'error|FAIL|Error' "$log" | tail -n 8 >&2
  echo "make check fails on the merged result. Not merging." >&2
  exit 1; }

# 3. Risk rules and the approver's decision. Either one stops it.
reasons=$(bash factory/rules.sh "$job" "$base...$head")
[[ $first == *"Decision: approve"* ]] \
  || reasons+=$'\n'"approver: escalate"
reasons=$(grep . <<< "$reasons" || true)
gh pr comment "$pr" --body-file "$dir/approval.md" > /dev/null
if [ -n "$reasons" ]; then
  gh pr edit "$pr" --add-label needs-human > /dev/null
  echo "Escalated to a human:"; sed 's/^/  - /' <<< "$reasons"
  exit 3
fi

# 4. Merge the head we checked onto the main we checked.
git fetch -q origin main
[ "$(git rev-parse origin/main)" = "$base" ] || {
  echo "main moved during the check. Run make merge again." >&2
  exit 1; }
gh pr merge "$pr" --merge --match-head-commit "$head"
echo "Merged ${head:0:7} into main. No human needed."
