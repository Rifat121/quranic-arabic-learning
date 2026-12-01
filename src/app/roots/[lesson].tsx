import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ContentGate, useContentDb } from '../../features/content/ContentGate';
import { useLearnerDb } from '../../database/LearnerDb';
import { getRootForms, getRootInfo, getRootMeanings, listRoots } from '../../content/contentRepo';
import { isLessonComplete, markLessonComplete, recordStudyDay } from '../../database/progressRepo';
import { ArabicText, Btn, Card, Empty, H, P, Page, T } from '../../components/ui';

export default function RootLesson() {
  const { lesson } = useLocalSearchParams<{ lesson: string }>();
  return (
    <ContentGate title="Root lesson">
      <LessonView n={Number(lesson)} />
    </ContentGate>
  );
}

type CardData = {
  root: string; occurrences: number; rank: number;
  meanings: { bn: string; count: number }[];
  examples: { arabic: string; bn: string; ref: string }[];
};

function LessonView({ n }: { n: number }) {
  const content = useContentDb();
  const learner = useLearnerDb();
  const router = useRouter();
  const [cards, setCards] = useState<CardData[] | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      const roots = await listRoots(content, (n - 1) * 5, 5);
      const out: CardData[] = [];
      for (const r of roots) {
        const info = await getRootInfo(content, r.root);
        const forms = await getRootForms(content, r.root, 3);
        const examples = forms.map((f) => ({ arabic: f.arabic, bn: f.exampleBn, ref: f.exampleRef }));
        out.push({ root: r.root, occurrences: info!.occurrences, rank: info!.rank, meanings: await getRootMeanings(content, r.root, 5), examples });
      }
      setCards(out);
      setDone(await isLessonComplete(learner, `roots-lesson-${n}`));
    })();
  }, [n]);

  async function complete() {
    await markLessonComplete(learner, `roots-lesson-${n}`, Date.now());
    await recordStudyDay(learner, new Date().toISOString().slice(0, 10));
    setDone(true);
  }

  if (cards === null) return <Page><P muted>Loading...</P></Page>;
  if (cards.length === 0) return <Page><Empty>This lesson has no roots.</Empty></Page>;
  return (
    <Page>
      <H>Lesson {n}</H>
      <P muted>Meanings below are how the word-by-word list renders words of each root. A root has no single fixed meaning; read them as a family. Press and hold an Arabic root to copy it.</P>
      {cards.map((c) => (
        <Card key={c.root}>
          <ArabicText size={40}>{c.root}</ArabicText>
          <P muted>{c.occurrences} words in the Quran (rank {c.rank})</P>
          <T bold>Common Bangla renderings</T>
          {c.meanings.map((m) => <T key={m.bn}>{m.bn}  ({m.count})</T>)}
          <T bold>Example words</T>
          {c.examples.length === 0 ? <P muted>No word form is used only with this root.</P> : c.examples.map((e) => (
            <View key={e.arabic} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <T size={14} muted style={{ flex: 1 }}>{e.ref}  {e.bn}</T>
              <ArabicText size={26}>{e.arabic}</ArabicText>
            </View>
          ))}
          <Btn secondary label="Find this root in the Quran" onPress={() => router.push({ pathname: '/quran', params: { root: c.root } })} />
        </Card>
      ))}
      <Btn label="Quiz this lesson" onPress={() => router.push({ pathname: '/quiz', params: { lesson: String(n) } })} />
      {done ? <P>Lesson completed.</P> : <Btn secondary label="Mark lesson complete" onPress={complete} />}
    </Page>
  );
}
