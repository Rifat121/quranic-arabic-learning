// Computed once at build time so the phone never has to scan the whole word table.

// Word forms that are used with exactly one root (and never without a root): safe to quiz "which root".
// Each form keeps its first occurrence (Bangla meaning and surah:ayah) as the lesson example.
export type RootForm = { root: string; arabic: string; count: number; exampleBn: string; exampleRef: string };

export function computeRootForms(words: { arabic: string; root: string | null; bn: string; surah: number; ayah: number }[]): RootForm[] {
  const byForm = new Map<string, { roots: Map<string, number>; bn: string; ref: string }>();
  for (const w of words) {
    const key = w.root ?? '\u0000';
    let f = byForm.get(w.arabic);
    if (!f) { f = { roots: new Map(), bn: w.bn.trim(), ref: `${w.surah}:${w.ayah}` }; byForm.set(w.arabic, f); }
    f.roots.set(key, (f.roots.get(key) ?? 0) + 1);
  }
  const out: RootForm[] = [];
  for (const [arabic, f] of byForm) {
    if (f.roots.size !== 1) continue;
    const [[root, count]] = [...f.roots.entries()];
    if (root === '\u0000') continue;
    out.push({ root, arabic, count, exampleBn: f.bn, exampleRef: f.ref });
  }
  return out.sort((a, b) => (a.root < b.root ? -1 : a.root > b.root ? 1 : b.count - a.count || (a.arabic < b.arabic ? -1 : 1)));
}

// Every Bangla rendering seen for each root, with count and rank (1 = most frequent).
export function computeRootMeanings(words: { bn: string; root: string | null }[]): { root: string; bn: string; count: number; rank: number }[] {
  const byRoot = new Map<string, Map<string, number>>();
  for (const w of words) {
    const bn = w.bn.trim();
    if (!w.root || !bn) continue;
    const m = byRoot.get(w.root) ?? new Map<string, number>();
    m.set(bn, (m.get(bn) ?? 0) + 1);
    byRoot.set(w.root, m);
  }
  const out: { root: string; bn: string; count: number; rank: number }[] = [];
  for (const root of [...byRoot.keys()].sort()) {
    [...byRoot.get(root)!.entries()]
      .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
      .forEach(([bn, count], i) => out.push({ root, bn, count, rank: i + 1 }));
  }
  return out;
}
