import type SqlJs from 'sql.js';
import type { User, GameScore } from './types';

const DB_STORAGE_KEY = 'treasure-game-db';

let db: SqlJs.Database | null = null;

export async function initDatabase(): Promise<SqlJs.Database> {
  if (db) return db;

  // Dynamic import to avoid ESM/CJS interop issues at module parse time
  const sqlJsMod = await import('sql.js');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const initSqlJs: (config?: SqlJs.SqlJsConfig) => Promise<SqlJs.SqlJsStatic> =
    (sqlJsMod as any).default ?? sqlJsMod;

  const SQL = await initSqlJs({
    locateFile: (file: string) => `/${file}`,
  });

  const saved = localStorage.getItem(DB_STORAGE_KEY);
  if (saved) {
    db = new SQL.Database(new Uint8Array(JSON.parse(saved)));
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at    TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS game_scores (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      score      INTEGER NOT NULL,
      result     TEXT NOT NULL,
      played_at  TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  persistDatabase();
  return db;
}

function persistDatabase() {
  if (!db) return;
  const data = db.export();
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(Array.from(data)));
}

export function createUser(username: string, passwordHash: string): void {
  if (!db) throw new Error('Database not initialized');
  db.run(
    'INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)',
    [username, passwordHash, new Date().toISOString()]
  );
  persistDatabase();
}

export function findUserByUsername(username: string): User | null {
  if (!db) throw new Error('Database not initialized');
  const result = db.exec(
    'SELECT id, username, created_at FROM users WHERE username = ?',
    [username]
  );
  if (!result.length || !result[0].values.length) return null;
  const [id, uname, created_at] = result[0].values[0] as [number, string, string];
  return { id, username: uname, created_at };
}

export function findUserPasswordHash(username: string): string | null {
  if (!db) throw new Error('Database not initialized');
  const result = db.exec(
    'SELECT password_hash FROM users WHERE username = ?',
    [username]
  );
  if (!result.length || !result[0].values.length) return null;
  return result[0].values[0][0] as string;
}

export function saveGameScore(
  userId: number,
  score: number,
  result: 'win' | 'loss' | 'tie'
): void {
  if (!db) throw new Error('Database not initialized');
  db.run(
    'INSERT INTO game_scores (user_id, score, result, played_at) VALUES (?, ?, ?, ?)',
    [userId, score, result, new Date().toISOString()]
  );
  persistDatabase();
}

export function getScoresByUserId(userId: number): GameScore[] {
  if (!db) throw new Error('Database not initialized');
  const result = db.exec(
    'SELECT id, user_id, score, result, played_at FROM game_scores WHERE user_id = ? ORDER BY played_at DESC',
    [userId]
  );
  if (!result.length) return [];
  return result[0].values.map(row => {
    const [id, user_id, score, res, played_at] = row as [number, number, number, string, string];
    return { id, user_id, score, result: res as 'win' | 'loss' | 'tie', played_at };
  });
}
