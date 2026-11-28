import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { hubspotSignature } from '../src/ops/hubspot';
import { createReceiver, type DealResult } from '../src/ops/receiver';

const secret = 'test-secret';
const publicUrl = 'https://ops.devnotes.app';
const uri = `${publicUrl}/hubspot/deal-won`;
const started = new Set<string>();
let server: Server;
let base = '';

function onDealWon(id: string): DealResult {
  if (started.has(id)) return 'duplicate';
  started.add(id);
  return 'started';
}

function post(body: string, signature = hubspotSignature(secret, 'POST', uri, body)) {
  return fetch(`${base}/hubspot/deal-won`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-HubSpot-Signature': signature },
    body,
  });
}

beforeAll(async () => {
  server = createReceiver({ secret, publicUrl, onDealWon }).listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

describe('HubSpot deal-won receiver', () => {
  it('rejects a request with a bad signature', async () => {
    const res = await post('{"hs_object_id":"1"}', 'not-a-signature');
    expect(res.status).toBe(401);
    expect(started.size).toBe(0);
  });
  it('checks the signature over the raw body, spaces and all', async () => {
    const res = await post('{ "hs_object_id": "48213077", "dealname": "Brightwave Labs" }');
    expect(res.status).toBe(202);
    expect(await res.text()).toBe('started');
  });
  it('starts each deal only once', async () => {
    const res = await post('{"hs_object_id":"48213077"}');
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('duplicate');
  });
  it('refuses a signed body without a numeric deal id', async () => {
    const res = await post('{"hs_object_id":"48213077; rm -rf /"}');
    expect(res.status).toBe(400);
  });
});
