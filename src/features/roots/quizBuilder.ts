import type { SqlDriver } from '../../database/driver';
import { getRootForms, getRootMeanings, listRoots } from '../../content/contentRepo';
import { shuffle, type Pools, type RootCard } from './lessons';

export async function cardsForRoots(content: SqlDriver, roots: string[]): Promise<RootCard[]> {
  const cards: RootCard[] = [];
  for (const root of roots) {
    const forms = await getRootForms(content, root, 1);
    const meanings = await getRootMeanings(content, root, 1000);
    cards.push({ root, form: forms[0]?.arabic ?? null, meanings: meanings.slice(0, 5).map((m) => m.bn), allMeanings: meanings.map((m) => m.bn) });
  }
  return cards;
}

// Distractor pools: the 300 most common roots, and the Bangla renderings of 25 random ones of them.
export async function poolsFor(content: SqlDriver, rng: () => number): Promise<Pools> {
  const top = (await listRoots(content, 0, 300)).map((r) => r.root);
  const meanings: string[] = [];
  for (const root of shuffle(top, rng).slice(0, 25)) {
    for (const m of await getRootMeanings(content, root, 3)) meanings.push(m.bn);
  }
  return { roots: top, meanings: [...new Set(meanings)] };
}
