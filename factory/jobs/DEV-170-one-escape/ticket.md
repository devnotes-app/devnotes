# DEV-170: One escape function
Reporter: Rizwan
Jira status: Ready for AI

src/lib/html.ts exports escapeHtml and an alias, esc. REVIEW.md says
escapeHtml. Remove esc and use escapeHtml everywhere.
