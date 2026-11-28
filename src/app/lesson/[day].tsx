import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { expoDriver } from '../../database/expoDriver';
import { isLessonComplete, markLessonComplete, recordStudyDay } from '../../database/progressRepo';
import { findLessonForDay, periodForDay } from '../../features/curriculum/curriculum';
import { fixtureLessons, FIXTURE_LABEL } from '../../fixtures/uiFixtures';
import { Banner, Btn, Empty, H, P, Page } from '../../components/ui';

export default function LessonScreen() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const dayNum = Number(day);
  const db = useSQLiteContext();
  const found = findLessonForDay(dayNum, fixtureLessons); // no real lessons bundled yet
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (found.kind === 'lesson') isLessonComplete(expoDriver(db), found.lesson.id).then(setDone);
  }, [db, dayNum]);

  const period = periodForDay(dayNum);
  if (found.kind === 'empty') {
    return (
      <Page>
        <H>Day {dayNum}</H>
        {period && <P muted>{period.subject}</P>}
        <Empty>{found.reason}</Empty>
      </Page>
    );
  }
  const { lesson } = found;
  async function complete() {
    const d = expoDriver(db);
    await markLessonComplete(d, lesson.id, Date.now());
    await recordStudyDay(d, new Date().toISOString().slice(0, 10));
    setDone(true);
  }
  return (
    <Page>
      {lesson.isFixture && <Banner>{FIXTURE_LABEL}</Banner>}
      <H>{lesson.title}</H>
      <P>{lesson.body}</P>
      {done ? <P>Completed.</P> : <Btn label="Mark complete" onPress={complete} />}
    </Page>
  );
}
