// Run: npm run content:fetch  -> downloads the two GitHub files used for roots and Bangla word meanings (skips files already present).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..', 'content-source');
const FILES = [
  { url: 'https://raw.githubusercontent.com/ekorudi/wbw-Quran/master/app/src/main/assets/databases/wordbyword.db', to: path.join(root, 'wbw', 'wordbyword.db'), minBytes: 20_000_000 },
  { url: 'https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt', to: path.join(root, 'morphology-fork', 'quran-morphology.txt'), minBytes: 1_000_000 },
];

async function main() {
  for (const f of FILES) {
    if (fs.existsSync(f.to)) { console.log(`have ${path.relative(root, f.to)}`); continue; }
    fs.mkdirSync(path.dirname(f.to), { recursive: true });
    const res = await fetch(f.url);
    if (!res.ok) { console.error(`Download failed (${res.status}): ${f.url}`); process.exit(1); }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < f.minBytes) { console.error(`Downloaded file looks too small (${buf.length} bytes): ${f.url}`); process.exit(1); }
    fs.writeFileSync(f.to, buf);
    console.log(`saved ${path.relative(root, f.to)} (${(buf.length / 1048576).toFixed(1)} MB)`);
  }
}
main();
