export type AyahRow = { surah: number; ayah: number; text: string; footnotes?: string };

export type ParsedTranslation = {
  id: string;
  label: string;
  language: string;
  kind: 'translation' | 'tafsir';
  headerLines: string[];
  rows: AyahRow[];
  sha256?: string;
};
