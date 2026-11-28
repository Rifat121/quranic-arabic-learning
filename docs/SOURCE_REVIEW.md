# Review of the source list supplied by the user (2026-11-28)

What was actually checked, and what was not. "Checked" means I opened the page or ran the data.

## Used in the app now
| Source | What I checked | Result |
|---|---|---|
| Quranic Arabic Corpus v0.4 (corpus.quran.com) | Terms on its download page, earlier in the project | Used for roots; the user's own build loads 128,219 rows and 49,967 words with a root |
| Corrected corpus fork (github.com/mustafa0x/quran-morphology) | Downloaded and read. It is a fork of v0.4 with Arabic-script roots; README lists fixes (added roots, root and lemma fixes). No separate licence file. | Primary source of roots: 77,429 words, 50,268 with a root, 1,651 distinct roots |
| Bangla word-by-word list (the `wordbyword.db` file in github.com/ekorudi/wbw-Quran, a fork of SadaqaWorks/Word-By-Word-Quran-Android) | Downloaded and inspected: 77,430 words, Bangla and English meaning for every word, no duplicates, no empty meanings. Repository code is MIT. The meanings data has no separate licence and no author credit. | Used as the source of Bangla word meanings (personal use). Correctness of the meanings is not scholar-reviewed. |
| shobdequran.com (sources page) | Read. It states that its Bangla word meanings come from this same `wbw-Quran` database and its roots from the corrected corpus fork. | Not independent confirmation: same data. |

## Cross-checks run on real files
- Word numbering: the Bangla list, its built-in corpus table and the corrected fork agree for every ayah except 37:130 (4 words vs 3). That ayah is not joined; its words get no root.
- The roots inside the Bangla database file (49,967 words) are the same number as the user's v0.4 build (49,967): they are v0.4 roots.
- Fork vs those v0.4 roots, 49,894 words in both: 39,780 identical; 9,707 differ only in hamza spelling (for example a root written with plain alif in v0.4); 407 (0.8%) are real differences (for example a root v0.4 gives as one thing and the fork corrects to another). 73 words have a root only in v0.4; 374 only in the fork.
- Frequency: the 100 most frequent roots cover 30,570 of 50,268 words that have a root (60.8%).
- Every Bangla-database root converts to Arabic with the app's Buckwalter table (0 failures).

## Looked at, not imported
| Source | What I checked | Decision |
|---|---|---|
| IslamHouse "Quran-er artho bujhar sohoj obhidhan" (islamhouse.com/bn/books/734980) | Page read: authors Abu Bakr Muhammad Zakaria and Ali Hasan Taiyyab; entries arranged by root (about 1,750 roots according to the description); PDF 2.1 MB and DOC 6.1 MB; terms of reuse are not shown on the page. | Best candidate for a Bangla meaning of each root. Needs the file (not reachable from my environment) and a parser; not imported yet. |
| Arabic Almanac / ejtaal.net | Page read: web lookup for Hans Wehr, Lane, Hava and about 20 root dictionaries. | Reference only: no data download. |
| alquraninstitute.net word-by-word reader | Page read: a commercial institute's reader, "all rights reserved", no download. | Reference only; not copied. |
| Lane's Lexicon (tyndalearchive.com) | The page could not be opened by my tool. | Not checked. |
| Al-Mufradat (archive.org), Doha Historical Dictionary, Islamhouse PDF "bn_quranic_word_bangla.pdf" | Not opened. | Not checked. |

## Method notes copied from the supplied file (kept)
A root has no single fixed meaning; the meaning of a word depends on its pattern, grammar and context. The app therefore shows a root's Bangla renderings as a family with counts, not as one definition.

## Real-file numbers from the user's machine (2026-11-28)
Fork vs the user's v0.4 file: 49,894 words compared; 39,871 identical; 9,713 hamza spelling only; 310 real differences; 73 only in v0.4; 374 only in the fork.
(My earlier 407 came from the v0.4-derived roots inside the Bangla database file, which differ slightly from the user's v0.4 file.)
