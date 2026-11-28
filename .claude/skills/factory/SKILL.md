---
name: factory
description: Runs the devnotes factory. /factory run builds every job in
  factory/plan.json, three at a time, and merges each into staging.
  /factory run JOB does one job. /factory approve ships a reviewed release.
---
# The factory
Scripts move jobs. You only make the calls a script can't.
Settings: factory/config.yaml. Work order: factory/backlog.md.

## /factory run JOB, inside that job's worktree: you are a worker
1. make stage-tests, then the test-writer agent. Commit the tests.
2. make stage-build, then the implementer agent.
3. Commit the evidence folder: "<KEY>: evidence".
4. Write done to the job's status. Commit "<KEY>: done". Stop.
Never merge, push, or touch another job's folder.

## /factory run: you are the orchestrator, in the main checkout
1. git switch staging (create it from origin/main if it's missing).
2. factory/bin/jobs.sh sync. Interrupted work restarts from scratch.
3. No factory/plan.json for this work order? Use the planner agent,
   then commit plan.json.
4. Loop until jobs.sh ready is empty and nothing is running:
   - Start jobs from jobs.sh ready, at most jobs.sh slots, each as a
     background task: factory/bin/jobs.sh start JOB
   - When one finishes, run factory/bin/checks.sh JOB.
     exit 0: the merger agent, then jobs.sh staged JOB.
     exit 1: jobs.sh blocked JOB with the FAIL lines.
     exit 3: stop. Start nothing new. Show me what it printed.
5. Push staging. Open one PR, staging into main, titled
   "Release <release>", with jobs.sh list in the body. Stop.
Never edit files in this checkout yourself. Only the merger and
jobs.sh commit here. Progress lives in each job's status file.

## /factory run JOB, in the main checkout
The same loop for that one job: jobs.sh start, checks.sh, merger.

## /factory approve
Only when I type it: I've read the release PR and used staging.
Run make merge on the release PR. Pass: merge it. Fail: show me.

## Fleet jobs: risk.json says "lane": "fleet"
Lockfile updates and refactors that change no behaviour. The tests
that exist are the proof, so no human reviews them.
- Worker: skip step 1. make stage-build locks test/ before you start.
- Orchestrator: no merger, no staging. When checks.sh exits 0:
  factory/bin/jobs.sh ship JOB
  exit 0: jobs.sh merged JOB.
  exit 1 or 3: jobs.sh blocked JOB with what it printed.
