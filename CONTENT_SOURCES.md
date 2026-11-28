# Content sources

Stage A bundles **no** educational content. No Quran text, translation, Tafsir, roots or grammar records are included.

| Item | Source | Licence / redistribution | Status |
|---|---|---|---|
| UI fixtures (`src/fixtures/uiFixtures.ts`) | Written for this app | n/a - not educational | Labelled "UI FIXTURE" on screen |
| Arabic typography test strings (`src/app/typography.tsx`) | Written for this app | n/a - letter + mark combinations, not words | Not educational |

Every future content record must carry: source name, maintainer, URL/dataset id, version, retrieval date, licence, redistribution permission, reference, review status. See `SourceMeta` in `src/features/curriculum/lessonRecord.ts`. The app hides educational lessons that lack this or are not reviewed.

---

# Stage B source research (researched 2026-11-25; NOTHING below is bundled yet)

Status key: CLEAR = terms read and allow our use with conditions; PARTIAL = some terms read, open questions; UNVERIFIED = not checked.
These are candidates only. The user chooses; nothing is added until chosen.

## 1. Arabic Quran text
| Candidate | Terms found | Status |
|---|---|---|
| Tanzil Quran text (Uthmani / simple) - tanzil.net/download | CC BY 3.0. Verbatim copies may be copied and distributed; changing the text is not allowed; keep Tanzil copyright notice in files containing it; (Tanzil docs also ask for a link to tanzil.net) | CLEAR |
Conditions for us: never edit the text (our import must be byte-for-byte; no re-normalising); show attribution + link in app; keep Tanzil header in the data file.

## 2. Bangla translation (pick one primary; app keeps translation separate from text)
| Candidate | Terms found | Status |
|---|---|---|
| Abu Bakr Zakaria (QuranEnc key `bengali_zakaria`; has footnotes) | QuranEnc: may download and re-publish if: 1) no modification/addition/deletion; 2) cite publisher + source QuranEnc.com; 3) state version number; 4) keep transcript info in the document; 5) notify QuranEnc of notes; 6) update to latest QuranEnc version; 7) no inappropriate ads. Formats: CSV, XLS, XML, API | CLEAR (7 conditions) |
| Muhiuddin Khan (Tanzil `bn.bengali`) | Tanzil translations page: non-commercial use only; otherwise get permission from translator/publisher; link back to tanzil.net/trans if using more than 3 translations; redistributing Tanzil's list elsewhere not allowed without permission | PARTIAL (non-commercial only; translator's own copyright not checked) |
| Zohurul Hoque (Tanzil `bn.hoque`) | Same Tanzil translation terms as above | PARTIAL |
| Bengali - Rowad Translation Center (QuranEnc) | Same QuranEnc terms as above (not read separately for this edition) | PARTIAL |
Note: translations differ; the choice is the user's. Tanzil states no translation is 100% accurate and cannot guarantee authenticity.

## 3. Tafsir (Bangla; each package separately selectable)
| Candidate | Terms found | Status |
|---|---|---|
| Al-Mukhtasar fi Tafsir al-Quran al-Karim - Bengali (QuranEnc) | Listed on QuranEnc under Bengali; QuranEnc's general terms are above; edition-specific terms not read | PARTIAL |
| Zakaria translation footnotes (QuranEnc) | Footnotes are part of the Zakaria text; same QuranEnc terms; footnotes cite classical sources (e.g. Fathul Qadir) | CLEAR (as part of Zakaria text) |
| Quran.com Bengali tafsirs: Fathul Majid; Abu Bakr Zakaria (King Fahd Complex); Ibn Kathir (Tawheed Publication); Ahsanul Bayaan (Bayaan Foundation) | Available only through Quran Foundation API. Their terms: display only; no redistribution; no prepackaged database or build-time bundle; offline copy only via Content Sync (re-sync at least every 7 days) and only for resources available in Content Sync; developer account, privacy policy required. Which Bengali tafsirs are in Content Sync not verified. Per-edition publisher licences not verified. | PARTIAL - cannot be bundled; conflicts with simple offline APK |

## 4. Word-by-word, roots, grammar analysis
| Candidate | Terms found | Status |
|---|---|---|
| Quranic Arabic Corpus (corpus.quran.com; Kais Dukes, Univ. of Leeds) | Morphology data under GNU GPL plus corpus terms of use; FAQ: free for non-commercial use, research use, cite in publications. The morphology file provides segmentation, POS tags, lemma, root and grammatical features. Per-word meanings are not in this file (the website shows English word translation separately; downloadability not checked). No Bangla meanings. Data still described as undergoing correction. GPL obligations if the app is distributed to others not analysed. | PARTIAL |
| Bangla word-by-word meanings | Quran.com/Quran Foundation list Bangla word-by-word resources; source/licence of the Bangla set not verified; Content Sync terms above apply | UNVERIFIED |
| Our own Bangla meanings from English glosses | NOT allowed under project rules (would be invented/unreviewed translation) | REJECTED |

