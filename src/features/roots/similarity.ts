import { normalizeRootInput } from '../../content/words';

// Letters only, with hamza carriers, alif-wasla, alif maqsura and ta marbuta folded so lookalikes compare equal.
const normCache = new Map<string, string>();
export function normalizeLetters(s: string): string {
  let n = normCache.get(s);
  if (n === undefined) {
    n = normalizeRootInput(s)
      .replace(/[\u0623\u0625\u0622\u0671\u0621\u0624\u0626]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647');
    normCache.set(s, n);
  }
  return n;
}

export function rootSimilarity(a: string, b: string): number {
  const x = [...normalizeLetters(a)];
  const y = [...normalizeLetters(b)];
  const pool = [...y];
  let shared = 0;
  for (const ch of x) {
    const i = pool.indexOf(ch);
    if (i >= 0) { shared += 1; pool.splice(i, 1); }
  }
  const positional = x.reduce((n, ch, i) => n + (y[i] === ch ? 1 : 0), 0);
  return shared * 3 + positional * 2 + (x.length === y.length ? 1 : 0);
}

// The root's letters appear in order inside the word, so the root looks like a real candidate for it.
export function fitsWord(root: string, form: string): boolean {
  const r = [...normalizeLetters(root)];
  const f = [...normalizeLetters(form)];
  let i = 0;
  for (const ch of f) if (i < r.length && ch === r[i]) i += 1;
  return r.length > 0 && i === r.length;
}

function shuffled<T>(items: T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Wrong options that look like the answer: shared letters, and letters that fit the given word.
export function pickSimilarRoots(correct: string, form: string, all: string[], count: number, rng: () => number): string[] {
  const target = normalizeLetters(correct);
  const seen = new Set<string>();
  const candidates = shuffled(all, rng).filter((c) => {
    const n = normalizeLetters(c);
    if (c === correct || n === target || n === '' || seen.has(n)) return false;
    seen.add(n);
    return true;
  });
  const scored = candidates.map((c) => ({ c, score: rootSimilarity(correct, c) + (form && fitsWord(c, form) ? 4 : 0) }));
  return scored.sort((a, b) => b.score - a.score).slice(0, count).map((x) => x.c); // shuffled first, so ties vary between quizzes
}

const gramCache = new Map<string, Set<string>>();
function grams(s: string): Set<string> {
  let g = gramCache.get(s);
  if (!g) {
    const c = Array.from(s.toLowerCase());
    g = new Set<string>();
    for (let i = 0; i < c.length - 1; i++) g.add(c[i] + c[i + 1]);
    gramCache.set(s, g);
  }
  return g;
}

export function diceSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const A = grams(a), B = grams(b);
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const g of A) if (B.has(g)) inter += 1;
  return (2 * inter) / (A.size + B.size);
}

const NEAR_DUPLICATE = 0.85;

// Wrong Bangla options that read like the answer, but never one the root actually uses and never a near-duplicate.
export function pickSimilarMeanings(correct: string, pool: string[], used: Set<string>, count: number, rng: () => number): string[] {
  const scored = shuffled([...new Set(pool)], rng)
    .filter((m) => m !== correct && !used.has(m))
    .map((m) => ({ m, sim: diceSimilarity(correct, m) }))
    .filter((x) => x.sim < NEAR_DUPLICATE);
  return scored.sort((a, b) => b.sim - a.sim).slice(0, count).map((x) => x.m);
}
