# DEV-150: Cap slug length at 50 characters

Risk: low (one pure function, no data changes)

## Acceptance criteria
- AC1: slugify never returns more than 50 characters.
- AC2: a slug never ends with a separator,
  even after it has been cut.
- AC3: titles that already fit are unchanged.

## Out of scope
- Renaming the slugs of existing posts.
