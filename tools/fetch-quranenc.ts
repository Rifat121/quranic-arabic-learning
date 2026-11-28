// Run: npm run content:fetch-quranenc  -> saves raw API responses (unmodified) for the Zakaria Bengali translation.
import fs from 'node:fs';
import path from 'node:path';

const key = 'bengali_zakaria';
const dir = path.resolve(__dirname, '..', 'content-source', 'quranenc', key);
fs.mkdirSync(dir, { recursive: true });

async function main() {
  for (let s = 1; s <= 114; s++) {
    const file = path.join(dir, `${s}.json`);
    if (fs.existsSync(file)) continue;
    const url = `https://quranenc.com/api/v1/translation/sura/${key}/${s}`;
    let lastErr = '';
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        fs.writeFileSync(file, await res.text());
        console.log(`saved sura ${s}`);
        lastErr = '';
        break;
      } catch (e) {
        lastErr = (e as Error).message;
        await new Promise((r) => setTimeout(r, 1000 * attempt));
      }
    }
    if (lastErr) { console.error(`sura ${s} failed: ${lastErr}`); process.exit(1); }
    await new Promise((r) => setTimeout(r, 300));
  }
  console.log('done');
}
main();
