export type SourceMeta = {
  name: string;
  maintainer: string;
  url: string;
  version: string;
  retrievedAt: string;
  licence: string;
  redistributionAllowed: boolean;
};

export type Lesson = {
  id: string;
  day: number;
  title: string;
  body: string;
  isFixture: boolean; // true = UI test fixture, never educational content
  reviewStatus: 'pending' | 'reviewed';
  source?: SourceMeta;
};

export function validateLesson(lesson: Lesson): string[] {
  if (lesson.isFixture) return [];
  const errors: string[] = [];
  if (!lesson.source) errors.push('Educational lesson needs a source.');
  else if (!lesson.source.redistributionAllowed) errors.push('Source does not permit redistribution.');
  if (lesson.reviewStatus !== 'reviewed') errors.push('Educational lesson must be reviewed.');
  return errors;
}
