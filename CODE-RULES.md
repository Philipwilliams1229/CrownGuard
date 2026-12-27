# Code rules: speed, memory, saves, tests

Read this before touching `src/engine/`, `src/render/`, the campaign map, the save code or the launch. It is what the December 2026
speed and bug pass learned, each rule from a fault shown failing first. Art rules live in `art/STYLE-GUIDE.md`.

## Tests to run (each says what it does in its header)

| Command | What it proves | Time |
|---|---|---|
| `node scripts/frame-identity.mjs save=a.json`, change, `against=a.json` | ten whole battles: every pixel and the whole game state. A speed-up leaves all of them the SAME | ~40 s |
| `node scripts/engine-identity.mjs <src before> [<src now>]` | two engines in step, field by field, naming the first that differs | ~1 min |
| `node scripts/quiet-test.mjs` | nothing hangs in the air or stops half way when a wave ends (all 126 hall forms) | seconds |
| `node scripts/resume-test.mjs` | what a retried wave and a kept battle must put back | seconds |
| `node scripts/keep-test.mjs` | the iOS copy of the save | seconds |
| `node scripts/map-identity.mjs`, `map-check.mjs`, `map-perf.mjs` | the campaign map: 44 pictures, taps and drags, cost | ~2 min |
| `node scripts/hall-battle.mjs level=<id> set=0..8` | every kind of hall in one real battle in a browser, errors listed | ~1 min |

- `sim.mjs` starts each wave at once and never runs a build-phase tick, so identical sims say nothing about what happens between waves.
- Restart the dev server after the last edit and before the last check: a lab's `import("/src/x.js")` of an edited file can be a second copy of the module.
- Many dev servers at once run out of file watchers (ENOSPC): start the extra ones with `server.watch: null` and restart them after each edit.
- On a busy machine compare processor time or counts, not frames a second. Import the engine's modules one after another in a test (an old
  import cycle breaks when they load side by side).

## The engine (`src/engine/`)

- `updateGame` (update.js) is a list of passes. The main loop plays a long frame in up to four even steps of about 34 ms of game time, so 4x and
  Power saver hit as hard as 2x. A caller that runs one big step a frame measures the old, weaker behaviour.
- **Between waves `settle` runs** (also behind the victory card): it lets shots, logs, boats, blades, crews and reloads finish and rest. A new hall
  clock that only a battle runs down, or a crew that only moves in combat, must be added there, or it freezes for the whole build phase.
- **Slows go through `slowFoe(e, pct, until, tms)`** (slow.js), never `slowPct` / `slowUntil` by hand: each lasts its own time, the strongest running
  one rules. A mark takes the larger strength only while the old one still runs, and never shortens it.
- **Whoever lights a burn signs it** (`e.burnSrc = the hall's id`), or its kills pay nobody.
- **A scan that picks a target skips `isRising(e, tms)`** (bodies climbing out, monsters under water).
- `getStats(t)` hands out ONE kept answer per hall: never write to it, copy it first. Anything new that changes a hall's numbers joins its key.
- The men of a band share one list of the foes in their circle (`inCircle`, runMelee): no foe may move while the men act.
- A trap keeps the numbers it was laid with (`st0`). The ballistae take turns by `castleCd.bow`; `castleCd.shot` is the bowmen's.
- Lieutenants' throws, like lightning, pass over halls whose men fight in the field (`takesShock`, build.js).
- `u.dazedBy` (`"bolt"` / `"stomp"`) says which stars are drawn; no rule reads it.
- `isGuest(t)` (data/sandbox.js) names the foes that never march in a Free Play army.

## What a kept wave holds

