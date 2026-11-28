# content-source: files you download yourself (personal use)

Put the files below here, **unedited** (the terms forbid changing the text). Then run `npm run content:build`.
This folder's data is not part of the code. Do not share it publicly.

## 1. Arabic text (required) - Tanzil
1. Open https://tanzil.net/download (button labels may differ slightly).
2. Quran text type: **Uthmani**. Output: **Text (with aya numbers)**. Leave other options at their defaults.
3. Save as: `content-source/tanzil/quran-uthmani.txt`

## 2. Bangla translations from Tanzil (two, for redundancy)
1. Open https://tanzil.net/trans/
2. File format: **Text (with aya numbers)**.
3. In the Bengali rows, click **Download** for "Muhiuddin Khan" and for "Zohurul Hoque".
4. Save as: `content-source/tanzil/translations/bn.bengali.txt` (Muhiuddin Khan) and `content-source/tanzil/translations/bn.hoque.txt` (Zohurul Hoque)

## 3. Bangla translation from QuranEnc (Abu Bakr Zakaria, with footnotes)
Run `npm run content:fetch-quranenc`. It saves 114 raw files into `content-source/quranenc/bengali_zakaria/`.

## 4. Roots and grammar tags - Quranic Arabic Corpus
1. Open https://corpus.quran.com/download and enter an email address (verification only, per the page).
2. Download version 0.4 morphology data.
3. Save as: `content-source/corpus/quranic-corpus-morphology-0.4.txt`

## 5. Build and check
`npm run content:build`
- Needs the Arabic file. Other sources are skipped if missing (a missing one is listed in `notes`).
- A strict build expects 114 surahs and 6,236 ayat. Any mismatch prints errors and exits with an error.
- Output goes to `content-build/` (`content.json`, `report.json`).
- Send me the printed summary (counts, errors, warnings). Do not paste the data itself.
