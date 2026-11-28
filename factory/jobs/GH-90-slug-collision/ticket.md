# GH-90: Two titles with the same slug crash POST /posts
Reporter: triage (Sentry DEVNOTES-2)
GitHub: #90 (labels: prod-error, severity:medium, ai-ready)

Creating a post whose title slugifies to an existing slug returns 500. Repro: POST /posts with title "Hello World" while "Hello, World!" exists. Suspect: insertPost.run in src/routes/posts.ts:21, slug is UNIQUE.
