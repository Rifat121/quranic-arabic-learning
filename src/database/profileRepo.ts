import type { SqlDriver } from './driver';

export type StoredProfile = { teachingLanguage: string; dailyMinutes: number; level: string; recommendedStartDay: number };

export async function saveProfile(db: SqlDriver, p: StoredProfile, now: number) {
  await db.run(
    `INSERT INTO learner_profile (id, teaching_language, daily_minutes, level, recommended_start_day, created_at)
     VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET teaching_language = excluded.teaching_language, daily_minutes = excluded.daily_minutes,
       level = excluded.level, recommended_start_day = excluded.recommended_start_day`,
    [p.teachingLanguage, p.dailyMinutes, p.level, p.recommendedStartDay, now],
  );
}

export async function getProfile(db: SqlDriver): Promise<StoredProfile | null> {
  return db.getFirst<StoredProfile>(
    'SELECT teaching_language AS teachingLanguage, daily_minutes AS dailyMinutes, level, recommended_start_day AS recommendedStartDay FROM learner_profile WHERE id = 1',
  );
}

export async function getSetting(db: SqlDriver, key: string, fallback: string): Promise<string> {
  const row = await db.getFirst<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
  return row?.value ?? fallback;
}

export async function setSetting(db: SqlDriver, key: string, value: string) {
  await db.run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', [key, value]);
}
