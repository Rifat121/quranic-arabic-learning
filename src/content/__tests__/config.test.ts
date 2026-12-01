import { applyConfig, parseConfig } from '../config';
import type { ContentData } from '../build';

const tr = (id: string) => ({ id, label: id, language: 'bn', kind: 'translation' as const, headerLines: [], rows: [{ surah: 1, ayah: 1, text: 'T', footnotes: 'FN' }] });
const data = { sources: { quranText: { id: 'x', headerLines: [], sha256: 'a' }, morphology: null }, quran: [], translations: [tr('a'), tr('b'), tr('c')], wordRoots: [] } as ContentData;

describe('parseConfig', () => {
  test('keeps valid fields, ignores others', () => {
    expect(parseConfig({ translations: ['a'], footnotes: false, _help: 'x' })).toEqual({ translations: ['a'], footnotes: false });
  });
  test('wrong types are rejected', () => {
    expect(() => parseConfig({ translations: 'a' })).toThrow('translations');
    expect(() => parseConfig({ footnotes: 'no' })).toThrow('footnotes');
  });
});

describe('applyConfig', () => {
  test('no config keeps everything', () => {
    expect(applyConfig(data, {}).data.translations.map((t) => t.id)).toEqual(['a', 'b', 'c']);
  });
  test('only the listed translations are kept, in their original order', () => {
    expect(applyConfig(data, { translations: ['c', 'a'] }).data.translations.map((t) => t.id)).toEqual(['a', 'c']);
  });
  test('an unknown id is reported, not ignored silently', () => {
    expect(applyConfig(data, { translations: ['a', 'zzz'] }).notes).toEqual(['content.config.json lists a translation that was not built: zzz']);
  });
  test('footnotes can be left out', () => {
    expect(applyConfig(data, { footnotes: false }).data.translations[0].rows[0].footnotes).toBe('');
    expect(applyConfig(data, { footnotes: true }).data.translations[0].rows[0].footnotes).toBe('FN');
  });
  test('the original data object is not changed', () => {
    applyConfig(data, { footnotes: false, translations: ['a'] });
    expect(data.translations).toHaveLength(3);
    expect(data.translations[0].rows[0].footnotes).toBe('FN');
  });
});
