export type SurahInfo = { surah: number; name: string; place: string; count: number };

export function parseSurahNames(json: unknown): { number: number; name: string }[] {
  if (!Array.isArray(json)) throw new Error('Surah names file must be a list.');
  return json.map((e: any) => {
    if (!Number.isInteger(e?.number) || typeof e?.name !== 'string' || e.name === '') throw new Error('Bad surah name entry.');
    return { number: e.number, name: e.name };
  });
}

// Accepts the original supplied layout (extra fields such as title, pages, juz are ignored).
export function parseSurahMeta(json: unknown): { index: number; count: number; place: string }[] {
  if (!Array.isArray(json)) throw new Error('Surah info file must be a list.');
  return json.map((e: any) => {
    const index = Number(e?.index);
    if (!Number.isInteger(index) || !Number.isInteger(e?.count) || typeof e?.place !== 'string') throw new Error('Bad surah info entry.');
    return { index, count: e.count, place: e.place };
  });
}

export function mergeSurahInfo(names: { number: number; name: string }[], meta: { index: number; count: number; place: string }[]): SurahInfo[] {
  const a = names.map((n) => n.number).sort((x, y) => x - y).join(',');
  const b = meta.map((m) => m.index).sort((x, y) => x - y).join(',');
  if (a !== b) throw new Error('Surah names and info do not list the same surahs.');
  const metaByIndex = new Map(meta.map((m) => [m.index, m]));
  return [...names]
    .sort((x, y) => x.number - y.number)
    .map((n) => ({ surah: n.number, name: n.name, place: metaByIndex.get(n.number)!.place, count: metaByIndex.get(n.number)!.count }));
}

export function validateSurahCounts(info: SurahInfo[], ayatBySurah: Map<number, number>): string[] {
  const errors: string[] = [];
  for (const s of info) {
    const actual = ayatBySurah.get(s.surah);
    if (actual === undefined) errors.push(`Surah ${s.surah}: listed in info but not found in the Arabic text.`);
    else if (actual !== s.count) errors.push(`Surah ${s.surah}: info lists ${s.count} ayat but the Arabic text has ${actual}.`);
  }
  const listed = new Set(info.map((s) => s.surah));
  for (const n of ayatBySurah.keys()) if (!listed.has(n)) errors.push(`Surah ${n}: found in the Arabic text but not listed in info.`);
  return errors;
}
