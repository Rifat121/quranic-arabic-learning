import { SOURCES } from '../sources';

describe('source registry', () => {
  test('ids are unique', () => {
    const ids = SOURCES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  test('every source has licence, url, attribution and a role', () => {
    for (const s of SOURCES) {
      expect(s.licence.length).toBeGreaterThan(0);
      expect(s.url).toMatch(/^(https?:\/\/|unknown$)/);
      expect(s.attribution.length).toBeGreaterThan(0);
      expect(['quran-text', 'translation', 'morphology', 'surah-info', 'word-meanings']).toContain(s.role);
    }
  });
  test('Bangla translations: at least two sources kept for redundancy', () => {
    expect(SOURCES.filter((s) => s.role === 'translation' && s.language === 'bn').length).toBeGreaterThanOrEqual(2);
  });
  test('the Arabic text entry forbids modification', () => {
    const arabic = SOURCES.find((s) => s.role === 'quran-text')!;
    expect(arabic.terms.join(' ')).toMatch(/not allowed|no modification/i);
  });
});
