import Database from 'better-sqlite3';
import path from 'path';

export function initDatabase(): Database.Database {
  const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../data/urls.db');

  // Ensure data directory exists
  const fs = require('fs');
  const dataDir = path.dirname(dbPath);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const db = new Database(dbPath);

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS urls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      short_code TEXT UNIQUE NOT NULL,
      original_url TEXT NOT NULL,
      workspace_id TEXT,
      user_id TEXT,
      channel_id TEXT,
      clicks INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_clicked_at DATETIME
    );

    CREATE INDEX IF NOT EXISTS idx_short_code ON urls(short_code);
    CREATE INDEX IF NOT EXISTS idx_workspace ON urls(workspace_id);
    CREATE INDEX IF NOT EXISTS idx_user ON urls(user_id);
  `);

  return db;
}

export interface UrlRecord {
  id: number;
  short_code: string;
  original_url: string;
  workspace_id: string | null;
  user_id: string | null;
  channel_id: string | null;
  clicks: number;
  created_at: string;
  last_clicked_at: string | null;
}
