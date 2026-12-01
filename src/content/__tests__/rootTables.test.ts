import { computeRootForms, computeRootMeanings } from '../rootTables';

describe('computeRootForms', () => {
  const w = (arabic: string, root: string | null, bn: string, surah: number, ayah: number, word: number) => ({ arabic, root, bn, surah, ayah, word });
  const words = [
    w('A', 'R1', 'first-A', 1, 1, 1), w('A', 'R1', 'later-A', 2, 5, 3), w('B', 'R1', 'b', 1, 2, 1),
    w('S', 'R1', 's', 1, 3, 1), w('S', 'R2', 's', 1, 3, 2),
    w('N', 'R1', 'n', 1, 4, 1), w('N', null, 'n', 1, 4, 2),
  ];
  test('only forms used with exactly one root and never without a root, most frequent first, with the first example', () => {
    expect(computeRootForms(words)).toEqual([
      { root: 'R1', arabic: 'A', count: 2, exampleBn: 'first-A', exampleRef: '1:1' },
      { root: 'R1', arabic: 'B', count: 1, exampleBn: 'b', exampleRef: '1:2' },
    ]);
  });
});

describe('computeRootMeanings', () => {
  const words = [
    { bn: ' m1 ', root: 'R1' }, { bn: 'm2', root: 'R1' }, { bn: 'm1', root: 'R1' }, { bn: '  ', root: 'R1' },
    { bn: 'm9', root: 'R2' }, { bn: 'x', root: null },
  ];
  test('trimmed renderings per root with count and rank, blanks and rootless words skipped', () => {
    expect(computeRootMeanings(words)).toEqual([
      { root: 'R1', bn: 'm1', count: 2, rank: 1 }, { root: 'R1', bn: 'm2', count: 1, rank: 2 },
      { root: 'R2', bn: 'm9', count: 1, rank: 1 },
    ]);
  });
});
