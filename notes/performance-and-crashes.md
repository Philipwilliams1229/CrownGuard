# Speed, heat, memory, crashes and the crash report

Split out of CLAUDE.md on 2026-12-27, word for word. What made the phone hot, slow or crash, what was done, how to read a crash report, and the plan for a WebGL renderer.

**Newest rules**
- **`CODE-RULES.md` comes first** (2026-12-27): the rules for drawing, memory and bakes, and the tests that prove a speed-up changed nothing.
- 60 frames a second, 30 with Power saver. There is no 24.
- Lighting effects and Weather effects are both OFF by default. A new whole-board light pass must read `lightingOn()` and switch itself off cleanly.
- A canvas nobody holds any more goes through `release()`.
- The frame counter is on by default only while the owner tests: turn it off before publishing.
- The WebGL renderer has not been started. It starts when the owner says so.
- `VITE_REPRO=1` builds carry the phone test harness. The real build never does.

**See also:** `sound.md` (sounds must be unplugged once played), `campaign-and-map.md` "The new continent" (the map's lag), `app-launch-and-saves.md`, `art/briefs/speed-pass-2026-12-27.md` (what the speed pass changed in play).

## The phone crash audit (2026-11-18, owner: "crashed with some pretty good progress")

Fable's audit: most likely iOS killed the page for memory. Fixed the same day (not yet seen on a phone):
- **Figure bakes** (`src/render/pix/bake.js`): a baked frame no longer keeps its sculpt buffer
  (`px`, ~42 bytes a pixel; every walk of every figure held ~420 MB); `rimOf` re-sculpts through
  `rec.remake()` the first time a light falls on it. The canvases are held to `BAKE_BUDGET` 96 MB,
  oldest-asked clips dropped first (`bakeStats()`). `warmPix` no longer bakes every figure up front:
  `pixRec` warms a type's walk the first time it is drawn. Measured ~12 MB of bakes mid-battle.
- **Lightning** (weatherbake.js): each stroke's sprite sits in its own 8-entry `BOLTS` cache, not
  `MEMO`. Its ground marks were cut (owner: "way too much and last for too long"): weatherfx.js
  `SCORCH_SIZE` 0.3 (was 0.5 of the blast), `SCORCH_LIFE` 2 s (was 4.5), `SCORCH_A` 0.7,
  `CRACK_LIFE` 1.4 s (was 3.6). Not yet looked at during a strike.
- **Guards:** `draw()` is wrapped like `updateGame` (one fault costs a frame, logged once); boot.jsx
  has an error boundary (`Shield`) with a Reload button.
- **The crash recorder** (`src/native/crashlog.js`): errors (update / draw / window / promise /
  screen) go to localStorage `cg-crash`; the battle writes a heartbeat `cg-beat` every 10 s (realm,
  wave, bake MB); a clean leave removes it, so a beat found at launch is logged as "unclean-exit"
  (almost always a memory kill). Settings > Progress > Crash reports copies it. It caught one bug
  at once: the storm's warm-up threw `wu is not defined` (weatherfx.js `warm`, fixed).
- **The Log Roller froze the game** (owner, same day: placing one "almost froze", and it was the
  last thing placed before the crash): its reach is 999 (whole map), and the range ring baked a
  ~4000 px canvas for it (~107 ms and ~128 MB on the Mac; every new size or colour, e.g. the fog
  thinning, baked another, up to 60 kept). rangering.js now skips a ring wholly off the board or
  over `WHOLE_MAP` 500 (real reaches end near 320), holds its bakes to `RING_BUDGET` 24 MB, and
  paints only the band round the line (pixel-identical, 48 rings compared; a 316 ring 25 -> 5 ms).
- **Frame timings on the device** (2026-11-25, owner: ~10 fps on the level after a won one, iPhone only;
  a restart fixed it, muting did NOT, a 20 s pause did NOT; nothing carries over in headless Chromium:
  draw time, script time, canvas memory, DOM all flat across levels). `src/render/perfmark.js`: draw.js
  marks its passes (`pm("ground" | "under" | "prep" | "actors" | "castle" | "fx" | "light" | "weather" |
  "grade")`), the main loop times the engine, the draw and its whole run; `PERF.now` holds a second's
  averages. The frame counter reads `fps · ms` (ms of the game's own code a frame). The crash log keeps a
  `perf` sample after 15 s of combat in every battle and a `slow` one when a battle stays under 20 fps for
  5 s (fps, loop rate, js / upd / draw ms, the passes, longest gap, battle number since launch, foes, halls,
  bake MB, DOM canvases, sun, screen). Low fps with few ms of game code = the browser's own work (GPU,
  compositing), not our painters. Headless Chromium here runs ~20 fps on 3-6 ms (software compositing).
  Measured the same day in Chromium, the win -> map -> next level path allocates canvases: the title's map
  warm-up ~236 MB made (31 kept), the campaign map ~45 MB, a level ~60-80 MB; ~235 MB alive at the next
  level's start before a GC. No canvas is ever released explicitly (width = 0) anywhere in src/.
  **Tested on the owner's iPhone the same day, NOT reproduced** (iOS 18.7, Safari tab and home-screen app, dev and
  production builds, the old sound code put back): leftover connected sound nodes up to 170,000, ~200-270 MB of live
  canvases, forced and real 20-wave wins then March On by the real buttons, and a level won by hand then the next one
  played: all held 60 fps (~4-6 ms of game code). The owner: it struck at once on the next level, before any hall or
  wave; it did not come back that day, even in the live app. So it is an intermittent state of the phone (a restart
  clears it), not something the game does every time. The recorder above went live so the next one is caught: ask for
  Settings > Progress > Crash reports (a `slow` entry; low fps with few ms = the browser's own work). Its sample also
  keeps `domNodes`, `audioLeft` (sound nodes still plugged in), `upS` (seconds since launch) and `standalone`.
  **The phone test harness** (dev, or a build made with `VITE_REPRO=1`; nothing of it ships otherwise):
  `src/dev/canvaswatch.js` notes every canvas made (live count and MB); `src/dev/repro.js` shows buttons in the top
  left: Start old / fixed sound (plays a level to a real win at 3x, taps March On and the map card's button, measures
  the next level), Play by hand (posts a reading every 5 s), Sound stress (piles up dead sound nodes 10,000 at a time).
  Readings go to POST /__perf, written to `.shots/perf.jsonl` (vite.config.js `perfSink`, dev and `vite preview`). It
  drives the game through `window.__cg` (CrownguardGame.jsx) and must import nothing from the engine: a static import
  there split the engine into other chunks in a build and broke its load order (an import cycle). `?untidy` / the old
  sound button turns tidy.js's unplugging off. Serve to a phone: `npx vite --host` (add `VITE_REPRO=1` for a
  home-screen icon, which opens the bare address), or build with `VITE_REPRO=1` and `npx vite preview --host --outDir`.
  Found on the way, not fixed: the campaign map's first open froze the phone ~30 s; in Safari with its toolbars (a
  292-pt tall page) CampaignMap's view / `far` effects loop ("Maximum update depth") and the screen crashes. Then it hit the home-screen app twice (crash log, 2026-11-28, React #185 thrown from `syncFar` on leaving a Muster battle; not reproduced in Chromium at 874x402 / 874x292 / turned): guarded 2026-11-30, the map's two ResizeObservers read sizes on the next frame (never inside the observer's delivery) and `syncFar` sets `far` only when it really changes (`farRef`). Pending: no #185 in the next crash reports.
- **First report from the recorder** (same day, Whalebone wave 3, "screen": `l.ms` undefined): the
  wave preview's foe icon (`pixIcon`) asks for the `idle` clip, and the sea serpent has none.
  pixrigs.js `clipFrame` now falls back to the walk for a missing idle (or attack) clip. Settings'
  Copy crash report shows a "Copied!" tag.

## A cooler phone (2026-11-22, owner request; on main the same day)

"I was playing on my iphone 18 pro last night and it got so hot. I was in the hallowfen." The
research: the ENGINE is cheap (`sim.mjs --perf`: 0.2-0.5 ms a tick with 270 foes); the heat is the
drawing, and the loop redrew the whole board on every screen refresh (120 a second on a ProMotion
phone), paused or not. Measured in desktop Chromium on a frozen Bellmarsh fight under a full Blood
Moon (6 halls, 50 raise effects up), old -> new: 290 foes 7.3 -> 4.0 ms a frame and 1948 -> 1685
sprite stamps; 145 foes 5.7 -> 2.5 ms; pixels painted a frame ~22 -> ~17.6 million (the board is
1.9 million). Not yet measured or seen on a phone. Pending the owner's playtest on their iPhone. (It was built
in a worktree and pushed straight to origin/main, so the Desktop folder's own main was left behind.)
- **Pacing** (CrownguardGame.jsx, the main loop's header): the battle is drawn `prefs.fps` times a
  second: **60 normally, 30 with Power saver** (Settings, Display; owner, same day, after trying a
  24 / 30 / 60 selector: "drop the 24 option. 60 normal and 30 on power saver", and no jump to 60
  while a hall is dragged at 30: "i dont think its that big of a deal"; `FPS_CHOICES` in prefs.js;
  a saved 24 or an old `saver: true` loads as 30). Frames come due on a clock of their own, so any
  rate a screen can't divide evenly still averages true. **The frame counter** (`prefs.showFps`, default ON while the owner
  tests; turn the default off before publishing to the App Store): a small bright green number in
  the screen's upper right corner in a battle, frames painted in the last second (it reads 4 when
  paused and 30 while nothing moves: that is the saving, not a fault). The engine takes the real
  time between the frames it runs (capped at 70 ms, was 50), so the game's speed is the same
  (checked at 24 / 30 / 60 on made-up 60 and 120 Hz screens: exact rates, equal game time).
  The board is REPAINTED only when it can have changed: paused = 4 a second; nothing moving
  (no foes on the field, no shots, no rolling logs, nothing touched for 1.5 s; a build phase OR a wave's quiet
  stretch, since 2026-11-30, owner: "drop to 30 when non movement") = 30 a second; any touch (the `k2` signature:
  selection, build ghost, camera, gold, phase...) paints at once at full pace for 1.5 s. A new
  thing the player can change on the board without any of those fields changing must join `k2`.
