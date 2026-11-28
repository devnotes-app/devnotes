// Load .env (if there is one) before anything reads process.env.
// Vitest runs against an in-memory database, so it skips the file.
if (!process.env.VITEST) {
  try {
    process.loadEnvFile('.env');
  } catch {
    // no .env: the defaults in src/db and src/server.ts apply
  }
}
