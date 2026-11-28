import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ContentGate, useContentDb } from '../features/content/ContentGate';
import { useLearnerDb } from '../database/LearnerDb';
import { listRoots } from '../content/contentRepo';
import { listDueItems, applyAnswersToCards } from '../database/revisionRepo';
import { recordStudyDay, saveQuizAttempt } from '../database/progressRepo';
import { gradeMultipleChoice, scoreAttempt, type MultipleChoiceQuestion } from '../features/practice/quizEngine';
import { makeLessonQuestions, seededRng } from '../features/roots/lessons';
import { cardsForRoots, poolsFor } from '../features/roots/quizBuilder';
import { ArabicText, Btn, Empty, H, P, Page } from '../components/ui';

export default function Quiz() {
  const params = useLocalSearchParams<{ lesson?: string; review?: string }>();
  return (
    <ContentGate title="Quiz">
      <QuizView lesson={params.lesson ? Number(params.lesson) : null} review={params.review === '1'} />
    </ContentGate>
  );
}

type Answer = { questionId: string; topic: string; correct: boolean };

function QuizView({ lesson, review }: { lesson: number | null; review: boolean }) {
  const content = useContentDb();
  const learner = useLearnerDb();
  const [questions, setQuestions] = useState<MultipleChoiceQuestion[] | null>(null);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [saved, setSaved] = useState(false);
  const quizId = review ? 'roots-review' : `roots-lesson-${lesson}`;

  useEffect(() => {
    (async () => {
      const rng = seededRng(Date.now());
      const roots = review
        ? await listDueItems(learner, Date.now(), 5)
        : (await listRoots(content, ((lesson ?? 1) - 1) * 5, 5)).map((r) => r.root);
      const cards = await cardsForRoots(content, roots);
      setQuestions(makeLessonQuestions(cards, await poolsFor(content, rng), rng));
    })();
  }, []);

  async function choose(idx: number) {
    const q = questions![i];
    const next = [...answers, { questionId: q.id, topic: q.topic, correct: gradeMultipleChoice(q, idx) }];
    setAnswers(next);
    if (i + 1 < questions!.length) { setI(i + 1); return; }
    const now = Date.now();
    await saveQuizAttempt(learner, { quizId, takenAt: now, answers: next });
    await applyAnswersToCards(learner, next, now);
    await recordStudyDay(learner, new Date().toISOString().slice(0, 10));
    setSaved(true);
  }

  if (questions === null) return <Page><P muted>Preparing questions...</P></Page>;
  if (questions.length === 0) return <Page><H>Quiz</H><Empty>No questions could be built for this selection.</Empty></Page>;
  if (saved) {
    const score = scoreAttempt(answers.map((a) => a.correct));
    const missed = [...new Set(answers.filter((a) => !a.correct).map((a) => a.topic))];
    return (
      <Page>
        <H>Result</H>
        <P>{score.correct} / {score.total} correct ({score.accuracy}%). Saved.</P>
        {missed.length > 0 ? <><P>Roots to revisit (scheduled for tomorrow):</P><ArabicText size={28}>{missed.join('   ')}</ArabicText></> : <P>No mistakes. Those roots come back later at longer intervals.</P>}
      </Page>
    );
  }
  const q = questions[i];
  const [first, ...rest] = q.prompt.split('\n\n');
  return (
    <Page>
      <P muted>Question {i + 1} of {questions.length}</P>
      <H>{first}</H>
      {rest.length > 0 ? <ArabicText size={36}>{rest.join('\n\n')}</ArabicText> : null}
      {q.options.map((o) => <Btn key={o} secondary label={o} onPress={() => choose(q.options.indexOf(o))} />)}
    </Page>
  );
}
