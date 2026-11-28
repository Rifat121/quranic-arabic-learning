import type { SqlDriver } from './driver';

// Append new migrations to the end. Never edit an applied one.
const MIGRATIONS: string[] = [
  `
  CREATE TABLE learner_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    teaching_language TEXT NOT NULL,
    goal TEXT,
    daily_minutes INTEGER NOT NULL,
    level TEXT,
    recommended_start_day INTEGER,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE lesson_progress (
    lesson_id TEXT PRIMARY KEY,
    completed_at INTEGER NOT NULL
  );
  CREATE TABLE quiz_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id TEXT NOT NULL,
    correct INTEGER NOT NULL,
    total INTEGER NOT NULL,
    taken_at INTEGER NOT NULL
  );
  CREATE TABLE quiz_answers (
    attempt_id INTEGER NOT NULL REFERENCES quiz_attempts(id),
    question_id TEXT NOT NULL,
    topic TEXT NOT NULL,
    correct INTEGER NOT NULL
  );
  CREATE TABLE revision_cards (
    item_id TEXT PRIMARY KEY,
    box INTEGER NOT NULL,
    due_at INTEGER NOT NULL
  );
  CREATE TABLE bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    surah INTEGER NOT NULL,
    ayah INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    surah INTEGER,
    ayah INTEGER,
    body TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE study_days (
    date TEXT PRIMARY KEY
  );
  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  `,
  // 2: one bookmark per ayah
  `CREATE UNIQUE INDEX bookmarks_surah_ayah ON bookmarks (surah, ayah);`,
];

export async function runMigrations(db: SqlDriver): Promise<void> {
  const row = await db.getFirst<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let i = current; i < MIGRATIONS.length; i++) {
    await db.exec('BEGIN');
    try {
      await db.exec(MIGRATIONS[i]);
      await db.exec(`PRAGMA user_version = ${i + 1}`);
      await db.exec('COMMIT');
    } catch (e) {
      await db.exec('ROLLBACK');
      throw e;
    }
  }
}
