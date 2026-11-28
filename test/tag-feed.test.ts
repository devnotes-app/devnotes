import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';

let server: Server;
let base = '';
const get = async (path: string) => fetch(`${base}${path}`);
const html = async (path: string) => (await get(path)).text();

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

describe('tag feeds (DEV-185)', () => {
  it('AC1: RSS with only posts that have the tag', async () => {
    const res = await get('/tags/node_js/feed.xml');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/rss+xml');
    const xml = await res.text();
    expect(xml).toContain('<title>Streams in Node without the pain</title>');
    expect(xml).toContain('<title>Testing Express routes with Vitest</title>');
    expect(xml).not.toContain('Hello, World!');
  });
  it('AC2: 404 for a tag with no published posts', async () => {
    expect((await get('/tags/no_such_tag/feed.xml')).status).toBe(404);
    expect((await get('/tags/git/feed.xml')).status).toBe(404);
  });
  it('AC3: the tag page links to its feed', async () => {
    expect(await html('/tags/node_js'))
      .toContain('<a href="/tags/node_js/feed.xml">Feed for this tag</a>');
  });
});
