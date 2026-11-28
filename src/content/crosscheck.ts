// Hamza carriers and alif written differently are the same letter family for comparison purposes.
export const normalizeHamza = (s: string) => s.replace(/[\u0623\u0625\u0622\u0671\u0621\u0624\u0626]/g, '\u0627');

type Loc = { surah: number; ayah: number; word: number; root: string };

export function compareRoots(first: Loc[], second: Loc[]) {
  const key = (r: Loc) => `${r.surah}:${r.ayah}:${r.word}`;
  const b = new Map(second.map((r) => [key(r), r]));
  const a = new Set(first.map(key));
  let compared = 0, exact = 0, hamzaOnly = 0, different = 0, onlyInFirst = 0;
  const samples: { surah: number; ayah: number; word: number; first: string; second: string }[] = [];
  for (const r of first) {
    const o = b.get(key(r));
    if (!o) { onlyInFirst += 1; continue; }
    compared += 1;
    if (r.root === o.root) exact += 1;
    else if (normalizeHamza(r.root) === normalizeHamza(o.root)) hamzaOnly += 1;
    else { different += 1; if (samples.length < 20) samples.push({ surah: r.surah, ayah: r.ayah, word: r.word, first: r.root, second: o.root }); }
  }
  const onlyInSecond = second.filter((r) => !a.has(key(r))).length;
  return { compared, exact, hamzaOnly, different, onlyInFirst, onlyInSecond, samples };
}
