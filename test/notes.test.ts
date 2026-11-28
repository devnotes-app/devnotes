import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { addNote, db } from '../src/db';
import { createApp } from '../src/server';

let server: Server;
let base = '';
let id = 0;

beforeAll(async () => {
  id = addNote(db, { title: 'Vitest tips', body: 'Use **run** in CI.', tags: ['testing'] });
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

describe('notes', () => {
  it('lists notes', async () => {
    const res = await fetch(`${base}/notes`);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Vitest tips');
  });
  it('filters by tag', async () => {
    const html = await (await fetch(`${base}/notes?tag=testing`)).text();
    expect(html).toContain('Vitest tips');
    expect(html).not.toContain('SQLite pragmas I use');
  });
  it('shows one note as HTML', async () => {
    const html = await (await fetch(`${base}/notes/${id}`)).text();
    expect(html).toContain('<strong>run</strong>');
  });
  it('shows the note tags', async () => {
    const html = await (await fetch(`${base}/notes/${id}`)).text();
    expect(html).toContain('/notes?tag=testing');
  });
  it('returns 404 for an unknown note', async () => {
    const res = await fetch(`${base}/notes/999999`);
    expect(res.status).toBe(404);
  });
});
