import { openNodeDriver } from '../../test-utils/nodeSqliteDriver';
import { runMigrations } from '../migrations';
import { saveProfile, getProfile, getSetting, setSetting } from '../profileRepo';

const profile = { teachingLanguage: 'bn', dailyMinutes: 30, level: 'beginner', recommendedStartDay: 1 };

describe('profileRepo', () => {
  test('no profile before onboarding', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    expect(await getProfile(db)).toBeNull();
  });

  test('reassessment replaces the profile but keeps lesson progress', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    await db.run('INSERT INTO lesson_progress (lesson_id, completed_at) VALUES (?, ?)', ['x', 1]);
    await saveProfile(db, profile, 100);
    await saveProfile(db, { ...profile, level: 'elementary', recommendedStartDay: 8 }, 200);
    expect(await getProfile(db)).toEqual({ ...profile, level: 'elementary', recommendedStartDay: 8 });
    expect(await db.all('SELECT lesson_id FROM lesson_progress')).toEqual([{ lesson_id: 'x' }]);
  });

  test('settings: default when unset, overwrite when set twice', async () => {
    const db = openNodeDriver(':memory:');
    await runMigrations(db);
    expect(await getSetting(db, 'arabicSize', '28')).toBe('28');
    await setSetting(db, 'arabicSize', '32');
    await setSetting(db, 'arabicSize', '36');
    expect(await getSetting(db, 'arabicSize', '28')).toBe('36');
  });
});
