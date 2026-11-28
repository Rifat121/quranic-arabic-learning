import { openNodeDriver } from '../../test-utils/nodeSqliteDriver';
import { loadWbwWords, validateWbw, type WbwWord } from '../wbw';
import { parseForkMorphology, forkWordRoots, forkWordCounts } from '../forkMorph';
import { normalizeHamza, compareRoots } from '../crosscheck';
import { rootStats, coverage } from '../rootStats';
import { topMeanings } from '../meanings';

// FIXTURES: placeholder strings for meanings; Arabic letters only as single-letter roots.
describe('loadWbwWords / validateWbw', () => {
  async function db() {
    const d = openNodeDriver(':memory:');
    await d.exec('CREATE TABLE bywords (_id INT, surah_id INT, verse_id INT, words_id INT, words_ar TEXT, translate_bn TEXT, translate_en TEXT, translate_indo TEXT)');
    await d.run("INSERT INTO bywords VALUES (2,1,1,2,'AR2','BN2','EN2','x'), (1,1,1,1,'AR1','BN1','EN1','x'), (3,1,2,1,'AR3','BN3','EN3','x')");
    return d;
  }
  test('reads words ordered by surah, ayah, word', async () => {
    const w = await loadWbwWords(await db());
    expect(w).toEqual([
      { surah: 1, ayah: 1, word: 1, arabic: 'AR1', bn: 'BN1', en: 'EN1' },
      { surah: 1, ayah: 1, word: 2, arabic: 'AR2', bn: 'BN2', en: 'EN2' },
      { surah: 1, ayah: 2, word: 1, arabic: 'AR3', bn: 'BN3', en: 'EN3' },
    ]);
  });
  test('valid data has no problems', async () => {
    expect(validateWbw(await loadWbwWords(await db()))).toEqual([]);
  });
  test('reports duplicates, gaps and empty meanings', () => {
    const w: WbwWord[] = [
      { surah: 1, ayah: 1, word: 1, arabic: 'a', bn: 'x', en: 'y' },
      { surah: 1, ayah: 1, word: 1, arabic: 'a', bn: 'x', en: 'y' },
      { surah: 1, ayah: 2, word: 2, arabic: 'a', bn: ' ', en: 'y' },
    ];
    const e = validateWbw(w);
    expect(e).toContain('Duplicate word 1:1:1.');
    expect(e).toContain('Ayah 1:2: word numbers are not 1..n (expected 1 but found 2).');
    expect(e).toContain('Empty Bangla meaning at 1:2:2.');
  });
});

describe('fork morphology', () => {
  const text = ['1:1:1:1\tF1\tP\tP|PREF|LEM:L1', '1:1:1:2\tF2\tN\tROOT:\u0633|LEM:L2|M', '1:1:2:1\tF3\tN\tPN|ROOT:\u0623\u0644|LEM:L3', '1:2:1:1\tF4\tP\tP|LEM:L4'].join('\n');
  test('parses rows and picks the first root per word', () => {
    const rows = parseForkMorphology(text);
    expect(rows).toHaveLength(4);
    expect(forkWordRoots(rows)).toEqual([
      { surah: 1, ayah: 1, word: 1, root: '\u0633' },
      { surah: 1, ayah: 1, word: 2, root: '\u0623\u0644' },
    ]);
  });
  test('word counts per ayah', () => {
    expect(forkWordCounts(parseForkMorphology(text))).toEqual(new Map([['1:1', 2], ['1:2', 1]]));
  });
  test('bad line throws with line number', () => {
    expect(() => parseForkMorphology('1:1:1:1\tonly')).toThrow('Line 1');
  });
});

describe('crosscheck', () => {
  test('hamza forms are treated alike', () => {
    expect(normalizeHamza('\u0623\u0645\u0631')).toBe(normalizeHamza('\u0627\u0645\u0631'));
  });
  test('compareRoots counts exact, hamza-only, different, and one-sided', () => {
    const a = [
      { surah: 1, ayah: 1, word: 1, root: '\u0643\u062A\u0628' },
      { surah: 1, ayah: 1, word: 2, root: '\u0627\u0645\u0631' },
      { surah: 1, ayah: 1, word: 3, root: '\u0646\u0648\u0633' },
      { surah: 1, ayah: 1, word: 4, root: '\u0633' },
    ];
    const b = [
      { surah: 1, ayah: 1, word: 1, root: '\u0643\u062A\u0628' },
      { surah: 1, ayah: 1, word: 2, root: '\u0623\u0645\u0631' },
      { surah: 1, ayah: 1, word: 3, root: '\u0623\u0646\u0633' },
      { surah: 1, ayah: 1, word: 5, root: '\u0633' },
    ];
    expect(compareRoots(a, b)).toMatchObject({ compared: 3, exact: 1, hamzaOnly: 1, different: 1, onlyInFirst: 1, onlyInSecond: 1 });
    expect(compareRoots(a, b).samples).toEqual([{ surah: 1, ayah: 1, word: 3, first: '\u0646\u0648\u0633', second: '\u0623\u0646\u0633' }]);
  });
});

describe('rootStats / coverage', () => {
  const words = [{ root: 'a' }, { root: 'b' }, { root: 'a' }, { root: null }, { root: 'c' }, { root: 'b' }, { root: 'a' }];
  test('sorted by occurrences then root, with rank', () => {
    expect(rootStats(words)).toEqual([{ root: 'a', occurrences: 3, rank: 1 }, { root: 'b', occurrences: 2, rank: 2 }, { root: 'c', occurrences: 1, rank: 3 }]);
  });
  test('coverage of the top N roots', () => {
    expect(coverage(rootStats(words), 2)).toEqual({ covered: 5, total: 6 });
  });
});

describe('topMeanings', () => {
  const words = [
    { root: 'a', bn: ' m1 ' }, { root: 'a', bn: 'm2' }, { root: 'a', bn: 'm1' }, { root: 'b', bn: 'm9' }, { root: 'a', bn: 'm2' }, { root: 'a', bn: 'm1' },
  ];
  test('most frequent Bangla renderings for one root, trimmed, ties by text', () => {
    expect(topMeanings(words, 'a', 2)).toEqual([{ bn: 'm1', count: 3 }, { bn: 'm2', count: 2 }]);
  });
  test('unknown root gives empty list', () => {
    expect(topMeanings(words, 'zzz', 3)).toEqual([]);
  });
});
