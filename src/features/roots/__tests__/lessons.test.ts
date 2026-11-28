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

describe('makeLessonQuestions', () => {
  const cards: RootCard[] = [
    { root: 'R1', form: 'FORM1', meanings: ['m1a', 'm1b'], allMeanings: ['m1a', 'm1b', 'm1c'] },
    { root: 'R2', form: null, meanings: ['m2a'], allMeanings: ['m2a'] },
  ];
  const pools = { roots: ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'], meanings: ['m1c', 'm2a', 'x1', 'x2', 'x3', 'x4', 'm1a'] };

  test('one root question per card with a form, one meaning question per card with enough distractors', () => {
    const q = makeLessonQuestions(cards, pools, seededRng(1));
    expect(q.map((x) => x.id)).toEqual(['form:R1', 'mean:R1', 'mean:R2']);
  });
  test('every question has 4 distinct options and the marked option is the right one', () => {
    const q = makeLessonQuestions(cards, pools, seededRng(7));
    for (const x of q) {
      expect(x.options).toHaveLength(4);
      expect(new Set(x.options).size).toBe(4);
    }
    const form = q.find((x) => x.id === 'form:R1')!;
    expect(form.options[form.correctIndex]).toBe('R1');
    expect(form.topic).toBe('R1');
  });
  test('meaning distractors never include any meaning used for that root', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const q = makeLessonQuestions(cards, pools, seededRng(seed)).find((x) => x.id === 'mean:R1')!;
      const wrong = q.options.filter((_, i) => i !== q.correctIndex);
      for (const w of wrong) expect(cards[0].allMeanings).not.toContain(w);
      expect(cards[0].meanings).toContain(q.options[q.correctIndex]);
    }
  });
  test('same seed gives the same questions', () => {
    expect(makeLessonQuestions(cards, pools, seededRng(3))).toEqual(makeLessonQuestions(cards, pools, seededRng(3)));
  });
  test('too few distractors: that question is skipped, not faked', () => {
    const tiny = { roots: ['R1', 'R2'], meanings: ['m1c'] };
    expect(makeLessonQuestions(cards, tiny, seededRng(1))).toEqual([]);
  });
});
