import { ACCENTS, buildTheme, contrastRatio, parseThemeSettings, DEFAULT_THEME_SETTINGS } from '../theme';

describe('contrastRatio', () => {
  test('black on white is 21, same colour is 1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrastRatio('#777777', '#777777')).toBeCloseTo(1, 5);
  });
});

describe('every accent is readable in light and dark', () => {
  for (const accent of ACCENTS) {
    for (const systemDark of [false, true]) {
      test(`${accent} ${systemDark ? 'dark' : 'light'}`, () => {
        const t = buildTheme({ ...DEFAULT_THEME_SETTINGS, accent, mode: 'system' }, systemDark);
        expect(t.dark).toBe(systemDark);
        expect(contrastRatio(t.colors.text, t.colors.bg)).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(t.colors.text, t.colors.card)).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(t.colors.muted, t.colors.bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t.colors.primaryText, t.colors.primary)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t.colors.primary, t.colors.bg)).toBeGreaterThanOrEqual(3);
        expect(contrastRatio(t.colors.secondaryText, t.colors.secondaryBg)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t.colors.danger, t.colors.bg)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});

describe('buildTheme', () => {
  test('explicit light or dark ignores the system setting', () => {
    expect(buildTheme({ ...DEFAULT_THEME_SETTINGS, mode: 'light' }, true).dark).toBe(false);
    expect(buildTheme({ ...DEFAULT_THEME_SETTINGS, mode: 'dark' }, false).dark).toBe(true);
  });
  test('text and Arabic size steps scale up', () => {
    const s = buildTheme({ ...DEFAULT_THEME_SETTINGS, textSize: 'small', arabicSize: 'small' }, false);
    const m = buildTheme({ ...DEFAULT_THEME_SETTINGS, textSize: 'medium', arabicSize: 'medium' }, false);
    const x = buildTheme({ ...DEFAULT_THEME_SETTINGS, textSize: 'xlarge', arabicSize: 'xlarge' }, false);
    expect(s.textScale).toBeLessThan(m.textScale);
    expect(m.textScale).toBeLessThan(x.textScale);
    expect(s.arabicScale).toBeLessThan(m.arabicScale);
    expect(m.arabicScale).toBeLessThan(x.arabicScale);
    expect(m.textScale).toBe(1);
  });
});

describe('parseThemeSettings', () => {
  test('missing values fall back to defaults', () => {
    expect(parseThemeSettings({})).toEqual(DEFAULT_THEME_SETTINGS);
  });
  test('valid values are kept, unknown values are replaced by the default', () => {
    expect(parseThemeSettings({ themeMode: 'dark', themeAccent: 'blue', textSize: 'large', arabicSize: 'xlarge' })).toEqual({ mode: 'dark', accent: 'blue', textSize: 'large', arabicSize: 'xlarge' });
    expect(parseThemeSettings({ themeMode: 'neon', themeAccent: 'pink', textSize: '99', arabicSize: '' })).toEqual(DEFAULT_THEME_SETTINGS);
  });
});
