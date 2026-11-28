#!/usr/bin/env bash
# route.sh JOB: what happens next for one job. A table, not a judgement.
set -euo pipefail
d=factory/jobs/$1 r=factory/jobs/$1/run
case $(cat "$d/status" 2>/dev/null || echo missing) in
  new)      echo "agent: intake" ;;
  accepted) echo "agent: spec-writer" ;;
  specced)
    if   [ -f "$r/result.json" ]; then echo "checks.sh, then agent: merger"
    elif [ -d "$r" ];             then echo "wait: worker running"
    else                               echo "jobs.sh start"; fi ;;
  done)     echo "jobs.sh staged" ;;   # merged, not recorded yet
  staged)   echo "nothing: in staging" ;;
  *)        echo "human" ;;            # needs-info, rejected, blocked
esac
