# DEV-217: Move formatDate into src/lib/dates.ts
Reporter: Rizwan

formatDate lives in src/lib/html.ts, next to escapeHtml, but it has nothing to do with HTML. Move it unchanged into src/lib/dates.ts and update every importer. No behaviour or test changes.
