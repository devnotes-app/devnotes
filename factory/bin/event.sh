#!/usr/bin/env bash
# event.sh JOB WHAT: one line in the job's event log, for the ledger.
# Called by the Stop gate and make review. Never fails the caller.
d=factory/jobs/$1
[ -d "$d" ] && echo "$(date +%s) $2" >> "$d/events"
exit 0
