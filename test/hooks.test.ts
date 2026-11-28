import { describe, expect, it, vi } from 'vitest';
import { createHmac } from 'node:crypto';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import express from 'express';
import { hookRoutes, type Dispatch } from '../src/routes/hooks';

process.env.SENTRY_CLIENT_SECRET = 'test-secret';
const created = { action: 'created', data: { issue: {
  shortId: 'DEVNOTES-2', title: 'SqliteError: UNIQUE constraint failed: posts.slug',
  culprit: 'POST /posts', web_url: 'https://devnotes-app.sentry.io/issues/2/' } } };

async function send(event: object, { secret = 'test-secret', resource = 'issue' } = {}) {
  const dispatch = vi.fn<Dispatch>(async () => true);
  const server = express().use(hookRoutes(dispatch)).listen(0);
  await once(server, 'listening');
  const body = JSON.stringify(event);
  const res = await fetch(`http://localhost:${(server.address() as AddressInfo).port}/hooks/sentry`, {
    method: 'POST',
    body,
    headers: {
      'content-type': 'application/json',
      'sentry-hook-resource': resource,
      'sentry-hook-signature': createHmac('sha256', secret).update(body).digest('hex'),
    },
  });
  server.close();
  return { status: res.status, dispatch };
}

describe('Sentry webhook relay (DEV-201)', () => {
  it('turns a signed "issue created" into a prod-error dispatch', async () => {
    const { status, dispatch } = await send(created);
    expect(status).toBe(202);
    expect(dispatch).toHaveBeenCalledWith({
      source: 'sentry', id: 'DEVNOTES-2', title: created.data.issue.title,
      where: 'POST /posts', url: created.data.issue.web_url,
    });
  });
  it('refuses a bad signature and sends nothing', async () => {
    const { status, dispatch } = await send(created, { secret: 'wrong' });
    expect(status).toBe(401);
    expect(dispatch).not.toHaveBeenCalled();
  });
  it('ignores events that are not a new issue', async () => {
    const { status, dispatch } = await send({ ...created, action: 'resolved' });
    expect(status).toBe(204);
    expect(dispatch).not.toHaveBeenCalled();
  });
});
