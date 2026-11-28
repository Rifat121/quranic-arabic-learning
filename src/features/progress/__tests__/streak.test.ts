import { currentStreak, longestStreak } from '../streak';

describe('currentStreak', () => {
  const today = '2026-11-24';
  test('no study days: 0', () => expect(currentStreak([], today)).toBe(0));
  test('only today: 1', () => expect(currentStreak(['2026-11-24'], today)).toBe(1));
  test('today + 2 previous days: 3', () => expect(currentStreak(['2026-11-22', '2026-11-23', '2026-11-24'], today)).toBe(3));
  test('not studied yet today but studied yesterday: streak still alive', () => {
    expect(currentStreak(['2026-11-22', '2026-11-23'], today)).toBe(2);
  });
  test('missed yesterday and today: 0', () => expect(currentStreak(['2026-11-21', '2026-11-22'], today)).toBe(0));
  test('gap ends the run', () => expect(currentStreak(['2026-11-21', '2026-11-23', '2026-11-24'], today)).toBe(2));
  test('duplicate dates count once', () => expect(currentStreak(['2026-11-24', '2026-11-24'], today)).toBe(1));
  test('works across a month boundary', () => expect(currentStreak(['2026-10-31', '2026-11-01'], '2026-11-01')).toBe(2));
});

describe('longestStreak', () => {
  test('finds the longest run, ignoring order', () => {
    expect(longestStreak(['2026-11-10', '2026-11-03', '2026-11-01', '2026-11-02'])).toBe(3);
  });
  test('empty: 0', () => expect(longestStreak([])).toBe(0));
});
