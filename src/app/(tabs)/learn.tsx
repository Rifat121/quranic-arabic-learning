import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ContentGate, useContentDb } from '../../features/content/ContentGate';
import { useLearnerDb } from '../../database/LearnerDb';
import { listRoots, rootCoverage } from '../../content/contentRepo';
import { buildRootLessons, type RootLesson } from '../../features/roots/lessons';
import { countDue } from '../../database/revisionRepo';
import { useAppTheme } from '../../theme/ThemeContext';
import { ArabicText, Btn, Empty, H, P, Page, T } from '../../components/ui';

export default function Learn() {
  return (
    <ContentGate title="Root lessons">
      <RootsHome />
    </ContentGate>
  );
}

function RootsHome() {
  const content = useContentDb();
  const learner = useLearnerDb();
  const router = useRouter();
  const { theme } = useAppTheme();
  const [lessons, setLessons] = useState<RootLesson[] | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [due, setDue] = useState(0);
  const [cov, setCov] = useState<{ covered: number; total: number } | null>(null);

  useFocusEffect(useCallback(() => {
    (async () => {
      setLessons(buildRootLessons(await listRoots(content, 0, 100), 5));
      setCov(await rootCoverage(content, 100));
      const rows = await learner.all<{ lesson_id: string }>("SELECT lesson_id FROM lesson_progress WHERE lesson_id LIKE 'roots-lesson-%'");
      setDone(new Set(rows.map((r) => Number(r.lesson_id.replace('roots-lesson-', '')))));
      setDue(await countDue(learner, Date.now()));
    })();
  }, [content, learner]));

  if (lessons === null) return <Page><P muted>Loading...</P></Page>;
  if (lessons.length === 0) return <Page><H>Root lessons</H><Empty>No roots found in the content database.</Empty></Page>;
  return (
    <Page>
      <H>Root lessons</H>
      <P>Roots are taught from the most frequent to the less frequent.{cov ? ` The 100 most frequent roots account for ${Math.round((cov.covered / cov.total) * 100)}% of the words that have a root.` : ''}</P>
      {due > 0 ? <Btn label={`Review ${due} root(s) due today`} onPress={() => router.push({ pathname: '/quiz', params: { mode: 'review' } })} /> : <P muted>No revision due now. Open the Practice tab for more questions.</P>}
      {lessons.map((l) => (
        <Pressable key={l.number} onPress={() => router.push(`/roots/${l.number}`)} style={{ padding: 12, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.card, borderRadius: 10, gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <T bold>Lesson {l.number}</T>
            <T size={14} color={done.has(l.number) ? theme.colors.primary : theme.colors.muted}>{done.has(l.number) ? 'Completed' : 'Not completed'}</T>
          </View>
          <ArabicText size={22}>{l.roots.join('   ')}</ArabicText>
        </Pressable>
      ))}
    </Page>
  );
}
