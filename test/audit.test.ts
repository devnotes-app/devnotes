import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const hook = resolve('.claude/hooks/audit.mjs');

// Runs the PostToolUse hook like Claude Code does: JSON in, in a scratch folder.
function run(event: object) {
  const cwd = mkdtempSync(join(tmpdir(), 'audit-'));
  execFileSync('node', [hook], { cwd, input: JSON.stringify(event) });
  const dir = join(cwd, 'logs/audit');
  const [file] = readdirSync(dir);
  return { file, lines: readFileSync(join(dir, file), 'utf8').trim().split('\n') };
}

describe('audit hook', () => {
  it('appends one JSON line per tool call to logs/audit/<UTC date>.jsonl', () => {
    const { file, lines } = run({ session_id: 's1', tool_name: 'Glob', tool_input: { pattern: '*.md' } });
    expect(file).toMatch(/^\d{4}-\d{2}-\d{2}\.jsonl$/);
    expect(lines).toHaveLength(1);
    expect(JSON.parse(lines[0])).toMatchObject({ session: 's1', tool: 'Glob', input: { pattern: '*.md' } });
  });
  it('keeps the tool input of MCP calls', () => {
    const { lines } = run({ tool_name: 'mcp__hubspot__search_crm_objects', tool_input: { objectType: 'tickets' } });
    expect(JSON.parse(lines[0])).toMatchObject({ tool: 'mcp__hubspot__search_crm_objects', input: { objectType: 'tickets' } });
  });
});
