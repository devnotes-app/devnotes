import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';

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

const create = (title: string) => fetch(`${base}/posts`, {
  method: 'POST', body: new URLSearchParams({ title, body: 'Hi.' }), redirect: 'manual',
});

// The seed already has "Hello, World!" at /posts/hello_world.
describe('titles that share a slug (GH-90)', () => {
  it('AC1: "Hello World" gets hello_world_2, not a 500', async () => {
    const res = await create('Hello World');
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/posts/hello_world_2');
  });
  it('AC2: the next one gets hello_world_3', async () => {
    const res = await create('hello world?');
    expect(res.headers.get('location')).toBe('/posts/hello_world_3');
  });
  it('AC3: the original post keeps its slug', async () => {
    const res = await fetch(`${base}/posts/hello_world`);
    expect(await res.text()).toContain('Hello, World!');
  });
});
