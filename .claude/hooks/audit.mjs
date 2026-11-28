// PostToolUse: append every tool call to the audit log.
// It never blocks. The tool has already run.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';

const e = JSON.parse(readFileSync(0, 'utf8'));
const ts = new Date().toISOString();
mkdirSync('logs/audit', { recursive: true });
appendFileSync(`logs/audit/${ts.slice(0, 10)}.jsonl`,
  JSON.stringify({
    ts,
    session: e.session_id,
    tool: e.tool_name,
    input: e.tool_input,
  }) + '\n');
