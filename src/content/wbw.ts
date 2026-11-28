import type { SqlDriver } from '../database/driver';

export type WbwWord = { surah: number; ayah: number; word: number; arabic: string; bn: string; en: string };

// Reads the `bywords` table of the word-by-word database (Bangla and English meaning per word).
export async function loadWbwWords(db: SqlDriver): Promise<WbwWord[]> {
  const rows = await db.all<any>('SELECT surah_id, verse_id, words_id, words_ar, translate_bn, translate_en FROM bywords ORDER BY surah_id, verse_id, words_id');
  return rows.map((r) => ({ surah: r.surah_id, ayah: r.verse_id, word: r.words_id, arabic: r.words_ar ?? '', bn: r.translate_bn ?? '', en: r.translate_en ?? '' }));
}

export function validateWbw(words: WbwWord[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  const expectedNext = new Map<string, number>();
  for (const w of words) {
    const loc = `${w.surah}:${w.ayah}:${w.word}`;
    if (seen.has(loc)) { errors.push(`Duplicate word ${loc}.`); continue; }
    seen.add(loc);
    if (w.bn.trim() === '') errors.push(`Empty Bangla meaning at ${loc}.`);
    if (w.arabic.trim() === '') errors.push(`Empty Arabic word at ${loc}.`);
    const key = `${w.surah}:${w.ayah}`;
    const want = expectedNext.get(key) ?? 1;
    if (w.word !== want) errors.push(`Ayah ${key}: word numbers are not 1..n (expected ${want} but found ${w.word}).`);
    expectedNext.set(key, w.word + 1);
  }
  return errors;
}
