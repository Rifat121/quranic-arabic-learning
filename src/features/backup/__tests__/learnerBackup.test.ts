import { openNodeDriver } from '../../../test-utils/nodeSqliteDriver';
import { runMigrations } from '../../../database/migrations';
import { saveProfile } from '../../../database/profileRepo';
import { markLessonComplete, saveQuizAttempt, recordStudyDay } from '../../../database/progressRepo';
import { toggleBookmark, addNote } from '../../../database/bookmarkRepo';
import { exportLearnerData, restoreLearnerData } from '../learnerBackup';

async function seeded() {
  const db = openNodeDriver(':memory:');
  await runMigrations(db);
  await saveProfile(db, { teachingLanguage: 'bn', dailyMinutes: 30, level: 'beginner', recommendedStartDay: 1 }, 1);
  await markLessonComplete(db, 'l1', 10);
  await saveQuizAttempt(db, { quizId: 'q', takenAt: 20, answers: [{ questionId: 'a', topic: 't', correct: true }, { questionId: 'b', topic: 't', correct: false }] });
  await recordStudyDay(db, '2026-11-24');
  await toggleBookmark(db, 2, 5, 30);
  await addNote(db, 2, 5, 'note', 40);
  await db.run('INSERT INTO revision_cards (item_id, box, due_at) VALUES (?,?,?)', ['i1', 2, 50]);
  return db;
}

describe('learner backup export and restore', () => {
  test('export contains every learner table', async () => {
    const data = await exportLearnerData(await seeded());
    expect(data.completedLessons).toHaveLength(1);
    expect(data.quizHistory).toHaveLength(1);
    expect(data.quizAnswers).toHaveLength(2);
    expect(data.studyDays).toEqual(['2026-11-24']);
    expect(data.bookmarks).toHaveLength(1);
    expect(data.notes).toHaveLength(1);
    expect(data.revision).toHaveLength(1);
    expect(data.profile).not.toBeNull();
  });
  test('restore into an empty database reproduces the export exactly', async () => {
    const original = await exportLearnerData(await seeded());
    const target = openNodeDriver(':memory:');
    await runMigrations(target);
    await restoreLearnerData(target, original);
    expect(await exportLearnerData(target)).toEqual(original);
  });
  test('restore replaces existing data (nothing left over)', async () => {
    const original = await exportLearnerData(await seeded());
    const target = openNodeDriver(':memory:');
    await runMigrations(target);
    await markLessonComplete(target, 'old-lesson', 1);
    await restoreLearnerData(target, original);
    expect((await exportLearnerData(target)).completedLessons.map((l: any) => l.lesson_id)).toEqual(['l1']);
  });
  test('a failed restore changes nothing', async () => {
    const target = await seeded();
    const before = await exportLearnerData(target);
    const bad = { ...before, completedLessons: [{ lesson_id: 'x', completed_at: 1 }], quizHistory: [{ id: 1, quiz_id: 'q', correct: 1, total: 1, taken_at: 1 }, { id: 1, quiz_id: 'dup', correct: 1, total: 1, taken_at: 1 }] };
    await expect(restoreLearnerData(target, bad)).rejects.toThrow();
    expect(await exportLearnerData(target)).toEqual(before);
  });
});
