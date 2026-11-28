// TEST-ONLY adapter: runs database logic in Node with real SQLite (built into Node 22.13+, no install needed).
import { DatabaseSync } from 'node:sqlite';
import type { SqlDriver } from '../database/driver';

export function openNodeDriver(path: string): SqlDriver & { close(): void } {
  const db = new DatabaseSync(path);
  return {
    async exec(sql) { db.exec(sql); },
    async run(sql, params = []) { db.prepare(sql).run(...(params as any[])); },
    async all<T>(sql: string, params: unknown[] = []) { return db.prepare(sql).all(...(params as any[])) as T[]; },
    async getFirst<T>(sql: string, params: unknown[] = []) { return ((db.prepare(sql).get(...(params as any[])) as T) ?? null); },
    close() { db.close(); },
  };
}
