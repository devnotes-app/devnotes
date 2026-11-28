import { describe, expect, it } from 'vitest';
import { parseTags } from '../src/lib/tags';

describe('tag limit (DEV-190)', () => {
  it('AC1: keeps at most 5 tags', () => {
    expect(parseTags('a, b, c, d, e, f, g')).toHaveLength(5);
  });
  it('AC2: keeps the first 5 in the order given', () => {
    expect(parseTags('g, f, e, d, c, b, a')).toEqual(['g', 'f', 'e', 'd', 'c']);
  });
  it('AC3: counts a repeated tag once', () => {
    expect(parseTags('git, Git, a, b, c, d, e')).toEqual(['git', 'a', 'b', 'c', 'd']);
  });
});
