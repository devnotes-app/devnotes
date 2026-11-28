import { describe, expect, it } from 'vitest';
import { postHead } from '../src/views/post';

const post = (body: string) => ({ title: 'Hi', slug: 'hi', body });

describe('post head (DEV-151)', () => {
  it('AC1: has a meta description', () => {
    expect(postHead(post('Short note.'))).toContain('name="description"');
  });
  it('AC2: excerpt is at most 160 characters', () => {
    const m = postHead(post('word '.repeat(80))).match(/content="([^"]*)"/);
    expect(m![1].length).toBeLessThanOrEqual(160);
  });
  it('AC3: empty body, no description', () => {
    expect(postHead(post(''))).not.toContain('description');
  });
});
