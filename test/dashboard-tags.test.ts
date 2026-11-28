import { describe, expect, it } from 'vitest';
import { postBySlug, type Post } from '../src/db';
import { postRow } from '../src/views/dashboard';

const row = (slug: string) => postRow(postBySlug.get(slug) as Post);

describe('dashboard tags (DEV-174)', () => {
  it('AC1: links each tag to /tags/<tag>', () => {
    expect(row('notes_on_git_worktrees'))
      .toContain('<a class="tag" href="/tags/git">git</a>');
  });
  it('AC2: a post with no tags gets an empty cell', () => {
    expect(row('a_slug_bug_i_keep_meeting')).toContain('<td></td>');
  });
});
