// Quranic Arabic Corpus morphology file (v0.4). Columns: (chapter:verse:word:part) FORM TAG FEATURES.
export type MorphRow = { chapter: number; verse: number; word: number; part: number; form: string; tag: string; features: string };

export function parseCorpusMorphology(raw: string): { headerLines: string[]; rows: MorphRow[] } {
  const text = raw.startsWith('\uFEFF') ? raw.slice(1) : raw;
  const headerLines: string[] = [];
  const rows: MorphRow[] = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.trim() === '') return;
    if (line.startsWith('#')) { headerLines.push(line); return; }
    if (line.startsWith('LOCATION')) return;
    const cols = line.split('\t');
    const m = /^\((\d+):(\d+):(\d+):(\d+)\)$/.exec(cols[0] ?? '');
    if (cols.length < 4 || !m) throw new Error(`Line ${i + 1}: unexpected morphology line.`);
    rows.push({ chapter: Number(m[1]), verse: Number(m[2]), word: Number(m[3]), part: Number(m[4]), form: cols[1], tag: cols[2], features: cols[3] });
  });
  return { headerLines, rows };
}

export function featureValue(features: string, key: string): string | null {
  const hit = features.split('|').find((f) => f.startsWith(`${key}:`));
  return hit ? hit.slice(key.length + 1) : null;
}

// Standard Buckwalter transliteration table (used by the corpus for ROOT/LEM). Letters only.
const BUCKWALTER: Record<string, string> = {
  "'": '\u0621', '|': '\u0622', '>': '\u0623', '&': '\u0624', '<': '\u0625', '}': '\u0626', A: '\u0627', b: '\u0628',
  p: '\u0629', t: '\u062A', v: '\u062B', j: '\u062C', H: '\u062D', x: '\u062E', d: '\u062F', '*': '\u0630',
  r: '\u0631', z: '\u0632', s: '\u0633', $: '\u0634', S: '\u0635', D: '\u0636', T: '\u0637', Z: '\u0638',
  E: '\u0639', g: '\u063A', f: '\u0641', q: '\u0642', k: '\u0643', l: '\u0644', m: '\u0645', n: '\u0646',
  h: '\u0647', w: '\u0648', Y: '\u0649', y: '\u064A',
};

// Returns null when any character is not in the table: never guess.
export function buckwalterToArabic(s: string): string | null {
  let out = '';
  for (const ch of s) {
    const a = BUCKWALTER[ch];
    if (a === undefined) return null;
    out += a;
  }
  return out;
}

export type WordRoot = { chapter: number; verse: number; word: number; rootRaw: string; root: string | null };

export function wordRoots(rows: MorphRow[]): WordRoot[] {
  const seen = new Set<string>();
  const out: WordRoot[] = [];
  for (const r of rows) {
    if (!r.features.startsWith('STEM')) continue;
    const rootRaw = featureValue(r.features, 'ROOT');
    if (rootRaw === null) continue;
    const key = `${r.chapter}:${r.verse}:${r.word}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ chapter: r.chapter, verse: r.verse, word: r.word, rootRaw, root: buckwalterToArabic(rootRaw) });
  }
  return out;
}
