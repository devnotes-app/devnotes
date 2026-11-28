import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';
import { dashboardPage, postRow } from '../src/views/dashboard';

let server: Server;
let base = '';
const get = async (path: string) => fetch(`${base}${path}`);
const html = async (path: string) => (await get(path)).text();
const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ');
const post = (title: string, body: string) => fetch(`${base}/posts`, {
  method: 'POST', body: new URLSearchParams({ title, body }), redirect: 'manual',
});
const row = { id: 7, title: 'Long read', slug: 'long_read', status: 'published' as const,
  updated_at: '2026-11-13' };

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  await post('Four hundred words', words(400));
});
afterAll(() => {
  server.close();
});

describe('dashboard reading time (DEV-188)', () => {
  it('AC1: has a Read column', () => {
    expect(dashboardPage('Posts', '')).toContain('<th>Read</th>');
  });
  it('AC2: each row shows N min read', () => {
    expect(postRow({ ...row, body: words(1000) })).toContain('<td>5 min read</td>');
  });
  it('AC2: from the post body in /dashboard/posts', async () => {
    expect(await html('/dashboard/posts')).toContain('<td>2 min read</td>');
  });
});
