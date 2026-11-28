import '../env';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';
import { slugify } from '../lib/slugify';

export type Db = Database.Database;

export type Note = { id: number; title: string; body: string; created_at: string };
export type Post = {
  id: number; title: string; slug: string; body: string;
  status: 'draft' | 'published'; updated_at: string;
};

function open(path: string): Db {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS note_tags (
      note_id INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      tag TEXT NOT NULL,
      PRIMARY KEY (note_id, tag)
    );
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      body TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
      updated_at TEXT NOT NULL DEFAULT (date('now'))
    );
    CREATE TABLE IF NOT EXISTS post_tags (
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      tag TEXT NOT NULL,
      PRIMARY KEY (post_id, tag)
    );
  `);
  return db;
}

export const db: Db = open(
  process.env.VITEST ? ':memory:' : process.env.DATABASE_PATH ?? 'data/devnotes.db',
);

// ---- notes -------------------------------------------------------------

export function listNotes(db: Db, tag?: string): Note[] {
  if (tag) {
    return db.prepare(
      'SELECT n.* FROM notes n JOIN note_tags t ON t.note_id = n.id WHERE t.tag = ? ORDER BY n.id DESC',
    ).all(tag) as Note[];
  }
  return db.prepare('SELECT * FROM notes ORDER BY id DESC').all() as Note[];
}

export function getNote(db: Db, id: number): Note | undefined {
  return db.prepare('SELECT * FROM notes WHERE id = ?').get(id) as Note | undefined;
}

export function tagsForNote(db: Db, id: number): string[] {
  return (db.prepare('SELECT tag FROM note_tags WHERE note_id = ? ORDER BY tag').all(id) as { tag: string }[])
    .map((r) => r.tag);
}

export function addNote(db: Db, note: { title: string; body: string; tags?: string[] }): number {
  const info = db.prepare('INSERT INTO notes (title, body) VALUES (?, ?)').run(note.title, note.body);
  const id = Number(info.lastInsertRowid);
  const tag = db.prepare('INSERT OR IGNORE INTO note_tags (note_id, tag) VALUES (?, ?)');
  for (const t of note.tags ?? []) tag.run(id, t);
  return id;
}

// ---- posts -------------------------------------------------------------

export const insertPost = db.prepare(
  'INSERT INTO posts (slug, title, body) VALUES (@slug, @title, @body)',
);

export const postBySlug = db.prepare('SELECT * FROM posts WHERE slug = ?');

export const listPosts = db.prepare(
  'SELECT id, title, slug, body, status, updated_at FROM posts ' +
  'ORDER BY updated_at DESC',
);

export const getPost = db.prepare('SELECT * FROM posts WHERE id = ?');

// Published posts whose title contains the text. LIKE ignores ASCII case (DEV-181).
export const searchPosts = db.prepare(
  "SELECT * FROM posts WHERE status = 'published' AND title LIKE ? ESCAPE '\\' ORDER BY updated_at DESC",
);

export const listPublished = db.prepare(
  "SELECT * FROM posts WHERE status = 'published' ORDER BY updated_at DESC",
);

// The feed: the 20 newest published posts (DEV-182).
export const latestPublished = db.prepare(
  "SELECT * FROM posts WHERE status = 'published' ORDER BY updated_at DESC, id DESC LIMIT 20",
);

// A tag's feed: its 20 newest published posts (DEV-185).
export const publishedByTag = db.prepare(
  'SELECT p.* FROM posts p JOIN post_tags t ON t.post_id = p.id ' +
  "WHERE t.tag = ? AND p.status = 'published' ORDER BY p.updated_at DESC, p.id DESC LIMIT 20",
);

export const postsByTag = db.prepare(
  'SELECT p.* FROM posts p JOIN post_tags t ON t.post_id = p.id WHERE t.tag = ? ORDER BY p.updated_at DESC',
);

// Other published posts that share a tag with this one, newest first (DEV-183).
export const relatedPosts = db.prepare(`
  SELECT DISTINCT p.* FROM posts p JOIN post_tags t ON t.post_id = p.id
  WHERE t.tag IN (SELECT tag FROM post_tags WHERE post_id = @id)
    AND p.id != @id AND p.status = 'published'
  ORDER BY p.updated_at DESC, p.id DESC LIMIT 3`);

export const tagPost = db.prepare('INSERT OR IGNORE INTO post_tags (post_id, tag) VALUES (?, ?)');

export function tagsForPost(id: number): string[] {
  return (db.prepare('SELECT tag FROM post_tags WHERE post_id = ? ORDER BY tag').all(id) as { tag: string }[])
    .map((r) => r.tag);
}

// ---- sample data, so a fresh clone has something to look at ------------

function seed() {
  if ((db.prepare('SELECT count(*) AS n FROM notes').get() as { n: number }).n > 0) return;
  addNote(db, { title: 'Worktrees cheat sheet', body: 'git worktree add ../devnotes-wt/x -b x\n\nOne branch per folder.', tags: ['git'] });
  addNote(db, { title: 'SQLite pragmas I use', body: 'Turn on **foreign_keys** for every connection.', tags: ['sqlite'] });
  addNote(db, { title: 'Express 5 notes', body: 'Async errors reach the error handler on their own now.', tags: ['node', 'express'] });
  const insert = db.prepare(
    'INSERT INTO posts (slug, title, body, status, updated_at) VALUES (?, ?, ?, ?, ?)',
  );
  const add = (title: string, body: string, status: string, updated: string, tags: string[] = []) => {
    const id = Number(insert.run(slugify(title), title, body, status, updated).lastInsertRowid);
    for (const t of tags) tagPost.run(id, t);
  };
  add('Hello, World!', 'First post on devnotes. Notes become posts when they are ready.', 'published', '2026-10-20', ['sqlite']);
  add('Testing Express routes with Vitest', 'Start the app on port 0 and use fetch.', 'published', '2026-10-21', ['node_js', 'testing']);
  add('Why I moved devnotes to TypeScript', 'Types caught a bug the tests missed.', 'published', '2026-11-03', ['typescript']);
  add('A slug bug I keep meeting', 'The trim has to match the separator.', 'draft', '2026-11-09');
  add('Streams in Node without the pain', 'Use pipeline from node:stream/promises.', 'published', '2026-11-12', ['node_js']);
  add('Notes on git worktrees', 'One repo, many folders, one branch each.', 'draft', '2026-11-13', ['git']);
}

seed();
