import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// Runs the hook like Claude Code does: JSON in, exit code out.
function hook(tool_name: string, tool_input: object): number {
  try {
    execFileSync('bash', ['.claude/hooks/no-send.sh'], {
      input: JSON.stringify({ tool_name, tool_input }),
      stdio: ['pipe', 'ignore', 'ignore'],
    });
    return 0;
  } catch (e) {
    return (e as { status: number }).status;
  }
}

const GMAIL = 'https://gmail.googleapis.com/gmail/v1/users/me';

describe('no-send hook', () => {
  it('blocks an MCP tool that sends mail', () => {
    expect(hook('mcp__gmail__send_message', {})).toBe(2);
  });
  it('blocks an MCP tool that enrolls a sequence', () => {
    expect(hook('mcp__hubspot__enroll_sequence', {})).toBe(2);
  });
  it('blocks an MCP tool that schedules a post', () => {
    expect(hook('mcp__social__schedule_post', {})).toBe(2);
  });
  it("blocks Gmail's send endpoint from the shell", () => {
    const cmd = `curl -X POST ${GMAIL}/drafts/send`;
    expect(hook('Bash', { command: cmd })).toBe(2);
  });
  it('allows HubSpot CRM writes (they ask to confirm)', () => {
    expect(hook('mcp__hubspot__manage_crm_objects', {})).toBe(0);
  });
  it('allows make draft', () => {
    expect(hook('Bash', { command: 'make draft LEAD=1051' })).toBe(0);
  });
});
