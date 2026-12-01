import type { MultipleChoiceQuestion } from './quizEngine';

export type SummaryRow = { id: string; prompt: string; yourAnswer: string | null; correctAnswer: string; correct: boolean };

export function summarizeQuiz(questions: MultipleChoiceQuestion[], picks: (number | null)[]): SummaryRow[] {
  return questions.map((q, i) => {
    const pick = picks[i] ?? null;
    return {
      id: q.id,
      prompt: q.prompt,
      yourAnswer: pick === null ? null : q.options[pick] ?? null,
      correctAnswer: q.options[q.correctIndex],
      correct: pick === q.correctIndex,
    };
  });
}
