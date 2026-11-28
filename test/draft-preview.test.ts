import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { createApp } from '../src/server';
import { postBySlug, type Post } from '../src/db';
import { postRow } from '../src/views/dashboard';

let server: Server;
let base = '';
const get = async (path: string) => fetch(`${base}${path}`);
const draft = postBySlug.get('notes_on_git_worktrees') as Post;
const published = postBySlug.get('streams_in_node_without_the_pain') as Post;

beforeAll(async () => {
  server = createApp().listen(0);
  await once(server, 'listening');
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

describe('draft preview (DEV-186)', () => {
  it('AC1: drafts link to their preview', () => {
    expect(postRow(draft))
      .toContain(`<a class="preview" href="/dashboard/posts/${draft.id}/preview">Preview</a>`);
  });
  it('AC2: published posts have no Preview link', () => {
    expect(postRow(published)).not.toContain('Preview');
  });
  it('AC3: the preview renders the post page', async () => {
    const res = await get(`/dashboard/posts/${draft.id}/preview`);
    expect(res.status).toBe(200);
    const page = await res.text();
    expect(page).toContain('Draft preview');
    expect(page).toContain('<h1>Notes on git worktrees</h1>');
  });
  it('AC3: unknown id, 404', async () => {
    expect((await get('/dashboard/posts/999/preview')).status).toBe(404);
  });
});
