// How the Bangla word-by-word list renders the words of one root (most frequent first).
export function topMeanings(words: { root: string | null; bn: string }[], root: string, n: number): { bn: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const w of words) {
    if (w.root !== root) continue;
    const bn = w.bn.trim();
    if (bn) counts.set(bn, (counts.get(bn) ?? 0) + 1);
  }
  return [...counts.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, n).map(([bn, count]) => ({ bn, count }));
}
