// Single source of truth for where content comes from and under what terms.
// Terms summarised from the sources' own pages (read 2026-11-25/26). Shown on the attribution screen.
export type Source = {
  id: string;
  role: 'quran-text' | 'translation' | 'morphology' | 'surah-info' | 'word-meanings';
  language: string;
  name: string;
  url: string;
  licence: string;
  attribution: string;
  terms: string[];
  fileHint: string;
};

export const SOURCES: Source[] = [
  {
    id: 'tanzil-uthmani',
    role: 'quran-text',
    language: 'ar',
    name: 'Tanzil Quran text (Uthmani)',
    url: 'https://tanzil.net',
    licence: 'Creative Commons Attribution 3.0',
    attribution: 'Tanzil Project, tanzil.net',
    terms: [
      'Permission to copy and distribute verbatim copies; changing the text is not allowed.',
      'Copyright notice must be included in all verbatim copies and in files derived from or containing a substantial portion.',
      'Source (Tanzil.net) must be clearly indicated, with a link to tanzil.net.',
    ],
    fileHint: 'content-source/tanzil/quran-uthmani.txt',
  },
  {
    id: 'quranenc-bengali-zakaria',
    role: 'translation',
    language: 'bn',
    name: 'Bengali translation by Abu Bakr Zakaria (with footnotes)',
    url: 'https://quranenc.com/en/browse/bengali_zakaria',
    licence: 'QuranEnc republication terms',
    attribution: 'QuranEnc.com (Noble Quran Encyclopedia)',
    terms: [
      'No modification, addition, or deletion of the content.',
      'Clearly refer to the publisher and the source (QuranEnc.com).',
      'Mention the version number when re-publishing the translation.',
      'Keep the transcript information inside the document.',
      'Notify QuranEnc.com of any note on the translation.',
      'Update the translation to the latest version from QuranEnc.com.',
      'No inappropriate advertisements.',
    ],
    fileHint: 'content-source/quranenc/bengali_zakaria/1.json ... 114.json',
  },
  {
    id: 'tanzil-bn-bengali',
    role: 'translation',
    language: 'bn',
    name: 'Bengali translation by Muhiuddin Khan (Tanzil)',
    url: 'https://tanzil.net/trans/bn.bengali',
    licence: 'Tanzil translation terms (non-commercial)',
    attribution: 'Tanzil Project, tanzil.net/trans',
    terms: [
      'Non-commercial purposes only; otherwise get permission from translator or publisher.',
      'Link back to tanzil.net/trans if more than three Tanzil translations are used in an app.',
      'Redistributing Tanzil list in another website is not allowed without permission.',
    ],
    fileHint: 'content-source/tanzil/translations/bn.bengali.txt',
  },
  {
    id: 'tanzil-bn-hoque',
    role: 'translation',
    language: 'bn',
    name: 'Bengali translation by Zohurul Hoque (Tanzil)',
    url: 'https://tanzil.net/trans/bn.hoque',
    licence: 'Tanzil translation terms (non-commercial)',
    attribution: 'Tanzil Project, tanzil.net/trans',
    terms: [
      'Non-commercial purposes only; otherwise get permission from translator or publisher.',
      'Link back to tanzil.net/trans if more than three Tanzil translations are used in an app.',
    ],
    fileHint: 'content-source/tanzil/translations/bn.hoque.txt',
  },
  {
    id: 'qac-morphology-0.4',
    role: 'morphology',
    language: 'ar',
    name: 'Quranic Arabic Corpus morphology v0.4',
    url: 'https://corpus.quran.com',
    licence: 'GNU General Public License + corpus terms of use',
    attribution: 'Kais Dukes, Quranic Arabic Corpus, corpus.quran.com',
    terms: [
      'Permission to copy and distribute verbatim copies of the file; changing it is not allowed.',
      'May be used in any website or application if the source is clearly indicated with a link to corpus.quran.com.',
      'Copyright notice must be reproduced in all works derived from or containing a substantial portion of the file.',
      'Free for non-commercial use.',
    ],
    fileHint: 'content-source/corpus/quranic-corpus-morphology-0.4.txt',
  },
  {
    id: 'surah-names-ar',
    role: 'surah-info',
    language: 'ar',
    name: 'Arabic surah names (file supplied by the user)',
    url: 'unknown',
    licence: 'Unverified - original source not recorded',
    attribution: 'Supplied by the user; original source not recorded',
    terms: ['Plain list of surah numbers and Arabic names; shown unmodified. Source and licence still to be confirmed.'],
    fileHint: 'content-source/surah/surah-names-ar.json',
  },
  {
    id: 'surah-info-quranjson',
    role: 'surah-info',
    language: 'en',
    name: 'Surah ayah counts and place of revelation (file supplied by the user)',
    url: 'https://github.com/semarketir/quranjson',
    licence: 'MIT (stated by the quranjson repository; the exact supplied file is unverified)',
    attribution: 'quranjson project (semarketir), as supplied by the user',
    terms: [
      'Only index, ayah count and place of revelation are used. English titles, page numbers and juz data in the original file are not used.',
      'Place of revelation is shown as given in the file; scholars differ on the classification of some surahs.',
      'MIT licence: keep the copyright and licence notice with copies.',
    ],
    fileHint: 'content-source/surah/surah-info.json',
  },
  {
    id: 'wbw-bangla',
    role: 'word-meanings',
    language: 'bn',
    name: 'Bangla and English word-by-word meanings (wordbyword.db)',
    url: 'https://github.com/SadaqaWorks/Word-By-Word-Quran-Android',
    licence: 'Repository code: MIT. Licence and authorship of the word meanings themselves are not stated.',
    attribution: 'SadaqaWorks Word-By-Word-Quran-Android (copy: github.com/ekorudi/wbw-Quran)',
    terms: [
      'MIT licence applies to the repository code: keep the copyright notice.',
      'The meanings data has no separate licence or author credit in the repository: personal use only, source still to be confirmed.',
      'Meanings are shown as given; correctness has not been reviewed by a scholar.',
    ],
    fileHint: 'content-source/wbw/wordbyword.db',
  },
  {
    id: 'qac-fork-roots',
    role: 'morphology',
    language: 'ar',
    name: 'Corrected Quranic Arabic Corpus morphology (Arabic-script roots)',
    url: 'https://github.com/mustafa0x/quran-morphology',
    licence: 'Derived from Quranic Arabic Corpus v0.4 (GNU GPL); the fork has no separate licence file',
    attribution: 'mustafa0x, fork of the Quranic Arabic Corpus by Kais Dukes (corpus.quran.com)',
    terms: [
      'Derived from the Quranic Arabic Corpus: its copyright notice and GPL terms apply.',
      'The fork lists added roots and root/lemma fixes compared with v0.4; roots are used as given.',
      'Roots are compared with v0.4 at build time; disagreements are reported, not edited.',
    ],
    fileHint: 'content-source/morphology-fork/quran-morphology.txt',
  },
];