- **Crowd detail** (`src/render/lod.js`, a leaf): `LOD.k` slides 0 -> 1 between 100 and 140 live
  foes over about a second. For the rank and file (`smallFoe`: not a boss, size under 20) it
  fades out: foot dust and the far key light's rim (the sun's / moon's, `FAR_LIGHT` in pixrigs.js;
  nearby fire and spell light always stays). Raise-dead: the first `RAISE_FULL` 12 standing get the ring and ribbons, the rest
  only the turned earth and mist (`fx._lite`, decided once each; rings.js). The eyes stay.
- **No short shadow under a long one** (owner, same day: "remove the small shadow when the long
  shadow is present"; crowd or not): at noon a figure has only its small foot shadow; under any
  other sun and under the Blood Moon it had BOTH. Now sunset.js `drawLongShadows` stamps who has
  a long one this frame (`LOD.long` foes and bands, `LOD.longMen` the halls' men: the time of day
  only, `LOD.longFliers`) and enemies.js draws the short one through `shortShade` (gone once the
  long one is a third in, so the moon's sunset hands over smoothly). Kept: River Watch skiffs, the
  war-eagle, and under the Blood Moon the halls' men and fliers (it throws them no long shadow).
- **Straight to the screen canvas** (draw.js): no hidden copy of the board copied across each
  frame. `bufRef` is unused (labs may still pass it). A painter's fault now leaves a half-painted
  frame for one frame instead of the last good one.
- **The realm's light is one layer** (atmosphere.js `gradeLayer`): tint and vignette baked into
  one multiplied canvas per light (they were two whole-board passes, one a live radial gradient).
  Not pixel-identical: the darkest pixels toward the corners come out up to 8 / 255 darker on the
  strongest vignette (mean 0.9). A realm with `glow` (the Ember Wastes) keeps the old passes.
- **NOT done: the Blood Moon's own layers.** Its ground shade can't be baked into the ground
  (live water, road marks and bridges are painted between the ground and the shade), and a
  multiply can't be folded into the actors' lighter shade without changing the owner's approved
  look. It is still three whole-board blended passes: the biggest pixel cost left under a moon.
- Left on the list (not asked for): the React panels re-render on every gold change; `getStats`
  is rebuilt several times a hall a frame; draw.js scans every foe per hall for its idle pose.
- A second dev server (a worktree with a symlinked `node_modules`): `CG_VITE_CACHE=<dir>` gives
  it its own cache (vite.config.js). The built-in browser's pane throttles frames when hidden:
  drive the loop by stubbing `requestAnimationFrame` and calling the callback with made-up times.

## Two heat switches: Lighting effects and Weather effects (2026-12-17, owner request)

"Any way we can turn off shaders? Lighting effects ... It's making the phone really hot." Settings > Display, both OFF by
default (owner, same day: "turn those ... to off by default"; prefs.js moves any save from before `lightV` to off once, then keeps the
player's own choice; labs and shots therefore show no spell light unless a lab sets `prefs.spellLight`), both read live (`src/data/prefs.js`; pending a check on the owner's iPhone, which is the only way to know the heat).
- **Lighting effects** = `prefs.spellLight` (the old "Spell light" key, kept so a saved choice carries over), `lightingOn()`.
  Off skips: the time of day's grade, cast shadows and key lights (daylight.js `live`, dayshadows.js), the realm's tint /
  vignette / glow (atmosphere.js `drawGrade`), the Blood
  Moon's night (bloodmoon.js: `bloodmoonGround` returns after disarming, `bloodmoonPaint` lays ONE flat plain-alpha wine
  wash over the whole VIEW, 0.34 x shade), the castle's sun wash and ground shadow, the fog's lamp read-back, and
  every glow / lamp / torch light already behind `spellLight`. A hall's small ground ellipse draws when the sun's shadow is
  skipped (halls.js). **Disarming matters:** a paused game's clock never moves, so state stamped "this frame" (`nightOn`,
  `SUN.t`, `LOD.long*`, the late-torch queue) must be cleared in the off branch (`nightOff()`), or paused frames show stale
  amber / no foot shadows / lost torches. Any NEW whole-board light pass must read `lightingOn()` and disarm the same way.
  Not switched off: lighting baked into the ground / scenery / castle stone (no per-frame cost).
