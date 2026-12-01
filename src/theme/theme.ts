export const MODES = ['system', 'light', 'dark'] as const;
export const ACCENTS = ['green', 'blue', 'purple', 'brown'] as const;
export const SIZES = ['small', 'medium', 'large', 'xlarge'] as const;
export type Mode = (typeof MODES)[number];
export type Accent = (typeof ACCENTS)[number];
export type Size = (typeof SIZES)[number];

export type ThemeSettings = { mode: Mode; accent: Accent; textSize: Size; arabicSize: Size };
export const DEFAULT_THEME_SETTINGS: ThemeSettings = { mode: 'system', accent: 'green', textSize: 'medium', arabicSize: 'medium' };

export type Colors = {
  bg: string; card: string; text: string; muted: string; border: string;
  primary: string; primaryText: string; secondaryBg: string; secondaryText: string; danger: string;
};
export type Theme = { dark: boolean; colors: Colors; textScale: number; arabicScale: number };

const TEXT_SCALE: Record<Size, number> = { small: 0.9, medium: 1, large: 1.15, xlarge: 1.3 };
const ARABIC_SCALE: Record<Size, number> = { small: 0.85, medium: 1, large: 1.2, xlarge: 1.4 };

const BASE_LIGHT = { bg: '#ffffff', card: '#f5f6f5', text: '#111111', muted: '#555555', border: '#d4d8d6', danger: '#b3261e', primaryText: '#ffffff' };
const BASE_DARK = { bg: '#121212', card: '#1e1f1e', text: '#f2f2f2', muted: '#b4b4b4', border: '#3a3d3b', danger: '#ff8a80', primaryText: '#0b0b0b' };

const ACCENT_COLORS: Record<Accent, { light: Pick<Colors, 'primary' | 'secondaryBg' | 'secondaryText'>; dark: Pick<Colors, 'primary' | 'secondaryBg' | 'secondaryText'> }> = {
  green: { light: { primary: '#1b5e4b', secondaryBg: '#e3eeea', secondaryText: '#1b5e4b' }, dark: { primary: '#5fd0ae', secondaryBg: '#25332f', secondaryText: '#9be6cf' } },
  blue: { light: { primary: '#1a56a0', secondaryBg: '#e3ecf7', secondaryText: '#1a56a0' }, dark: { primary: '#7db4f5', secondaryBg: '#232d3b', secondaryText: '#a9cdf8' } },
  purple: { light: { primary: '#6a3fa0', secondaryBg: '#ece5f5', secondaryText: '#6a3fa0' }, dark: { primary: '#c3a0f0', secondaryBg: '#2e2638', secondaryText: '#d9c4f6' } },
  brown: { light: { primary: '#7a4a21', secondaryBg: '#f1e9e1', secondaryText: '#7a4a21' }, dark: { primary: '#e0a878', secondaryBg: '#33291f', secondaryText: '#edc9a8' } },
};

export function buildTheme(s: ThemeSettings, systemDark: boolean): Theme {
  const dark = s.mode === 'system' ? systemDark : s.mode === 'dark';
  const base = dark ? BASE_DARK : BASE_LIGHT;
  const accent = ACCENT_COLORS[s.accent][dark ? 'dark' : 'light'];
  return { dark, colors: { ...base, ...accent }, textScale: TEXT_SCALE[s.textSize], arabicScale: ARABIC_SCALE[s.arabicSize] };
}

export function parseThemeSettings(raw: Record<string, string | undefined>): ThemeSettings {
  const pick = <T extends string>(list: readonly T[], v: string | undefined, d: T): T => (list.includes(v as T) ? (v as T) : d);
  return {
    mode: pick(MODES, raw.themeMode, DEFAULT_THEME_SETTINGS.mode),
    accent: pick(ACCENTS, raw.themeAccent, DEFAULT_THEME_SETTINGS.accent),
    textSize: pick(SIZES, raw.textSize, DEFAULT_THEME_SETTINGS.textSize),
    arabicSize: pick(SIZES, raw.arabicSize, DEFAULT_THEME_SETTINGS.arabicSize),
  };
}

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