One rule, "WHAT A KEPT WAVE HOLDS" in `engine/actions.js` (BATTLE_KEEPS, HALL_KEEPS, menOf, SWEPT; the weather's part is `keepWeather` / `layWeather`).
Retry Wave and CONTINUE both come back from it. Anything new that lasts from one wave to the next must join it and `resume-test.mjs`. No ids, no times, every field optional.
- Before anything wipes, replaces or switches the save while a battle is up, set `g.ckLevel = null` (SettingsPanel `onForget`): `location.reload()` hides the page, and `parkBattle` would write the old battle into the new save.
- A wave is put back only through `retryWave()`; starting a level first banks the hall XP left in a kept record; never save React's profile at a battle's end, pass `loadProfile()`.
- `g.time` restarts at 0 every battle. A picture stamped with it is cleared in weatherfx.js `resetSky()`, or uses `performance.now()`.

## Drawing (`src/render/`)

- `draw()` resets its own canvas after a frame that threw, so one fault costs one frame.
- **Nothing per frame that never changes:** a board's shapes, looks and clearances are worked out once and recognised by the array itself (DECOR, BRIDGES,
  RIVERS are new arrays on every start, even a restart), never by length or a text label.
- **A dropped canvas goes through `release()`** (release.js) when nothing else holds it. A new battle on another level calls `dropStatus()` and `dropFigures()`
  (`freshFigures`, CrownguardGame.jsx); a new store of figure frames is dropped there or on `onDay`, and one measured from a figure's drawing also on `onHeroStyle`.
- Never keep the ground canvas across frames: a re-bake releases it (the River Watch's river once stayed black for a whole level).
- **Big weather sheets go in weatherbake.js `big(slot, ...)`**, which holds one battle's and hands the old ones back; never `memo()`. `warm()` prepares only what the two
  Display switches will draw; painters ask `fxOn()`, which keeps the light picture until a switch thrown in mid-battle has its sheets.
- Bake ahead with `warmOnce(key, list)` (pixrigs.js) in quiet moments; Safari has no idle callback, so its queue runs on a 30 ms timer and must stay short.
- Body-mark bakes (statusfx.js) paint with `note()` and end with `laid()`, which crops the canvas. Pictures that belong to no level (portraits, the title's people) are made inside `atNoon()` (data/sun.js).
- A hall painted on any canvas but the board's throws no shadow (sunset.js `noteHall`). A decor piece that paints itself at a fixed place (`rmgate`, `irgate`) goes in `NO_CAST`.
- `rigCrumble(type, variant, sheet)` (was `rigPixels`): a death's crumble as 13 strips on one canvas.
- Never release `overhaul/iron/places.js` BAKE on a change of board: its pictures are shared with the kits. Iron and the Greenwood share `overhaul/waterlive.js` and `treeart.js`; `buildLive(F, img, piers)` takes its own chapter's piers.
- A long per-pixel loop inside a long function runs slowly until the browser compiles it, and a bake runs once: put each row in its own small function.
- HUD: each pixel icon is one path a colour, built once by `icon(rows)` (ui/hud/icons.jsx). A slow pulse animates only the opacity of still pictures, never `box-shadow`. An answer that must start over while it plays uses the twin class `cg-b`.
- A full-screen panel stops what it covers: `covered` (HomeScreen), `hushed` (CampaignMap), `coverRef` (the board).

## The campaign map

Nothing on it is baked on the page while a finger is on it (a worker does the sums; the compass rose too). Only a FIRST win paints its country in (`arrive.first`).
A closed map gives its pictures back one microtask later, so a turned device keeps them.

## Launch and sound

- The 15 s empty-screen reload applies only until the entry script runs (`window.__cgAlive`). After that nothing reloads by itself; a Reload button is offered after 2 minutes. A missing file still reloads once.
- The boot chunk's preload stays low priority (`bootPreload`, vite.config.js), or `version.json` times out behind it. The built script is ASCII (`asciiScript`), so a browser keeps it at one byte a letter.
- `sw.js` ("Play offline") lists each file with its SHA-256 and fetches only what changed.
- The iOS copy is never written, nor `cg-keep` set, until the copy has been read.
- sfx.js `heed()` applies sound settings live and rests the shared AudioContext while Sound is off or the page is hidden. Compare sound changes sample by sample, not by hash.
