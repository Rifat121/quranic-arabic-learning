// Keep Arabic letters only (U+0621..U+064A except tatweel U+0640, plus alif wasla U+0671). Drops marks and spaces.
export function normalizeRootInput(s: string): string {
  return [...s].filter((ch) => ch !== '\u0640' && ((ch >= '\u0621' && ch <= '\u064A') || ch === '\u0671')).join('');
}

// A token with no Arabic letter (only pause/recitation signs) is not a word of its own.
const HAS_LETTER = /[\u0621-\u063A\u0641-\u064A\u0671-\u06D3]/;

export function tokenizeAyah(text: string): string[] {
  const out: string[] = [];
  let pendingMarks = '';
  for (const t of text.split(/\s+/).filter(Boolean)) {
    if (HAS_LETTER.test(t)) {
      out.push(pendingMarks ? `${pendingMarks} ${t}` : t);
      pendingMarks = '';
    } else if (out.length > 0) {
      out[out.length - 1] = `${out[out.length - 1]} ${t}`;
    } else {
      pendingMarks = pendingMarks ? `${pendingMarks} ${t}` : t;
    }
  }
  return out;
}

export const countWords = (text: string) => tokenizeAyah(text).length;

export type WordRoot = { index: number; text: string; root: string | null };

// Only when the ayah's word count matches the corpus word count (aligned); otherwise null.
export function wordsWithRoots(text: string, roots: { word: number; root: string | null }[], aligned: boolean, prefixWords = 0): WordRoot[] | null {
  if (!aligned) return null;
  const byWord = new Map(roots.map((r) => [r.word, r.root]));
  return tokenizeAyah(text).map((w, i) => {
    const index = i < prefixWords ? 0 : i - prefixWords + 1;
    return { index, text: w, root: index === 0 ? null : byWord.get(index) ?? null };
  });
}
