import { openNodeDriver } from '../../test-utils/nodeSqliteDriver';
import { runMigrations } from '../migrations';
import { toggleBookmark, isBookmarked, listBookmarks, addNote, listNotesForAyah, listAllNotes, deleteNote, listNotesBySurah } from '../bookmarkRepo';

async function open() {
  const db = openNodeDriver(':memory:');
  await runMigrations(db);
  return db;
}

describe('bookmarks', () => {
  test('toggle on, then off', async () => {
    const db = await open();
    expect(await toggleBookmark(db, 2, 5, 100)).toBe(true);
    expect(await isBookmarked(db, 2, 5)).toBe(true);
    expect(await toggleBookmark(db, 2, 5, 200)).toBe(false);
    expect(await isBookmarked(db, 2, 5)).toBe(false);
  });
  test('list is newest first', async () => {
    const db = await open();
    await toggleBookmark(db, 1, 1, 100);
    await toggleBookmark(db, 3, 4, 300);
    await toggleBookmark(db, 2, 2, 200);
    expect(await listBookmarks(db)).toEqual([{ surah: 3, ayah: 4, createdAt: 300 }, { surah: 2, ayah: 2, createdAt: 200 }, { surah: 1, ayah: 1, createdAt: 100 }]);
  });
  test('database refuses a duplicate bookmark row', async () => {
    const db = await open();
    await db.run('INSERT INTO bookmarks (surah, ayah, created_at) VALUES (1,1,1)');
    await expect(db.run('INSERT INTO bookmarks (surah, ayah, created_at) VALUES (1,1,2)')).rejects.toThrow();
  });
});

describe('notes', () => {
  test('add, list for an ayah, delete', async () => {
    const db = await open();
    await addNote(db, 2, 5, '  my note  ', 100);
    await addNote(db, 2, 6, 'other', 200);
    const mine = await listNotesForAyah(db, 2, 5);
    expect(mine.map((n) => n.body)).toEqual(['my note']);
    await deleteNote(db, mine[0].id);
    expect(await listNotesForAyah(db, 2, 5)).toEqual([]);
  });
  test('blank note is rejected', async () => {
    const db = await open();
    await expect(addNote(db, 1, 1, '   ', 1)).rejects.toThrow('Note is empty.');
  });
  test('all notes newest first', async () => {
    const db = await open();
    await addNote(db, 1, 1, 'a', 100);
    await addNote(db, 1, 2, 'b', 300);
    expect((await listAllNotes(db)).map((n) => n.body)).toEqual(['b', 'a']);
  });
});


describe('notes for a whole surah in one query', () => {
  test('ordered by ayah then time, other surahs excluded', async () => {
    const db = await open();
    await addNote(db, 2, 9, 'late', 100);
    await addNote(db, 2, 3, 'second', 200);
    await addNote(db, 2, 3, 'first', 100);
    await addNote(db, 5, 1, 'other', 100);
    expect((await listNotesBySurah(db, 2)).map((n) => `${n.ayah}:${n.body}`)).toEqual(['3:first', '3:second', '9:late']);
  });
});
