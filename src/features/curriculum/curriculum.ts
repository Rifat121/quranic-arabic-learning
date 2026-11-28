import { validateLesson, type Lesson } from './lessonRecord';

export type Period = { id: string; fromDay: number; toDay: number; subject: string };

export const PERIODS: Period[] = [
  { id: 'p1', fromDay: 1, toDay: 7, subject: 'Arabic reading revision, Harakat and word structure' },
  { id: 'p2', fromDay: 8, toDay: 14, subject: "Ism, Fi'l, Harf, pronouns, gender and number" },
  { id: 'p3', fromDay: 15, toDay: 21, subject: 'Past, present and imperative verbs' },
  { id: 'p4', fromDay: 22, toDay: 28, subject: 'Roots, word patterns and basic Sarf' },
  { id: 'p5', fromDay: 29, toDay: 35, subject: 'Nahw, particles and sentence structure' },
  { id: 'p6', fromDay: 36, toDay: 42, subject: 'Frequent Quranic vocabulary and root families' },
  { id: 'p7', fromDay: 43, toDay: 49, subject: 'Quranic word-by-word analysis' },
  { id: 'p8', fromDay: 50, toDay: 56, subject: 'Selected Surahs, Ayat and comprehension' },
  { id: 'p9', fromDay: 57, toDay: 60, subject: 'Comprehensive revision and assessment' },
];

export function periodForDay(day: number): Period | null {
  return PERIODS.find((p) => day >= p.fromDay && day <= p.toDay) ?? null;
}

export type LessonLookup = { kind: 'lesson'; lesson: Lesson } | { kind: 'empty'; reason: string };

export function findLessonForDay(day: number, lessons: Lesson[]): LessonLookup {
  const lesson = lessons.find((l) => l.day === day && validateLesson(l).length === 0);
  return lesson ? { kind: 'lesson', lesson } : { kind: 'empty', reason: 'Verified content has not yet been added.' };
}
