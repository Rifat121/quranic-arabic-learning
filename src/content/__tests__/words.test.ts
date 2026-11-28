import { normalizeRootInput, wordsWithRoots } from '../words';

describe('normalizeRootInput', () => {
  test('keeps Arabic letters only (drops marks, tatweel, spaces)', () => {
    expect(normalizeRootInput('\u0643\u064E\u062A\u064E\u0628')).toBe('\u0643\u062A\u0628');
    expect(normalizeRootInput(' \u0643 \u062A \u0628 ')).toBe('\u0643\u062A\u0628');
    expect(normalizeRootInput('\u0643\u0640\u062A\u0628')).toBe('\u0643\u062A\u0628');
  });
  test('non-Arabic input gives an empty string', () => {
    expect(normalizeRootInput('abc 123')).toBe('');
  });
});

describe('wordsWithRoots', () => {
  const roots = [{ word: 2, root: 'R2', rootRaw: 'r2' }, { word: 3, root: null, rootRaw: 'r3' }];
  test('aligned ayah: words numbered from 1 with their roots', () => {
    // single Arabic letters as typography fixtures (not words)
    expect(wordsWithRoots('\u0628 \u062A  \u062B', roots, true)).toEqual([
      { index: 1, text: '\u0628', root: null }, { index: 2, text: '\u062A', root: 'R2' }, { index: 3, text: '\u062B', root: null } ]);
  });
  test('not aligned: returns null so the caller falls back to a plain list', () => {
    expect(wordsWithRoots('\u0628 \u062A', roots, false)).toBeNull();
  });
});

import { tokenizeAyah, countWords } from '../words';

describe('tokenizeAyah (mark-only tokens are not words)', () => {
  const B = '\u0628'; // a single letter (typography fixture, not a word)
  const MARK = '\u06D6'; // a single Quranic pause sign
  test('a separate pause sign is attached to the previous word, not counted', () => {
    expect(tokenizeAyah(`${B}${B} ${MARK} ${B}`)).toEqual([`${B}${B} ${MARK}`, B]);
    expect(countWords(`${B}${B} ${MARK} ${B}`)).toBe(2);
  });
  test('words without separate signs are unchanged', () => {
    expect(tokenizeAyah(`${B} ${B}${B}`)).toEqual([B, `${B}${B}`]);
  });
  test('a leading mark-only token attaches to the next word', () => {
    expect(tokenizeAyah(`${MARK} ${B}`)).toEqual([`${MARK} ${B}`]);
  });
  test('extra spaces are ignored', () => {
    expect(countWords(`  ${B}   ${B}  `)).toBe(2);
  });
  test('wordsWithRoots uses the same tokens, so a pause sign does not shift word numbers', () => {
    const r = wordsWithRoots(`${B} ${MARK} ${B}${B}`, [{ word: 2, root: 'R' }], true)!;
    expect(r.map((w) => w.index)).toEqual([1, 2]);
    expect(r[1].root).toBe('R');
  });
});


describe('wordsWithRoots with a Bismillah prefix', () => {
  const L = ['\u0628', '\u062A', '\u062B', '\u062C'];
  test('prefix words get index 0 and no root; the rest are numbered from 1', () => {
    const r = wordsWithRoots(L.join(' '), [{ word: 1, root: 'R1' }, { word: 2, root: 'R2' }], true, 2)!;
    expect(r.map((w) => w.index)).toEqual([0, 0, 1, 2]);
    expect(r.map((w) => w.root)).toEqual([null, null, 'R1', 'R2']);
  });
});
