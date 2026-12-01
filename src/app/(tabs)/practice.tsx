import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useLearnerDb } from '../../database/LearnerDb';
import { countDue, listStudiedRoots, listWeakTopics } from '../../database/revisionRepo';
import { ContentGate } from '../../features/content/ContentGate';
import { Btn, Card, H, P, Page, T } from '../../components/ui';

export default function Practice() {
  return (
    <ContentGate title="Practice">
      <PracticeHome />
    </ContentGate>
  );
}

function PracticeHome() {
  const learner = useLearnerDb();
  const router = useRouter();
  const [s, setS] = useState({ due: 0, weak: 0, studied: 0 });
  useFocusEffect(useCallback(() => {
    (async () => setS({ due: await countDue(learner, Date.now()), weak: (await listWeakTopics(learner, 100)).length, studied: (await listStudiedRoots(learner)).length }))();
  }, [learner]));
  const go = (mode: string) => router.push({ pathname: '/quiz', params: { mode } });
  return (
    <Page>
      <H>Practice</H>
      <Card>
        <T>Roots in revision: {s.studied}</T>
        <T>Due now: {s.due}</T>
        <T>Roots you got wrong at least once: {s.weak}</T>
      </Card>
      <P muted>Roots you have quizzed come back after 1, 2, 4, 8, then 16 days. A wrong answer sends a root back to the start. You can practise at any time, not only when something is due.</P>
      <Btn label="Practice weak roots" onPress={() => go('weak')} />
      <Btn secondary label="Mixed practice (roots you have studied)" onPress={() => go('mixed')} />
      <Btn secondary label={`Review roots due now (${s.due})`} onPress={() => go('review')} />
      <Btn secondary label="Random practice (5 of the 100 most common roots)" onPress={() => go('random')} />
    </Page>
  );
}
