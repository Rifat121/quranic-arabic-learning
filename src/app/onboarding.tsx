import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';
import { expoDriver } from '../database/expoDriver';
import { saveProfile } from '../database/profileRepo';
import { evaluateSelfAssessment, type Area, type Rating } from '../features/onboarding/assessment';
import { Btn, H, P, Page } from '../components/ui';

const QUESTIONS: { area: Area; text: string }[] = [
  { area: 'reading', text: 'I can read Arabic words letter by letter.' },
  { area: 'harakat', text: 'I know the Harakat marks and what they do.' },
  { area: 'vocabulary', text: 'I know many common Arabic words.' },
  { area: 'grammar', text: 'I know the basic grammar terms (Ism, Fi\'l, Harf).' },
];
const OPTIONS: { label: string; value: Rating }[] = [{ label: 'No', value: 0 }, { label: 'Partly', value: 1 }, { label: 'Yes', value: 2 }];
const MINUTES = [15, 30, 45, 60];

export default function Onboarding() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [ratings, setRatings] = useState<Partial<Record<Area, Rating>>>({});
  const [minutes, setMinutes] = useState<number | null>(null);
  const ready = QUESTIONS.every((q) => ratings[q.area] !== undefined) && minutes !== null;

  async function finish() {
    const result = evaluateSelfAssessment(ratings as Record<Area, Rating>, minutes!);
    await saveProfile(expoDriver(db), { teachingLanguage: 'bn', dailyMinutes: minutes!, level: result.level, recommendedStartDay: result.recommendedStartDay }, Date.now());
    router.replace('/');
  }

  return (
    <Page>
      <H>Self-assessment</H>
      <P muted>Your own answers only. No tests of facts yet.</P>
      {QUESTIONS.map((q) => (
        <View key={q.area} style={{ gap: 6 }}>
          <P>{q.text}</P>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {OPTIONS.map((o) => (
              <View key={o.label} style={{ flex: 1 }}>
                <Btn secondary={ratings[q.area] !== o.value} label={o.label} onPress={() => setRatings({ ...ratings, [q.area]: o.value })} />
              </View>
            ))}
          </View>
        </View>
      ))}
      <P>Daily study time</P>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {MINUTES.map((m) => (
          <View key={m} style={{ flex: 1 }}><Btn secondary={minutes !== m} label={`${m}`} onPress={() => setMinutes(m)} /></View>
        ))}
      </View>
      {ready ? <Btn label="Save and continue" onPress={finish} /> : <P muted>Answer all questions to continue.</P>}
    </Page>
  );
}
