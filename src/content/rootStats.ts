export type RootStat = { root: string; occurrences: number; rank: number };

export function rootStats(words: { root: string | null }[]): RootStat[] {
  const counts = new Map<string, number>();
  for (const w of words) if (w.root) counts.set(w.root, (counts.get(w.root) ?? 0) + 1);
  return [...counts.entries()]
    .sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))
    .map(([root, occurrences], i) => ({ root, occurrences, rank: i + 1 }));
}

export function coverage(stats: RootStat[], topN: number) {
  return { covered: stats.slice(0, topN).reduce((s, r) => s + r.occurrences, 0), total: stats.reduce((s, r) => s + r.occurrences, 0) };
}
