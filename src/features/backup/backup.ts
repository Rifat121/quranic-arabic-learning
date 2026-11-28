export const BACKUP_FORMAT = 'quranic-arabic-teacher-backup';
export const BACKUP_VERSION = 2;

export type BackupData = {
  profile: unknown;
  completedLessons: unknown[];
  quizHistory: unknown[];
  quizAnswers: unknown[];
  bookmarks: unknown[];
  notes: unknown[];
  revision: unknown[];
  studyDays: string[];
};

export type Backup = { format: string; version: number; createdAt: string; data: BackupData };

export type BackupSummary = {
  completedLessons: number;
  quizAttempts: number;
  bookmarks: number;
  notes: number;
  revisionCards: number;
  studyDays: number;
  createdAt: string;
};

export type ParseResult = { ok: true; backup: Backup; summary: BackupSummary } | { ok: false; errors: string[] };

const V1_LISTS = ['completedLessons', 'quizHistory', 'bookmarks', 'notes', 'revision'] as const;
const V2_LISTS = ['completedLessons', 'quizHistory', 'quizAnswers', 'bookmarks', 'notes', 'revision', 'studyDays'] as const;

export function createBackup(data: BackupData, createdAt: string): string {
  const backup: Backup = { format: BACKUP_FORMAT, version: BACKUP_VERSION, createdAt, data };
  return JSON.stringify(backup);
}

export function parseBackup(text: string): ParseResult {
  let raw: any;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['File is not valid JSON.'] };
  }
  if (!raw || raw.format !== BACKUP_FORMAT) {
    return { ok: false, errors: ['This is not a Quranic Arabic Teacher backup file.'] };
  }
  if (raw.version !== 1 && raw.version !== 2) {
    return { ok: false, errors: [`Unsupported backup version: ${raw.version}.`] };
  }
  const data = raw.data;
  if (!data || typeof data !== 'object') {
    return { ok: false, errors: ['Backup has no data section.'] };
  }
  const required = raw.version === 1 ? V1_LISTS : V2_LISTS;
  const errors = required.filter((f) => !Array.isArray(data[f])).map((f) => `Field "${f}" must be a list.`);
  if (errors.length > 0) return { ok: false, errors };
  const full: BackupData = { profile: data.profile ?? null, ...data, quizAnswers: data.quizAnswers ?? [], studyDays: data.studyDays ?? [] };
  return {
    ok: true,
    backup: { ...raw, data: full } as Backup,
    summary: {
      completedLessons: full.completedLessons.length,
      quizAttempts: full.quizHistory.length,
      bookmarks: full.bookmarks.length,
      notes: full.notes.length,
      revisionCards: full.revision.length,
      studyDays: full.studyDays.length,
      createdAt: raw.createdAt,
    },
  };
}
