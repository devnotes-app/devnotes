import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// Runs the hook like Claude Code does: JSON in, exit code out.
function hook(tool_name: string): number {
  try {
    execFileSync('bash', ['.claude/hooks/deny-money.sh'], {
      input: JSON.stringify({ tool_name, tool_input: {} }),
      stdio: ['pipe', 'ignore', 'ignore'],
    });
    return 0;
  } catch (e) {
    return (e as { status: number }).status;
  }
}

describe('deny-money hook', () => {
  it.each([
    'mcp__stripe__finalize_invoice', 'mcp__stripe__send_invoice', 'mcp__stripe__pay_invoice',
    'mcp__stripe__create_refund', 'mcp__stripe__void_invoice', 'mcp__stripe__cancel_subscription',
  ])('blocks %s', (tool) => {
    expect(hook(tool)).toBe(2);
  });
  it.each([
    'mcp__stripe__create_customer', 'mcp__stripe__create_invoice', 'mcp__stripe__create_invoice_item',
  ])('allows %s (drafts only)', (tool) => {
    expect(hook(tool)).toBe(0);
  });
});
