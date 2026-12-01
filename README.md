# Quranic Arabic Teacher (Stage A prototype)

Offline-first Android app. React Native + Expo SDK 58. No account, no backend, no AI.
**Contains no Quranic or Arabic educational content yet** (see CONTENT_GAPS.md). Screens marked "UI FIXTURE" only test the app.

## Why React Native (not PWA)
Both work offline. This project needs a phone notification reminder, local file backup, and SQLite storage; native gives these most reliably, and it installs as a normal APK without hosting. PWA is simpler to host but weaker for reminders on Android. Decision is yours; code logic in `src/features` and `src/database` is reusable either way.

## Run tests (computer)
Needs Node.js 22.13 or newer (tests use the SQLite built into Node; nothing native to compile, no Visual Studio needed).
```
npm install
npm test          # Jest, 72 tests
npm run typecheck
```

## Preview on phone with Expo Go
1. `npx expo start`
2. Scan QR code with Expo Go on the phone (same Wi-Fi).
Limit: Expo Go supports only the latest SDK. If the store version of Expo Go does not yet support SDK 58, use the APK route.

## Build APK in the cloud (no Android Studio)
Before building: run `npm run update` so `assets/content.db` exists. The file `.easignore` makes sure that file is uploaded while your downloaded source files are not.
1. Make a free Expo account at expo.dev.
2. `npx eas-cli@latest login`
3. `npx eas-cli@latest build -p android --profile preview` (answer prompts; first run may ask to link the project).
4. When finished, download the `.apk` from the link shown.
Free-tier build limits and queue times change; check expo.dev pricing.
`android.package` in app.json is `com.rifat.quranicarabicteacher` - change before first build if you want another id; it cannot change after publishing.

## Install APK by USB
1. Phone: Settings > About phone > tap Build number 7 times > Developer options > enable USB debugging.
2. Connect with cable, choose File transfer. Copy the `.apk` to the phone.
3. On the phone open the file, allow "install unknown apps" for the file manager, install.

## Phone test checklist
- [ ] App opens; tabs work.
- [ ] Onboarding saves; reopen app, profile still there.
- [ ] Learn > Days 1-7 opens fixture lesson; Mark complete; Progress shows 1; close and reopen app, still 1.
- [ ] Practice > fixture quiz; result saved; Progress attempts count rises.
- [ ] Other days show "Verified content has not yet been added."
- [ ] Quran > Arabic typography test: marks above/below letters, letters join, right-aligned, readable, text selectable.
- [ ] Airplane mode: everything above still works.
- [ ] Settings > Export backup opens share sheet; Check backup file shows summary.

## Updating to a newer zip (least effort)
1. Unzip the new zip **over** your existing project folder and choose Replace. Your downloaded files in `content-source` and your `node_modules` stay (the zip never contains them).
2. In the project folder run `npm run update`. It installs packages, downloads the two GitHub data files if missing (about 31 MB, first time only), checks all content, and rebuilds `assets/content.db`.
3. `npx expo start --clear`.
Send me the printed summary from step 2 (counts, alignment, errors, warnings).

## Quran content (Stage B)
After placing the downloaded files as described in `content-source/README.md`:
1. `npm run content:build`  (checks the files; strict: 114 surahs, 6,236 ayat)
2. `npm run content:db`     (makes `assets/content.db` and updates `src/content/contentAsset.ts`)
3. `npx expo start --clear` and open the Quran tab. For an APK, build again after step 2.
Re-run steps 1-3 whenever the source files change. The phone keeps older copies of the content file (about the size of content.db each); clearing the app's storage removes them.

## App size
- The Android app is built for arm64 phones only (`expo-build-properties` in app.json). Very old 32-bit phones cannot install it.
- Each app build uses its own content file on the phone and removes the copies left by older builds.
- `npm run content:size` shows where the space in `assets/content.db` goes. `content.config.json` can leave out a translation id or set footnotes to false; then run `npm run content:db` again.
- To free space immediately after updating, export a backup in Settings, then clear the app's storage (Android Settings > Apps) and restore the backup.

## Known limitations
See docs/HANDOFF.md.
