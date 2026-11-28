import fs from 'fs';
import os from 'os';
import path from 'path';
import { openNodeDriver } from '../../test-utils/nodeSqliteDriver';
import { runMigrations } from '../migrations';
import { markLessonComplete, isLessonComplete, saveQuizAttempt, listQuizAttempts, recordStudyDay, listStudyDays } from '../progressRepo';

let dir: string;
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qat-')); });
afterEach(() => { fs.rmSync(dir, { recursive: true, force: true }); });

describe('migrations', () => {
  test('fresh database gets schema version 2 and the progress tables', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    const v = await db.getFirst<{ user_version: number }>('PRAGMA user_version');
    expect(v?.user_version).toBe(2);
    const tables = (await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table'")).map((t) => t.name);
    expect(tables).toEqual(expect.arrayContaining(['lesson_progress', 'quiz_attempts', 'quiz_answers', 'revision_cards', 'bookmarks', 'notes', 'study_days', 'learner_profile', 'settings']));
  });

  test('running migrations twice does not fail or wipe data', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    await markLessonComplete(db, 'fixture-1', 1000);
    await runMigrations(db);
    expect(await isLessonComplete(db, 'fixture-1')).toBe(true);
  });
});

describe('progress survives closing and reopening the database file', () => {
  test('completed lesson and quiz attempt persist', async () => {
    const file = path.join(dir, 'app.db');
    const first = openNodeDriver(file);
    await runMigrations(first);
    await markLessonComplete(first, 'fixture-1', 1000);
    await saveQuizAttempt(first, { quizId: 'fixture-quiz', takenAt: 2000, answers: [{ questionId: 'a', topic: 't1', correct: true }, { questionId: 'b', topic: 't2', correct: false }] });
    first.close();

    const second = openNodeDriver(file);
    await runMigrations(second);
    expect(await isLessonComplete(second, 'fixture-1')).toBe(true);
    expect(await listQuizAttempts(second)).toEqual([{ quizId: 'fixture-quiz', correct: 1, total: 2, takenAt: 2000 }]);
    second.close();
  });
});

describe('progressRepo', () => {
  test('marking a lesson complete twice keeps one row and the first completion time', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    await markLessonComplete(db, 'l1', 1000);
    await markLessonComplete(db, 'l1', 9999);
    const rows = await db.all<{ completed_at: number }>('SELECT completed_at FROM lesson_progress WHERE lesson_id = ?', ['l1']);
    expect(rows).toEqual([{ completed_at: 1000 }]);
  });

  test('unknown lesson is not complete', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    expect(await isLessonComplete(db, 'nope')).toBe(false);
  });

  test('study days are stored once per date', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    await recordStudyDay(db, '2026-11-24');
    await recordStudyDay(db, '2026-11-24');
    await recordStudyDay(db, '2026-11-23');
    expect(await listStudyDays(db)).toEqual(['2026-11-23', '2026-11-24']);
  });
});
