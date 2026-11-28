import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';

let server: Server;
let base = '';
const get = async (path: string) => fetch(`${base}${path}`);
const html = async (path: string) => (await get(path)).text();
// Titles may carry <mark> from highlighting (DEV-184); these tests are about search.
const text = async (path: string) => (await html(path)).replace(/<\/?mark>/g, '');

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

describe('search (DEV-181)', () => {
  it('AC1: finds published posts by a word in the title', async () => {
    const res = await get('/search?q=node');
    expect(res.status).toBe(200);
    expect((await res.text()).replace(/<\/?mark>/g, '')).toContain('Streams in Node without the pain');
  });
  it('AC1: ignores case', async () => {
    expect(await text('/search?q=STREAMS')).toContain('Streams in Node without the pain');
  });
  it('AC2: never lists drafts', async () => {
    expect(await text('/search?q=worktrees')).not.toContain('Notes on git worktrees');
  });
  it('AC3: % matches itself, not any text', async () => {
    expect(await html('/search?q=%25')).toContain('No posts found');
  });
  it('AC4: no q, no posts', async () => {
    expect(await html('/search')).toContain('No posts found');
  });
});
