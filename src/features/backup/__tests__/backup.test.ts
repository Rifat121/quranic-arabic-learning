import { createBackup, parseBackup } from '../backup';

const data = {
  profile: { teachingLanguage: 'bn' },
  completedLessons: [{ lessonId: 'l1', completedAt: 1 }],
  quizHistory: [{ quizId: 'q1', correct: 1, total: 2, takenAt: 2 }],
  quizAnswers: [{ attempt_id: 1 }],
  bookmarks: [],
  notes: [{ id: 1, body: 'n' }],
  revision: [{ itemId: 'i1', box: 2, dueAt: 3 }, { itemId: 'i2', box: 1, dueAt: 4 }],
  studyDays: ['2026-11-24', '2026-11-25'],
};

describe('backup', () => {
  test('create then parse returns the same data with a summary of counts', () => {
    const res = parseBackup(createBackup(data, '2026-11-24T00:00:00.000Z'));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.backup.data).toEqual(data);
      expect(res.summary).toEqual({ completedLessons: 1, quizAttempts: 1, bookmarks: 0, notes: 1, revisionCards: 2, studyDays: 2, createdAt: '2026-11-24T00:00:00.000Z' });
    }
  });
  test('version 1 files (earlier app) still load; missing lists become empty', () => {
    const v1 = { format: 'quranic-arabic-teacher-backup', version: 1, createdAt: 'x', data: { profile: null, completedLessons: [], quizHistory: [], bookmarks: [], notes: [], revision: [] } };
    const res = parseBackup(JSON.stringify(v1));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.backup.data.studyDays).toEqual([]);
      expect(res.backup.data.quizAnswers).toEqual([]);
    }
  });
  test('rejects text that is not JSON', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, errors: ['File is not valid JSON.'] });
  });
  test('rejects a file from another app', () => {
    expect(parseBackup(JSON.stringify({ format: 'other', version: 1, data })).ok).toBe(false);
  });
  test('rejects an unsupported newer version', () => {
    const text = createBackup(data, 'x').replace('"version":2', '"version":3');
    expect(parseBackup(text)).toEqual({ ok: false, errors: ['Unsupported backup version: 3.'] });
  });
  test('rejects data where a list is missing or not an array', () => {
    const bad = JSON.parse(createBackup(data, 'x'));
    bad.data.notes = 'oops';
    delete bad.data.bookmarks;
    const res = parseBackup(JSON.stringify(bad));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errors).toEqual(['Field "bookmarks" must be a list.', 'Field "notes" must be a list.']);
  });
});
