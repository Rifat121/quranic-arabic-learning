import type { AyahRow } from './types';

// Tanzil text format: one line per ayah, "surah|ayah|text". Lines starting with # are comments
// (they carry the licence notice and must be kept). Text is kept verbatim.
export function parseTanzilFile(raw: string): { headerLines: string[]; rows: AyahRow[] } {
  const text = raw.startsWith('\uFEFF') ? raw.slice(1) : raw;
  const headerLines: string[] = [];
  const rows: AyahRow[] = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.trim() === '') return;
    if (line.startsWith('#')) {
      headerLines.push(line);
      return;
    }
    const p1 = line.indexOf('|');
    const p2 = p1 < 0 ? -1 : line.indexOf('|', p1 + 1);
    const surahPart = p1 < 0 ? '' : line.slice(0, p1);
    const ayahPart = p2 < 0 ? '' : line.slice(p1 + 1, p2);
    if (p2 < 0 || !/^\d+$/.test(surahPart) || !/^\d+$/.test(ayahPart)) {
      throw new Error(`Line ${i + 1}: expected "surah|ayah|text".`);
    }
    rows.push({ surah: Number(surahPart), ayah: Number(ayahPart), text: line.slice(p2 + 1) });
  });
  return { headerLines, rows };
}

// 114 surahs and 6,236 numbered ayat: stated on the Quranic Arabic Corpus home page.
export const DEFAULT_EXPECTED = { surahs: 114, totalAyat: 6236 };

export function validateQuranRows(rows: AyahRow[], expected = DEFAULT_EXPECTED): string[] {
  const errors: string[] = [];
  const nextAyah = new Map<number, number>();
  for (const r of rows) {
    if (r.text === '') errors.push(`Surah ${r.surah} ayah ${r.ayah}: empty text.`);
    const want = nextAyah.get(r.surah) ?? 1;
    if (r.ayah !== want) errors.push(`Surah ${r.surah}: expected ayah ${want} but found ${r.ayah}.`);
    nextAyah.set(r.surah, want + 1);
  }
  if (nextAyah.size !== expected.surahs) errors.push(`Expected ${expected.surahs} surahs but found ${nextAyah.size}.`);
  for (let s = 1; s <= expected.surahs; s++) {
    if (!nextAyah.has(s)) errors.push(`Surah ${s} is missing.`);
  }
  if (rows.length !== expected.totalAyat) errors.push(`Expected ${expected.totalAyat} ayat but found ${rows.length}.`);
  return errors;
}

export function compareAlignment(base: AyahRow[], other: AyahRow[]): { errors: string[]; warnings: string[] } {
  const key = (r: AyahRow) => `${r.surah}:${r.ayah}`;
  const baseKeys = new Set(base.map(key));
  const otherKeys = new Set(other.map(key));
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const r of base) if (!otherKeys.has(key(r))) errors.push(`Missing in translation: ${key(r)}`);
  for (const r of other) if (!baseKeys.has(key(r))) errors.push(`Extra in translation: ${key(r)}`);
  for (const r of other) if (r.text.trim() === '') warnings.push(`Empty translation text at ${key(r)}`);
  return { errors, warnings };
}
