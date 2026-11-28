import type { SqlDriver } from './driver';

export async function markLessonComplete(db: SqlDriver, lessonId: string, now: number) {
  await db.run('INSERT OR IGNORE INTO lesson_progress (lesson_id, completed_at) VALUES (?, ?)', [lessonId, now]);
}

export async function isLessonComplete(db: SqlDriver, lessonId: string): Promise<boolean> {
  const row = await db.getFirst('SELECT 1 AS x FROM lesson_progress WHERE lesson_id = ?', [lessonId]);
  return row !== null;
}

export type SavedAnswer = { questionId: string; topic: string; correct: boolean };

export async function saveQuizAttempt(db: SqlDriver, a: { quizId: string; takenAt: number; answers: SavedAnswer[] }) {
  const correct = a.answers.filter((x) => x.correct).length;
  await db.exec('BEGIN');
  try {
    await db.run('INSERT INTO quiz_attempts (quiz_id, correct, total, taken_at) VALUES (?, ?, ?, ?)', [a.quizId, correct, a.answers.length, a.takenAt]);
    const id = await db.getFirst<{ id: number }>('SELECT last_insert_rowid() AS id');
    for (const ans of a.answers) {
      await db.run('INSERT INTO quiz_answers (attempt_id, question_id, topic, correct) VALUES (?, ?, ?, ?)', [id!.id, ans.questionId, ans.topic, ans.correct ? 1 : 0]);
    }
    await db.exec('COMMIT');
  } catch (e) {
    await db.exec('ROLLBACK');
    throw e;
  }
}

export async function listQuizAttempts(db: SqlDriver) {
  return db.all<{ quizId: string; correct: number; total: number; takenAt: number }>(
    'SELECT quiz_id AS quizId, correct, total, taken_at AS takenAt FROM quiz_attempts ORDER BY taken_at',
  );
}

export async function recordStudyDay(db: SqlDriver, date: string) {
  await db.run('INSERT OR IGNORE INTO study_days (date) VALUES (?)', [date]);
}

export async function listStudyDays(db: SqlDriver): Promise<string[]> {
  const rows = await db.all<{ date: string }>('SELECT date FROM study_days ORDER BY date');
  return rows.map((r) => r.date);
}
