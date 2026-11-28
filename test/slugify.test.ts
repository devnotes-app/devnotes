import { describe, expect, it } from 'vitest';
import { slugify } from '../src/lib/slugify';

describe('slugify', () => {
  it('joins words with dashes', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
  });
  it('drops accents', () => {
    expect(slugify('Café Notes')).toBe('cafe-notes');
  });
});
