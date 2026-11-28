import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useLearnerDb } from '../../database/LearnerDb';
import { countDue } from '../../database/revisionRepo';
import { Btn, H, P, Page } from '../../components/ui';

export default function Practice() {
  const learner = useLearnerDb();
  const router = useRouter();
  const [due, setDue] = useState<number | null>(null);
  useFocusEffect(useCallback(() => { countDue(learner, Date.now()).then(setDue); }, [learner]));
  return (
    <Page>
      <H>Practice</H>
      <P>Roots you have quizzed come back at growing intervals: 1, 2, 4, 8, 16 days. A wrong answer sends a root back to the start.</P>
      {due === null ? <P muted>Loading...</P> : due > 0
        ? <Btn label={`Review ${due} root(s) due now`} onPress={() => router.push({ pathname: '/quiz', params: { review: '1' } })} />
        : <P muted>Nothing is due. Take a lesson quiz in the Roots tab first.</P>}
    </Page>
  );
}
