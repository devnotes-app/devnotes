import { describe, expect, it } from 'vitest';
import { slugify } from '../src/lib/slugify';

describe('slugify', () => {
  it('joins words with underscores', () => {
    expect(slugify('Hello, World!')).toBe('hello_world');
  });
  it('drops accents', () => {
    expect(slugify('Café Notes')).toBe('cafe_notes');
  });
  it('uses a dash when asked', () => {
    expect(slugify('Hello, World!', '-')).toBe('hello-world');
  });
});
