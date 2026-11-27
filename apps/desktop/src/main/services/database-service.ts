import Database from 'better-sqlite3';
import { app } from 'electron';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';

let db: Database.Database | null = null;
export function initializeDatabase(): Database.Database {
  if (db) return db;
  const path = join(app.getPath('userData'), 'database', 'polyglot.sqlite');
  mkdirSync(join(app.getPath('userData'), 'database'), { recursive: true });
  db = new Database(path);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS saved_posts (id TEXT PRIMARY KEY, platform TEXT NOT NULL, url TEXT NOT NULL, creator TEXT, caption TEXT, captured_at TEXT NOT NULL, created_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS post_comments (id TEXT PRIMARY KEY, post_id TEXT NOT NULL REFERENCES saved_posts(id) ON DELETE CASCADE, author TEXT, body TEXT NOT NULL, captured_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS screenshots (id TEXT PRIMARY KEY, file_path TEXT NOT NULL, source_url TEXT, created_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS ocr_results (id TEXT PRIMARY KEY, screenshot_id TEXT REFERENCES screenshots(id) ON DELETE SET NULL, language TEXT, original_text TEXT NOT NULL, corrected_text TEXT, provider TEXT NOT NULL, created_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS translations (id TEXT PRIMARY KEY, source_text TEXT NOT NULL, translated_text TEXT NOT NULL, source_language TEXT, target_language TEXT NOT NULL, provider TEXT NOT NULL, created_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS vocabulary (id TEXT PRIMARY KEY, term TEXT NOT NULL, meaning TEXT, language TEXT, notes TEXT, created_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS collections (id TEXT PRIMARY KEY, name TEXT NOT NULL, created_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, related_id TEXT, body TEXT NOT NULL, created_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value_json TEXT NOT NULL, updated_at TEXT NOT NULL);`);
  db.exec(`CREATE TABLE IF NOT EXISTS export_jobs (id TEXT PRIMARY KEY, format TEXT NOT NULL, scope TEXT NOT NULL, file_path TEXT, status TEXT NOT NULL, created_at TEXT NOT NULL);`);
  return db;
}
