import type { SqlDriver } from '../../database/driver';
import { getMeaningPool, getRootForms, getRootMeanings, listAllRoots } from '../../content/contentRepo';
import type { Pools, RootCard } from './lessons';

// A random one of the root's five most frequent single-root forms, so a retake shows different words.
export async function cardsForRoots(content: SqlDriver, roots: string[], rng: () => number): Promise<RootCard[]> {
  const cards: RootCard[] = [];
  for (const root of roots) {
    const forms = await getRootForms(content, root, 5);
    const meanings = await getRootMeanings(content, root, 1000);
    cards.push({
      root,
      form: forms.length > 0 ? forms[Math.floor(rng() * forms.length)].arabic : null,
      meanings: meanings.slice(0, 5).map((m) => m.bn),
      allMeanings: meanings.map((m) => m.bn),
    });
  }
  return cards;
}

const cache = new WeakMap<SqlDriver, Promise<Pools>>();

// Every root, and the three most frequent Bangla renderings of every root (loaded once per session).
export function poolsFor(content: SqlDriver): Promise<Pools> {
  let p = cache.get(content);
  if (!p) {
    p = (async () => ({
      roots: await listAllRoots(content),
      meanings: [...new Set((await getMeaningPool(content, 3)).map((m) => m.bn))],
    }))();
    cache.set(content, p);
  }
  return p;
}
