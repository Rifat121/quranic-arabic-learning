import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { expoDriver } from '../../database/expoDriver';
import { getProfile, type StoredProfile } from '../../database/profileRepo';
import { Btn, H, P, Page } from '../../components/ui';

export default function Home() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [profile, setProfile] = useState<StoredProfile | null | undefined>(undefined);

  useFocusEffect(useCallback(() => { getProfile(expoDriver(db)).then(setProfile); }, [db]));

  if (profile === undefined) return <Page><P muted>Loading...</P></Page>;
  if (profile === null) {
    return (
      <Page>
        <H>Quranic Arabic Teacher</H>
        <P>Start with a short self-assessment so the app can suggest where to begin.</P>
        <Btn label="Start" onPress={() => router.push('/onboarding')} />
      </Page>
    );
  }
  return (
    <Page>
      <H>Home</H>
      <P>Level: {profile.level}. Suggested start: day {profile.recommendedStartDay}. Daily time: {profile.dailyMinutes} min.</P>
      <Btn label="Continue root lessons" onPress={() => router.push('/learn')} />
      <Btn secondary label="Redo assessment" onPress={() => router.push('/onboarding')} />
    </Page>
  );
}
