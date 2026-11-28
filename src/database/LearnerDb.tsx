import { createContext, ReactNode, useContext, useMemo } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { expoDriver } from './expoDriver';
import type { SqlDriver } from './driver';

// The learner database (qat.db). Screens that sit inside the content database provider use this.
const Ctx = createContext<SqlDriver | null>(null);

export function LearnerDbProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const driver = useMemo(() => expoDriver(db), [db]);
  return <Ctx.Provider value={driver}>{children}</Ctx.Provider>;
}

export function useLearnerDb(): SqlDriver {
  const d = useContext(Ctx);
  if (!d) throw new Error('LearnerDbProvider is missing.');
  return d;
}
