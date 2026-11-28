import { suggestedTaskCount, planSession } from '../sessionPlanner';

describe('suggestedTaskCount', () => {
  test.each([
    [15, 2],
    [30, 4],
    [45, 6],
    [60, 8],
    [5, 1],
  ])('%i minutes gives %i tasks', (minutes, tasks) => {
    expect(suggestedTaskCount(minutes)).toBe(tasks);
  });
});

describe('planSession', () => {
  test('few due reviews: all reviews, rest new learning', () => {
    expect(planSession({ minutes: 30, dueReviews: 3, newLessonAvailable: true })).toEqual({ reviews: 3, newLearning: 1 });
  });
  test('many due reviews: keeps one slot for new learning', () => {
    expect(planSession({ minutes: 30, dueReviews: 10, newLessonAvailable: true })).toEqual({ reviews: 3, newLearning: 1 });
  });
  test('no new lesson available: all slots are reviews', () => {
    expect(planSession({ minutes: 30, dueReviews: 10, newLessonAvailable: false })).toEqual({ reviews: 4, newLearning: 0 });
  });
  test('no reviews due and no lesson: empty plan', () => {
    expect(planSession({ minutes: 30, dueReviews: 0, newLessonAvailable: false })).toEqual({ reviews: 0, newLearning: 0 });
  });
});
