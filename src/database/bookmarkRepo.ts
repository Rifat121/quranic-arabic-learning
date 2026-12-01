import type { SqlDriver } from './driver';

export async function isBookmarked(db: SqlDriver, surah: number, ayah: number): Promise<boolean> {
  return (await db.getFirst('SELECT 1 AS x FROM bookmarks WHERE surah = ? AND ayah = ?', [surah, ayah])) !== null;
}

export async function toggleBookmark(db: SqlDriver, surah: number, ayah: number, now: number): Promise<boolean> {
  if (await isBookmarked(db, surah, ayah)) {
    await db.run('DELETE FROM bookmarks WHERE surah = ? AND ayah = ?', [surah, ayah]);
    return false;
  }
  await db.run('INSERT INTO bookmarks (surah, ayah, created_at) VALUES (?, ?, ?)', [surah, ayah, now]);
  return true;
}

export const listBookmarks = (db: SqlDriver) =>
  db.all<{ surah: number; ayah: number; createdAt: number }>('SELECT surah, ayah, created_at AS createdAt FROM bookmarks ORDER BY created_at DESC, id DESC');

export async function addNote(db: SqlDriver, surah: number, ayah: number, body: string, now: number) {
  const text = body.trim();
  if (text === '') throw new Error('Note is empty.');
  await db.run('INSERT INTO notes (surah, ayah, body, created_at) VALUES (?, ?, ?, ?)', [surah, ayah, text, now]);
}

export const listNotesForAyah = (db: SqlDriver, surah: number, ayah: number) =>
  db.all<{ id: number; body: string; createdAt: number }>('SELECT id, body, created_at AS createdAt FROM notes WHERE surah = ? AND ayah = ? ORDER BY created_at, id', [surah, ayah]);

export const listAllNotes = (db: SqlDriver) =>
  db.all<{ id: number; surah: number; ayah: number; body: string; createdAt: number }>('SELECT id, surah, ayah, body, created_at AS createdAt FROM notes ORDER BY created_at DESC, id DESC');

export async function deleteNote(db: SqlDriver, id: number) {
  await db.run('DELETE FROM notes WHERE id = ?', [id]);
}

export const listNotesBySurah = (db: SqlDriver, surah: number) =>
  db.all<{ id: number; ayah: number; body: string; createdAt: number }>('SELECT id, ayah, body, created_at AS createdAt FROM notes WHERE surah = ? ORDER BY ayah, created_at, id', [surah]);
