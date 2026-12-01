import type { SqlDriver } from '../database/driver';

export const listSurahs = (db: SqlDriver) =>
  db.all<{ surah: number; ayat: number; name: string | null; place: string | null }>(
    'SELECT a.surah AS surah, COUNT(*) AS ayat, s.name AS name, s.place AS place FROM ayat a LEFT JOIN surahs s ON s.surah = a.surah GROUP BY a.surah ORDER BY a.surah',
  );

export async function getAyahAlignment(db: SqlDriver, surah: number): Promise<Record<number, boolean>> {
  const rows = await db.all<{ ayah: number; aligned: number }>('SELECT ayah, aligned FROM ayah_words WHERE surah = ?', [surah]);
  const out: Record<number, boolean> = {};
  for (const r of rows) out[r.ayah] = r.aligned === 1;
  return out;
}

export async function findRootOccurrences(db: SqlDriver, root: string, limit = 200) {
  const total = (await db.getFirst<{ n: number }>('SELECT COUNT(*) AS n FROM words WHERE root = ?', [root]))!.n;
  const rows = await db.all<{ surah: number; ayah: number; word: number }>(
    'SELECT surah, ayah, word FROM words WHERE root = ? ORDER BY surah, ayah, word LIMIT ?', [root, limit]);
  return { total, rows };
}

export const getAyahText = (db: SqlDriver, surah: number, ayah: number) =>
  db.getFirst<{ text: string }>('SELECT text FROM ayat WHERE surah = ? AND ayah = ?', [surah, ayah]);

export const getAyat = (db: SqlDriver, surah: number) =>
  db.all<{ ayah: number; text: string }>('SELECT ayah, text FROM ayat WHERE surah = ? ORDER BY ayah', [surah]);

export const listTranslations = (db: SqlDriver) =>
  db.all<{ id: string; label: string; language: string; kind: string }>('SELECT id, label, language, kind FROM translations ORDER BY label');

export const getTranslationAyat = (db: SqlDriver, translationId: string, surah: number) =>
  db.all<{ ayah: number; text: string; footnotes: string }>(
    'SELECT ayah, text, footnotes FROM translation_ayat WHERE translation_id = ? AND surah = ? ORDER BY ayah',
    [translationId, surah],
  );

export const getRootsForAyah = (db: SqlDriver, surah: number, ayah: number) =>
  db.all<{ word: number; root: string }>('SELECT word, root FROM words WHERE surah = ? AND ayah = ? AND root IS NOT NULL ORDER BY word', [surah, ayah]);

export type ContentSource = {
  id: string; role: string; language: string; name: string; url: string; licence: string;
  attribution: string; terms: string[]; headerLines: string[]; sha256: string | null;
};

export async function getContentSources(db: SqlDriver): Promise<ContentSource[]> {
  const rows = await db.all<any>('SELECT id, role, language, name, url, licence, attribution, terms, header_lines AS headerLines, sha256 FROM sources ORDER BY role, name');
  return rows.map((r) => ({ ...r, terms: JSON.parse(r.terms), headerLines: JSON.parse(r.headerLines) }));
}

export async function contentCounts(db: SqlDriver) {
  const ayat = (await db.getFirst<{ n: number }>('SELECT COUNT(*) AS n FROM ayat'))!.n;
  const words = (await db.getFirst<{ n: number }>('SELECT COUNT(*) AS n FROM words'))!.n;
  const wordsWithRoot = (await db.getFirst<{ n: number }>('SELECT COUNT(*) AS n FROM words WHERE root IS NOT NULL'))!.n;
  const rows = await db.all<{ id: string; n: number }>('SELECT translation_id AS id, COUNT(*) AS n FROM translation_ayat GROUP BY translation_id');
  const translations: Record<string, number> = {};
  for (const r of rows) translations[r.id] = r.n;
  return { ayat, words, wordsWithRoot, translations };
}

export const listRoots = (db: SqlDriver, offset: number, limit: number) =>
  db.all<{ root: string; occurrences: number; rank: number }>('SELECT root, occurrences, rank FROM roots ORDER BY rank LIMIT ? OFFSET ?', [limit, offset]);

export const getRootInfo = (db: SqlDriver, root: string) =>
  db.getFirst<{ root: string; occurrences: number; rank: number }>('SELECT root, occurrences, rank FROM roots WHERE root = ?', [root]);

export const getRootMeanings = (db: SqlDriver, root: string, limit: number) =>
  db.all<{ bn: string; count: number }>('SELECT bn, count FROM root_meanings WHERE root = ? ORDER BY rank LIMIT ?', [root, limit]);

export const getRootForms = (db: SqlDriver, root: string, limit: number) =>
  db.all<{ arabic: string; count: number; exampleBn: string; exampleRef: string }>(
    'SELECT arabic, count, example_bn AS exampleBn, example_ref AS exampleRef FROM root_forms WHERE root = ? ORDER BY count DESC, arabic LIMIT ?', [root, limit]);

export const getMeaningPool = (db: SqlDriver, perRoot: number) =>
  db.all<{ root: string; bn: string }>('SELECT root, bn FROM root_meanings WHERE rank <= ?', [perRoot]);

export async function listAllRoots(db: SqlDriver): Promise<string[]> {
  return (await db.all<{ root: string }>('SELECT root FROM roots ORDER BY rank')).map((r) => r.root);
}

export async function rootCoverage(db: SqlDriver, topN: number) {
  const covered = (await db.getFirst<{ n: number }>('SELECT COALESCE(SUM(occurrences), 0) AS n FROM roots WHERE rank <= ?', [topN]))!.n;
  const total = (await db.getFirst<{ n: number }>('SELECT COALESCE(SUM(occurrences), 0) AS n FROM roots'))!.n;
  return { covered, total };
}

export async function getAyahPrefixWords(db: SqlDriver, surah: number): Promise<Record<number, number>> {
  const rows = await db.all<{ ayah: number; prefix_words: number }>('SELECT ayah, prefix_words FROM ayah_words WHERE surah = ? AND prefix_words > 0', [surah]);
  const out: Record<number, number> = {};
  for (const r of rows) out[r.ayah] = r.prefix_words;
  return out;
}
