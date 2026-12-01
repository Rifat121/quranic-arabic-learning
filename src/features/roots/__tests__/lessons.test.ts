import { buildRootLessons, makeLessonQuestions, seededRng, type RootCard } from '../lessons';

describe('buildRootLessons', () => {
  const stats = Array.from({ length: 12 }, (_, i) => ({ root: `r${i + 1}`, occurrences: 100 - i, rank: i + 1 }));
  test('groups roots by frequency rank, numbered from 1', () => {
    const l = buildRootLessons(stats, 5);
    expect(l.map((x) => x.number)).toEqual([1, 2, 3]);
    expect(l.map((x) => x.roots.length)).toEqual([5, 5, 2]);
    expect(l[0].roots).toEqual(['r1', 'r2', 'r3', 'r4', 'r5']);
  });
  test('maxLessons caps the list', () => {
    expect(buildRootLessons(stats, 5, 2)).toHaveLength(2);
  });
  test('no roots gives no lessons', () => {
    expect(buildRootLessons([], 5)).toEqual([]);
  });
});

// Arabic roots as fixtures (real letters, so similarity and normalising apply)
const A1 = '\u0643\u062A\u0628', A2 = '\u0646\u062C\u0645', A3 = '\u062D\u0645\u062F', A4 = '\u0641\u0639\u0644', A5 = '\u0633\u0645\u0639', A6 = '\u0639\u0644\u0645';

describe('makeLessonQuestions', () => {
  const cards: RootCard[] = [
    { root: A1, form: 'FORM1', meanings: ['m1a', 'm1b'], allMeanings: ['m1a', 'm1b', 'm1c'] },
    { root: A2, form: null, meanings: ['m2a'], allMeanings: ['m2a'] },
  ];
  const pools = { roots: [A1, A2, A3, A4, A5, A6], meanings: ['m1c', 'm2a', 'x1', 'x2', 'x3', 'x4', 'm1a'] };

  test('one root question per card with a form, one meaning question per card with enough distractors', () => {
    const q = makeLessonQuestions(cards, pools, seededRng(1));
    expect(q.map((x) => x.id)).toEqual([`form:${A1}`, `mean:${A1}`, `mean:${A2}`]);
  });
  test('every question has 4 distinct options and the marked option is the right one', () => {
    const q = makeLessonQuestions(cards, pools, seededRng(7));
    for (const x of q) {
      expect(x.options).toHaveLength(4);
      expect(new Set(x.options).size).toBe(4);
    }
    const form = q.find((x) => x.id === `form:${A1}`)!;
    expect(form.options[form.correctIndex]).toBe(A1);
    expect(form.topic).toBe(A1);
  });
  test('meaning distractors never include any meaning used for that root', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const q = makeLessonQuestions(cards, pools, seededRng(seed)).find((x) => x.id === `mean:${A1}`)!;
      const wrong = q.options.filter((_, i) => i !== q.correctIndex);
      for (const w of wrong) expect(cards[0].allMeanings).not.toContain(w);
      expect(cards[0].meanings).toContain(q.options[q.correctIndex]);
    }
  });
  test('same seed gives the same questions', () => {
    expect(makeLessonQuestions(cards, pools, seededRng(3))).toEqual(makeLessonQuestions(cards, pools, seededRng(3)));
  });
  test('too few distractors: that question is skipped, not faked', () => {
    const tiny = { roots: [A1, A2], meanings: ['m1c'] };
    expect(makeLessonQuestions(cards, tiny, seededRng(1))).toEqual([]);
  });
});


describe('lookalike distractors in lesson questions', () => {
  const KTB = '\u0643\u062A\u0628', KTM = '\u0643\u062A\u0645', BTK = '\u0628\u062A\u0643';
  test('a root question offers lookalike roots as the wrong options', () => {
    const card = { root: KTB, form: '\u064A\u064E\u0643\u0652\u062A\u064F\u0628\u064F\u0648\u0646\u064E', meanings: [], allMeanings: [] };
    const pools = { roots: [KTB, KTM, BTK, '\u0641\u0639\u0644', '\u0646\u062C\u0645', '\u062D\u0645\u062F', '\u0633\u0645\u0639'], meanings: [] };
    const q = makeLessonQuestions([card], pools, seededRng(5))[0];
    expect(q.options).toEqual(expect.arrayContaining([KTB, KTM, BTK]));
  });
});
