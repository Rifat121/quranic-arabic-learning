import type { AyahRow } from './types';

// QuranEnc API: GET /api/v1/translation/sura/{translation_key}/{sura} -> items with sura, aya, translation, footnotes.
export function parseQuranEncSura(json: unknown): AyahRow[] {
  const list = Array.isArray(json) ? json : Array.isArray((json as any)?.result) ? (json as any).result : null;
  if (!list) throw new Error('QuranEnc response has an unexpected shape.');
  return list.map((item: any) => {
    const surah = Number(item?.sura);
    const ayah = Number(item?.aya);
    if (!Number.isInteger(surah) || !Number.isInteger(ayah)) throw new Error('QuranEnc item has an invalid sura or aya.');
    if (typeof item.translation !== 'string') throw new Error('QuranEnc item is missing "translation".');
    return { surah, ayah, text: item.translation, footnotes: typeof item.footnotes === 'string' ? item.footnotes : '' };
  });
}
