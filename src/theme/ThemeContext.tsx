import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import { useLearnerDb } from '../database/LearnerDb';
import { getSetting, setSetting } from '../database/profileRepo';
import { buildTheme, DEFAULT_THEME_SETTINGS, parseThemeSettings, type Theme, type ThemeSettings } from './theme';

type Ctx = { theme: Theme; settings: ThemeSettings; update: (patch: Partial<ThemeSettings>) => void; fs: (n: number) => number; arabic: (n: number) => number };
const ThemeCtx = createContext<Ctx | null>(null);

const KEYS: Record<keyof ThemeSettings, string> = { mode: 'themeMode', accent: 'themeAccent', textSize: 'textSize', arabicSize: 'arabicSize' };

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const learner = useLearnerDb();
  const systemDark = useColorScheme() === 'dark';
  const [settings, setSettings] = useState<ThemeSettings>(DEFAULT_THEME_SETTINGS);

  useEffect(() => {
    (async () => {
      const raw: Record<string, string> = {};
      for (const k of Object.values(KEYS)) raw[k] = await getSetting(learner, k, '');
      setSettings(parseThemeSettings(raw));
    })();
  }, [learner]);

  // Tell the system which scheme the app is using, so native parts (dialogs, system bars) match the choice.
  useEffect(() => { Appearance.setColorScheme(settings.mode === 'system' ? 'unspecified' : settings.mode); }, [settings.mode]);

  const update = useCallback((patch: Partial<ThemeSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    for (const [k, v] of Object.entries(patch)) setSetting(learner, KEYS[k as keyof ThemeSettings], v as string);
  }, [learner]);

  const value = useMemo<Ctx>(() => {
    const theme = buildTheme(settings, systemDark);
    return { theme, settings, update, fs: (n) => Math.round(n * theme.textScale), arabic: (n) => Math.round(n * theme.arabicScale) };
  }, [settings, systemDark, update]);

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useAppTheme(): Ctx {
  const c = useContext(ThemeCtx);
  if (!c) throw new Error('AppThemeProvider is missing.');
  return c;
}
