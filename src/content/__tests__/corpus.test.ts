import { parseCorpusMorphology, featureValue, buckwalterToArabic, wordRoots } from '../corpus';

// FIXTURE LINES: structure copied from the documented file layout; values are placeholders.
const sample = [
  '# Quranic Arabic Corpus (Version 0.4)',
  '# License: GNU General Public License',
  'LOCATION\tFORM\tTAG\tFEATURES',
  '(1:1:1:1)\tFIXFORM1\tP\tPREFIX|bi+',
  '(1:1:1:2)\tFIXFORM2\tN\tSTEM|POS:N|LEM:fixlem|ROOT:ktb|M|GEN',
  '(1:1:2:1)\tFIXFORM3\tPN\tSTEM|POS:PN|LEM:fixlem2',
].join('\n');

describe('parseCorpusMorphology', () => {
  test('parses location, form, tag, features; keeps header comments; skips column-title line', () => {
    const r = parseCorpusMorphology(sample);
    expect(r.headerLines).toEqual(['# Quranic Arabic Corpus (Version 0.4)', '# License: GNU General Public License']);
    expect(r.rows).toHaveLength(3);
    expect(r.rows[1]).toEqual({ chapter: 1, verse: 1, word: 1, part: 2, form: 'FIXFORM2', tag: 'N', features: 'STEM|POS:N|LEM:fixlem|ROOT:ktb|M|GEN' });
  });
  test('bad line throws with line number', () => {
    expect(() => parseCorpusMorphology('(1:1:1:1)\tonly-two-columns')).toThrow('Line 1');
  });
});

describe('featureValue', () => {
  test('returns the value of a KEY: feature', () => {
    expect(featureValue('STEM|POS:N|LEM:fixlem|ROOT:ktb|M', 'ROOT')).toBe('ktb');
    expect(featureValue('STEM|POS:N|LEM:fixlem|ROOT:ktb|M', 'LEM')).toBe('fixlem');
  });
  test('returns null when absent', () => {
    expect(featureValue('PREFIX|bi+', 'ROOT')).toBeNull();
  });
});

describe('buckwalterToArabic', () => {
  test('converts the documented root example ktb', () => {
    expect(buckwalterToArabic('ktb')).toBe('\u0643\u062A\u0628');
  });
  test('converts the root from the published sample line (Sdr)', () => {
    expect(buckwalterToArabic('Sdr')).toBe('\u0635\u062F\u0631');
  });
  test('unknown character returns null instead of guessing', () => {
    expect(buckwalterToArabic('kt#')).toBeNull();
  });
});

describe('wordRoots', () => {
  test('maps word location to its stem root (raw and Arabic); words without root are omitted', () => {
    const r = parseCorpusMorphology(sample);
    expect(wordRoots(r.rows)).toEqual([{ chapter: 1, verse: 1, word: 1, rootRaw: 'ktb', root: '\u0643\u062A\u0628' }]);
  });
});
