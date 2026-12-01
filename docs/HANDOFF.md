# Handoff / progress file (keep this if chat limits reset)

## State: Stage A built; user approved Stage B SOURCE RESEARCH ONLY (some phone checks pending). No content added yet.

## Done
- Expo SDK 58 (React Native 0.88), TypeScript, Expo Router, expo-sqlite.
- Test-first logic (Jest, 72 tests): Leitner spaced repetition, quiz engine, session planner, self-assessment, streak, backup format/validation, SQLite migrations + progress/profile repos (run on real SQLite via Node's built-in node:sqlite), curriculum periods + content-provenance gate.
- Screens: Home, onboarding, Learn (60-day structure), lesson (fixture), Quran (empty state), Practice (fixture quiz), Progress, Settings (backup export + validate-only import), Arabic typography test.
- `expo export --platform android` bundles successfully.

## Not done / not verified
- Never run on a phone or emulator. No APK built.
- Screens verified by typecheck + bundling only (no UI tests).
- Restore (apply backup) not implemented. Reminders not implemented. Spaced-repetition and revision are logic-only, not wired to screens.
- Start-day placement rules in `assessment.ts` are a draft product decision - needs user review.

## Next (only after user approval)
Stage B per master prompt section 7, in batches, with sources + licences first.

## Stage B research done (see CONTENT_SOURCES.md)
Waiting for user choices: Arabic text (Tanzil proposed), Bangla translation (Zakaria/QuranEnc vs Muhiuddin Khan or Hoque/Tanzil), tafsir package(s), word-by-word/roots source, fonts. Also: personal use only, or APK shared with others?
Next after choices: write failing import-validation tests first (verbatim text, attribution kept, source metadata present), then importers. Do not add text before the user picks.

## Stage B step 1 built (2026-11-26): importer, no content bundled
- src/content: Tanzil parser/validator, QuranEnc parser, Corpus morphology parser + Buckwalter root conversion, buildContent, source registry. 103+ tests.
- tools/build-content.ts, tools/fetch-quranenc.ts, content-source/README.md (download steps).
- NOT done: user has not downloaded real files; real-data counts unverified; app does not yet load content (no SQLite content tables, no Quran Explorer UI, no attribution screen).
- Next after user runs `npm run content:build` and sends the summary: content tables migration, loader, Quran Explorer (surah/ayah, translation switch), attribution screen, root display. Tests first.

## Stage B step 2 built (2026-11-27): content database + Quran Explorer
- User ran `content:build` on real files and reported: ayat 6236; three Bangla translations 6236 each (tanzil-bn-bengali, tanzil-bn-hoque, quranenc-bengali-zakaria); morphologyRows 128219; wordRoots 49967; no errors, no warnings, no notes. (Reported by user; not independently re-checked.)
- Added: src/content/contentDb.ts + contentRepo.ts (tests), tools/build-content-db.ts (`npm run content:db`), metro.config.js (.db asset), src/content/contentAsset.ts (generated), Quran Explorer (surah list, ayat, translation switch, footnotes, roots per ayah), attribution screen.
- Verified in sandbox with FIXTURE data only: db build, count check, Android bundle with and without content.db. 114 tests pass.
- NOT verified: loading real content.db on the phone; Arabic Uthmani rendering on the phone; first-start copy time; roots-per-ayah usefulness.
- Known gaps: surah names (no verified source), per-word display (root list is per ayah by word number; word alignment not yet checked), Bangla word meanings, tafsir beyond Zakaria footnotes, bookmarks/notes, 60-day lessons, quizzes from verified content.

## Stage B step 3 built (2026-11-27)
- Surah names and info (user-supplied files in content-source/surah), validated against Tanzil counts at build time.
- Word alignment check + word-by-word roots display for aligned ayat (fallback list otherwise); root search (type Arabic root letters).
- Bookmarks and notes (migration 2: unique bookmark per ayah), list view for both.
- Backup format v2 (adds study days and quiz answers; still reads v1 files) and real restore (replaces all learner data, all-or-nothing, confirmation dialog).
- Daily reminder (expo-notifications): permission, time steppers, no duplicate schedules, reports success only when the system returns an id. NOT tested on a device; may not work in Expo Go.
- `npm run update` = npm install + content:build + content:db. Update flow: unzip over the old folder, run it.
- 152 tests pass; fixture end-to-end build + Android bundle checked. Real-data counts and alignment results come from the user's run.
- NOT done: Bangla word meanings (no source), tafsir beyond Zakaria footnotes, 60-day lessons, verified quizzes, vocabulary items for spaced repetition, conversation track, fonts.

## Stage B step 4 built (2026-11-28): root lessons
- User refocused the app: learn Arabic roots to understand the Quran when reciting; Quran reader is secondary and frozen.
- Data: `npm run content:fetch` downloads wbw database + corrected morphology; build joins them (roots from the fork; v0.4 root stored next to it; ayah 37:130 not joined because word counts differ).
- Roots tab: 20 lessons of 5 roots by frequency (top 100 roots = about 61% of root-bearing words). Lesson screen: root, count, common Bangla renderings, example word forms. Quiz: 2 question types per root (which root does this word come from; which Bangla meaning is used for the root), distractors drawn only from data and never from that root's own meanings. Results feed spaced repetition (1, 2, 4, 8, 16 days); Practice tab and Roots tab show reviews due.
- Verified in sandbox with the real wbw and fork files: 20 lessons, 200 questions, every top-100 root has a unique form and meanings. The Arabic text file in that run was a TEST-ONLY stand-in from the wbw database, deleted afterwards (never shipped).
- 197 tests pass. NOT verified on a phone.
- Next candidates: IslamHouse root dictionary import (needs the file), Bangla UI strings, root detail screen from search, example ayah text in lessons.

## Update 2026-11-28 (alignment)
- User's real build: alignment 6120 of 6236 matched after the pause-sign fix. Remaining mismatches included the first ayah of surahs 2,3,4,5,6,7,8,10 with exactly 4 extra words (Bismillah at the start of verse 1 in the Arabic file; the corpus counts it separately). Now handled: the prefix text is taken from the file's own 1:1, excluded from the word count, and stored as prefix_words; word display shows those words without roots.
- User's real v0.4-vs-fork comparison: compared 49,894; exact 39,871; hamza-only 9,713; different 310; only v0.4 73; only fork 374. Content DB 32.9 MB.
- To check after the next run: how many ayat still mismatch (use npm run content:inspect -- 2:181 for a sample).

## Update 2026-11-29: phone-test fixes (see docs/ISSUES.md)
- Performance: root forms and meanings are precomputed tables (root_forms, root_meanings); one shared content connection opened at app start; notes loaded per surah.
- Quiz: lookalike roots and lookalike Bangla options, random forms per attempt, result summary, retake; Practice modes (weak, mixed, due, random).
- UI: theme system (light/dark, 4 colours, 2 size settings) stored in the settings table; tab icons (@expo/vector-icons, added to package.json); Quran back button; root search messages and "Find this root in the Quran".
- Removed the old 60-day lesson/[day] screen and fixture quiz from the app (curriculum module and tests remain).
- 231 tests pass; Android bundle check passes with content database. NOT yet checked on a phone.
- To get these on the phone: unzip over the folder, npm run update, then rebuild the APK (npx eas-cli@latest build -p android --profile preview) or test in Expo Go (npx expo start --clear).

## Update 2026-11-30: second phone-test round (see docs/ISSUES.md 12-14)
- Quran: results open at the ayah (highlighted, searched root marked), search results kept when going back.
- Content file slimmed: WITHOUT ROWID tables, no English/Bangla/Arabic per word (examples stored with each root form), no old roots table (roots per ayah and root search now use the corrected roots in the words table). Roots from v0.4 are still compared at build time and reported.
- content.config.json (translations, footnotes), npm run content:size.
- Android: arm64 only; force-dark off (plugin plugins/withNoForceDark.js, checked via prebuild); userInterfaceStyle automatic; Appearance.setColorScheme follows the app's mode setting.
- Old content-<version>.db copies are deleted at start (best effort, not verified on a device).
- 236 tests pass; bundle check passes. Not yet checked on a phone.
