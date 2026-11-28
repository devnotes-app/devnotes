import '../env';
import { spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync } from 'node:fs';
import { createReceiver, type DealResult } from './receiver';

const secret = process.env.HUBSPOT_APP_SECRET;
const publicUrl = process.env.OPS_PUBLIC_URL;
const port = Number(process.env.OPS_PORT ?? 8787);
if (!secret || !publicUrl) throw new Error('Set HUBSPOT_APP_SECRET and OPS_PUBLIC_URL in .env');

// Read, look up and draft. CRM writes ask a human to confirm, so not here.
const tools = ['Read', 'Grep', 'Glob', 'Write', 'mcp__hubspot', 'mcp__atlassian',
  'mcp__stripe', 'Bash(make draft:*)'].join(',');
const denied = 'mcp__hubspot__manage_crm_objects';

mkdirSync('ops/deals', { recursive: true });

function onDealWon(dealId: string): DealResult {
  // One deal, one run: 'wx' fails if this deal has already started.
  let log: number;
  try {
    log = openSync(`ops/deals/${dealId}.json`, 'wx');
  } catch {
    return 'duplicate';
  }
  // Through the one door: caps from factory/limits.yaml, a run log in logs/runs/.
  const run = spawn('bash', ['factory/bin/run.sh', 'ops', `/onboard ${dealId}`,
    '--allowedTools', tools, '--disallowedTools', denied],
  { stdio: ['ignore', log, log] });
  run.on('error', (err) => console.error(`deal ${dealId}: ${err.message}`));
  run.on('close', (code) => { closeSync(log); console.log(`deal ${dealId}: claude exited ${code}`); });
  console.log(`deal ${dealId}: onboarding started`);
  return 'started';
}

createReceiver({ secret, publicUrl, onDealWon }).listen(port, () => {
  console.log(`ops receiver on :${port}, HubSpot calls ${publicUrl}/hubspot/deal-won`);
});
