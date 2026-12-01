import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useLearnerDb } from '../../database/LearnerDb';
import { listQuizAttempts, listStudyDays } from '../../database/progressRepo';
import { countDue } from '../../database/revisionRepo';
import { currentStreak, longestStreak } from '../../features/progress/streak';
import { Card, H, P, Page } from '../../components/ui';

export default function Progress() {
  const d = useLearnerDb();
  const [state, setState] = useState({ lessons: 0, attempts: 0, accuracy: 0, streak: 0, longest: 0, studied: 0, due: 0 });

  useFocusEffect(useCallback(() => {
    (async () => {
      const lessons = (await d.getFirst<{ n: number }>("SELECT COUNT(*) AS n FROM lesson_progress WHERE lesson_id LIKE 'roots-lesson-%'"))?.n ?? 0;
      const attempts = (await listQuizAttempts(d)).filter((a) => a.quizId.startsWith('roots-'));
      const correct = attempts.reduce((s, a) => s + a.correct, 0);
      const total = attempts.reduce((s, a) => s + a.total, 0);
      const days = await listStudyDays(d);
      const studied = (await d.getFirst<{ n: number }>('SELECT COUNT(*) AS n FROM revision_cards'))?.n ?? 0;
      setState({
        lessons, attempts: attempts.length, accuracy: total === 0 ? 0 : Math.round((correct / total) * 100),
        streak: currentStreak(days, new Date().toISOString().slice(0, 10)), longest: longestStreak(days), studied, due: await countDue(d, Date.now()),
      });
    })();
  }, [d]));

  return (
    <Page>
      <H>My progress</H>
      <Card>
        <P>Root lessons completed: {state.lessons}</P>
        <P>Quizzes taken: {state.attempts}</P>
        <P>Quiz accuracy: {state.accuracy}%</P>
        <P>Roots in revision: {state.studied} ({state.due} due now)</P>
        <P>Current streak: {state.streak} day(s). Longest: {state.longest}.</P>
      </Card>
      <P muted>A missed day only affects the streak. Progress is never reset.</P>
    </Page>
  );
}
