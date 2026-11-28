import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// Runs the hook like Claude Code does: JSON in, exit code out.
function hook(tool_name: string): number {
  try {
    execFileSync('bash', ['.claude/hooks/no-publish.sh'], {
      input: JSON.stringify({ tool_name, tool_input: {} }),
      stdio: ['pipe', 'ignore', 'ignore'],
    });
    return 0;
  } catch (e) {
    return (e as { status: number }).status;
  }
}

describe('no-publish hook', () => {
  it.each([
    'mcp__hubspot__publish_marketing_email', 'mcp__social__schedule_post',
    'mcp__gmail__send_message', 'mcp__hubspot__enroll_sequence', 'mcp__hubspot__resubscribe_contact',
  ])('blocks %s', (tool) => {
    expect(hook(tool)).toBe(2);
  });
  it.each([
    'mcp__hubspot__manage_marketing_email', 'mcp__atlassian__createJiraIssue', 'mcp__posthog__query',
  ])('allows %s (drafts and reads)', (tool) => {
    expect(hook(tool)).toBe(0);
  });
});
