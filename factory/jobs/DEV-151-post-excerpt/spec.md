# DEV-151: Post excerpt in link previews

Risk: low (one view helper, no data changes)

## Acceptance criteria
- AC1: each post page has <meta name="description">.
- AC2: its content is the post body, at most 160 characters.
- AC3: a post with an empty body gets no description tag.

## Out of scope
- Open Graph and Twitter card tags.
