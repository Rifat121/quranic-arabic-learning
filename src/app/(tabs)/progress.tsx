import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { expoDriver } from '../../database/expoDriver';
import { listQuizAttempts, listStudyDays } from '../../database/progressRepo';
import { currentStreak, longestStreak } from '../../features/progress/streak';
import { H, P, Page } from '../../components/ui';

export default function Progress() {
  const db = useSQLiteContext();
  const [state, setState] = useState({ lessons: 0, attempts: 0, accuracy: 0, streak: 0, longest: 0 });

  useFocusEffect(useCallback(() => {
    (async () => {
      const d = expoDriver(db);
      const lessons = (await d.getFirst<{ n: number }>('SELECT COUNT(*) AS n FROM lesson_progress'))?.n ?? 0;
      const attempts = await listQuizAttempts(d);
      const correct = attempts.reduce((s, a) => s + a.correct, 0);
      const total = attempts.reduce((s, a) => s + a.total, 0);
      const days = await listStudyDays(d);
      setState({
        lessons, attempts: attempts.length, accuracy: total === 0 ? 0 : Math.round((correct / total) * 100),
        streak: currentStreak(days, new Date().toISOString().slice(0, 10)), longest: longestStreak(days),
      });
    })();
  }, [db]));

  return (
    <Page>
      <H>My progress</H>
      <P>Lessons completed: {state.lessons}</P>
      <P>Quiz attempts: {state.attempts}</P>
      <P>Quiz accuracy: {state.accuracy}%</P>
      <P>Current streak: {state.streak} day(s). Longest: {state.longest}.</P>
      <P muted>A missed day only affects the streak. Progress is never reset.</P>
    </Page>
  );
}
