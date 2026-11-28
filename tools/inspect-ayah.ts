// Run: npm run content:inspect -- 2:1   (needs npm run content:build first)
// Shows how an ayah is split into words and the corpus word count, to diagnose alignment mismatches.
import fs from 'node:fs';
import path from 'node:path';
import { tokenizeAyah } from '../src/content/words';
import type { ContentData } from '../src/content/build';

const arg = process.argv[2] ?? '';
const m = /^(\d+):(\d+)$/.exec(arg);
if (!m) { console.error('Usage: npm run content:inspect -- 2:1'); process.exit(1); }
const [surah, ayah] = [Number(m[1]), Number(m[2])];
const data: ContentData = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'content-build', 'content.json'), 'utf8'));
const row = data.quran.find((a) => a.surah === surah && a.ayah === ayah);
if (!row) { console.error('Ayah not found.'); process.exit(1); }
const aw = data.ayahWords?.find((a) => a.surah === surah && a.ayah === ayah);
const hex = (s: string) => [...s].map((c) => 'U+' + c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')).join(' ');
console.log(JSON.stringify({
  ayah: arg,
  alignment: aw ?? null,
  tokens: row.text.split(/\s+/).filter(Boolean).map((t, i) => ({ i: i + 1, text: t, codepoints: hex(t) })),
  wordsAfterGrouping: tokenizeAyah(row.text).length,
  roots: data.wordRoots.filter((r) => r.chapter === surah && r.verse === ayah).map((r) => ({ word: r.word, rootRaw: r.rootRaw })),
}, null, 1));
