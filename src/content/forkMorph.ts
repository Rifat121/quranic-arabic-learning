// Corrected Quranic Arabic Corpus morphology (github.com/mustafa0x/quran-morphology): Arabic script roots.
// Line: surah:ayah:word:part <TAB> form <TAB> tag <TAB> features
export type ForkRow = { surah: number; ayah: number; word: number; part: number; form: string; tag: string; features: string };
export type ForkRoot = { surah: number; ayah: number; word: number; root: string };

export function parseForkMorphology(raw: string): ForkRow[] {
  const rows: ForkRow[] = [];
  raw.split(/\r?\n/).forEach((line, i) => {
    if (line.trim() === '' || line.startsWith('#')) return;
    const cols = line.split('\t');
    const m = /^(\d+):(\d+):(\d+):(\d+)$/.exec(cols[0] ?? '');
    if (cols.length < 4 || !m) throw new Error(`Line ${i + 1}: unexpected morphology line.`);
    rows.push({ surah: Number(m[1]), ayah: Number(m[2]), word: Number(m[3]), part: Number(m[4]), form: cols[1], tag: cols[2], features: cols[3] });
  });
  return rows;
}

export function forkWordRoots(rows: ForkRow[]): ForkRoot[] {
  const seen = new Set<string>();
  const out: ForkRoot[] = [];
  for (const r of rows) {
    const hit = r.features.split('|').find((f) => f.startsWith('ROOT:'));
    if (!hit) continue;
    const key = `${r.surah}:${r.ayah}:${r.word}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ surah: r.surah, ayah: r.ayah, word: r.word, root: hit.slice(5) });
  }
  return out;
}

export function forkWordCounts(rows: ForkRow[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const r of rows) {
    const k = `${r.surah}:${r.ayah}`;
    m.set(k, Math.max(m.get(k) ?? 0, r.word));
  }
  return m;
}
