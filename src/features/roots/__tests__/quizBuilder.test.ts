import { openNodeDriver } from '../../../test-utils/nodeSqliteDriver';
import { writeContentDb } from '../../../content/contentDb';
import { SOURCES } from '../../../content/sources';
import { rootStats } from '../../../content/rootStats';
import type { ContentData } from '../../../content/build';
import { cardsForRoots, poolsFor } from '../quizBuilder';
import { seededRng } from '../lessons';

// FIXTURE content: 6 roots x 4 words, placeholder strings only.
function fixture(): ContentData {
  const words: ContentData['words'] = [];
  for (let r = 1; r <= 6; r++) {
    for (let w = 1; w <= 4; w++) {
      words!.push({ surah: r, ayah: 1, word: w, arabic: `F${r}${w}`, bn: `B${r}${w % 2}`, en: 'e', root: `R${r}`, rootV04: null });
    }
  }
  return {
    sources: { quranText: { id: 'tanzil-uthmani', headerLines: [], sha256: 'a' }, morphology: null },
    quran: [], translations: [], wordRoots: [], words, rootStats: rootStats(words!),
  };
}
async function open() {
  const db = openNodeDriver(':memory:');
  await writeContentDb(db, fixture(), SOURCES, { builtAt: 'x' });
  return db;
}

describe('quizBuilder', () => {
  test('cards: a form used only with the root, top meanings, and all meanings', async () => {
    const [c] = await cardsForRoots(await open(), ['R2']);
    expect(c.root).toBe('R2');
    expect(c.form).toMatch(/^F2/);
    expect(c.meanings.slice().sort()).toEqual(['B20', 'B21']);
    expect(c.allMeanings.slice().sort()).toEqual(['B20', 'B21']);
  });
  test('pools: other roots and meanings from other roots', async () => {
    const p = await poolsFor(await open(), seededRng(1));
    expect(p.roots.sort()).toEqual(['R1', 'R2', 'R3', 'R4', 'R5', 'R6']);
    expect(p.meanings.length).toBeGreaterThan(3);
  });
});
