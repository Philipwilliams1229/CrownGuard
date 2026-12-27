# The iOS app, the launch and the saves

Split out of CLAUDE.md on 2026-12-27, word for word. The Xcode wrap, how a new build reaches a device, "Play offline", the native copy of the save, the kept battle and the three save files.

**Newest rules**
- `CODE-RULES.md` is newer than this file: "What a kept wave holds" (what Retry Wave and CONTINUE put back, and `retryWave()`), "Launch and sound". Read it before changing either.
- Never change the appId, `server.hostname` or `iosScheme`: the saves on every device hang on them.
- A new progress key needs no work. A new DEVICE-wide setting must be added to `DEVICE` in `src/data/saveSlots.js`.

**See also:** `APP-STORE.md` (the owner's own steps), `ui.md` "The Settings window" (the save code), `campaign-and-map.md` "The new continent and the new campaign order" (old saves carried over), `castle.md` (`WORKS_V`, old castles), `performance-and-crashes.md` (the crash recorder). **Before the App Store:** `wishlist-and-open-threads.md` "BEFORE PUBLISHING" (no Retry Wave in the campaign) and the frame counter's default (`performance-and-crashes.md`, "A cooler phone").

## The iOS app (2026-10-16, owner request)

The game ships to the App Store as itself, wrapped by **Capacitor 8** (no
Swift rewrite): `capacitor.config.ts` (appId `com.philipwilliams.crownguard`:
never change it, nor `server.hostname`/`iosScheme`), the Xcode project in
`ios/` (Swift Package Manager, no CocoaPods). Free, iPhone + iPad. The owner
builds on their Mac and uploads to TestFlight: **`APP-STORE.md`** is their
step-by-step; keep it right when the flow changes. Pending: the owner's first
build (nothing native has been compiled yet: this container has no Swift or
Xcode, so keep edits under `ios/` few and plain, and say they're unbuilt).
- `npm run ios` = build + `cap sync ios` + open Xcode (Mac only);
  `npm run ios:sync` without the open. A new Capacitor plugin: `npm install`
  it, then `npx cap sync ios` (rewrites `ios/App/CapApp-SPM/Package.swift`;
  commit it). Generated and ignored: `ios/App/App/public` (the copied
  dist/), `capacitor.config.json`, `config.xml`.
- Native choices: iOS 17 minimum; landscape only on both (the iPad also
  `UIRequiresFullScreen`, deprecated in iPadOS 26 but still honoured; if an
  upload ever refuses it, list all four iPad orientations instead:
  TurnDevice covers upright); status bar hidden (`UIStatusBarHidden`, read by
  Capacitor); `ITSAppUsesNonExemptEncryption` false; `GameViewController`
  (bottom of `SceneDelegate.swift`) fades the home bar and defers edge swipes.
  Icon `AppIcon-512@2x.png` = `public/icon-512.png` x2 nearest-neighbour
  (opaque, as Apple requires); the launch image is plain #20242c.
- **Saves are mirrored natively** (`src/native/keep.js`): iOS may clear a web
  view's localStorage, so the app copies all of it to Capacitor Preferences
  (UserDefaults) a second after any change and on leaving the app, and puts
  it back at launch if the stamp key `cg-keep` is gone. `main.jsx` awaits
  `keepSaves()` and only then imports `boot.jsx` (the old entry), since the
  stores read their keys at module load. Web: does nothing.
  `node scripts/keep-test.mjs` tests it.
- **The web game opens the newest build** (owner, 2026-11-07: a home-screen
  icon kept showing the previous build after a push): GitHub Pages lets a
  browser reuse the page for 10 minutes. The build writes `version.json`
  (vite.config.js `versionFile`, the same stamp as `window.__BUILD__`, which is written into index.html and kept OUT of the scripts so a push downloads only what changed); at launch,
  on the web only, `freshen()` (src/native/fresh.js, awaited by main.jsx)
  fetches it past every cache and, if it is newer than the running build,
  reloads once from `?v=<built>`, which no cache holds (sessionStorage guard,
  2 s timeout, never in the app or the dev server). Only helps from the first
  build that carries it; until a device has loaded that one, wait the 10 min.
- **A stale page rescues itself** (owner, 2026-11-08: a gray screen after two
  pushes nine minutes apart): a page kept from before a push asks for
  `assets/` files the push replaced, so the bundle (and `freshen()` in it)
  never runs. A plain inline script in index.html, before the bundle, watches
  for an `assets/` script or stylesheet that fails to load, a failed
  `import("./boot.jsx")` (main.jsx calls `window.__cgBootFailed`), or an
  empty `#root` after 15 s (since 2026-12-27 only until the entry script runs, `__cgAlive`: a slow download is never
  thrown away), and reloads once a session from `?v=<now>`
  (sessionStorage `cg-stale`); if that was tried, or in the iOS app, it shows
  a "Reload Crownguard" button. Tested on a local build with a page whose
  bundle was missing. Pushing main twice inside 10 minutes is what strands a
  device on a build without this guard.
- **"Play offline" (owner, 2026-12-21: a flight; a SETTING, off for everyone unless turned on)**: Settings > Display
  (web build only; hidden in the iOS app, which always has its files, and on the dev server). On, `src/native/offline.js`
  registers `sw.js`, which vite.config.js's `offlineWorker` writes into dist at build with the list of every built file
  (~6 MB). It saves them all (cache `cg-offline-<built>`, a completion marker = "Ready" in the setting), serves pages
  network-first (6 s, then the saved copy) and everything else from the copy, never touches version.json (so
  `freshen()` still sees a push), and on each new build re-saves and drops the old copy. Off: unregistered, copy deleted
  (boot.jsx syncs it at every launch). An iPhone's home-screen app and Safari keep separate copies: turn it on where you
  play. Tested in headless Chromium (save, start offline, play, update to a new build, turn off); not yet on an iPhone.
- **Leaving pauses a battle** (web and app): `onAway` (`src/native/app.js`:
  page hidden, or the app going inactive) opens the pause menu in battle.
- **The default type needs no network**: Press Start 2P and Jersey 15 are in
  `public/fonts/` (Google's latin subset files, OFL) and load as self-hosted
  faces (`KEPT` in `ui/fonts.js`); other `?type=` options still fetch theirs.
- `public/privacy.html` is the App Store's privacy policy URL; if the game
  ever sends data anywhere, it and the App Store's privacy answers change.
  No support page yet (it needs a contact the owner picks).
- To check on a device: sound vs the silent switch, Copy/Share of the save
  code, speed on an older iPhone, the notch's safe areas, iPadOS 26 windows.

## A campaign battle is kept between waves (2026-11-20, owner request)

"If I close the game at wave 16, when I continue all my towers are where I had them, gold was the
same at the beginning of the wave, and wave 16 was up next." `src/data/checkpoint.js` keeps ONE record
(localStorage `crownguard.checkpoint.v1`, so it rides in the save code and the iOS mirror): the last
unfinished campaign battle, as the engine's retry snapshot (actions.js `takeSnapshot`, which now also
keeps a Gold Works' `mintBonus` / `paidTotal`, and the weather; the one list of what it holds is
in CODE-RULES.md) plus `g.run`. Written by
CrownguardGame.jsx `tickCheckpoint` at every horn (the wave as it began) and at every wave cleared, and
by `parkBattle` when the game is hidden or the battle left during a build phase (halls bought between
waves are kept). Cleared on a win (and never kept in the Endless March), on a loss (a retried wave then
keeps it again), when the level is started fresh, and by `resetProgress`. Mid-wave the record is the
wave's start, so a closed game replays that wave (owner, same day: fine even once Retry Wave
leaves the campaign, though quitting mid-wave then works as a retry). The title's CONTINUE resumes it directly (its line
reads "<level> · wave N next"); the map card shows "Resume at wave N" over a "Start Over".
`resumeBattle` lays it out with `restartWave`; the castle is the crown's as it stands now, the hero
wears the talents bought since. Hall XP: leaving banks the kept ledger (up to the kept wave's start)
and zeroes it, so the replayed wave is not counted twice; a killed app keeps the ledger unbanked in
the record. `g.ckLevel` names the level a battle keeps (null in Free Play and once left). Leaving for the map or the title (pause menu,
victory / defeat card) ENDS the battle as closing the app would (owner, 2026-11-27: it used to be un-paused and
ran on behind the map): `leaveBattle` parks it, banks the ledger and freezes it (`g.left`, held paused by the
main loop) until the next initGame. Checked in
headless Chromium: reload mid-wave, hide-then-reload in a build phase, leave mid-wave for the map.

## Three save files (2026-11-24, owner request)

"Start fresh games on my phone without losing all my campaign progress." The title screen's NEW
CAMPAIGN button is now SAVE FILES (`ui/SaveFilesModal.jsx`): three files, each a whole game (levels,
stars, xp, heroes, hall XP, castle works, a kept battle); PLAY another file or NEW GAME in an empty one
reloads into it; ERASE takes two taps. `src/data/saveSlots.js`: the file in use lives in the ordinary
keys (every store unchanged; an old save is File 1), the others packed in `crownguard.slots.v1`. A file
is every `crownguard.*` key except `DEVICE` (sound, prefs, sandbox, the iOS copy): a new progress key
joins the files with no change, a new DEVICE-wide setting must be added there. A switch writes both
files first, and `settleSlots()` (main.jsx, after keepSaves, before boot) finishes one cut off by a
reload. The save code carries all three files; a code from before files restores into the file in use
and keeps the other two (backup.js `restoreSave`). Settings' "Start the campaign over" still resets
only the file in use. Checked in a built copy (desktop and 844x390): switch, round trip byte-identical,
cut-off recovery, erase. Not yet tried in the iOS app.
