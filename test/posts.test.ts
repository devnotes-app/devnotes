import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';
import { slugify } from '../src/lib/slugify';

let server: Server;
let base = '';

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

describe('posts', () => {
  it('creates a post and redirects to its slug', async () => {
    const res = await fetch(`${base}/posts`, {
      method: 'POST',
      body: new URLSearchParams({ title: 'My First Draft', body: 'Hi.' }),
      redirect: 'manual',
    });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe(`/posts/${slugify('My First Draft')}`);
  });
  it('finds a post by its slug', async () => {
    const res = await fetch(`${base}/posts/${slugify('My First Draft')}`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('My First Draft');
  });
  it('returns 404 for an unknown slug', async () => {
    const res = await fetch(`${base}/posts/no-such-post`);
    expect(res.status).toBe(404);
  });
});
