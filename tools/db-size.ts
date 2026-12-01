// Run: npm run content:size   -> where the bytes of assets/content.db go (tables and indexes, largest first).
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const file = path.resolve(__dirname, '..', 'assets', 'content.db');
const db = new DatabaseSync(file, { readOnly: true });
const rows = db.prepare('SELECT name, SUM(pgsize) AS bytes FROM dbstat GROUP BY name ORDER BY bytes DESC').all() as { name: string; bytes: number }[];
const total = rows.reduce((s, r) => s + r.bytes, 0);
console.log(JSON.stringify({ totalMB: +(total / 1048576).toFixed(2), objects: rows.slice(0, 15).map((r) => ({ name: r.name, MB: +(r.bytes / 1048576).toFixed(2) })) }, null, 1));