## 5. Fonts
| Candidate | Terms found | Status |
|---|---|---|
| Noto Sans Arabic, Scheherazade | Noto Sans Arabic is SIL OFL 1.1 (seen in another project's notice); Scheherazade named as Tanzil's font; licences not read first-hand | UNVERIFIED |
| KFGQPC Hafs Uthmanic Script | Tanzil uses it by default; licence not read | UNVERIFIED |

## 6. Not researched
Grammar/Nahw/Sarf lesson text, quiz questions, everyday conversation track.

## Sources read (links)
- https://tanzil.net/trans/ (translation terms) and https://tanzil.net/docs/faq
- Tanzil text licence text as quoted in De Gruyter and npm tanzil-downloader notices
- https://quranenc.com/tl/browse/bengali_zakaria/16/2 (terms and policies panel)
- https://corpus.quran.com/faq.jsp
- https://api-docs.quran.foundation/legal/developer-terms/ (updated 2026-11-20)
- https://quran.com/tafsirs (Bengali tafsir list)


---

# Decisions (2026-11-26): personal use only; free and easy; keep redundant options

| Role | Primary | Redundant / backup |
|---|---|---|
| Arabic text | Tanzil Uthmani (no alternative needed; text must not be modified) | none |
| Bangla translation | Abu Bakr Zakaria via QuranEnc (clear republish terms, has footnotes) | Muhiuddin Khan and Zohurul Hoque via Tanzil (non-commercial; fine for personal use). User can switch between all three in the app. |
| Roots / grammar tags | Quranic Arabic Corpus v0.4 | QuranMorph (Birzeit University SinaLab, lemma + POS, same 1:1:1 location format, site sina.birzeit.edu/quran): licence UNVERIFIED, NOT integrated until its terms are read |
| Bangla word meanings | none verified yet | candidates need a licence check; Quran Foundation route not suitable (no bundling) |
| Tafsir | Zakaria footnotes (come with the translation) | QuranEnc Al-Mukhtasar Bengali tafsir: edition terms still to confirm before adding |

Personal-use note: the Tanzil translations and the Corpus are free for non-commercial use; this app is not sold or shared. If that ever changes, re-check every source above.
The importer (`npm run content:build`) keeps header/licence lines, records SHA-256 of every input file, and refuses a strict build unless the Arabic text has 114 surahs and 6,236 ayat with contiguous numbering.


---

# Surah names and info (added 2026-11-27; files supplied by the user, found online)

| Item | What is used | Provenance / licence | Status |
|---|---|---|---|
| `content-source/surah/surah-names-ar.json` | Surah number and Arabic name, 114 entries | Original source not recorded by the user. Typed into the project from the supplied list; compare with your original file. | UNVERIFIED source; format only |
| `content-source/surah/surah-info.json` | Surah number, ayah count, place of revelation (Mecca/Medina) | Layout of the supplied file matches `source/surah.json` of github.com/semarketir/quranjson, whose repository lists MIT licence. The exact supplied file's origin is unverified. | PARTIAL |

Checks: the importer compares every ayah count with the Tanzil Arabic text (any difference is a build error); the tests check 114 surahs, counts adding up to 6,236, Arabic-letter-only names and 28 Madinan surahs. English titles are transliterations and are not used (project rule: no transliteration). Page numbers and juz data from the original are not used.
Place of revelation is shown as given; scholars differ on the classification of some surahs.

# Word alignment (added 2026-11-27)
`npm run content:build` compares the number of space-separated words in each Tanzil ayah with the highest word number the Corpus lists for that ayah. Ayat that match are shown word by word with their roots; the rest fall back to a plain list by word number. The build prints how many ayat matched and examples of those that did not.


---

# Roots and Bangla word meanings (added 2026-11-28)
Full review, cross-checks and numbers: `docs/SOURCE_REVIEW.md`.
- Roots: corrected corpus fork (primary, Arabic script) compared with Quranic Arabic Corpus v0.4 (user's file). The build reports how many roots differ and stores the v0.4 root next to the corrected one.
- Bangla word meanings: `wordbyword.db` (SadaqaWorks Word-By-Word-Quran-Android, via its fork ekorudi/wbw-Quran). Code is MIT; the meanings data has no separate licence or author credit, so it is for personal use only and its source is still to be confirmed.
- Both files are downloaded by `npm run content:fetch` (raw.githubusercontent.com) and are never edited.
- Not yet imported: the IslamHouse Bangla root dictionary (needs the PDF or DOC file).
