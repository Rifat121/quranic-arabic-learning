import type { SqlDriver } from '../database/driver';
import type { ContentData } from './build';
import type { Source } from './sources';
import { computeRootForms, computeRootMeanings } from './rootTables';

// Separate read-only content database (content.db). Learner data stays in qat.db.
const SCHEMA = `
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE sources (
  id TEXT PRIMARY KEY, role TEXT NOT NULL, language TEXT NOT NULL, name TEXT NOT NULL, url TEXT NOT NULL,
  licence TEXT NOT NULL, attribution TEXT NOT NULL, terms TEXT NOT NULL, header_lines TEXT NOT NULL, sha256 TEXT
);
CREATE TABLE ayat (surah INTEGER NOT NULL, ayah INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (surah, ayah)) WITHOUT ROWID;
CREATE TABLE translations (id TEXT PRIMARY KEY, label TEXT NOT NULL, language TEXT NOT NULL, kind TEXT NOT NULL);
CREATE TABLE translation_ayat (
  translation_id TEXT NOT NULL, surah INTEGER NOT NULL, ayah INTEGER NOT NULL, text TEXT NOT NULL, footnotes TEXT NOT NULL,
  PRIMARY KEY (translation_id, surah, ayah)
) WITHOUT ROWID;
CREATE TABLE surahs (surah INTEGER PRIMARY KEY, name TEXT NOT NULL, place TEXT NOT NULL, count INTEGER NOT NULL);
CREATE TABLE ayah_words (
  surah INTEGER NOT NULL, ayah INTEGER NOT NULL, text_words INTEGER NOT NULL, corpus_words INTEGER NOT NULL, aligned INTEGER NOT NULL, prefix_words INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (surah, ayah)
);
CREATE TABLE words (
  surah INTEGER NOT NULL, ayah INTEGER NOT NULL, word INTEGER NOT NULL, root TEXT, PRIMARY KEY (surah, ayah, word)
) WITHOUT ROWID;
CREATE TABLE root_forms (root TEXT NOT NULL, arabic TEXT NOT NULL, count INTEGER NOT NULL, example_bn TEXT NOT NULL, example_ref TEXT NOT NULL, PRIMARY KEY (root, arabic)) WITHOUT ROWID;
CREATE TABLE root_meanings (root TEXT NOT NULL, rank INTEGER NOT NULL, bn TEXT NOT NULL, count INTEGER NOT NULL, PRIMARY KEY (root, rank)) WITHOUT ROWID;
CREATE TABLE roots (root TEXT PRIMARY KEY, occurrences INTEGER NOT NULL, rank INTEGER NOT NULL);
`;

export async function writeContentDb(db: SqlDriver, data: ContentData, sources: Source[], meta: { builtAt: string }): Promise<void> {
  await db.exec('BEGIN');
  try {
    await db.exec(SCHEMA);
    await db.run('INSERT INTO meta (key, value) VALUES (?, ?)', ['builtAt', meta.builtAt]);

    const present = new Map<string, { headerLines: string[]; sha256: string | null }>();
    present.set(data.sources.quranText.id, { headerLines: data.sources.quranText.headerLines, sha256: data.sources.quranText.sha256 });
    if (data.sources.morphology) present.set(data.sources.morphology.id, { headerLines: data.sources.morphology.headerLines, sha256: data.sources.morphology.sha256 });
    if (data.sources.surahNames) present.set(data.sources.surahNames.id, { headerLines: [], sha256: data.sources.surahNames.sha256 });
    if (data.sources.surahMeta) present.set(data.sources.surahMeta.id, { headerLines: [], sha256: data.sources.surahMeta.sha256 });
    if (data.sources.wbw) present.set(data.sources.wbw.id, { headerLines: [], sha256: data.sources.wbw.sha256 });
    if (data.sources.forkRoots) present.set(data.sources.forkRoots.id, { headerLines: [], sha256: data.sources.forkRoots.sha256 });
    for (const t of data.translations) present.set(t.id, { headerLines: t.headerLines, sha256: t.sha256 ?? null });
    for (const s of sources) {
      const p = present.get(s.id);
      if (!p) continue;
      await db.run(
        'INSERT INTO sources (id, role, language, name, url, licence, attribution, terms, header_lines, sha256) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [s.id, s.role, s.language, s.name, s.url, s.licence, s.attribution, JSON.stringify(s.terms), JSON.stringify(p.headerLines), p.sha256],
      );
    }

    for (const a of data.quran) await db.run('INSERT INTO ayat (surah, ayah, text) VALUES (?,?,?)', [a.surah, a.ayah, a.text]);
    for (const t of data.translations) {
      await db.run('INSERT INTO translations (id, label, language, kind) VALUES (?,?,?,?)', [t.id, t.label, t.language, t.kind]);
      for (const r of t.rows) {
        await db.run('INSERT INTO translation_ayat (translation_id, surah, ayah, text, footnotes) VALUES (?,?,?,?,?)', [t.id, r.surah, r.ayah, r.text, r.footnotes ?? '']);
      }
    }
    for (const s of data.surahs ?? []) await db.run('INSERT INTO surahs (surah, name, place, count) VALUES (?,?,?,?)', [s.surah, s.name, s.place, s.count]);
    for (const w of data.ayahWords ?? []) {
      await db.run('INSERT INTO ayah_words (surah, ayah, text_words, corpus_words, aligned, prefix_words) VALUES (?,?,?,?,?,?)', [w.surah, w.ayah, w.textWords, w.corpusWords, w.aligned ? 1 : 0, w.prefixWords ?? 0]);
    }
    for (const w of data.words ?? []) {
      await db.run('INSERT INTO words (surah, ayah, word, root) VALUES (?,?,?,?)', [w.surah, w.ayah, w.word, w.root]);
    }
    for (const f of computeRootForms(data.words ?? [])) await db.run('INSERT INTO root_forms (root, arabic, count, example_bn, example_ref) VALUES (?,?,?,?,?)', [f.root, f.arabic, f.count, f.exampleBn, f.exampleRef]);
    for (const m of computeRootMeanings(data.words ?? [])) await db.run('INSERT INTO root_meanings (root, rank, bn, count) VALUES (?,?,?,?)', [m.root, m.rank, m.bn, m.count]);
    for (const r of data.rootStats ?? []) await db.run('INSERT INTO roots (root, occurrences, rank) VALUES (?,?,?)', [r.root, r.occurrences, r.rank]);
    await db.exec('COMMIT');
  } catch (e) {
    await db.exec('ROLLBACK');
    throw e;
  }
}
