needs test changes: not fleet
test/posts.test.ts(6,10): error TS2305: Module '"../src/lib/slugify"' has no exported member 'slugify'.
The tests import slugify by name, so the rename must change test/. That makes it a release job: a human decides.
