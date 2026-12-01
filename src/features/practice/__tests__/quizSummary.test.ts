import { summarizeQuiz } from '../quizSummary';

const q = (id: string, correctIndex: number) => ({ id, topic: 't', prompt: `p-${id}`, options: ['a', 'b', 'c', 'd'], correctIndex });

describe('summarizeQuiz', () => {
  test('one row per question with your answer, the right answer and whether you were right', () => {
    expect(summarizeQuiz([q('1', 2), q('2', 0)], [2, 3])).toEqual([
      { id: '1', prompt: 'p-1', yourAnswer: 'c', correctAnswer: 'c', correct: true },
      { id: '2', prompt: 'p-2', yourAnswer: 'd', correctAnswer: 'a', correct: false },
    ]);
  });
  test('an unanswered question counts as wrong with no answer shown', () => {
    expect(summarizeQuiz([q('1', 1)], [null])).toEqual([{ id: '1', prompt: 'p-1', yourAnswer: null, correctAnswer: 'b', correct: false }]);
  });
});
