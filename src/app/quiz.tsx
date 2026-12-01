import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ContentGate, useContentDb } from '../features/content/ContentGate';
import { useLearnerDb } from '../database/LearnerDb';
import { listRoots } from '../content/contentRepo';
import { applyAnswersToCards, listDueItems, listStudiedRoots, listWeakTopics } from '../database/revisionRepo';
import { recordStudyDay, saveQuizAttempt } from '../database/progressRepo';
import { gradeMultipleChoice, scoreAttempt, type MultipleChoiceQuestion } from '../features/practice/quizEngine';
import { summarizeQuiz } from '../features/practice/quizSummary';
import { makeLessonQuestions, seededRng, shuffle } from '../features/roots/lessons';
import { cardsForRoots, poolsFor } from '../features/roots/quizBuilder';
import { useAppTheme } from '../theme/ThemeContext';
import { ArabicText, Btn, Card, Empty, H, P, Page, T } from '../components/ui';

export default function Quiz() {
  const params = useLocalSearchParams<{ lesson?: string; mode?: string }>();
  return (
    <ContentGate title="Quiz">
      <QuizView lesson={params.lesson ? Number(params.lesson) : null} mode={params.mode ?? 'lesson'} />
    </ContentGate>
  );
}

const TITLES: Record<string, string> = { review: 'Review of roots due', weak: 'Practice on weak roots', mixed: 'Mixed practice', random: 'Random practice' };

function QuizView({ lesson, mode }: { lesson: number | null; mode: string }) {
  const content = useContentDb();
  const learner = useLearnerDb();
  const router = useRouter();
  const { theme } = useAppTheme();
  const [questions, setQuestions] = useState<MultipleChoiceQuestion[] | null>(null);
  const [picks, setPicks] = useState<(number | null)[]>([]);
  const [i, setI] = useState(0);
  const [saved, setSaved] = useState(false);
  const quizId = mode === 'lesson' ? `roots-lesson-${lesson}` : `roots-${mode}`;

  const start = useCallback(async (roots?: string[]) => {
    setQuestions(null); setPicks([]); setI(0); setSaved(false);
    const rng = seededRng(Date.now());
    const chosen = roots ?? (await pickRoots());
    const cards = await cardsForRoots(content, chosen, rng);
    setQuestions(makeLessonQuestions(cards, await poolsFor(content), rng));
    setRoots(chosen);

    async function pickRoots(): Promise<string[]> {
      if (mode === 'review') return listDueItems(learner, Date.now(), 5);
      if (mode === 'weak') return listWeakTopics(learner, 5);
      if (mode === 'mixed') return shuffle(await listStudiedRoots(learner), rng).slice(0, 5);
      if (mode === 'random') return shuffle((await listRoots(content, 0, 100)).map((r) => r.root), rng).slice(0, 5);
      return (await listRoots(content, ((lesson ?? 1) - 1) * 5, 5)).map((r) => r.root);
    }
  }, [content, learner, mode, lesson]);
  const [roots, setRoots] = useState<string[]>([]);

  useEffect(() => { start(); }, []);

  async function choose(idx: number) {
    const next = [...picks, idx];
    setPicks(next);
    if (i + 1 < questions!.length) { setI(i + 1); return; }
    const answers = questions!.map((q, k) => ({ questionId: q.id, topic: q.topic, correct: gradeMultipleChoice(q, next[k]) }));
    const now = Date.now();
    await saveQuizAttempt(learner, { quizId, takenAt: now, answers });
    await applyAnswersToCards(learner, answers, now);
    await recordStudyDay(learner, new Date().toISOString().slice(0, 10));
    setSaved(true);
  }

  if (questions === null) return <Page><P muted>Preparing questions...</P></Page>;
  if (questions.length === 0) {
    return (
      <Page>
        <H>{TITLES[mode] ?? 'Quiz'}</H>
        <Empty>{mode === 'weak' ? 'No wrong answers recorded yet.' : mode === 'review' ? 'Nothing is due right now.' : mode === 'mixed' ? 'Take a lesson quiz first so there are roots to practise.' : 'No questions could be built for this selection.'}</Empty>
        <Btn secondary label="Back" onPress={() => router.back()} />
      </Page>
    );
  }
  if (saved) {
    const rows = summarizeQuiz(questions, picks);
    const score = scoreAttempt(rows.map((r) => r.correct));
    return (
      <Page>
        <H>Result</H>
        <Card>
          <T size={28} bold color={theme.colors.primary}>{score.correct} / {score.total}</T>
          <P muted>{score.accuracy}% correct. Saved.{score.correct < score.total ? ' Roots you missed come back tomorrow.' : ' Those roots come back later at longer intervals.'}</P>
        </Card>
        <Btn label="Retake with new questions" onPress={() => start(roots)} />
        <Btn secondary label="Back" onPress={() => router.back()} />
        <H>Your answers</H>
        {rows.map((r, k) => {
          const [first, ...rest] = r.prompt.split('\n\n');
          return (
            <Card key={r.id} style={{ borderColor: r.correct ? theme.colors.primary : theme.colors.danger }}>
              <T size={14} bold color={r.correct ? theme.colors.primary : theme.colors.danger}>{k + 1}. {r.correct ? 'Correct' : 'Wrong'}</T>
              <T>{first}</T>
              {rest.length > 0 ? <ArabicText size={30}>{rest.join('\n\n')}</ArabicText> : null}
              <T size={15}>Your answer: {r.yourAnswer ?? 'none'}</T>
              {!r.correct ? <T size={15} bold>Correct answer: {r.correctAnswer}</T> : null}
            </Card>
          );
        })}
      </Page>
    );
  }
  const q = questions[i];
  const [first, ...rest] = q.prompt.split('\n\n');
  return (
    <Page>
      <P muted>{TITLES[mode] ?? `Lesson ${lesson}`}: question {i + 1} of {questions.length}</P>
      <H>{first}</H>
      {rest.length > 0 ? <ArabicText size={36}>{rest.join('\n\n')}</ArabicText> : null}
      <View style={{ gap: 10 }}>
        {q.options.map((o, k) => <Btn key={`${i}-${k}`} secondary label={o} onPress={() => choose(k)} />)}
      </View>
    </Page>
  );
}
