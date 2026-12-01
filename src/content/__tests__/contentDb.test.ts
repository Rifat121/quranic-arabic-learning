import { openNodeDriver } from '../../test-utils/nodeSqliteDriver';
import { writeContentDb } from '../contentDb';
import { listSurahs, getAyahPrefixWords, getAyahAlignment, findRootOccurrences, getAyat, listTranslations, getTranslationAyat, getRootsForAyah, getContentSources, contentCounts } from '../contentRepo';
import { SOURCES } from '../sources';
import type { ContentData } from '../build';

// FIXTURE DATA ONLY: placeholder strings, not Quranic text.
const odd = '  FIX  spaced\u200f|pipe ';
const data: ContentData = {
  sources: {
    quranText: { id: 'tanzil-uthmani', headerLines: ['# fixture arabic header'], sha256: 'aa' },
    morphology: { id: 'qac-morphology-0.4', headerLines: ['# fixture corpus header'], sha256: 'bb' },
    surahNames: { id: 'surah-names-ar', sha256: 'ee' },
    surahMeta: { id: 'surah-info-quranjson', sha256: 'ff' },
  },
  surahs: [{ surah: 1, name: 'NAME-1', place: 'Mecca', count: 2 }, { surah: 2, name: 'NAME-2', place: 'Medina', count: 1 }],
  ayahWords: [
    { surah: 1, ayah: 1, textWords: 3, corpusWords: 3, aligned: true, prefixWords: 0 },
    { surah: 1, ayah: 2, textWords: 2, corpusWords: 3, aligned: false, prefixWords: 0 },
    { surah: 2, ayah: 1, textWords: 1, corpusWords: 1, aligned: true, prefixWords: 4 },
  ],
  quran: [
    { surah: 1, ayah: 1, text: odd },
    { surah: 1, ayah: 2, text: 'AR-1-2' },
    { surah: 2, ayah: 1, text: 'AR-2-1' },
  ],
  translations: [
    { id: 'quranenc-bengali-zakaria', label: 'Zakaria', language: 'bn', kind: 'translation', headerLines: ['# fixture z'], sha256: 'cc', rows: [
      { surah: 1, ayah: 1, text: 'Z-1-1', footnotes: 'FN-1-1' }, { surah: 1, ayah: 2, text: 'Z-1-2', footnotes: '' }, { surah: 2, ayah: 1, text: 'Z-2-1', footnotes: '' } ] },
    { id: 'tanzil-bn-bengali', label: 'Khan', language: 'bn', kind: 'translation', headerLines: [], sha256: 'dd', rows: [
      { surah: 1, ayah: 1, text: 'K-1-1' }, { surah: 1, ayah: 2, text: 'K-1-2' }, { surah: 2, ayah: 1, text: 'K-2-1' } ] },
  ],
  wordRoots: [
    { chapter: 1, verse: 1, word: 3, rootRaw: 'ktb', root: 'ROOT-AR-KTB' },
    { chapter: 1, verse: 1, word: 1, rootRaw: 'Sdr', root: 'ROOT-AR-SDR' },
    { chapter: 1, verse: 2, word: 2, rootRaw: 'zzz', root: null },
  ],
};

async function open() {
  const db = openNodeDriver(':memory:');
  await writeContentDb(db, data, SOURCES, { builtAt: '2026-11-27T00:00:00.000Z' });
  return db;
}

describe('content database', () => {
  test('surahs list with ayah counts', async () => {
    expect(await listSurahs(await open())).toEqual([{ surah: 1, ayat: 2, name: 'NAME-1', place: 'Mecca' }, { surah: 2, ayat: 1, name: 'NAME-2', place: 'Medina' }]);
  });
  test('Arabic text round-trips byte for byte (spaces, direction mark, pipe)', async () => {
    const rows = await getAyat(await open(), 1);
    expect(rows[0].text).toBe(odd);
    expect(rows.map((r) => r.ayah)).toEqual([1, 2]);
  });
  test('translations are listed and fetched per surah, with footnotes where present', async () => {
    const db = await open();
    expect((await listTranslations(db)).map((t) => t.id).sort()).toEqual(['quranenc-bengali-zakaria', 'tanzil-bn-bengali']);
    expect(await getTranslationAyat(db, 'quranenc-bengali-zakaria', 1)).toEqual([
      { ayah: 1, text: 'Z-1-1', footnotes: 'FN-1-1' }, { ayah: 2, text: 'Z-1-2', footnotes: '' } ]);
    expect((await getTranslationAyat(db, 'tanzil-bn-bengali', 2))[0].text).toBe('K-2-1');
  });
  test('only sources actually present are stored, with terms and header lines preserved', async () => {
    const s = await getContentSources(await open());
    expect(s.map((x) => x.id).sort()).toEqual(['qac-morphology-0.4', 'quranenc-bengali-zakaria', 'surah-info-quranjson', 'surah-names-ar', 'tanzil-bn-bengali', 'tanzil-uthmani']);
    const arabic = s.find((x) => x.id === 'tanzil-uthmani')!;
    expect(arabic.headerLines).toEqual(['# fixture arabic header']);
    expect(arabic.terms.length).toBeGreaterThan(0);
    expect(arabic.sha256).toBe('aa');
  });
  test('ayah alignment flags per surah', async () => {
    expect(await getAyahAlignment(await open(), 1)).toEqual({ 1: true, 2: false });
  });
  test('prefix word counts per surah', async () => {
    const db = await open();
    expect(await getAyahPrefixWords(db, 2)).toEqual({ 1: 4 });
    expect(await getAyahPrefixWords(db, 1)).toEqual({});
  });
  test('counts for verification', async () => {
    expect(await contentCounts(await open())).toEqual({
      ayat: 3, words: 0, wordsWithRoot: 0, translations: { 'quranenc-bengali-zakaria': 3, 'tanzil-bn-bengali': 3 } });
  });
  test('writing twice into the same database fails loudly instead of duplicating', async () => {
    const db = await open();
    await expect(writeContentDb(db, data, SOURCES, { builtAt: 'x' })).rejects.toThrow();
  });
});

