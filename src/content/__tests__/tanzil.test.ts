import { parseTanzilFile, validateQuranRows, compareAlignment } from '../tanzil';

// FIXTURE TEXT ONLY: placeholder strings, not Quranic text.
const sample = ['# header line 1', '# header line 2', '1|1|FIX-A', '1|2|FIX|B with a pipe', '2|1|FIX-C', '', '# footer'].join('\n');

describe('parseTanzilFile', () => {
  test('reads rows, keeps comment lines in order, keeps text verbatim (including extra pipes)', () => {
    const r = parseTanzilFile(sample);
    expect(r.headerLines).toEqual(['# header line 1', '# header line 2', '# footer']);
    expect(r.rows).toEqual([
      { surah: 1, ayah: 1, text: 'FIX-A' },
      { surah: 1, ayah: 2, text: 'FIX|B with a pipe' },
      { surah: 2, ayah: 1, text: 'FIX-C' },
    ]);
  });
  test('handles Windows line endings and a leading BOM', () => {
    const r = parseTanzilFile('\uFEFF1|1|FIX-A\r\n1|2|FIX-B\r\n');
    expect(r.rows.map((x) => x.text)).toEqual(['FIX-A', 'FIX-B']);
  });
  test('does not trim spaces inside the text', () => {
    expect(parseTanzilFile('1|1| FIX  A ').rows[0].text).toBe(' FIX  A ');
  });
  test('malformed line throws with the line number', () => {
    expect(() => parseTanzilFile('1|1|ok\nbad line')).toThrow('Line 2');
  });
  test('non-numeric surah throws', () => {
    expect(() => parseTanzilFile('x|1|t')).toThrow('Line 1');
  });
});

describe('validateQuranRows', () => {
  const rows = [
    { surah: 1, ayah: 1, text: 'a' }, { surah: 1, ayah: 2, text: 'b' }, { surah: 2, ayah: 1, text: 'c' },
  ];
  test('passes when surahs and ayat are complete for the given expectations', () => {
    expect(validateQuranRows(rows, { surahs: 2, totalAyat: 3 })).toEqual([]);
  });
  test('default expectations are 114 surahs and 6236 ayat, so a tiny file fails', () => {
    const errs = validateQuranRows(rows);
    expect(errs).toContain('Expected 114 surahs but found 2.');
    expect(errs).toContain('Expected 6236 ayat but found 3.');
  });
  test('gap in ayah numbering is reported', () => {
    const gap = [{ surah: 1, ayah: 1, text: 'a' }, { surah: 1, ayah: 3, text: 'b' }];
    expect(validateQuranRows(gap, { surahs: 1, totalAyat: 2 })).toContain('Surah 1: expected ayah 2 but found 3.');
  });
  test('duplicate ayah is reported', () => {
    const dup = [{ surah: 1, ayah: 1, text: 'a' }, { surah: 1, ayah: 1, text: 'a' }];
    expect(validateQuranRows(dup, { surahs: 1, totalAyat: 2 })).toContain('Surah 1: expected ayah 2 but found 1.');
  });
  test('empty text in the Arabic source is an error', () => {
    expect(validateQuranRows([{ surah: 1, ayah: 1, text: '' }], { surahs: 1, totalAyat: 1 })).toContain('Surah 1 ayah 1: empty text.');
  });
});

describe('compareAlignment', () => {
  const base = [{ surah: 1, ayah: 1, text: 'a' }, { surah: 1, ayah: 2, text: 'b' }];
  test('identical keys: no errors', () => {
    expect(compareAlignment(base, [{ surah: 1, ayah: 1, text: 'x' }, { surah: 1, ayah: 2, text: 'y' }])).toEqual({ errors: [], warnings: [] });
  });
  test('missing and extra keys are errors', () => {
    const r = compareAlignment(base, [{ surah: 1, ayah: 1, text: 'x' }, { surah: 1, ayah: 9, text: 'z' }]);
    expect(r.errors).toEqual(['Missing in translation: 1:2', 'Extra in translation: 1:9']);
  });
  test('empty translation text is only a warning (merged ayat exist)', () => {
    const r = compareAlignment(base, [{ surah: 1, ayah: 1, text: 'x' }, { surah: 1, ayah: 2, text: '' }]);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual(['Empty translation text at 1:2']);
  });
});
