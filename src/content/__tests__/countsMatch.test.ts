import { countsMatch } from '../countsMatch';

describe('countsMatch', () => {
  test('same numbers in a different key order still match', () => {
    expect(countsMatch({ ayat: 2, translations: { a: 1, b: 2 } }, { translations: { b: 2, a: 1 }, ayat: 2 })).toBe(true);
  });
  test('a different number does not match', () => {
    expect(countsMatch({ ayat: 2, translations: { a: 1 } }, { ayat: 2, translations: { a: 2 } })).toBe(false);
  });
  test('a missing key does not match', () => {
    expect(countsMatch({ ayat: 2, translations: { a: 1, b: 1 } }, { ayat: 2, translations: { a: 1 } })).toBe(false);
  });
});
