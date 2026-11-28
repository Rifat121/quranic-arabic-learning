import { parseTanzilFile, validateQuranRows, compareAlignment, DEFAULT_EXPECTED } from './tanzil';
import { parseCorpusMorphology, wordRoots, type WordRoot } from './corpus';
import { countWords } from './words';
import { validateWbw, type WbwWord } from './wbw';
import { parseForkMorphology, forkWordRoots, forkWordCounts } from './forkMorph';
import { compareRoots } from './crosscheck';
import { rootStats, coverage, type RootStat } from './rootStats';
import { parseSurahNames, parseSurahMeta, mergeSurahInfo, validateSurahCounts, type SurahInfo } from './surahInfo';
import type { AyahRow, ParsedTranslation } from './types';

export type AyahWords = { surah: number; ayah: number; textWords: number; corpusWords: number; aligned: boolean; prefixWords: number };
export type JoinedWord = WbwWord & { root: string | null; rootV04: string | null };
export type RootDataInput = { wbwWords: WbwWord[]; wbwSha256: string; forkText: string; forkSha256: string };
export type JsonInput = { id: string; json: unknown; sha256: string };

export type RawInput = { id: string; text: string; sha256: string };

export type ContentData = {
  sources: {
    quranText: { id: string; headerLines: string[]; sha256: string };
    morphology: { id: string; headerLines: string[]; sha256: string } | null;
    surahNames?: { id: string; sha256: string };
    surahMeta?: { id: string; sha256: string };
    wbw?: { id: string; sha256: string };
    forkRoots?: { id: string; sha256: string };
  };
  words?: JoinedWord[];
  rootStats?: RootStat[];
  surahs?: SurahInfo[];
  ayahWords?: AyahWords[];
  quran: AyahRow[];
  translations: ParsedTranslation[];
  wordRoots: WordRoot[];
};

export type BuildReport = {
  ok: boolean;
  errors: string[];
  warnings: string[];
  counts: { ayat: number; translations: Record<string, number>; morphologyRows: number; wordRoots: number };
  alignment: { checked: number; aligned: number; mismatched: number; samples: string[] };
  rootData?: {
    wbwWords: number;
    forkWordsWithRoot: number;
    distinctRoots: number;
    top100Coverage: { covered: number; total: number };
    wordCountMismatchAyat: string[];
    v04VsFork: ReturnType<typeof compareRoots> | null;
  };
};

