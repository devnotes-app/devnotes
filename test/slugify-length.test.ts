import { describe, expect, it } from 'vitest';
import { slugify } from '../src/lib/slugify';

const LONG = 'Why my AI coder is not allowed to touch the tests anymore';

describe('slugify max length (DEV-150)', () => {
  it('AC1: is never longer than 50 characters', () => {
    expect(slugify(LONG).length).toBeLessThanOrEqual(50);
  });
  it('AC2: never ends with a separator after the cut', () => {
    expect(slugify(LONG)).toBe('why_my_ai_coder_is_not_allowed_to_touch_the_tests');
  });
  it('AC3: leaves titles that fit unchanged', () => {
    expect(slugify('Hello, World!')).toBe('hello_world');
  });
});
