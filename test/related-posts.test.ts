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
const related = async (slug: string) =>
  (await html(`/posts/${slug}`)).split('<h2>Related</h2>')[1] ?? '';

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  publish('shell_one', 'Shell one', '2026-09-01', ['shell']);
  publish('shell_two', 'Shell two', '2026-09-02', ['shell']);
  publish('shell_three', 'Shell three', '2026-09-03', ['shell']);
  publish('shell_four', 'Shell four', '2026-09-04', ['shell']);
});
afterAll(() => {
  server.close();
});

describe('related posts (DEV-183)', () => {
  it('AC1: lists posts that share a tag', async () => {
    expect(await related('streams_in_node_without_the_pain'))
      .toContain('Testing Express routes with Vitest');
  });
  it('AC1: at most 3, newest first', async () => {
    const list = await related('shell_one');
    expect(list.match(/<li>/g)).toHaveLength(3);
    expect(list.indexOf('Shell four')).toBeLessThan(list.indexOf('Shell three'));
    expect(list.indexOf('Shell three')).toBeLessThan(list.indexOf('Shell two'));
  });
  it('AC2: never the post itself', async () => {
    expect(await related('shell_four')).not.toContain('Shell four');
  });
  it('AC2: never a draft', async () => {
    expect(await related('hello_world')).not.toContain('Notes on git worktrees');
  });
  it('AC3: no related posts, no heading', async () => {
    expect(await html('/posts/why_i_moved_devnotes_to_typescript')).not.toContain('<h2>Related</h2>');
  });
});