export function buildContent(
  input: { quranText: RawInput; translations: ParsedTranslation[]; morphology?: RawInput; surahNames?: JsonInput; surahMeta?: JsonInput; rootData?: RootDataInput },
  opts: { expected?: { surahs: number; totalAyat: number } } = {},
): { data: ContentData; report: BuildReport } {
  const errors: string[] = [];
  const warnings: string[] = [];
  let quran: AyahRow[] = [];
  let quranHeader: string[] = [];

  try {
    const parsed = parseTanzilFile(input.quranText.text);
    quran = parsed.rows;
    quranHeader = parsed.headerLines;
    errors.push(...validateQuranRows(quran, opts.expected ?? DEFAULT_EXPECTED));
  } catch (e) {
    errors.push(`[arabic] ${(e as Error).message}`);
  }

  const goodTranslations: ParsedTranslation[] = [];
  const translationCounts: Record<string, number> = {};
  if (quran.length > 0) {
    for (const t of input.translations) {
      const cmp = compareAlignment(quran, t.rows);
      errors.push(...cmp.errors.map((m) => `[${t.id}] ${m}`));
      warnings.push(...cmp.warnings.map((m) => `[${t.id}] ${m}`));
      if (cmp.errors.length === 0) {
        goodTranslations.push(t);
        translationCounts[t.id] = t.rows.length;
      }
    }
  }

  let surahs: SurahInfo[] | undefined;
  if (input.surahNames && input.surahMeta) {
    try {
      surahs = mergeSurahInfo(parseSurahNames(input.surahNames.json), parseSurahMeta(input.surahMeta.json));
      const perSurah = new Map<number, number>();
      for (const a of quran) perSurah.set(a.surah, (perSurah.get(a.surah) ?? 0) + 1);
      if (quran.length > 0) errors.push(...validateSurahCounts(surahs, perSurah));
    } catch (e) {
      errors.push(`[surah-info] ${(e as Error).message}`);
      surahs = undefined;
    }
  }

  let morphHeader: string[] = [];
  let ayahWords: AyahWords[] = [];
  const alignment = { checked: 0, aligned: 0, mismatched: 0, samples: [] as string[] };
  let roots: WordRoot[] = [];
  let morphRows = 0;
  if (input.morphology) {
    try {
      const m = parseCorpusMorphology(input.morphology.text);
      morphHeader = m.headerLines;
      morphRows = m.rows.length;
      roots = wordRoots(m.rows);
      const corpusWords = new Map<string, number>();
      for (const r of m.rows) {
        const k = `${r.chapter}:${r.verse}`;
        corpusWords.set(k, Math.max(corpusWords.get(k) ?? 0, r.word));
      }
      // The Arabic file starts verse 1 of most surahs with the Bismillah; the corpus counts it separately.
      // Its text is taken from the file's own 1:1, so nothing is assumed.
      const basmala = quran.find((a) => a.surah === 1 && a.ayah === 1)?.text ?? '';
      const basmalaWords = basmala ? countWords(basmala) : 0;
      for (const a of quran) {
        const hasPrefix = basmala !== '' && a.ayah === 1 && a.surah !== 1 && a.text.startsWith(`${basmala} `);
        const prefixWords = hasPrefix ? basmalaWords : 0;
        const textWords = countWords(a.text) - prefixWords;
        const cw = corpusWords.get(`${a.surah}:${a.ayah}`) ?? 0;
        const aligned = textWords === cw;
        ayahWords.push({ surah: a.surah, ayah: a.ayah, textWords, corpusWords: cw, aligned, prefixWords });
        alignment.checked += 1;
        if (aligned) alignment.aligned += 1;
        else {
          alignment.mismatched += 1;
          if (alignment.samples.length < 10) alignment.samples.push(`${a.surah}:${a.ayah} text=${textWords} corpus=${cw}`);
        }
      }
      const unconverted = roots.filter((r) => r.root === null).length;
      if (unconverted > 0) warnings.push(`[corpus] ${unconverted} roots could not be converted to Arabic and are kept raw only.`);
    } catch (e) {
      errors.push(`[corpus] ${(e as Error).message}`);
    }
  }

  let joinedWords: JoinedWord[] | undefined;
  let stats: RootStat[] | undefined;
  let rootReport: BuildReport['rootData'];
  if (input.rootData) {
    try {
      errors.push(...validateWbw(input.rootData.wbwWords).map((m) => `[wbw] ${m}`));
      const forkRows = parseForkMorphology(input.rootData.forkText);
      const forkRoots = forkWordRoots(forkRows);
      const forkCounts = forkWordCounts(forkRows);
      const wbwCounts = new Map<string, number>();
      for (const w of input.rootData.wbwWords) {
        const k = `${w.surah}:${w.ayah}`;
        wbwCounts.set(k, Math.max(wbwCounts.get(k) ?? 0, w.word));
      }
      const mismatched = [...wbwCounts.keys()].filter((k) => wbwCounts.get(k) !== forkCounts.get(k));
      const skip = new Set(mismatched);
      const forkMap = new Map(forkRoots.map((r) => [`${r.surah}:${r.ayah}:${r.word}`, r.root]));
      const v04Map = new Map(roots.filter((r) => r.root !== null).map((r) => [`${r.chapter}:${r.verse}:${r.word}`, r.root as string]));
      joinedWords = input.rootData.wbwWords.map((w) => {
        const loc = `${w.surah}:${w.ayah}:${w.word}`;
        const ok = !skip.has(`${w.surah}:${w.ayah}`);
        return { ...w, root: ok ? forkMap.get(loc) ?? null : null, rootV04: ok ? v04Map.get(loc) ?? null : null };
      });
      stats = rootStats(joinedWords);
      rootReport = {
        wbwWords: input.rootData.wbwWords.length,
        forkWordsWithRoot: forkRoots.length,
        distinctRoots: stats.length,
        top100Coverage: coverage(stats, 100),
        wordCountMismatchAyat: mismatched.map((k) => `${k} wbw=${wbwCounts.get(k)} fork=${forkCounts.get(k) ?? 0}`),
        v04VsFork: input.morphology
          ? compareRoots(roots.filter((r) => r.root !== null).map((r) => ({ surah: r.chapter, ayah: r.verse, word: r.word, root: r.root as string })), forkRoots)
          : null,
      };
    } catch (e) {
      errors.push(`[root-data] ${(e as Error).message}`);
    }
  }

  return {
    data: {
      sources: {
        quranText: { id: input.quranText.id, headerLines: quranHeader, sha256: input.quranText.sha256 },
        morphology: input.morphology ? { id: input.morphology.id, headerLines: morphHeader, sha256: input.morphology.sha256 } : null,
        ...(joinedWords && input.rootData ? { wbw: { id: 'wbw-bangla', sha256: input.rootData.wbwSha256 }, forkRoots: { id: 'qac-fork-roots', sha256: input.rootData.forkSha256 } } : {}),
        ...(surahs && input.surahNames && input.surahMeta
          ? { surahNames: { id: input.surahNames.id, sha256: input.surahNames.sha256 }, surahMeta: { id: input.surahMeta.id, sha256: input.surahMeta.sha256 } }
          : {}),
      },
      ...(surahs ? { surahs } : {}),
      ...(input.morphology ? { ayahWords } : {}),
      ...(joinedWords ? { words: joinedWords, rootStats: stats } : {}),
      quran,
      translations: goodTranslations,
      wordRoots: roots,
    },
    report: { ok: errors.length === 0, errors, warnings, counts: { ayat: quran.length, translations: translationCounts, morphologyRows: morphRows, wordRoots: roots.length }, alignment, ...(rootReport ? { rootData: rootReport } : {}) },
  };
}