import { listRoots, getRootInfo, getRootMeanings, getRootForms, rootCoverage, getMeaningPool, listAllRoots } from '../contentRepo';

describe('root tables', () => {
  const rd: ContentData = {
    ...data,
    words: [
      { surah: 1, ayah: 1, word: 1, arabic: 'AW1', bn: 'M1', en: 'E1', root: 'R1', rootV04: 'R1' },
      { surah: 1, ayah: 1, word: 2, arabic: 'AW2', bn: 'M2', en: 'E2', root: 'R1', rootV04: null },
      { surah: 1, ayah: 2, word: 1, arabic: 'AW3', bn: 'M1', en: 'E3', root: 'R1', rootV04: 'R1' },
      { surah: 2, ayah: 1, word: 1, arabic: 'AW4', bn: 'M4', en: 'E4', root: 'R2', rootV04: 'R2' },
      { surah: 2, ayah: 1, word: 2, arabic: 'AW5', bn: 'M5', en: 'E5', root: null, rootV04: null },
    ],
    rootStats: [{ root: 'R1', occurrences: 3, rank: 1 }, { root: 'R2', occurrences: 1, rank: 2 }],
    sources: { ...data.sources, wbw: { id: 'wbw-bangla', sha256: 'w' }, forkRoots: { id: 'qac-fork-roots', sha256: 'f' } },
  };
  async function openRoots() {
    const db = openNodeDriver(':memory:');
    await writeContentDb(db, rd, SOURCES, { builtAt: 'x' });
    return db;
  }
  test('roots of one ayah in word order; words without a root are left out', async () => {
    const db = await openRoots();
    expect(await getRootsForAyah(db, 1, 1)).toEqual([{ word: 1, root: 'R1' }, { word: 2, root: 'R1' }]);
    expect(await getRootsForAyah(db, 2, 1)).toEqual([{ word: 1, root: 'R2' }]);
    expect(await getRootsForAyah(db, 3, 1)).toEqual([]);
  });
  test('find a root: total and locations in order', async () => {
    const db = await openRoots();
    expect(await findRootOccurrences(db, 'R1')).toEqual({ total: 3, rows: [{ surah: 1, ayah: 1, word: 1 }, { surah: 1, ayah: 1, word: 2 }, { surah: 1, ayah: 2, word: 1 }] });
    expect(await findRootOccurrences(db, 'NOPE')).toEqual({ total: 0, rows: [] });
  });
  test('the words table keeps only locations and roots (no stored Arabic, Bangla or English text), and the old roots table is gone', async () => {
    const db = await openRoots();
    const cols = (await db.all<{ name: string }>("SELECT name FROM pragma_table_info('words')")).map((c) => c.name);
    expect(cols).toEqual(['surah', 'ayah', 'word', 'root']);
    expect(await db.all("SELECT name FROM sqlite_master WHERE name = 'word_roots'")).toEqual([]);
  });
  test('roots listed by rank with paging', async () => {
    const db = await openRoots();
    expect(await listRoots(db, 0, 1)).toEqual([{ root: 'R1', occurrences: 3, rank: 1 }]);
    expect((await listRoots(db, 1, 5)).map((r) => r.root)).toEqual(['R2']);
  });
  test('root info and Bangla renderings by frequency', async () => {
    const db = await openRoots();
    expect(await getRootInfo(db, 'R1')).toEqual({ root: 'R1', occurrences: 3, rank: 1 });
    expect(await getRootInfo(db, 'NOPE')).toBeNull();
    expect(await getRootMeanings(db, 'R1', 5)).toEqual([{ bn: 'M1', count: 2 }, { bn: 'M2', count: 1 }]);
  });
  test('forms used only with this root, most frequent first', async () => {
    const db = openNodeDriver(':memory:');
    const more = { ...rd, words: [
      ...rd.words!,
      { surah: 3, ayah: 1, word: 1, arabic: 'AW1', bn: 'M1', en: 'E', root: 'R1', rootV04: null },
      { surah: 3, ayah: 1, word: 2, arabic: 'SHARED', bn: 'M', en: 'E', root: 'R1', rootV04: null },
      { surah: 3, ayah: 1, word: 3, arabic: 'SHARED', bn: 'M', en: 'E', root: 'R2', rootV04: null },
      { surah: 3, ayah: 1, word: 4, arabic: 'NOROOT', bn: 'M', en: 'E', root: 'R1', rootV04: null },
      { surah: 3, ayah: 1, word: 5, arabic: 'NOROOT', bn: 'M', en: 'E', root: null, rootV04: null },
    ] };
    await writeContentDb(db, more, SOURCES, { builtAt: 'x' });
    expect(await getRootForms(db, 'R1', 5)).toEqual([
      { arabic: 'AW1', count: 2, exampleBn: 'M1', exampleRef: '1:1' },
      { arabic: 'AW2', count: 1, exampleBn: 'M2', exampleRef: '1:1' },
      { arabic: 'AW3', count: 1, exampleBn: 'M1', exampleRef: '1:2' },
    ]);
  });
  test('the two new sources are stored with their licence entries', async () => {
    const s = await getContentSources(await openRoots());
    expect(s.map((x) => x.id)).toEqual(expect.arrayContaining(['wbw-bangla', 'qac-fork-roots']));
  });
});
