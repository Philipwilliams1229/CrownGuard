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
| `node scripts/rules-test.mjs` | engine rules that once broke unseen. A new rule fault gets a block here, shown failing on the code before | ~15 s |
| `node scripts/fuzz.mjs <seed> <seed>` | random legal battles, every tick checked: numbers finite, gold adds up, no hold by a dead man, a retry gives all back. ~20 seeds after an engine change | ~10 s a seed |
| `node scripts/play-test.mjs [view=1180x820] [view=874x402 notch=62]` | a robot plays the real game by its real buttons, the dev server or a built copy. Before a push | 3-7 min |
| `node scripts/lessons-test.mjs [view=1180x820]` | a new player who does only what Sir Aldric's cards say gets through the intro, the War Room, the map the first waves of Thornbrook Ford (Greenwood 2) and its victory card. After moving or renaming a HUD button | ~1 min |
| `node scripts/ahead-identity.mjs [from= to=] [ways=full,part,swap,back,flick]` | a board made ready while its card is read is the board its first frame paints | ~15 s a board |
| `node scripts/packs-test.mjs` | the figure files a build cuts out come back whole, and every foe is in the file its battle waits for | seconds |
| `node scripts/keep-test.mjs` | the iOS copy of the save | seconds |
| `node scripts/screen-test.mjs` | an iPhone home-screen app that opens one status bar short is filled out (iOS's part is played by the script) | ~20 s |
| `node scripts/map-identity.mjs`, `map-check.mjs`, `map-perf.mjs` | the campaign map: 44 pictures, taps and drags, cost | ~2 min |
| `node scripts/hall-battle.mjs level=<id> set=0..8` | every kind of hall in one real battle in a browser, errors listed | ~1 min |

- `sim.mjs` starts each wave at once and never runs a build-phase tick, so identical sims say nothing about what happens between waves.
- Restart the dev server after the last edit and before the last check: a lab's `import("/src/x.js")` of an edited file can be a second copy of the module.
- Many dev servers at once run out of file watchers (ENOSPC): start the extra ones with `server.watch: null` and restart them after each edit.
- Import the whole game (`CrownguardGame.jsx`) before hashing pictures: the sculptor numbers its materials as modules load, and a tie of one pixel goes by number. `ovh-identity.html` draws two frames; Iron's trees
  bake under a real time limit, so hold `performance.now` still or draw ~90 frames before comparing.
- Never edit `src/` while a browser test runs on the dev server: the reload resets its battle.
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
- **A scan that picks a foe to strike, leap to or aim at skips `isRising(e, tms)`** (bodies climbing out, monsters under water): `dealDamage` ignores such a body, so the blow is lost.
- `stunUntil` is set with `Math.max`, so a short stun never cuts a longer one. A chance is rolled once per event, never every tick until it fails (the storm's mud: `bogBy`).
- **No hold may last for ever:** whoever cannot hurt the foe it holds lets go after `SLIP_MS` 22 s (men, the Skyknight's eagle, Ysolde against a shield).
- Spikes and musket balls look every `SKEWER_STEP` of battle time (flyShots), the step of 1x at 60 frames, so they reach as far at every speed. A band whose size comes from a work or a level must also shrink.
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

**Memory: every kept canvas has one of three owners.** (1) A BOARD's picture (ground, scenery, castle, bridges, water) registers its clearer with `onBoard(fn)` (data/sun.js): called for a new sun AND for another board, it only drops things
(`release` / `releaseDeep`) and may run twice. (2) A FIGURE's goes with `onDay` and `dropFigures`. (3) An EFFECT every level uses wraps its Map in `shared()` and returns `asked(sprite)` (release.js): what a whole level never asked for goes back at the next.
- A small function made inside a big bake keeps ALL that bake's arrays alive while anyone holds it (the sea ice held 34 MB so): make it outside, handing it only what it reads.
- `releaseDeep` goes four levels down, and calls every getter an object lists: hide a lazy one (pix/newhalls `lazy`).
- `scripts/session-memory.mjs` plays ten late waves over four chapters in one page and prints the canvases held as each level opens.

**Only what is drawn** (trim.js): a new baked sprite paints into an array and goes through `cutPixels(bytes, w, h)`, or counts where it drew and uses `cutCanvas(big, box)`; its anchor moves by the returned x, y. One clear pixel stays round it. A baked figure frame's
canvas is no longer its BOX: place it by `rec.ox` / `rec.oy`, find its corner with `rec.cut`, its box with `rec.sheet`. Never cut one laid sheared or stretched, or whose canvas size is read (fx.js putRise).

**The next board is painted while its card is read** (ahead.js, from CampaignMap's own frame loop when nothing moves). So a one-time bake for a board is written in steps (steps.js: a generator that yields between pieces; `finish()` where it is needed now). A step never
leaves a shared scratch buffer half used; a dropped bake gives its canvases back. A painter that bakes on first use joins `restSteps`, in draw()'s own order: one that bakes to whoever asks first gives another picture in another order.
A bake kept part way holds sprites that another board gives back: drop it with `onBoard` too (a card left for its neighbour and opened again once lost every tree's shadow for the whole level).
`g.dry` = a board being made ready, no frame of a battle. Run `ahead-identity.mjs`.

**Heavy pictures are made between frames, before they are needed.** warm.js: an effect too big for its first frame gets a job there, asked for once what will need it is on the board. The castle's NEXT step of damage is made while it stands at this one (castle.js `NEXT`): its painters
yield only with the pen as they found it. A `warmOnce` job that answers true is called again, so a long bake can be sliced. To paint a hall apart from the board paint a copy (`still(t)`, rimefx.js): the live one at another moment jogs its wheel.

- `draw()` resets its own canvas after a frame that threw, so one fault costs one frame.
- **Nothing per frame that never changes:** a board's shapes, looks and clearances are worked out once and recognised by the array itself (DECOR, BRIDGES,
  RIVERS are new arrays on every start, even a restart), never by length or a text label.
- **A dropped canvas goes through `release()`** (release.js) when nothing else holds it. A new battle on another level calls `dropStatus()` and `dropFigures()`
  (`freshFigures`, CrownguardGame.jsx); a new store of figure frames is dropped there or on `onDay`, and one measured from a figure's drawing also on `onHeroStyle`.
- Never keep the ground canvas across frames: a re-bake releases it (the River Watch's river once stayed black for a whole level).
- **Big weather sheets go in weatherbake.js `big(slot, ...)`**, which holds one battle's and hands the old ones back; never `memo()`. `warm()` prepares only what the two
  Display switches will draw; painters ask `fxOn()`, which keeps the light picture until a switch thrown in mid-battle has its sheets.
- Bake ahead with `warmOnce(key, list)` (pixrigs.js) in quiet moments; Safari has no idle callback, so its queue runs on a 30 ms timer and must stay short. Its keys are forgotten with the board (`onBoard`) and at a level's start; a list
  that keeps its own place (the build crew's, builders.js `coldBuilders`) must start over at both too, or what was dropped is never made ahead again.
- Body-mark bakes (statusfx.js) paint with `note()` and end with `laid()`, which crops the canvas. Pictures that belong to no level (portraits, the title's people) are made inside `atNoon()` (data/sun.js).
- A hall painted on any canvas but the board's throws no shadow (sunset.js `noteHall`). A decor piece that paints itself at a fixed place (`rmgate`, `irgate`) goes in `NO_CAST`.
- `rigCrumble(type, variant, sheet)` (was `rigPixels`): a death's crumble as 13 strips on one canvas.
- Iron and the Greenwood share `overhaul/waterlive.js` and `treeart.js`; `buildLive(F, img, piers)` takes its own chapter's piers.
- A long per-pixel loop inside a long function runs slowly until the browser compiles it, and a bake runs once: put each row in its own small function.
- **The HUD's live numbers** (ui/hud/live.jsx): the game component draws the whole HUD, so it renders only when a word in the main loop's mirror block changes. A number that moves by itself (gold, life, hero bars, recharges, the countdown, a hall's record) goes into `hud.*`
  and is shown by a small `<Live of={hud.x}>`; never put one in `ui`. Anything else a render reads off `G.current` needs its own word in the mirror's comparison, or it goes stale. Ask what the purse can pay with `canPay(price)`: it notes the prices on the screen, and the loop redraws when one is crossed.
- HUD: each pixel icon is one path a colour, built once by `icon(rows)` (ui/hud/icons.jsx). A slow pulse animates only the opacity of still pictures, never `box-shadow`. An answer that must start over while it plays uses the twin class `cg-b`.
- A full-screen panel stops what it covers: `covered` (HomeScreen), `hushed` (CampaignMap), `coverRef` (the board).

## The campaign map

Nothing on it is baked on the page while a finger is on it (a worker does the sums; the compass rose too). Only a FIRST win paints its country in (`arrive.first`).
A closed map gives its pictures back one microtask later, so a turned device keeps them.

## Launch and sound

- The 15 s empty-screen reload applies only until the entry script runs (`window.__cgAlive`). After that nothing reloads by itself; a Reload button is offered after 2 minutes. A missing file still reloads once.
- **The figures come in packs (builds only):** scripts/lib/sheet-packs.mjs takes the frames of newheroes / newfoes / newunits out of the script into `assets/figures-<crown|greenwood|iron|hollow|rime>-<hash>.json` (plain ASCII, or Safari holds them at twice the size). pix/sheetpacks.js
  fetches them behind the title, the towers' sheets too, and `ui/Muster.jsx` holds a battle until its army, the crown and the learned towers are in (Back after 8 s). The dev server, labs and Node read the data modules whole; labs still await `loadHalls()`. After a new figure, or a foe in another army's waves, run
  `packs-test.mjs`; a new person on the title goes in its TITLE list. Never preload an optional file under `assets/` with a `<link>`: index.html takes a failed one for a stale page.
- The build stamp is `window.__BUILD__`, written into index.html, and must stay out of the scripts, or every push downloads the whole game again. Built scripts: `boot` (the game), `drawings`, `react`; vite.config.js `chunkOf` lets a file into `drawings` only if all it imports goes too.
- The page never zooms (`touch-action: pan-x pan-y` in index.html).
- The boot chunk's preload stays low priority (`bootPreload`, vite.config.js), or `version.json` times out behind it. The built script is ASCII (`asciiScript`), so a browser keeps it at one byte a letter.
- `sw.js` ("Play offline") lists each file with its SHA-256 and fetches only what changed.
- The iOS copy is never written, nor `cg-keep` set, until the copy has been read.
- sfx.js `heed()` applies sound settings live and rests the shared AudioContext while Sound is off or the page is hidden. Compare sound changes sample by sample, not by hash.
