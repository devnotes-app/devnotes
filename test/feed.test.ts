import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';
import { db, tagPost } from '../src/db';

let server: Server;
let base = '';
const get = async (path: string) => fetch(`${base}${path}`);
const html = async (path: string) => (await get(path)).text();
// Published posts straight into the test database (POST /posts makes drafts).
const insert = db.prepare(
  "INSERT INTO posts (slug, title, status, updated_at) VALUES (?, ?, 'published', ?)",
);
const publish = (slug: string, title: string, updated: string, tags: string[] = []) => {
  const id = Number(insert.run(slug, title, updated).lastInsertRowid);
  for (const t of tags) tagPost.run(id, t);
  return id;
};

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  publish('fish_and_chips', 'Fish & <chips>', '2026-11-01');
});
afterAll(() => {
  server.close();
});

describe('RSS feed (DEV-182)', () => {
  it('AC1: is RSS 2.0', async () => {
    const res = await get('/feed.xml');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/rss+xml');
    expect(await res.text()).toContain('<rss version="2.0">');
  });
  it('AC1: newest first', async () => {
    const xml = await html('/feed.xml');
    expect(xml.indexOf('Streams in Node without the pain'))
      .toBeLessThan(xml.indexOf('Hello, World!'));
  });
  it('AC2: each item has title, link, guid and pubDate', async () => {
    const xml = await html('/feed.xml');
    expect(xml).toContain('<title>Streams in Node without the pain</title>');
    expect(xml).toMatch(/<link>http:\/\/localhost:\d+\/posts\/streams_in_node_without_the_pain<\/link>/);
    expect(xml).toContain('<guid>');
    expect(xml).toContain('<pubDate>Thu, 12 Nov 2026 00:00:00 GMT</pubDate>');
  });
  it('AC3: escapes titles', async () => {
    expect(await html('/feed.xml')).toContain('<title>Fish &amp; &lt;chips&gt;</title>');
  });
  it('AC4: never lists drafts', async () => {
    expect(await html('/feed.xml')).not.toContain('Notes on git worktrees');
  });
  it('AC1: at most 20 items', async () => {
    for (let i = 0; i < 25; i++) publish(`bulk_${i}`, `Bulk ${i}`, '2026-10-01');
    expect((await html('/feed.xml')).match(/<item>/g)).toHaveLength(20);
  });
  it('AC5: the header links to the feed', async () => {
    expect(await html('/posts')).toContain('<a href="/feed.xml">Feed</a>');
  });
});
