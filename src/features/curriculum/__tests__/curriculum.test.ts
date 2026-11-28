import { periodForDay, findLessonForDay } from '../curriculum';
import { validateLesson, type Lesson } from '../lessonRecord';

describe('periodForDay', () => {
  test.each([
    [1, 'p1'], [7, 'p1'], [8, 'p2'], [28, 'p4'], [29, 'p5'], [42, 'p6'], [49, 'p7'], [56, 'p8'], [57, 'p9'], [60, 'p9'],
  ])('day %i belongs to %s', (day, id) => {
    expect(periodForDay(day)?.id).toBe(id);
  });
  test('days outside 1..60 have no period', () => {
    expect(periodForDay(0)).toBeNull();
    expect(periodForDay(61)).toBeNull();
  });
});

const source = { name: 'S', maintainer: 'M', url: 'u', version: '1', retrievedAt: '2026-01-01', licence: 'L', redistributionAllowed: true };
const verified: Lesson = { id: 'l1', day: 3, title: 't', body: 'b', isFixture: false, reviewStatus: 'reviewed', source };

describe('validateLesson', () => {
  test('reviewed lesson with full source is valid', () => {
    expect(validateLesson(verified)).toEqual([]);
  });
  test('educational lesson without source is invalid', () => {
    const { source: _s, ...rest } = verified;
    expect(validateLesson(rest as Lesson)).toContain('Educational lesson needs a source.');
  });
  test('source without redistribution permission is invalid', () => {
    expect(validateLesson({ ...verified, source: { ...source, redistributionAllowed: false } })).toContain('Source does not permit redistribution.');
  });
  test('educational lesson not reviewed is invalid', () => {
    expect(validateLesson({ ...verified, reviewStatus: 'pending' })).toContain('Educational lesson must be reviewed.');
  });
  test('UI fixture needs no source but is still valid', () => {
    expect(validateLesson({ id: 'f', day: 1, title: 't', body: 'b', isFixture: true, reviewStatus: 'pending' })).toEqual([]);
  });
});

describe('findLessonForDay', () => {
  test('no lessons: empty state', () => {
    expect(findLessonForDay(3, [])).toEqual({ kind: 'empty', reason: 'Verified content has not yet been added.' });
  });
  test('invalid educational lesson is hidden, shows empty state', () => {
    const bad = { ...verified, reviewStatus: 'pending' as const };
    expect(findLessonForDay(3, [bad]).kind).toBe('empty');
  });
  test('valid lesson for the day is returned', () => {
    expect(findLessonForDay(3, [verified])).toEqual({ kind: 'lesson', lesson: verified });
  });
  test('lesson for a different day is not returned', () => {
    expect(findLessonForDay(4, [verified]).kind).toBe('empty');
  });
});
