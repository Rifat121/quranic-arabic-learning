import type { ContentData } from './build';

// Optional project file content.config.json: which Bangla translations to include, and whether to keep footnotes.
// Fewer translations or no footnotes make the app smaller.
export type ContentConfig = { translations?: string[]; footnotes?: boolean };

export function parseConfig(json: unknown): ContentConfig {
  const j = (json ?? {}) as Record<string, unknown>;
  const out: ContentConfig = {};
  if (j.translations !== undefined) {
    if (!Array.isArray(j.translations) || !j.translations.every((t) => typeof t === 'string')) throw new Error('"translations" must be a list of text values.');
    out.translations = j.translations as string[];
  }
  if (j.footnotes !== undefined) {
    if (typeof j.footnotes !== 'boolean') throw new Error('"footnotes" must be true or false.');
    out.footnotes = j.footnotes;
  }
  return out;
}

export function applyConfig(data: ContentData, cfg: ContentConfig): { data: ContentData; notes: string[] } {
  const notes: string[] = [];
  let translations = data.translations;
  if (cfg.translations) {
    const built = new Set(data.translations.map((t) => t.id));
    for (const id of cfg.translations) if (!built.has(id)) notes.push(`content.config.json lists a translation that was not built: ${id}`);
    translations = translations.filter((t) => cfg.translations!.includes(t.id));
  }
  if (cfg.footnotes === false) translations = translations.map((t) => ({ ...t, rows: t.rows.map((r) => ({ ...r, footnotes: '' })) }));
  return { data: { ...data, translations }, notes };
}
