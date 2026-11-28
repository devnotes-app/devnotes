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
  publish('b_node_b_and_co', '<b>Node</b> & co', '2026-09-01');
  publish('node_and_node', 'node and Node', '2026-09-02');
});
afterAll(() => {
  server.close();
});

describe('search highlight (DEV-184)', () => {
  it('AC1 + AC4: marks the match and keeps its case', async () => {
    expect(await html('/search?q=NODE')).toContain('Streams in <mark>Node</mark> without the pain');
  });
  it('AC1: marks every match', async () => {
    expect(await html('/search?q=node')).toContain('<mark>node</mark> and <mark>Node</mark>');
  });
  it('AC2: escapes the rest of the title', async () => {
    expect(await html('/search?q=node'))
      .toContain('&lt;b&gt;<mark>Node</mark>&lt;/b&gt; &amp; co');
  });
  it('AC3: no q, no mark', async () => {
    expect(await html('/search')).not.toContain('<mark>');
  });
});
