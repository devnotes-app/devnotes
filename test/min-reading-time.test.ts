import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';
import { postRow } from '../src/views/dashboard';

let server: Server;
let base = '';
const get = async (path: string) => fetch(`${base}${path}`);
const html = async (path: string) => (await get(path)).text();
const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ');
const post = (title: string, body: string) => fetch(`${base}/posts`, {
  method: 'POST', body: new URLSearchParams({ title, body }), redirect: 'manual',
});
const row = { id: 7, title: 'Short', slug: 'short', status: 'published' as const,
  updated_at: '2026-11-13' };

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
  await post('One sentence', 'Use pipeline from node:stream/promises.');
  await post('Four hundred words', words(400));
});
afterAll(() => {
  server.close();
});

describe('minimum reading time (DEV-189)', () => {
  it('AC1: a one-sentence post is 1 min read', async () => {
    expect(await html('/posts/one_sentence')).toContain('>1 min read<');
  });
  it('AC1: an empty body is 1 min read', () => {
    expect(postRow({ ...row, body: '' })).toContain('<td>1 min read</td>');
  });
  it('AC2: longer posts are unchanged', async () => {
    expect(await html('/posts/four_hundred_words')).toContain('>2 min read<');
    expect(postRow({ ...row, body: words(1000) })).toContain('<td>5 min read</td>');
  });
});
