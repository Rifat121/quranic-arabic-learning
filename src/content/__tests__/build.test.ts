import { buildContent } from '../build';

const arabic = '# arabic header\n1|1|AR-1\n1|2|AR-2\n';
const trans = (id: string, n: number) => ({ id, label: id, language: 'bn', kind: 'translation' as const, headerLines: ['# h'], rows: [{ surah: 1, ayah: 1, text: `${id}-1` }, { surah: 1, ayah: 2, text: `${id}-2` }].slice(0, n) });
const morph = '# m header\n(1:1:1:1)\tF\tN\tSTEM|POS:N|ROOT:ktb\n';
const opts = { expected: { surahs: 1, totalAyat: 2 } };

describe('buildContent', () => {
  test('good inputs: ok, counts, sources keep header lines, roots included', () => {
    const r = buildContent({ quranText: { id: 'tanzil-uthmani', text: arabic, sha256: 'aa' }, translations: [trans('t1', 2), trans('t2', 2)], morphology: { id: 'qac', text: morph, sha256: 'bb' } }, opts);
    expect(r.report.ok).toBe(true);
    expect(r.report.counts).toEqual({ ayat: 2, translations: { t1: 2, t2: 2 }, morphologyRows: 1, wordRoots: 1 });
    expect(r.data.sources.quranText.headerLines).toEqual(['# arabic header']);
    expect(r.data.sources.quranText.sha256).toBe('aa');
    expect(r.data.wordRoots[0].rootRaw).toBe('ktb');
  });
  test('translation missing an ayah: not ok, error names the translation', () => {
    const r = buildContent({ quranText: { id: 'x', text: arabic, sha256: 'a' }, translations: [trans('t1', 1)] }, opts);
    expect(r.report.ok).toBe(false);
    expect(r.report.errors).toContain('[t1] Missing in translation: 1:2');
  });
  test('one bad translation does not hide a good one (redundancy kept)', () => {
    const r = buildContent({ quranText: { id: 'x', text: arabic, sha256: 'a' }, translations: [trans('t1', 1), trans('t2', 2)] }, opts);
    expect(r.data.translations.map((t) => t.id)).toEqual(['t2']);
    expect(r.report.errors.length).toBeGreaterThan(0);
  });
  test('morphology optional', () => {
    const r = buildContent({ quranText: { id: 'x', text: arabic, sha256: 'a' }, translations: [] }, opts);
    expect(r.report.ok).toBe(true);
    expect(r.data.wordRoots).toEqual([]);
  });
  test('bad Arabic source fails the build', () => {
    const r = buildContent({ quranText: { id: 'x', text: '1|1|AR-1\n', sha256: 'a' }, translations: [] }, opts);
    expect(r.report.ok).toBe(false);
  });
});

describe('buildContent: surah info and word alignment', () => {
  const names = [{ number: 1, name: 'N1' }];
  const meta = [{ index: '001', count: 2, place: 'Mecca' }];
  const base = { quranText: { id: 'x', text: arabic, sha256: 'a' }, translations: [] as any[], surahNames: { id: 'surah-names-ar', json: names, sha256: 's1' }, surahMeta: { id: 'surah-info-quranjson', json: meta, sha256: 's2' } };

  test('good surah info is merged into the data', () => {
    const r = buildContent(base, opts);
    expect(r.report.ok).toBe(true);
    expect(r.data.surahs).toEqual([{ surah: 1, name: 'N1', place: 'Mecca', count: 2 }]);
  });
  test('count that disagrees with the Arabic text is an error', () => {
    const r = buildContent({ ...base, surahMeta: { ...base.surahMeta, json: [{ index: '001', count: 3, place: 'Mecca' }] } }, opts);
    expect(r.report.ok).toBe(false);
    expect(r.report.errors).toContain('Surah 1: info lists 3 ayat but the Arabic text has 2.');
  });
  test('word alignment: matching word counts are aligned, others reported', () => {
    const morphMixed = '(1:1:1:1)\tF\tN\tSTEM|ROOT:ktb\n(1:2:1:1)\tF\tN\tSTEM|ROOT:ktb\n(1:2:2:1)\tF\tN\tSTEM|ROOT:ktb\n';
    const text = '1|1|\u0628\n1|2|\u062A\n'; // single letters as fixtures
    const r = buildContent({ quranText: { id: 'x', text, sha256: 'a' }, translations: [], morphology: { id: 'qac', text: morphMixed, sha256: 'b' } }, opts);
    expect(r.data.ayahWords).toEqual([
      { surah: 1, ayah: 1, textWords: 1, corpusWords: 1, aligned: true, prefixWords: 0 },
      { surah: 1, ayah: 2, textWords: 1, corpusWords: 2, aligned: false, prefixWords: 0 },
    ]);
    expect(r.report.alignment).toEqual({ checked: 2, aligned: 1, mismatched: 1, samples: ['1:2 text=1 corpus=2'] });
  });
});

