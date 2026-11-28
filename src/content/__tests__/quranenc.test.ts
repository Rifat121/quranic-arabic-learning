import { parseQuranEncSura } from '../quranenc';

describe('parseQuranEncSura', () => {
  const item = { sura: '1', aya: '2', translation: 'FIX-T', footnotes: 'FIX-N' };
  test('accepts an object with a result array', () => {
    expect(parseQuranEncSura({ result: [item] })).toEqual([{ surah: 1, ayah: 2, text: 'FIX-T', footnotes: 'FIX-N' }]);
  });
  test('accepts a bare array and numeric fields', () => {
    expect(parseQuranEncSura([{ sura: 3, aya: 4, translation: 'FIX-U', footnotes: '' }])).toEqual([{ surah: 3, ayah: 4, text: 'FIX-U', footnotes: '' }]);
  });
  test('missing footnotes becomes empty string', () => {
    expect(parseQuranEncSura([{ sura: 1, aya: 1, translation: 'x' }])[0].footnotes).toBe('');
  });
  test('rejects unknown shapes', () => {
    expect(() => parseQuranEncSura({ nope: true })).toThrow('QuranEnc response');
  });
  test('rejects an item with no translation field', () => {
    expect(() => parseQuranEncSura([{ sura: 1, aya: 1 }])).toThrow('translation');
  });
});
