export type MultipleChoiceQuestion = {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
};

export type TopicAnswer = { topic: string; correct: boolean };

export function gradeMultipleChoice(q: MultipleChoiceQuestion, selected: number | null): boolean {
  if (selected === null) return false;
  return selected === q.correctIndex && selected >= 0 && selected < q.options.length;
}

export function scoreAttempt(results: boolean[]) {
  const total = results.length;
  const correct = results.filter(Boolean).length;
  const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, total, accuracy };
}

const WEAK_ACCURACY = 60;
const MIN_ANSWERS = 2;

export function weakTopics(answers: TopicAnswer[]): string[] {
  const byTopic = new Map<string, boolean[]>();
  for (const a of answers) {
    byTopic.set(a.topic, [...(byTopic.get(a.topic) ?? []), a.correct]);
  }
  const weak: string[] = [];
  for (const [topic, results] of byTopic) {
    if (results.length >= MIN_ANSWERS && scoreAttempt(results).accuracy < WEAK_ACCURACY) weak.push(topic);
  }
  return weak;
}
