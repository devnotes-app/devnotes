// Deny hooks call this right before exit 2:
//   node .claude/hooks/log-denied.mjs "$tool" "why"
// A denied call never runs, so audit.mjs (PostToolUse) never sees it.
import { appendFileSync, mkdirSync } from 'node:fs';
import process from 'node:process';

const ts = new Date().toISOString();
mkdirSync('logs/audit', { recursive: true });
appendFileSync(`logs/audit/${ts.slice(0, 10)}.jsonl`,
  JSON.stringify({
    ts,
    dept: process.env.COMPANY_DEPT,
    tool: process.argv[2],
    why: process.argv[3],
    result: 'denied',
  }) + '\n');
