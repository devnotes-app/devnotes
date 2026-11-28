#!/usr/bin/env bash
# The company brain's gate. make check runs it, so CI does too.
set -uo pipefail
cd company || { echo "brain: no company/ folder"; exit 1; }
bad=0; files=$(find . -name '*.md' | sed 's|^\./||' | sort)
owner='^Owner: [A-Za-z ]+, updated [0-9]{4}-[0-9]{2}-[0-9]{2}$'
for f in $files; do
  [ "$f" = index.md ] || grep -qF "($f)" index.md \
    || { echo "not in index.md: company/$f"; bad=1; }
  sed -n 2p "$f" | grep -qE "$owner" \
    || { echo "no owner and date on line 2: company/$f"; bad=1; }
done
links=$(grep -oE '[]]\([a-z0-9/-]+\.md\)' index.md | sed -E 's/^[]][(]|[)]$//g')
for l in $links; do
  [ -f "$l" ] || { echo "index.md links to a missing file: company/$l"; bad=1; }
done
grep -rnE '\$[0-9]' --include='*.md' . | grep -v '^\./prices\.md:' \
  | sed 's|^\./|price outside prices.md: company/|' | grep . && bad=1
n=$(wc -w <<< "$files" | tr -d ' ')
[ $bad = 0 ] && echo "brain: $n files, all indexed, one price list"
exit $bad
