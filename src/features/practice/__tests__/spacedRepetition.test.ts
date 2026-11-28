import { reviewCard, newCard } from '../spacedRepetition';

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 10, 24, 12, 0, 0);

describe('spaced repetition (Leitner boxes)', () => {
  test('new card starts in box 1 and is due immediately', () => {
    expect(newCard(NOW)).toEqual({ box: 1, dueAt: NOW });
  });

  test('correct answer in box 1 moves to box 2, due in 2 days', () => {
    const next = reviewCard({ box: 1, dueAt: NOW }, true, NOW);
    expect(next).toEqual({ box: 2, dueAt: NOW + 2 * DAY });
  });

  test('correct answer in box 4 moves to box 5, due in 16 days', () => {
    const next = reviewCard({ box: 4, dueAt: NOW }, true, NOW);
    expect(next).toEqual({ box: 5, dueAt: NOW + 16 * DAY });
  });

  test('correct answer in box 5 stays in box 5', () => {
    const next = reviewCard({ box: 5, dueAt: NOW }, true, NOW);
    expect(next.box).toBe(5);
  });

  test('wrong answer from box 4 drops to box 1, due in 1 day', () => {
    const next = reviewCard({ box: 4, dueAt: NOW }, false, NOW);
    expect(next).toEqual({ box: 1, dueAt: NOW + 1 * DAY });
  });
});
