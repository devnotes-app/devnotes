import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';
import { parseTags } from '../src/lib/tags';

let server: Server;
let base = '';

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  await fetch(`${base}/posts`, {
    method: 'POST',
    body: new URLSearchParams({ title: 'Tagged post', body: 'Hi.', tags: 'Node JS, SQLite' }),
    redirect: 'manual',
  });
  await fetch(`${base}/posts`, {
    method: 'POST',
    body: new URLSearchParams({ title: 'Untagged post', body: 'Hi.' }),
    redirect: 'manual',
  });
});
afterAll(() => {
  server.close();
});

describe('tags (DEV-141)', () => {
  it('turns a comma list into slug tags', () => {
    expect(parseTags('Node JS, SQLite')).toEqual(['node_js', 'sqlite']);
  });
  it('drops empty and repeated tags', () => {
    expect(parseTags(' , git, Git ,')).toEqual(['git']);
  });
  it('lists tagged posts on the tag page', async () => {
    const res = await fetch(`${base}/tags/node_js`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Tagged post');
  });
  it('leaves untagged posts off the tag page', async () => {
    const html = await (await fetch(`${base}/tags/sqlite`)).text();
    expect(html).not.toContain('Untagged post');
  });
  it('returns 404 for a tag with no posts', async () => {
    const res = await fetch(`${base}/tags/no_such_tag`);
    expect(res.status).toBe(404);
  });
  it('links a post to its tag pages', async () => {
    const html = await (await fetch(`${base}/posts/tagged_post`)).text();
    expect(html).toContain('href="/tags/node_js"');
  });
});
