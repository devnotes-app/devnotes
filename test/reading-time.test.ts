import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';

let server: Server;
let base = '';
const get = async (path: string) => fetch(`${base}${path}`);
const html = async (path: string) => (await get(path)).text();
const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ');
const post = (title: string, body: string) => fetch(`${base}/posts`, {
  method: 'POST', body: new URLSearchParams({ title, body }), redirect: 'manual',
});

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  await post('Four hundred words', words(400));
  await post('A thousand words', words(1000));
});
afterAll(() => {
  server.close();
});

describe('reading time (DEV-180)', () => {
  it('AC1: 400 words -> 2 min read', async () => {
    expect(await html('/posts/four_hundred_words')).toContain('2 min read');
  });
  it('AC1: 1,000 words -> 5 min read', async () => {
    expect(await html('/posts/a_thousand_words')).toContain('5 min read');
  });
  it('AC2: shows it after the date', async () => {
    expect(await html('/posts/four_hundred_words'))
      .toMatch(/\d{4}-\d{2}-\d{2} · <span class="reading-time">2 min read<\/span>/);
  });
});
