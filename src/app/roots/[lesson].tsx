import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ContentGate, useContentDb } from '../../features/content/ContentGate';
import { useLearnerDb } from '../../database/LearnerDb';
import { getRootForms, getRootInfo, getRootMeanings, getRootWords, listRoots } from '../../content/contentRepo';
import { isLessonComplete, markLessonComplete, recordStudyDay } from '../../database/progressRepo';
import { ArabicText, Btn, Empty, H, P, Page } from '../../components/ui';

export default function RootLesson() {
  const { lesson } = useLocalSearchParams<{ lesson: string }>();
  return (
    <ContentGate title="Root lesson">
      <LessonView n={Number(lesson)} />
    </ContentGate>
  );
}

type Card = {
  root: string; occurrences: number; rank: number;
  meanings: { bn: string; count: number }[];
  examples: { arabic: string; bn: string; ref: string }[];
};

function LessonView({ n }: { n: number }) {
  const content = useContentDb();
  const learner = useLearnerDb();
  const router = useRouter();
  const [cards, setCards] = useState<Card[] | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      const roots = await listRoots(content, (n - 1) * 5, 5);
      const out: Card[] = [];
      for (const r of roots) {
        const info = await getRootInfo(content, r.root);
        const forms = await getRootForms(content, r.root, 3);
        const words = await getRootWords(content, r.root, 400);
        const examples = forms.map((f) => {
          const w = words.find((x) => x.arabic === f.arabic)!;
          return { arabic: f.arabic, bn: w.bn, ref: `${w.surah}:${w.ayah}` };
        });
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
      <P muted>Meanings below are how the word-by-word list renders words of each root. A root has no single fixed meaning; read them as a family.</P>
      {cards.map((c) => (
        <View key={c.root} style={{ gap: 6, padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 10 }}>
          <ArabicText size={40}>{c.root}</ArabicText>
          <P muted>{c.occurrences} words in the Quran (rank {c.rank})</P>
          <P>Common Bangla renderings:</P>
          {c.meanings.map((m) => <Text key={m.bn} style={{ fontSize: 16 }}>{m.bn}  ({m.count})</Text>)}
          <P>Example words:</P>
          {c.examples.length === 0 ? <P muted>No word form is used only with this root.</P> : c.examples.map((e) => (
            <View key={e.arabic} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 14, color: '#666' }}>{e.ref}  {e.bn}</Text>
              <Text style={{ fontSize: 26, writingDirection: 'rtl' }}>{e.arabic}</Text>
            </View>
          ))}
        </View>
      ))}
      <Btn label="Quiz this lesson" onPress={() => router.push({ pathname: '/quiz', params: { lesson: String(n) } })} />
      {done ? <P>Lesson completed.</P> : <Btn secondary label="Mark lesson complete" onPress={complete} />}
    </Page>
  );
}