- **Weather effects** = `prefs.weatherFx`, `weatherFxOn()`. Off = cheap storm, fog and blizzard (weatherfx.js); the rules
  (mud, lightning, floods, puddle strikes, the fog's cut in reach) never change, only the picture. Storm: one flat wash 0.36 x k,
  no whole-view sky / rain-sheet layer, 30% of the near drops, no wet-road film or silt. Blizzard: one flat pale wash, no
  whole-view layer (drifts, far snow, the clearings round halls), 40% of the near flakes; the frost at the view's edges stays.
  Fog: the same picture, but its wide layer (five full-view draws + the clearings round halls) is rebuilt 5 times a second
  and the kept copy blitted between (`FOGC`; `wideLayer()` voids the copy), no sun shafts while it lifts. Eruption and grave
  mist are NOT covered yet.
- Reviewed by two Opus passes (the first found the stale-state bugs above). Weak: "off" is not fully flat under a sun
  (baked scenery shadows and warmth stay); the cheap storm and blizzard read lighter than the full ones.

## The WebGL plan and the slow reports (from "Open threads")

- **NEXT: a WebGL renderer behind a switch** (2026-11-26, owner: "the webgl sounds like the right move
  right now"; start when the owner says, planned after their usage resets on Saturday 2026-11-28). The
  owner asked whether the ~10 fps slowdown (see "Frame timings on the device") means moving off the web to
  a native app. The answer given: not yet. Our own code is ~4-6 ms a frame and the slowdown was intermittent
  and cleared by a phone restart, so it points at WebKit's own drawing, not the game. Capacitor runs the same
  WKWebView, so the app build alone changes nothing. A native rewrite (Swift can't be built or checked in a
  cloud container; Godot can, headless on Linux) was put at ~3-6 weeks of agent sessions for parity plus the
  owner replaying everything, so it's held back until WebGL has been tried. The plan agreed: (1) keep the engine,
  the bakes, UI and art untouched; hand only the final compositing to the GPU: the baked canvases become
  textures drawn from a per-frame list, and the whole-board passes (Blood Moon shade / rake, daygrade, grade layer,
  fog) become shaders. That's the part that should help most (the Blood Moon's three blended full-board passes are
  the biggest pixel cost left, "A cooler phone"). (2) A Display switch, old Canvas 2D vs WebGL, so the owner can
  feel the difference on their iPhone; must look identical (compare side by side in a lab before the owner sees it).
  (3) It ships in the Capacitor app unchanged (WebGL2 is on iOS 17+). (4) Only if it still stutters, talk about Godot
  again; WebGL's texture + draw list and shaders carry over to it. Estimated a few days. Explain things to the owner
  in plain words, no jargon (the owner asked for that).
  **The first `slow` report came in the same day and points elsewhere** (home-screen app, Ravenscar wave 24,
  25 min after launch): 19 fps with 18.9 ms of OUR code a frame (draw 17.4: actors 10.5, castle 4.7), against
  2.5 ms / castle 0.3 in the same build's normal samples, with only 45 foes and 13 halls. The castle's work hardly
  changes, so a 15x jump means the phone was doing the same work much slower. And `audioLeft` was 23,174 (normal
  samples 339-426): sound nodes made but never unplugged. tidy.js only unplugs once a source fires "ended", and a
  stuck AudioContext (suspended / interrupted; an earlier launch that day logged "Failed to start the audio
  device") freezes currentTime, so every effect built while it's stuck never ends and piles up (muting doesn't
  help: it zeroes the gain but still builds nodes). A second way the same pile-up happens: WebKit may collect a
  playing source's JS side, and its "ended" listener with it, while the node stays wired in.
  **Fixed 2026-11-26 (see "Sound and music", the pile-up guard); pending a phone check.** The next reports carry
  `audioState` and `audioSwept`: swept > 0 means "ended" was lost and the sweep saved it. WebGL stays the plan if
  slow reports keep coming with audioLeft low. Not done: rebuilding a context that stays stopped (the game is then
  silent until relaunched, but no longer slows).
  **A friend's iPhone the same evening** (852x393@3, home-screen app): on the OLD build audioLeft climbed 399 ->
  7,894 -> 14,951 over three levels and the frame rate fell 60 -> 5 (85 ms of our code a frame, 3 foes): the pile-up
  confirmed. After reopening on the fixed build: 60 fps at Gullwick wave 13, audioLeft 418, audioSwept 1,841 in
  133 s (so "ended" really is lost on iOS, often). Then, BATTLE 2 since launch (Millrace, before wave 1), a `slow`
  sample with sound fine: 7 fps, 31 ms of our code, prep 21.9 and castle 7.6 (both 20-70x their usual) while actors
  1.3 and ground 0.4 were normal; it stayed slow through a tower placed, and he closed the app. The battle-2-after-
  launch pattern matches the owner's first report. Suspect: image memory left over from the last level (iOS is slow
  to free canvas buffers; nothing in src/ releases one with width = 0), slowing every NEW canvas made at a level's
  opening. Not reproduced in Chromium (live canvases held ~95 MB across four level loads with a forced GC). Added
  for the next report: canvaswatch.js COUNTS canvases in every build now (`canvases` in the sample: alive, MB,
  made), the overhaul's tree bakes (`trees`), the scenery pass split out of "prep" (`parts.scenery`), and a
  `still-slow` sample if a battle stays under 20 fps for 30 s.
  (2026-12-27: canvases held as a level opens, first to tenth in one session, 51 to 76 MB, was 71 to 313; who hands back what: CODE-RULES.md, "Drawing".) **Images are handed back now** (2026-11-27, owner: "GETTER DONE"; pending a phone check): `src/render/release.js`
  `release(cv)` / `releaseDeep(cache)` shrink a dropped canvas to 1 x 1 (never 0: drawing a 0-wide canvas throws), so
  its pixels go at once instead of whenever WebKit collects it. Called where a level's bakes are replaced or a new sun
  clears them: the ground layer (world.js), daygrade's board, the castle's stone / ground / day bakes, the figures
  (bake.js `clearBakes`, not the in-battle trim), halls, scenery / bridge / overhaul / vale / iron / rime / gwpix
  caches. Only call it on a canvas no other cache keeps: builders.js used to keep the figure cache's own canvas
  (now it doesn't). Measured in Chromium, Gullwick then Millrace: 912 canvases / 53 MB handed back at the change;
  `ovh-identity.html` (18 realm x sun cases) pixel-identical. The report's sample carries `released` {n, mb}.
  Measured there too: the campaign map makes ~760 canvases only the FIRST time (the title's warm-up; ~2 a visit
  after), a level ~500-1000 the first time, and a battle ~35 a second (figure frames baking as new poses show up).
