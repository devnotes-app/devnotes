import { describe, expect, it } from 'vitest';
import { postRow } from '../src/views/dashboard';

const post = { id: 7, title: 'Notes on git worktrees', body: '',
  slug: 'notes_on_git_worktrees', updated_at: '2026-11-13' };

describe('dashboard post row (DEV-162)', () => {
  it('AC1: shows a Draft badge for drafts', () => {
    expect(postRow({ ...post, status: 'draft' })).toContain('>Draft<');
  });
  it('AC2: shows no badge for published posts', () => {
    expect(postRow({ ...post, status: 'published' }))
      .not.toContain('Draft');
  });
});
