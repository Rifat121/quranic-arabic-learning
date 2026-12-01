import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useLearnerDb } from '../../database/LearnerDb';
import { getProfile, type StoredProfile } from '../../database/profileRepo';
import { Btn, Card, H, P, Page } from '../../components/ui';

export default function Home() {
  const db = useLearnerDb();
  const router = useRouter();
  const [profile, setProfile] = useState<StoredProfile | null | undefined>(undefined);
  useFocusEffect(useCallback(() => { getProfile(db).then(setProfile); }, [db]));

  if (profile === undefined) return <Page><P muted>Loading...</P></Page>;
  if (profile === null) {
    return (
      <Page>
        <H>Quranic Arabic Teacher</H>
        <P>Learn the Arabic roots behind Quranic words, so the Quran becomes easier to follow when you recite it.</P>
        <P>Start with a short self-assessment so the app can suggest your daily workload.</P>
        <Btn label="Start" onPress={() => router.push('/onboarding')} />
      </Page>
    );
  }
  return (
    <Page>
      <H>Home</H>
      <Card>
        <P>Level: {profile.level}</P>
        <P>Daily study time: {profile.dailyMinutes} minutes</P>
      </Card>
      <Btn label="Continue root lessons" onPress={() => router.push('/learn')} />
      <Btn secondary label="Practice" onPress={() => router.push('/practice')} />
      <Btn secondary label="Redo assessment" onPress={() => router.push('/onboarding')} />
    </Page>
  );
}
