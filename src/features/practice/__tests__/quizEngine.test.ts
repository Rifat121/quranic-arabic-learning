import { gradeMultipleChoice, scoreAttempt, weakTopics } from '../quizEngine';

describe('gradeMultipleChoice', () => {
  const q = { id: 'q1', topic: 't', prompt: 'p', options: ['a', 'b', 'c'], correctIndex: 1 };

  test('selecting the correct index is correct', () => {
    expect(gradeMultipleChoice(q, 1)).toBe(true);
  });
  test('selecting another index is wrong', () => {
    expect(gradeMultipleChoice(q, 0)).toBe(false);
  });
  test('no selection (null) is wrong, not a crash', () => {
    expect(gradeMultipleChoice(q, null)).toBe(false);
  });
  test('out-of-range selection is wrong', () => {
    expect(gradeMultipleChoice(q, 7)).toBe(false);
  });
});

describe('scoreAttempt', () => {
  test('3 of 4 correct gives accuracy 75', () => {
    expect(scoreAttempt([true, true, false, true])).toEqual({ correct: 3, total: 4, accuracy: 75 });
  });
  test('empty attempt gives accuracy 0, not NaN', () => {
    expect(scoreAttempt([])).toEqual({ correct: 0, total: 0, accuracy: 0 });
  });
});

describe('weakTopics', () => {
  const answers = [
    { topic: 'a', correct: false },
    { topic: 'a', correct: false },
    { topic: 'a', correct: true },
    { topic: 'b', correct: true },
    { topic: 'b', correct: true },
    { topic: 'c', correct: false },
  ];
  test('topics under 60% accuracy with at least 2 answers are weak', () => {
    expect(weakTopics(answers)).toEqual(['a']);
  });
  test('single wrong answer alone is not enough evidence', () => {
    expect(weakTopics([{ topic: 'c', correct: false }])).toEqual([]);
  });
});
