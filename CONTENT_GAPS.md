# Content gaps (Stage A)

Nothing below is included. Each needs a verified source, redistribution permission, and human review before Stage B.

1. Arabic Quran text - need a traceable source whose licence allows bundling.
2. Bangla Quran translation - need translator, source, redistribution permission.
3. Tafsir (Bangla; English optional) - each package needs author, edition, permission.
4. Quranic word-by-word data, word meanings, roots, patterns - need a sourced dataset.
5. Nahw/Sarf lesson text for the 60-day plan - need reviewed, sourced material.
6. Quiz questions (reading, Harakat, vocabulary, grammar) - need reviewed sources.
7. Everyday-conversation track - need reviewed MSA examples.
8. Arabic font and Bangla font - choose licensed fonts (app currently uses Android system fonts).

## Update after Stage B research (2026-11-25)
- Items 1-3 now have candidate sources (see CONTENT_SOURCES.md); user must choose. Nothing bundled.
- Item 4: roots/morphology candidate found (Quranic Arabic Corpus), but it has English glosses only. Bangla word meanings: no verified licensed source yet.
- Item 3: Bangla tafsir packages on Quran.com cannot be bundled (Quran Foundation terms). QuranEnc Bengali tafsir terms need edition-level confirmation.
- Item 8: fonts still unverified.
- Items 5, 6, 7 not researched.

## Update 2026-11-26
- Decided sources and backups: see CONTENT_SOURCES.md "Decisions".
- Still open: Bangla word meanings; QuranMorph licence; Al-Mukhtasar Bengali tafsir terms; fonts; lessons, quizzes, conversation track.
- Data files not yet downloaded or checked by the user. Counts unverified until `npm run content:build` is run on real files.

## Update 2026-11-27
- Surah names: now present from a user-supplied file; its original source and licence are still unconfirmed.
- Still open: Bangla word meanings; QuranMorph licence; Al-Mukhtasar Bengali tafsir terms; fonts; 60-day lesson text; quiz questions; everyday-conversation track; vocabulary/revision items (the spaced-repetition logic exists but has no verified items to schedule).

## Update 2026-11-28
- Bangla word meanings: now present (wbw database), but unreviewed by a scholar and with no data licence or author credit.
- Bangla meaning of each root: still missing; the IslamHouse root dictionary is the candidate (needs the file and a parser).
- Lessons now come from data (frequency of roots). Still no grammar lessons, no conversation track.
