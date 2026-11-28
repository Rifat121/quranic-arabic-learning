// Run: npm run content:analyze   (needs content-source/wbw and content-source/morphology-fork; v0.4 file optional)
import fs from 'node:fs';
import path from 'node:path';
import { openNodeDriver } from '../src/test-utils/nodeSqliteDriver';
import { loadWbwWords, validateWbw } from '../src/content/wbw';
import { parseForkMorphology, forkWordRoots, forkWordCounts } from '../src/content/forkMorph';
import { parseCorpusMorphology, wordRoots } from '../src/content/corpus';
import { compareRoots } from '../src/content/crosscheck';
import { rootStats, coverage } from '../src/content/rootStats';
import { topMeanings } from '../src/content/meanings';

async function main() {
  const src = path.resolve(__dirname, '..', 'content-source');
  const wbwPath = path.join(src, 'wbw', 'wordbyword.db');
  const forkPath = path.join(src, 'morphology-fork', 'quran-morphology.txt');
  if (!fs.existsSync(wbwPath) || !fs.existsSync(forkPath)) { console.error('Run npm run content:fetch first.'); process.exit(1); }
  const db = openNodeDriver(wbwPath);
  const wbw = await loadWbwWords(db);
  db.close();
  const forkRows = parseForkMorphology(fs.readFileSync(forkPath, 'utf8'));
  const forkRoots = forkWordRoots(forkRows);
  const out: any = { wbwWords: wbw.length, wbwProblems: validateWbw(wbw).slice(0, 10), forkWords: [...forkWordCounts(forkRows).values()].reduce((a, b) => a + b, 0), forkWordsWithRoot: forkRoots.length };

  const counts = forkWordCounts(forkRows);
  const wbwCounts = new Map<string, number>();
  for (const w of wbw) wbwCounts.set(`${w.surah}:${w.ayah}`, Math.max(wbwCounts.get(`${w.surah}:${w.ayah}`) ?? 0, w.word));
  const mismatched = [...new Set([...wbwCounts.keys(), ...counts.keys()])].filter((k) => wbwCounts.get(k) !== counts.get(k));
  out.wordCountMismatchAyat = mismatched.map((k) => `${k} wbw=${wbwCounts.get(k)} fork=${counts.get(k)}`);

  const v04Path = path.join(src, 'corpus', 'quranic-corpus-morphology-0.4.txt');
  if (fs.existsSync(v04Path)) {
    const v04 = wordRoots(parseCorpusMorphology(fs.readFileSync(v04Path, 'utf8')).rows)
      .filter((r) => r.root !== null).map((r) => ({ surah: r.chapter, ayah: r.verse, word: r.word, root: r.root as string }));
    out.v04VsFork = compareRoots(v04, forkRoots);
  } else out.v04VsFork = 'v0.4 file not present: skipped';

  const rootOf = new Map(forkRoots.map((r) => [`${r.surah}:${r.ayah}:${r.word}`, r.root]));
  const joined = wbw.map((w) => ({ ...w, root: rootOf.get(`${w.surah}:${w.ayah}:${w.word}`) ?? null }));
  const stats = rootStats(joined);
  out.distinctRoots = stats.length;
  out.top100Coverage = coverage(stats, 100);
  out.top5 = stats.slice(0, 5).map((s) => ({ ...s, topBangla: topMeanings(joined, s.root, 3) }));
  console.log(JSON.stringify(out, null, 1));
}
main();
