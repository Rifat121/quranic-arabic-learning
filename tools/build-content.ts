// Run: npm run content:build   (add --allow-partial only for testing with small sample files)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildContent, type RawInput } from '../src/content/build';
import { parseTanzilFile } from '../src/content/tanzil';
import { openNodeDriver } from '../src/test-utils/nodeSqliteDriver';
import { loadWbwWords } from '../src/content/wbw';
import { parseQuranEncSura } from '../src/content/quranenc';
import type { AyahRow, ParsedTranslation } from '../src/content/types';

const root = path.resolve(__dirname, '..');
const src = path.join(root, 'content-source');
const out = path.join(root, 'content-build');
const allowPartial = process.argv.includes('--allow-partial');

const sha = (buf: Buffer | string) => crypto.createHash('sha256').update(buf).digest('hex');
const readIf = (p: string) => (fs.existsSync(p) ? fs.readFileSync(p) : null);
const notes: string[] = [];

function rawInput(id: string, file: string): RawInput | null {
  const buf = readIf(file);
  if (!buf) return null;
  return { id, text: buf.toString('utf8'), sha256: sha(buf) };
}

const quranText = rawInput('tanzil-uthmani', path.join(src, 'tanzil', 'quran-uthmani.txt'));
if (!quranText) {
  console.error('Missing content-source/tanzil/quran-uthmani.txt. See content-source/README.md.');
  process.exit(1);
}

const translations: ParsedTranslation[] = [];
for (const [id, label, file] of [
  ['tanzil-bn-bengali', 'Muhiuddin Khan (Tanzil)', 'bn.bengali.txt'],
  ['tanzil-bn-hoque', 'Zohurul Hoque (Tanzil)', 'bn.hoque.txt'],
] as const) {
  const raw = rawInput(id, path.join(src, 'tanzil', 'translations', file));
  if (!raw) { notes.push(`Skipped ${id}: file not found.`); continue; }
  const p = parseTanzilFile(raw.text);
  translations.push({ id, label, language: 'bn', kind: 'translation', headerLines: p.headerLines, rows: p.rows, sha256: raw.sha256 });
}

const zDir = path.join(src, 'quranenc', 'bengali_zakaria');
if (fs.existsSync(zDir)) {
  const rows: AyahRow[] = [];
  const hash = crypto.createHash('sha256');
  for (let s = 1; s <= 114; s++) {
    const f = path.join(zDir, `${s}.json`);
    const buf = readIf(f);
    if (!buf) { notes.push(`Zakaria: ${s}.json missing.`); continue; }
    hash.update(buf);
    rows.push(...parseQuranEncSura(JSON.parse(buf.toString('utf8'))));
  }
  translations.push({ id: 'quranenc-bengali-zakaria', label: 'Abu Bakr Zakaria (QuranEnc)', language: 'bn', kind: 'translation', headerLines: [`# Downloaded from QuranEnc.com API on ${new Date().toISOString().slice(0, 10)}`, '# Version number: not provided by the API (TBC)'], rows, sha256: hash.digest('hex') });
} else notes.push('Skipped quranenc-bengali-zakaria: folder not found.');

const morphology = rawInput('qac-morphology-0.4', path.join(src, 'corpus', 'quranic-corpus-morphology-0.4.txt')) ?? undefined;
if (!morphology) notes.push('Skipped Quranic Arabic Corpus: file not found.');

const jsonInput = (id: string, file: string) => {
  const buf = readIf(file);
  return buf ? { id, json: JSON.parse(buf.toString('utf8')), sha256: sha(buf) } : undefined;
};
const surahNames = jsonInput('surah-names-ar', path.join(src, 'surah', 'surah-names-ar.json'));
const surahMeta = jsonInput('surah-info-quranjson', path.join(src, 'surah', 'surah-info.json'));
if (!surahNames || !surahMeta) notes.push('Skipped surah names/info: files not found in content-source/surah.');

async function loadRootData() {
  const wbwPath = path.join(src, 'wbw', 'wordbyword.db');
  const forkPath = path.join(src, 'morphology-fork', 'quran-morphology.txt');
  const wbwBuf = readIf(wbwPath);
  const forkBuf = readIf(forkPath);
  if (!wbwBuf || !forkBuf) { notes.push('Skipped roots and word meanings: run npm run content:fetch.'); return undefined; }
  const db = openNodeDriver(wbwPath);
  const wbwWords = await loadWbwWords(db);
  db.close();
  return { wbwWords, wbwSha256: sha(wbwBuf), forkText: forkBuf.toString('utf8'), forkSha256: sha(forkBuf) };
}

async function run() {
const rootData = await loadRootData();
const quranInput = quranText as RawInput;
const { data, report } = buildContent({ quranText: quranInput, translations, morphology, surahNames, surahMeta, rootData }, allowPartial ? { expected: { surahs: new Set(parseTanzilFile(quranInput.text).rows.map((r) => r.surah)).size, totalAyat: parseTanzilFile(quranInput.text).rows.length } } : {});

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'content.json'), JSON.stringify(data));
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ ...report, notes, builtAt: new Date().toISOString() }, null, 2));

console.log(JSON.stringify({ ok: report.ok, counts: report.counts, alignment: report.alignment, rootData: report.rootData ? { ...report.rootData, v04VsFork: report.rootData.v04VsFork ? { ...report.rootData.v04VsFork, samples: report.rootData.v04VsFork.samples.slice(0, 5) } : null } : undefined, errors: report.errors.slice(0, 20), warnings: report.warnings.slice(0, 10), notes }, null, 2));
process.exit(report.ok ? 0 : 2);
}
run();