describe('buildContent: root data (word meanings + corrected roots)', () => {
  const B = '\u0628', T = '\u062A';
  const wbw = [
    { surah: 1, ayah: 1, word: 1, arabic: 'A1', bn: 'M1', en: 'E1' },
    { surah: 1, ayah: 1, word: 2, arabic: 'A2', bn: 'M2', en: 'E2' },
    { surah: 1, ayah: 2, word: 1, arabic: 'A3', bn: 'M3', en: 'E3' },
  ];
  const fork = `1:1:1:1\tF\tN\tROOT:${B}|LEM:L\n1:1:2:1\tF\tN\tROOT:${T}|LEM:L\n1:2:1:1\tF\tN\tROOT:${B}|LEM:L\n`;
  const input = { quranText: { id: 'x', text: arabic, sha256: 'a' }, translations: [] as any[], rootData: { wbwWords: wbw, wbwSha256: 'w', forkText: fork, forkSha256: 'f' } };

  test('words are joined with fork roots; stats and ids are produced', () => {
    const r = buildContent(input, opts);
    expect(r.report.ok).toBe(true);
    expect(r.data.words).toEqual([
      { surah: 1, ayah: 1, word: 1, arabic: 'A1', bn: 'M1', en: 'E1', root: B, rootV04: null },
      { surah: 1, ayah: 1, word: 2, arabic: 'A2', bn: 'M2', en: 'E2', root: T, rootV04: null },
      { surah: 1, ayah: 2, word: 1, arabic: 'A3', bn: 'M3', en: 'E3', root: B, rootV04: null },
    ]);
    expect(r.data.rootStats).toEqual([{ root: B, occurrences: 2, rank: 1 }, { root: T, occurrences: 1, rank: 2 }]);
    expect(r.data.sources.wbw).toEqual({ id: 'wbw-bangla', sha256: 'w' });
    expect(r.data.sources.forkRoots).toEqual({ id: 'qac-fork-roots', sha256: 'f' });
    expect(r.report.rootData).toMatchObject({ wbwWords: 3, forkWordsWithRoot: 3, distinctRoots: 2, wordCountMismatchAyat: [] });
  });
  test('an ayah whose word count differs is not joined (no shifted roots)', () => {
    const forkShort = `1:1:1:1\tF\tN\tROOT:${B}\n1:2:1:1\tF\tN\tROOT:${B}\n`; // ayah 1:1 has 1 word in fork, 2 in wbw
    const r = buildContent({ ...input, rootData: { ...input.rootData, forkText: forkShort } }, opts);
    expect(r.data.words!.filter((w) => w.ayah === 1).map((w) => w.root)).toEqual([null, null]);
    expect(r.report.rootData!.wordCountMismatchAyat).toEqual(['1:1 wbw=2 fork=1']);
  });
  test('v0.4 roots are compared and stored next to the corrected root', () => {
    const v04 = `(1:1:1:1)\tF\tN\tSTEM|POS:N|ROOT:ktb\n(1:1:2:1)\tF\tN\tSTEM|POS:N|ROOT:ktb\n(1:2:1:1)\tF\tN\tSTEM|POS:N|ROOT:ktb\n`;
    const r = buildContent({ ...input, morphology: { id: 'qac', text: v04, sha256: 'q' } }, opts);
    expect(r.data.words![0].rootV04).toBe('\u0643\u062A\u0628');
    expect(r.report.rootData!.v04VsFork).toMatchObject({ compared: 3, different: 3 });
  });
  test('wbw problems are errors', () => {
    const bad = [{ ...wbw[0] }, { ...wbw[0] }];
    expect(buildContent({ ...input, rootData: { ...input.rootData, wbwWords: bad } }, opts).report.ok).toBe(false);
  });
});


describe('buildContent: Bismillah at the start of verse 1', () => {
  // letters as fixtures: 1:1 is four words; 2:1 is those four words plus one more
  const bism = '\u0628 \u062A \u062B \u062C';
  const text = `1|1|${bism}\n2|1|${bism} \u062D\n2|2|\u062D \u062D\n`;
  const morph = [
    '(1:1:1:1)\tF\tN\tSTEM|ROOT:b', '(1:1:2:1)\tF\tN\tSTEM|ROOT:b', '(1:1:3:1)\tF\tN\tSTEM|ROOT:b', '(1:1:4:1)\tF\tN\tSTEM|ROOT:b',
    '(2:1:1:1)\tF\tN\tSTEM|ROOT:b',
    '(2:2:1:1)\tF\tN\tSTEM|ROOT:b', '(2:2:2:1)\tF\tN\tSTEM|ROOT:b',
  ].join('\n');
  test('the prefix is excluded from the count and recorded; other ayat unchanged', () => {
    const r = buildContent({ quranText: { id: 'x', text, sha256: 'a' }, translations: [], morphology: { id: 'qac', text: morph, sha256: 'b' } }, { expected: { surahs: 2, totalAyat: 3 } });
    expect(r.data.ayahWords).toEqual([
      { surah: 1, ayah: 1, textWords: 4, corpusWords: 4, aligned: true, prefixWords: 0 },
      { surah: 2, ayah: 1, textWords: 1, corpusWords: 1, aligned: true, prefixWords: 4 },
      { surah: 2, ayah: 2, textWords: 2, corpusWords: 2, aligned: true, prefixWords: 0 },
    ]);
    expect(r.report.alignment).toMatchObject({ checked: 3, aligned: 3, mismatched: 0 });
  });
});
