import { normalizeLetters, rootSimilarity, fitsWord, pickSimilarRoots, diceSimilarity, pickSimilarMeanings } from '../similarity';
import { seededRng } from '../lessons';

const KTB = '\u0643\u062A\u0628', KTM = '\u0643\u062A\u0645', BTK = '\u0628\u062A\u0643', FAL = '\u0641\u0639\u0644', NJM = '\u0646\u062C\u0645', HMD = '\u062D\u0645\u062F';
const YKTBWN = '\u064A\u064E\u0643\u0652\u062A\u064F\u0628\u064F\u0648\u0646\u064E'; // a form with marks (typography fixture)

describe('letters and similarity', () => {
  test('normalizeLetters drops marks and treats hamza carriers and alif alike', () => {
    expect(normalizeLetters('\u0623\u064E\u0645\u0646')).toBe(normalizeLetters('\u0627\u0645\u0646'));
    expect(normalizeLetters(YKTBWN)).toBe('\u064A\u0643\u062A\u0628\u0648\u0646');
  });
  test('more shared letters and positions score higher; unrelated scores lowest', () => {
    expect(rootSimilarity(KTB, KTM)).toBeGreaterThan(rootSimilarity(KTB, FAL));
    expect(rootSimilarity(KTB, BTK)).toBeGreaterThan(rootSimilarity(KTB, FAL));
  });
  test('fitsWord: root letters appear in order inside the word', () => {
    expect(fitsWord(KTB, YKTBWN)).toBe(true);
    expect(fitsWord(FAL, YKTBWN)).toBe(false);
  });
});

describe('pickSimilarRoots', () => {
  const all = [KTB, KTM, BTK, FAL, NJM, HMD];
  test('prefers lookalike roots over unrelated ones and never returns the answer', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const r = pickSimilarRoots(KTB, YKTBWN, all, 2, seed ? seededRng(seed) : Math.random);
      expect(r).toHaveLength(2);
      expect(r).not.toContain(KTB);
      expect(r.sort()).toEqual([KTM, BTK].sort());
    }
  });
  test('a candidate that looks identical after normalising is excluded', () => {
    const r = pickSimilarRoots('\u0623\u0645\u0646', '', ['\u0627\u0645\u0646', KTB, FAL, NJM, HMD], 3, seededRng(1));
    expect(r).not.toContain('\u0627\u0645\u0646');
  });
  test('fewer candidates than requested returns what exists', () => {
    expect(pickSimilarRoots(KTB, '', [KTB, FAL], 3, seededRng(1))).toEqual([FAL]);
  });
});

describe('meaning lookalikes', () => {
  test('dice similarity: identical 1, unrelated 0', () => {
    expect(diceSimilarity('apple pie', 'apple pie')).toBe(1);
    expect(diceSimilarity('apple', 'zzzzz')).toBe(0);
    expect(diceSimilarity('apple pie', 'apple tree')).toBeGreaterThan(diceSimilarity('apple pie', 'banana'));
  });
  test('picks similar strings, skips used ones and near-duplicates', () => {
    const pool = ['apple tree', 'apple pie', 'apple tart', 'zzz qqq', 'xyz abc', 'apple tree.'];
    const picked = pickSimilarMeanings('apple fruit', pool, new Set(['apple tree']), 2, seededRng(1));
    expect(picked).toHaveLength(2);
    for (const p of picked) expect(['apple pie', 'apple tart', 'apple tree.']).toContain(p);
    expect(picked).not.toContain('apple tree');
  });
  test('fills up from the rest when there are too few similar ones', () => {
    const picked = pickSimilarMeanings('aaaa', ['bbbb', 'cccc', 'dddd'], new Set(), 3, seededRng(1));
    expect(picked.sort()).toEqual(['bbbb', 'cccc', 'dddd']);
  });
});
