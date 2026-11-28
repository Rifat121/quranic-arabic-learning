// UI TEST FIXTURES ONLY. Not educational content. Nothing here teaches Arabic or Quran.
import type { Lesson } from '../features/curriculum/lessonRecord';
import type { MultipleChoiceQuestion } from '../features/practice/quizEngine';

export const FIXTURE_LABEL = 'UI FIXTURE - not educational content';

export const fixtureLessons: Lesson[] = [
  {
    id: 'fixture-lesson-1',
    day: 1,
    title: 'Fixture lesson (tests the lesson screen)',
    body: 'This screen only tests opening a lesson and marking it complete. It teaches nothing.',
    isFixture: true,
    reviewStatus: 'pending',
  },
];

export const fixtureQuiz: { id: string; questions: MultipleChoiceQuestion[] } = {
  id: 'fixture-quiz-1',
  questions: [1, 2, 3].map((n) => ({
    id: `fixture-q${n}`,
    topic: 'fixture',
    prompt: `Fixture question ${n}: tap "Option B".`,
    options: ['Option A', 'Option B', 'Option C'],
    correctIndex: 1,
  })),
};
