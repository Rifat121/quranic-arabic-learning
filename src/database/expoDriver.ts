import type { SQLiteDatabase } from 'expo-sqlite';
import type { SqlDriver } from './driver';

// Adapter: expo-sqlite -> our SqlDriver. Not covered by Node tests (needs a device).
export function expoDriver(db: SQLiteDatabase): SqlDriver {
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params = []) => { await db.runAsync(sql, params as any[]); },
    all: <T,>(sql: string, params: unknown[] = []) => db.getAllAsync<T>(sql, params as any[]),
    getFirst: <T,>(sql: string, params: unknown[] = []) => db.getFirstAsync<T>(sql, params as any[]),
  };
}
