import fs from 'fs';
import path from 'path';
import { parseSurahNames, parseSurahMeta, mergeSurahInfo, validateSurahCounts } from '../surahInfo';

describe('parsers', () => {
  test('names: array of number+name', () => {
    expect(parseSurahNames([{ number: 1, name: 'N1' }, { number: 2, name: 'N2' }])).toEqual([{ number: 1, name: 'N1' }, { number: 2, name: 'N2' }]);
  });
  test('names: rejects bad entries', () => {
    expect(() => parseSurahNames([{ number: 'x', name: 'a' }])).toThrow('surah name entry');
    expect(() => parseSurahNames({})).toThrow('list');
  });
  test('info: accepts the original supplied layout (extra fields ignored, index as text)', () => {
    const r = parseSurahMeta([{ place: 'Mecca', type: 'Makkiyah', count: 7, title: 'T', index: '001', pages: '1', juz: [] }]);
    expect(r).toEqual([{ index: 1, count: 7, place: 'Mecca' }]);
  });
  test('info: rejects missing count', () => {
    expect(() => parseSurahMeta([{ index: '001', place: 'Mecca' }])).toThrow('surah info entry');
  });
});

describe('mergeSurahInfo', () => {
  test('joins names and info by surah number', () => {
    expect(mergeSurahInfo([{ number: 1, name: 'N1' }], [{ index: 1, count: 7, place: 'Mecca' }])).toEqual([{ surah: 1, name: 'N1', place: 'Mecca', count: 7 }]);
  });
  test('throws when the two lists cover different surahs', () => {
    expect(() => mergeSurahInfo([{ number: 1, name: 'a' }], [{ index: 2, count: 1, place: 'Mecca' }])).toThrow('same surahs');
  });
});

describe('validateSurahCounts', () => {
  const info = [{ surah: 1, name: 'a', place: 'Mecca', count: 2 }, { surah: 2, name: 'b', place: 'Medina', count: 1 }];
  test('matching counts: no errors', () => {
    expect(validateSurahCounts(info, new Map([[1, 2], [2, 1]]))).toEqual([]);
  });
  test('count mismatch and missing surah are reported', () => {
    const e = validateSurahCounts(info, new Map([[1, 3]]));
    expect(e).toContain('Surah 1: info lists 2 ayat but the Arabic text has 3.');
    expect(e).toContain('Surah 2: listed in info but not found in the Arabic text.');
  });
  test('surah in text but not in info is reported', () => {
    expect(validateSurahCounts([], new Map([[5, 1]]))).toContain('Surah 5: found in the Arabic text but not listed in info.');
  });
});

describe('bundled surah data files (typing check)', () => {
  const dir = path.resolve(__dirname, '../../../content-source/surah');
  const names = parseSurahNames(JSON.parse(fs.readFileSync(path.join(dir, 'surah-names-ar.json'), 'utf8')));
  const meta = parseSurahMeta(JSON.parse(fs.readFileSync(path.join(dir, 'surah-info.json'), 'utf8')));
  test('114 surahs numbered 1..114 in both files', () => {
    expect(names.map((n) => n.number)).toEqual(Array.from({ length: 114 }, (_, i) => i + 1));
    expect(meta.map((m) => m.index)).toEqual(Array.from({ length: 114 }, (_, i) => i + 1));
  });
  test('ayah counts add up to 6236', () => {
    expect(meta.reduce((s, m) => s + m.count, 0)).toBe(6236);
  });
  test('names are Arabic letters and spaces only', () => {
    for (const n of names) expect(n.name).toMatch(/^[\u0621-\u064A\u0671 ]+$/);
  });
  test('28 Madinan surahs, rest Meccan', () => {
    expect(meta.filter((m) => m.place === 'Medina')).toHaveLength(28);
    expect(meta.every((m) => m.place === 'Medina' || m.place === 'Mecca')).toBe(true);
  });
  test('merge works on the real files', () => {
    expect(mergeSurahInfo(names, meta)).toHaveLength(114);
  });
});
