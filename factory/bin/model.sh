#!/usr/bin/env bash
# model.sh build|review JOB: which model, from intake's risk.
# A lookup in config.yaml, not a judgement. No risk counts as high.
set -euo pipefail
role=$1 job=$2
risk=$(sed -n 's/.*"risk": *"\([a-z]*\)".*/\1/p' \
  "factory/jobs/$job/risk.json" 2>/dev/null || true)
model=$(sed -n "s/^${role}_${risk:-high}: *\([^ #]*\).*/\1/p" factory/config.yaml)
echo "${model:-opus}"
