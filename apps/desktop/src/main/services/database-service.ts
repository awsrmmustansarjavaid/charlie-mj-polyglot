import Database from 'better-sqlite3';
import { app } from 'electron';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

let db: Database.Database | null = null;

export function initializeDatabase(): Database.Database {
  if (db) return db;
  const dir = join(app.getPath('userData'), 'database');
  mkdirSync(dir, { recursive: true });
  db = new Database(join(dir, 'polyglot.sqlite'));
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS saved_posts (id TEXT PRIMARY KEY, platform TEXT NOT NULL, url TEXT NOT NULL, creator TEXT, caption TEXT, captured_at TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS post_comments (id TEXT PRIMARY KEY, post_id TEXT NOT NULL REFERENCES saved_posts(id) ON DELETE CASCADE, author TEXT, body TEXT NOT NULL, captured_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS screenshots (id TEXT PRIMARY KEY, file_path TEXT NOT NULL, source_url TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS ocr_results (id TEXT PRIMARY KEY, screenshot_id TEXT REFERENCES screenshots(id) ON DELETE SET NULL, language TEXT, original_text TEXT NOT NULL, corrected_text TEXT, provider TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS translations (id TEXT PRIMARY KEY, source_text TEXT NOT NULL, translated_text TEXT NOT NULL, source_language TEXT, target_language TEXT NOT NULL, provider TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS vocabulary (id TEXT PRIMARY KEY, term TEXT NOT NULL, meaning TEXT, language TEXT, notes TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS collections (id TEXT PRIMARY KEY, name TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, related_id TEXT, body TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value_json TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS export_jobs (id TEXT PRIMARY KEY, format TEXT NOT NULL, scope TEXT NOT NULL, file_path TEXT, status TEXT NOT NULL, created_at TEXT NOT NULL);
  `);
  // Additive migration: structured extras (hashtags, OCR, translation, comment accounting) live in one JSON column.
  const cols = db.prepare(`PRAGMA table_info(saved_posts)`).all() as { name: string }[];
  if (!cols.some((c) => c.name === 'extra_json')) db.exec(`ALTER TABLE saved_posts ADD COLUMN extra_json TEXT`);
  db.prepare(`INSERT OR IGNORE INTO schema_migrations (id, applied_at) VALUES ('0002_saved_posts_extra_json', ?)`).run(new Date().toISOString());
  return db;
}

function database(): Database.Database { return initializeDatabase(); }

export function recordExportJob(format: string, scope: string, filePath: string | null, status: string): void {
  database().prepare(`INSERT INTO export_jobs (id, format, scope, file_path, status, created_at) VALUES (?,?,?,?,?,?)`).run(randomUUID(), format, scope, filePath, status, new Date().toISOString());
}

export interface LibraryPostInput {
  id: string; platform: string; url: string; creator?: string; caption: string; capturedAt: string;
  comments: { author?: string; text: string }[];
  extra: Record<string, unknown>;
}

export function saveLibraryPost(post: LibraryPostInput): void {
  const d = database();
  const now = new Date().toISOString();
  d.transaction(() => {
    d.prepare(`INSERT INTO saved_posts (id, platform, url, creator, caption, captured_at, created_at, extra_json) VALUES (@id,@platform,@url,@creator,@caption,@capturedAt,@now,@extra)
      ON CONFLICT(id) DO UPDATE SET caption=excluded.caption, creator=excluded.creator, extra_json=excluded.extra_json`)
      .run({ id: post.id, platform: post.platform, url: post.url, creator: post.creator ?? null, caption: post.caption, capturedAt: post.capturedAt, now, extra: JSON.stringify(post.extra) });
    d.prepare(`DELETE FROM post_comments WHERE post_id = ?`).run(post.id);
    const insert = d.prepare(`INSERT INTO post_comments (id, post_id, author, body, captured_at) VALUES (?,?,?,?,?)`);
    for (const c of post.comments) insert.run(randomUUID(), post.id, c.author ?? null, c.text, post.capturedAt);
  })();
}

export function listLibraryPosts(query?: string): unknown[] {
  const d = database();
  const like = `%${(query ?? '').replace(/[%_]/g, (m) => `\\${m}`)}%`;
  const rows = d.prepare(`SELECT * FROM saved_posts WHERE caption LIKE ? ESCAPE '\\' OR creator LIKE ? ESCAPE '\\' ORDER BY created_at DESC LIMIT 500`).all(like, like) as { id: string; platform: string; url: string; creator: string | null; caption: string | null; captured_at: string; extra_json: string | null }[];
  const comments = d.prepare(`SELECT author, body FROM post_comments WHERE post_id = ? ORDER BY rowid`);
  return rows.map((r) => ({
    id: r.id, platform: r.platform, url: r.url, creator: r.creator ?? undefined, caption: r.caption ?? '', capturedAt: r.captured_at,
    comments: (comments.all(r.id) as { author: string | null; body: string }[]).map((c, i) => ({ id: `${r.id}-c${i}`, author: c.author ?? undefined, text: c.body, source: 'visible' as const })),
    extra: r.extra_json ? (JSON.parse(r.extra_json) as Record<string, unknown>) : {},
  }));
}

export function deleteLibraryPost(id: string): void { database().prepare(`DELETE FROM saved_posts WHERE id = ?`).run(id); }

/** App settings are stored as one validated JSON document under the key `app`. */
export function readSettingsJson(): unknown {
  const row = database().prepare(`SELECT value_json FROM settings WHERE key = 'app'`).get() as { value_json: string } | undefined;
  if (!row) return {};
  try { return JSON.parse(row.value_json); } catch { return {}; }
}
export function writeSettingsJson(value: unknown): void {
  database().prepare(`INSERT INTO settings (key, value_json, updated_at) VALUES ('app', ?, ?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json, updated_at=excluded.updated_at`).run(JSON.stringify(value), new Date().toISOString());
}
export function clearAllLibraryData(): void {
  const d = database();
  d.transaction(() => { for (const t of ['post_comments', 'saved_posts', 'screenshots', 'ocr_results', 'translations', 'export_jobs']) d.prepare(`DELETE FROM ${t}`).run(); })();
}
export async function backupDatabase(destination: string): Promise<void> { await database().backup(destination); }
