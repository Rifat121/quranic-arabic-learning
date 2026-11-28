import type { SqlDriver } from '../../database/driver';
import type { BackupData } from './backup';

export async function exportLearnerData(db: SqlDriver): Promise<BackupData> {
  return {
    profile: await db.getFirst('SELECT * FROM learner_profile WHERE id = 1'),
    completedLessons: await db.all('SELECT * FROM lesson_progress ORDER BY lesson_id'),
    quizHistory: await db.all('SELECT * FROM quiz_attempts ORDER BY id'),
    quizAnswers: await db.all('SELECT * FROM quiz_answers ORDER BY attempt_id, question_id'),
    bookmarks: await db.all('SELECT * FROM bookmarks ORDER BY id'),
    notes: await db.all('SELECT * FROM notes ORDER BY id'),
    revision: await db.all('SELECT * FROM revision_cards ORDER BY item_id'),
    studyDays: (await db.all<{ date: string }>('SELECT date FROM study_days ORDER BY date')).map((r) => r.date),
  };
}

// Replaces all learner data with the backup, all or nothing.
export async function restoreLearnerData(db: SqlDriver, d: BackupData): Promise<void> {
  await db.exec('BEGIN');
  try {
    for (const t of ['learner_profile', 'lesson_progress', 'quiz_answers', 'quiz_attempts', 'revision_cards', 'bookmarks', 'notes', 'study_days']) {
      await db.exec(`DELETE FROM ${t}`);
    }
    const p = d.profile as any;
    if (p) {
      await db.run('INSERT INTO learner_profile (id, teaching_language, goal, daily_minutes, level, recommended_start_day, created_at) VALUES (1,?,?,?,?,?,?)',
        [p.teaching_language, p.goal ?? null, p.daily_minutes, p.level ?? null, p.recommended_start_day ?? null, p.created_at]);
    }
    for (const r of d.completedLessons as any[]) await db.run('INSERT INTO lesson_progress (lesson_id, completed_at) VALUES (?,?)', [r.lesson_id, r.completed_at]);
    for (const r of d.quizHistory as any[]) await db.run('INSERT INTO quiz_attempts (id, quiz_id, correct, total, taken_at) VALUES (?,?,?,?,?)', [r.id, r.quiz_id, r.correct, r.total, r.taken_at]);
    for (const r of d.quizAnswers as any[]) await db.run('INSERT INTO quiz_answers (attempt_id, question_id, topic, correct) VALUES (?,?,?,?)', [r.attempt_id, r.question_id, r.topic, r.correct]);
    for (const r of d.revision as any[]) await db.run('INSERT INTO revision_cards (item_id, box, due_at) VALUES (?,?,?)', [r.item_id, r.box, r.due_at]);
    for (const r of d.bookmarks as any[]) await db.run('INSERT INTO bookmarks (id, surah, ayah, created_at) VALUES (?,?,?,?)', [r.id, r.surah, r.ayah, r.created_at]);
    for (const r of d.notes as any[]) await db.run('INSERT INTO notes (id, surah, ayah, body, created_at) VALUES (?,?,?,?,?)', [r.id, r.surah ?? null, r.ayah ?? null, r.body, r.created_at]);
    for (const day of d.studyDays) await db.run('INSERT INTO study_days (date) VALUES (?)', [day]);
    await db.exec('COMMIT');
  } catch (e) {
    await db.exec('ROLLBACK');
    throw e;
  }
}
