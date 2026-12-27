# Weather, the Blood Moon and the time of day

Split out of CLAUDE.md on 2026-12-27, word for word. What each weather does, how it is timed and drawn, what the level card and the battle's (i) say, and each level's fixed sun.

**Newest rules** (where two notes below disagree, these win)
- **Which weather where:** Greenwood fog, Iron storm, Hollowfen Blood Moon, Rimewater blizzard (`src/data/weather-plan.js`). The grave mist is only a Free Play choice.
- **Fog** opens thickest and thins with the level's waves (`fade`); a Fierce fog never quite lifts. No hole is cut round a hall: the fog thins over it and its lamps come on (2026-11-24). No extra fog over water.
- **The storm's** numbers in force are the last ones under "The storm's rain bites" (strokes every 5-7 s, `boltR` 45, 3 s stun), not those under "weather in every zone". Halls whose men fight on the field are never struck. A stroke near a puddle strikes everyone in it.
- **The Blood Moon** rises for a level's LAST waves (8 or 12) and never sets; the Risen get up only while it is full. No moon is drawn in the sky.
- **The blizzard** cuts reach by 15% everywhere. The owner likes such numbers in steps of 5.
- Weather is painted over the whole VIEW since 2026-12-11 (`boards-and-scenery.md`, "The drawn map runs past the board"): the notes on a wide fog layer, `paintWeatherEdge` and `weatherVeil` are history.
- **The time of day is look only**; one sun a level, noon under a Blood Moon.
- Lighting effects and Weather effects are both OFF by default (`performance-and-crashes.md`, "Two heat switches"): a lab or a shot shows no sun colour and only the cheap storm, fog and blizzard unless you turn them on.
- **Kept secret** (2026-12-27, "Keep them secret"): the game never tells the player that a stroke in a puddle strikes harder, nor that lightning spares the halls whose men fight on the field. Don't add either to a brief, the (i) or the Field Guide.
- The Iron trees' falling leaves all through a storm, and the Rimewater gate's rope and beam of shields, are kept (2026-12-27).

**See also:** `CODE-RULES.md` (`keepWeather`, `big()`, `fxOn()`), `foes-hollow-and-rime.md` (the frost shroud, the Risen), `effects.md` "Round 4" (puddles, lightning on the ground), `art/briefs/time-of-day.md`, `art/briefs/blood-moon.md`, `art/briefs/iron-puddle-strike.md`.

## Weather brief on the level card (2026-10-05, owner request)

Provisional, pending the owner's look. The campaign map's level card (full and
phone versions) has a WEATHER section (the old ON THE ROAD enemy row was removed, owner 2026-10-05): `ui/WeatherBrief.jsx`
shows the kind's pixel icon (`WeatherIcon`, WeatherForecast.jsx; the sun for
"Clear skies"), its name, strength pips (Mild / Strong / Fierce from the
chapter plan's strength) and when it first comes, with an (i) that unfolds what it
does, how often it returns and how to meet it. The wording is `data/weather-info.js`
(`briefOf(spec)`): lore and advice written per kind, every number read from the
graded kind via `weatherDefOf` (engine/weather.js), so a retuned kind retells
itself. **The fog fades with the level** (owner, 2026-11-07; replaces the
2026-10-05 spells): it opens at its thickest from the first build phase and
thins with the level's progress — half as thick a quarter of the way through
its waves, gone by halfway (15 waves: midway through wave 8), never back.
`fade: true` on the kind, `fogTick` in engine/weather.js: progress = waves
done + the wave in hand's spawn clock over (its last spawn + a road-walk), out
of `victoryWave()` (20 for an open Free Play run); `w.fogP` eases toward it
only in combat (3 s), so it holds still between waves; a retried wave puts it
back where that wave began. Thickness k bites as `fx.reach` 0.65 x k (35% less
reach at k 1). The strength meter's three steps (`strengthTier`, weather.js;
the card's pips read it) set the thickness `peak`: Mild 15/35, Strong 25/35,
Fierce 1, so 15% / 25% / 35% less reach at the start (gw3-thistlecrag Mild;
kingstones, ravenscar, blackbriar Strong; cinderholt and gw5 Fierce). A
FIERCE fog never lifts all the way (owner, 2026-11-07): it thins to a light
fog, `floor` (FOG_FLOOR 5/35, so 5% less reach), by halfway and lingers all
level (phase "lingering", forecast "Light fog"); k = floor + (peak - floor) x
thickness. It is DRAWN as heavy as k `LINGER_LOOK` 0.3 (weatherfx.js) so the
late waves stand in visible patches. Measured `--endure` seeds 1-2, fade-to-0
-> floor: Cinderholt swarm 116/85 -> 215/192, burst 344/361 -> 421/453; the
Warrens swarm 206/307 -> 388/156, burst ~1030 -> ~1070. Each hall stands in a
fixed 48-unit pocket of clearer air (`FOG_POCKET`): until 2026-11-07 the pocket
was the old sight / thickness and, below ~40% thickness, cleared the WHOLE
layer, so the fog looked gone waves before it was (owner: "gone at 10 instead
of 13" on Cinderholt). **Since 2026-11-24 (owner: "just lightening up the fog when it goes over them")
no hole is cut:** the fog THINS over each hall (weatherfx.js `thinHalls`, a smooth ellipse the
hall's footing size, `FOG_THIN` 0.6 taken away at its middle; `B.thinning`), and the LAMPS come on:
`lampsOn` (nightlight.js) is true under the night OR while the fog painter ticks `fogLampTick`
(any fog at all: the owner, "always have them on for the fog, once its clear they turn off"), so every hall's torches, the garrison's lantern, the overhaul farms'
windows and lanterns and the bridges' lamps glow through it (blooms at `FOG_LAMP` 0.8 whatever the thickness,
pools at `FOG_POOL` 0.45 of that, laid over the fog), each lamp dimmed where the picture behind it is
already bright (owner: lanterns in the golden hour's glow burned white; `sampleLum` shrinks the board's canvas
to 160 px wide and reads it back every 0.4 s, `lampWeight`: full up to luminance `LUM_LO` 0.6, 0.3 at `LUM_HI` 0.72). The moon's eyes still read `nightOn`.
**No extra fog over water** (owner, 2026-11-26: a pale band along a river "looks broken"): weatherfx.js `landAt` no longer thickens the fog over rivers, ponds, lakes or the sea; only the wood does.
`fog-lab.html?realm=&sun=&ks=1,0.5&towers=&box=` holds the fog at any thickness (wx-lab can't). The painter's sun reads `w.thick` (0..1 from floor to
peak), so a Mild fog opens thinner, never as if lifting. The forecast says Thick fog / Fog
lifting / Clear from where the level will stand at that wave.
`sim.mjs --wx-trace` prints k at each horn. Measured `--endure`, seeds 1-2,
all ten fog levels, both doctrines: 9453 castle damage before, 9149 after
(Cinderholt swarm ~200 -> ~100, the Warrens swarm 155/203 -> 206/307, the
rest within noise): the old fog's returning banks bit late, where the bleed
is. **Range rings show it** (owner, 2026-11-07): placing or selecting a hall
rings its reach NOW (`getStats`, with the weather's cut and its skill-tree
perks; the build ghost used the raw level-1 range before) and, while weather
cuts reach, a second slate ring at its full reach (`getStatsClear`,
engine/towers.js; `fullRing` in draw.js); an armed upgrade's preview gets both
too. While any weather is up the rings draw ABOVE it (`drawRanges` after
`drawWeather`), else under the halls as before. The `sight` machinery stays in
the engine, unused. A new kind needs an entry in `WEATHER_INFO` there, a `FORECAST` line
(weather.js) and an icon in WeatherForecast.jsx's `PX`. The card asks
`weatherFor(level) ?? realm.weather`, the same call the battle makes. The
in-battle wave preview chip (ui/WeatherForecast.jsx) has an (i) that shows
ONLY the weather right now (owner, 2026-11-07: "too much wordy explanation ...
just show current effects"): `nowOf(g)` (data/weather-info.js) gives the stage
word, a strength bar (k) and the effects this moment read from the live
multipliers `WX` (so the numbers are the engine's). `nowOf` also works out what
comes next (`next`: the fog's "half as thick by wave X, gone by wave Y", a timed
kind's seconds of fighting left), which the chip does not show. **Fog and mist beyond the board:** they paint on the board's
own canvas, so a taller screen (iPad) showed them stop at its edge. They paint
into a WIDE layer (render/weatherfx.js `wideLayer`) that runs as far past each
edge as the screen needs (`NEED`, measured by the last `paintWeatherEdge`, at
most `FOG_WIDE` 160 units, its rim faded beyond that; 0 on a phone, which keeps
the old board-sized layer); the board shows its middle and `paintWeatherEdge`
lays the whole of it, once and unmirrored, on a canvas under the board
(`edgeRef` in CrownguardGame.jsx, beside the veil div), shaded with the apron's
own vignette and falloff (`apronShade`, apron.js) as the board's fog is by its
grade. So the fog banks are periodic BOTH ways (cells 140x80 / 70x40 / 35x20,
weatherbake.js), the land's field runs on past the edge easing to the edges'
mean (`bakeFogWide`), and the sun shafts are baked wide (`fogShafts(m)`).
Before 2026-11-07 the layer was MIRRORED at each edge (owner, on an iPad:
"rough, like mirrored at the edges"), and a flat fog veil over the apron made
a band of its own; fog has no `weatherVeil` now. Storm / blizzard / eruption
still use only the flat `weatherVeil` beyond the board. Look at it in Free
Play at an iPad size (e.g. 1180x820); `window.__g.weather.clock` jumps the
spell (`segAt` in engine/weather.js finds a phase).

## The fog, an open note (from "Open threads")

- **The fog was reworked 2026-11-07** (owner's design): it fades with the
  level (see "Weather brief on the level card") and runs past the board on
  tall screens without mirroring. Pending the owner's playtest of both; the
  grave mist is still to be looked at by the owner. `wx-lab.html`'s `?rise=`
  reads the spell schedule, which the fog no longer has (storms etc. only).

## The storm's rain bites (2026-11-08, owner request)

"Upgrading the rain mechanic ... pretty lackluster": the Iron Marches'
thunderstorm only slowed foes 10% (which helped you) and its rain barely
showed. Provisional, pending the owner's playtest. Engine (engine/weather.js,
the `storm` kind's header has the rules): two clocks, `w.k` (how hard it
rains now) and `w.wet` (how soaked the ground is: chases k, up over `wetIn`
45 s, dries over `wetOut` 60 s, still between waves; `soaks: true`). The rain
changes WHICH halls work. By k: `fire` x0.5 on every burn and lava/fire pool
(update.js burn tick and grounds loop), `misfire` 30% of Powder Works charges
land a dud (`p.dud`, burstCharge: a `wxfizzle` effect and the `fizzle` sound,
no blast, no shards; `g.duds`), `charged` (towers.js `inWeather`: a
Stormcaller's `arc` +1 from k 0.5 and `arcRange` up to x1.25; Ysolde one leap
more). By wet: mud `foeSpeed` 0.9 (ground foes only now: fliers and ships
were slowed before), `noCharge`, `riverReach` x1.15 on the River Watch. A
stroke of lightning runs on through the wet to up to `boltArcs` 3 x wet more
ground foes, each within `boltArcR` 70 of the last, for `boltArcDmg` 0.6 of
its blow (`wxarc` effects; `g.boltArcs`). Mild storms grade it all down
(fire 0.7, misfire 15%, river 1.1, 2 arcs). The card's brief and the battle's
(i) list every effect (data/weather-info.js). Sound: `sfx.bed("rain", k)`, a
looping rain bed (BEDS in sfx.js; CrownguardGame's loop sets it each frame,
hushed when paused), with a "Rain" switch in the Sound settings.
The look was halved the next day (owner, 2026-11-09: "too much, even on mild
storm"): `RAIN_LOOK` 0.5 (drops, far/mid sheets, spray, gust curtain) and
`SKY_LOOK` 0.5, then 0.75 (owner: "push the darkness back up 25 percent")
(the wash, cloud shadow and the storm's `VEIL` beyond the
board) in render/weatherfx.js; the ground's soak (wet road, puddles, floods)
is drawn in full. Standing water stays off bridges (owner, 2026-11-09):
puddles are placed clear of a deck by their full size (`onDeck`), and
`clipDecks` cuts puddles and floods out of every deck (weatherfx.js). The wet
road's film is clipped off the decks too: a deck stays DRY (owner, 2026-11-09:
"it shouldn't really have it considering how curved the bridge is. But you
can add the muddy pools on either side"); its run-off gathers in brown pools
just off both ends (`bridgePools`, `B.puddle(wu, v, mud)`), which fill early
and dry last. The swollen river's silt is `SILT_A` 0.3 (was 0.62, a blotchy
brown camouflage). The rain also falls PAST the board (same day: an iPad's
strips above and below had only the flat veil): `paintWeatherEdge` draws the
far / mid sheets (the same patterns at the same offsets, so no seam) and near
drops at the board's density over the edge canvas (`edgeRain`, `RAIN_EDGE`
set by the storm painter). `rainedge-lab.html` shows the board inside an
iPad-sized screen with the apron, veil and edge canvas. `sim.mjs` prints `arcs` and `duds` beside the bolts. Measured `--chapter iron
--endure`, seeds 1-2, better doctrine per level: 9033 / 9164 -> 8907 / 8821
castle damage (noise; all 15 held, none stuck). The sim commander never builds
a Powder Works, so the duds never show in it.

**The storm is dangerous too** (owner's picks, same day; provisional):
- Lightning strikes HALLS: `boltHall` 0.25 of strokes aim at a random hall;
  every hall within the stroke's `r` + 12 is struck for `boltShock` 3000 ms
  (`t.shockLeft`, build.js `fights`; a Knight Garrison, Covert or River Watch
  keeps its men fighting, only the hall is struck). Every FOOT soldier in the
  stroke, yours (`u.downUntil`, as a ram's trample) or theirs (`stunUntil`;
  bosses, riders and fliers only `boltStun` 0.5 s), is stunned 3 s. The
  shielded and magic-resistant still take nothing. `g.hallsStruck`. A
  stunned hall's PICTURE holds still too (owner, 2026-11-09): build.js
  `shocked(t)`; weather.js stamps `t.shockAt` when a shock starts; draw.js
  paints a shocked hall at `t.shockAt` instead of `g.time`, and update.js
  holds its `t.anim` while it lasts (its `cd` already waits), so the crew
  freeze mid-pose while the sparks (weatherfx.js `hallShocks`) crackle.
  `rain-lab.html?shock=3000&focus=0&snaps=3,3.5,4` shows it.
- Halls whose men fight on the field are never struck (owner, 2026-11-28: "the tower for the soldiers
  isnt a target for the lightning. thatd be silly", then all such halls): weather.js `MANNED` (knight,
  assassin, riverwatch) is skipped when a stroke aims at a hall and when it strikes halls in its reach; their
  men on the road are still stunned. `--chapter iron --endure`, better doctrine, seeds 1/2: 15276 / 15295 ->
  15589 / 14879 castle damage (noise), halls struck ~1520 -> ~1170 a chapter; non-storm levels identical.
- **The puddle strike** (owner, 2026-11-28/29; `art/briefs/iron-puddle-strike.md`): the storm's puddles are ENGINE
  truth now (`src/engine/puddles.js`: placement moved verbatim from weatherfx.js, fill level `w.pud` ticked after
  `w.wet`, decks from `endsOver`, now in data/terrain.js, or the render's drawn spans via `setDeckSource`). A stroke
  marked within `poolReach` 16 of a puddle at least `poolMinW` 10 wide snaps onto it (`poolMark`, no extra rng);
  everyone standing in it (`wading`: feet in its ellipse + `poolPad` 6) takes `poolDmg` x2 the blow and is paralysed
  `poolShock` 4500 ms (riders 1500, bosses 500); our men lose `poolUnit` 90 (never below 1); a flood counts by its
  depth; mild storms x1.5 / 3750 ms; pips and mres still immune (owner: "Pips block it all"); halls unchanged.
  `wxbolt` carries `pool` / `flood` for the look; the checkpoint keeps `pud`; `sim.mjs` prints `pool-strikes`.
  `--chapter iron --endure`, better doctrine, seeds 1/2: 15496 / 14785 -> 15859 / 15173 castle damage (+2-3%), ~450
  pool strikes a chapter; all held, none stuck.
- Thunder spooks horses: a cavalier within `boltSpook` 90 of a stroke throws
  his knight 60% of the time (`spook`, weather.js: the cavalier is removed with
  no bounty, an `unhorsed` knight drops dazed 1.2 s and a `loosehorse` bolts
  on, each with his share of health). The Loose Horse (enemies.js): 110 hp,
  speed 175 (the cavalier 120), no blow, 1 life, armor 0.2, `trapBane`; rig
  `loosehorse` = the riderless destrier (rigs-ironmounts.js). `g.spooked`.
- Rams sink in the mud: `ramMud` 0.8 by wet on top of the mud's 0.9 (x0.72).
- Gryphons fly low (`fliersLow`/`groundHitsLow`, the blizzard's): ground-only
  halls shoot them from k 0.5; traps still never touch a flier.
- The road FLOODS: `floods` 3 (2 when mild) stretches of `floodLen` 90 per
  board (`floodSites`: by a river or pond first, never on a bridge, 200 apart,
  clear of the wood and the gate, and since 2026-11-09 `FLOOD_SPILL` 44 of
  road clear of every bridge span: Ironford has room for 2), under water from
  wet 0.3, full at 0.8,
  spreading from the middle (`w.floods`, `WX.floods`). Anyone wading (foes by
  road distance, `floodFoe`; soldiers within 27 px of it, `floodUnit`) moves
  and strikes `floodSlow` 30% slower: runMelee / runRangedBand scale each
  man's own `sdt`, foes' step and meleeCd / rangedCd. Halls untouched.
  Measured `--chapter iron --endure`, seeds 1-2, better doctrine, against the
  first round: 8907 / 8821 -> 9086 / 8781 (noise; all 15 held, none stuck;
  3-16 halls struck and 0-8 horses spooked a level). The sim prints
  `halls-struck` and `spooked`.
- Lightning sooner, more often, in flurries (owner, same day): strokes begin
  while the storm is still rolling in, once k reaches `boltFrom` 0.6 of its
  peak (the first ~24 s into a rise, was the height + 1 s), every `boltEvery`
  7-10 s at full (was 10-14; mild 12-16, was 16-22), sparse over `boltRamp`
  20 s from the spell's first stroke (`w.strikeFrom`). `burstChance` 0.2 (mild
  0.12) of strokes start a FLURRY: `burstN` 2-3 more, `burstGap` 0.18-0.4 s
  apart, each near the last (`burstSpread` 140; `w.burstLeft`, `w.burstAt`).
  Headless, one full storm: 38 strokes in 4 min with 6 flurries. Iron
  `--endure` seeds 1-2, better doctrine: strokes 744 / 750 -> 1633 / 1668 a
  chapter, halls struck ~360 -> ~850, castle damage 9086 / 8781 -> 8429 / 8970
  (noise; all 15 held, none stuck).
- Strikes more often still, a wider blast, and fire goes out faster (owner,
  2026-11-09): `boltEvery` 5-7 s at full (mild 9-12), `boltR` 30 -> 45 (the
  stroke's blast, its 3 s stun and the halls it strikes, r + 12), and
  `burnOut` 1.5 (mild 1.3): every burn and lava/fire pool runs out that much
  faster in the rain (update.js burn tick and grounds filter), on top of
  `fire` x0.5, so a full storm leaves a burn about a third of its damage.
  Headless: a 2.6 s burn lasts 1.75 s; one full storm 38 -> 53 strokes, 6 -> 8
  flurries. Iron `--endure` seeds 1-2, better doctrine: strokes 1633 / 1668
  -> 2267 / 2208 a chapter, halls struck ~850 -> ~1750, castle damage 8429 /
  8970 -> 9273 / 9270 (+10% / +3%; all 15 held, none stuck).

## The Blood Moon (2026-11-21, owner request; on main since 2026-11-22)

The Hollowfen's weather, replacing the grave mist, and a rework of the dead getting back up. The
owner wants it reversible and played in a preview before it reaches main.
- **Rule:** Risen get back up ONLY while the blood moon is full (`g.moonUp`, set by tickWeather;
  dealDamage in actions.js). Same as before otherwise: a physical blow, once, at half health;
  magic, fire and holy keep it down; one killed under the moon still rises if it sets during the
  2 s. Under the full moon every undead foe (Hollow faction, raised, wraiths; not neutral) mends
  `mend` 1.5% of max health a second unless burning (update.js, beside `regen`).
  **The switch back:** `RISE_ONLY_IN_MOON` in src/data/enemies.js (false = the old rule).
- **One moon a level, for its LAST waves** (owner, 2026-11-22: "more like a last few waves kind of
  thing" (after the moon set, the rest of the level felt "underwhelming"), "more like 8 and 12", and
  "on some levels, the sun sets, and a blood moon rises"): kind `bloodmoon` (engine/weather.js),
  `moon: true`, first / calm / lasts all 1e7. `moonStart` cuts the first calm at the horn of
  `moonWaveOf` = the level's waves - `moonLast` + 1 (mild 8, strong 12; `whole` at wave 1; Free Play
  at wave 2): the sun sets and the red light creeps in over `rollIn` 40-45 s, and the moon never sets
  (the Endless March after a win stays under it). Before that it was a 3-5 min moon in mid-level,
  which covered only ~4-7 waves. The forecast says "The sun is setting" for its wave.
  **The sunset** (owner's pick C, 2026-11-22; a flat orange wash before it "would think their phone is
  breaking"): `src/render/sunset.js` (reusable for sunsets elsewhere) maps the moon's clock w.k through
  `sunCurves`: long shadows down-right off every hall, soldier and ground foe stretch to 2.5x, then draw
  back to 1.6x and darken under the moon; an amber key light (`SUN_KEY`, k up to `SUN_RIM` 1.8: past 1
  the OUTER LINE alone is stamped again, `line` in pix.js lightLayer / rimOf / pixRim) and a faint amber
  rake fade as the red comes in (from u 0.45); the shade from 0.3, lamps 0.3-0.75. The HALLS (owner: "that
  whole side of the tower gets the outline", shadows "start from the outline of the base" and "take the
  full width"; checked by Fable): pix/halls.js notes each hall (`noteHall`, one frame late) and stamps
  `hallRim` (a 2-px amber line + a stepped wash on the sunward quarter of each run, baked per form and
  facing in `bakeHallSun`); `drawHallShadows` lays the hall's own silhouette sheared along DIR, rooted on
  the base AS DRAWN (not hallfoot.js, which is the footprint with props): the owner picked option A of
  `sun-try.html` (`SHADOW_TUNE`): the foot starts at the middle of the base's drawn front edge and slants
  up-right behind the body, widening to full width over 16 units, stepped alpha by height. Every kind x
  form: `sun-halls.html?kind=<k>` (sunset row and moon row).
  The CASTLE (owner: "shadows and lighting effects on the castle itself"): castle.js `castleSun` (after
  the stone, reads `SUN`): an amber overlay baked per castle bake on every WEST face (curtain, towers,
  gate block: a line at the foot, stepped wash by height) and the decks' / parapet's west rims, masked
  to lit stone; each tower's deck swept east along `SUN_DIR` as a shadow over the walk. Weak: baked scenery shadows don't stretch; fliers, crews and live pieces (catapult arm,
  pennants) cast none. Options A-D: `sunset-concepts.html`; a clip of the real game:
  `sunset-anim.html?opt=real` (frames are JPEG bytes in .png names: ffmpeg `-f image2 -c:v mjpeg`). Saltgrave `--endure` seed 1: sun sets at wave 13, full 14-20 (929 / 476
  castle damage); the Lichgate sets at 14 (1686 / 1252, was ~700 / ~600 with the mid-level moon and
  ~1250 under the old always-rise rule).
- **Where** (`CURVES.hollow`, weather-plan.js): none on the Grave Road, mild on levels 2-7, strong
  on 8-14, and the Throne of Dust under it the whole level (`whole: true`, lasts 1e7).
- The checkpoint keeps the moon's wave and schedule (CrownguardGame.jsx `checkpointOf` / resume).
- Words: weather-info.js `bloodmoon` (card brief) and `nowOf` (battle (i)); the Field Guide's Risen
  row. Free Play: weather choice "Blood moon" and the preset "Blood Moon" (Bellmarsh, the Hollow).
- Look: `art/briefs/blood-moon.md` (owner: no moon in the sky, red light from the upper left,
  real torchlight on the halls (reusable for night maps), eyes in the sockets).
  `wx-lab.html?realm=bellmarsh&faction=hollow&weather=bloodmoon:1&whole=1&rise=0&snaps=0,10,30`.
- Mock-ups of the four options the owner chose from: `hwx-concepts.html`.
- **The look is in** (render/bloodmoon.js: a MULTIPLIED wine shade deepening to the lower right, a red
  rake from the upper left laid with `lighter`, eye glows read from each baked frame's own eye pixels,
  none from behind; render/nightlight.js: reusable torchlight for night maps, lamps noted from each
  hall's `"torch"` lights in pix/halls.js). Measured +6 ms a frame in headless software Chromium (the
  storm costs the same there); not measured on a device. `bm-lab.html` (full-res snaps, `&perf=1`),
  `bm-eyes.html`. Weak: eyes draw over a hall standing in front; health bars dim a little.
  **Night lights on the halls** (owner, 2026-11-22: "all towers have some kind of light source after hitting
  level 2, except for the assassins"): pix/halls.js lights EVERY entry of a hall spec's `lights` at night
  (`isWarm(col)`: fire colours as warm pools, the rest as magic light in its own colour with a cool edge,
  nightlight.js `noteLamp(..., cool)`), reach capped (warm 24, magic 18 art px). Artists drew a light on every
  dark form from level 2 (brief `art/briefs/night-lights.md`): archer 2's door torch, knight 3ba's torch,
  catapult lanterns, Bladewheel bracket lanterns, Powder Works level-2 door lamp, King's Band lanterns and torch
  posts. The Covert keeps NONE (no lamp post, no night light). `night-halls.html?kinds=` shows every form.
  Then (owner, 2026-11-22: "a little bit too hard to see ... increase contrast on the towers", "the
  fading in and out was kind of choppy"): the shade is split, `SHADE_GROUND` 0.85 laid in the ground
  pass (`bloodmoonGround`, before halls, figures and standing scenery) and only `SHADE_ACTORS` over
  them (0.5 since the owner asked for "a little bit more dark to the towers"), so they stand out light on the dark land; every layer follows k continuously (it was stepped
  in eighths).
- **Balance** (`--chapter hollow --endure`, seeds 1/2, better doctrine): 11419 / 11363 -> 6113 / 6489
  castle damage; the early levels halved (Risen got up 2300-4000 times a level, now 150-550). Not
  retuned yet: the owner plays the preview first (levers: longer moons, Risen / Ghoul hp, crowds).
- **The preview** (owner: "see how it plays before putting into main"): a private Artifact "Crownguard
  Preview: Blood Moon" (slug 3644f913-b27d-449b-a2b9-86db42d05039), the built game published with
  publish_files from `npx vite build --outDir <scratchpad>/preview` (all files but the webmanifests,
  vp.html, privacy.html). Its saves are its own. Republish with slug + base_version after each change.
  Build it with `VITE_PREVIEW_SEED=1` (owner: "put some progress on the campaign map"): main.jsx then
  loads `src/native/previewSeed.js`, which (since 2026-12-23) asks which chapter to begin at on an empty save file. The real build never loads it (no chunk is emitted without the flag).

## The weather machinery, and weather in every zone (from "Zones IV and V", 2026-10-03)

- **Weather:** `WEATHER_KINDS` registry (every/lasts/windup/fx: reach,
  shotSpeed, foeSpeed, flierSpeed, fliersLow, sight) + a painter in
  `render/weatherfx.js`; a realm opts in with `weather: { kind }`. Live
  multipliers `WX`, state on `g.weather`, seeded clock, combat only. The
  blizzard: 15% less reach at its height in EVERY blizzard, shots and fliers 5 / 10 / 15% slower by the meter's step
  (owner, 2026-12-23: 15%, and "multiples of 5 for things like that": keep such numbers so), fliers low.

- **Weather in every zone** (`src/data/weather-plan.js`): greenwood `fog`,
  iron `storm`, hollow `bloodmoon` (since 2026-11-21, replacing `gravemist`,
  which Free Play can still pick; see "The Blood Moon"), rime `blizzard`, ash `eruption`; none
  in a chapter's first third, 0.35-0.55 in the middle, 0.7-0.9 in the last
  third, 1 at the boss; a level may set `weather: false` or its own.
  `sim.mjs --weather kind:strength|none`. Free Play: `weather` /
  `weatherPower` in sandbox.js (not in isHonest).
  **One smooth clock per level** (owner, 2026-10-04: "a storm rolling in",
  never popping in or out at a wave boundary, can't be waited out): battle
  seconds from the first horn, advancing ONLY in combat; between waves the
  state (k, darkness, rain) FREEZES and keeps animating, no strikes or rocks
  fall. Each spell is calm -> rolling in -> height -> passing, every length
  seeded (`segAt` exported for labs). Storm: first calm 50-75 s (mild
  70-100), rolls in 25-40 s, holds 2-4 min (mild 1-2), passes 25-40 s
  (lightning stops first), calm 70-120 s (mild 120-200); bolts every 10-14 s
  at its height (mild 16-22), sparse for the first 30 s. Effects ramp with
  k (the mud and rivers follow the ground's soak, `w.wet`: see "The storm's rain bites"). Blizzard 15-22 / 25-40 / 15-22 s;
  grave mist 20-30 / 30-50 / 20-30 s (hides foes past k 0.4); eruptions only
  at the height; fog fades with the level's waves instead (`fade`, see
  "Weather brief on the level card").
  Forecast wording per stage (brewing / rolling in / height / passing,
  "likely" in italics). `wx-lab.html?rise=S&snaps=&bolt=1&freeze=1`.
  Lightning (owner, 2026-10-04): lands at a random spot near a random live
  fighter (any foe or friendly soldier/hero, jittered 34 px), never near
  the castle; 25-40 magic x the wave's health scaling, a 0.5 s stun, every
  4-6 s at full strength; foes with `mres > 0` or a standing shield take
  nothing; soldiers lose 45 (never below 1) and can't strike 1.1 s. The Iron
  chapter sims about even with vs without it (+1.2% on the level clock). The wave preview FORECASTS
  the next wave's weather (`forecast(g, wave)` in weather.js,
  `ui/WeatherForecast.jsx`): fog exact (the same per-wave roll), the timed
  kinds named when a spell rises before the wave's last foe leaves the
  wood, "likely" when it would rise within about one road-walk after.

## The time of day: a fixed sun for every level (2026-11-22, owner request)

"Static lighting environments ... the light in different positions across the sky ... the lower the sun
position, the more into the 'sunset' look ... a sunrise position if it comes up in the east (right) ...
dynamic shadow positions for each time of day ... color adjustments as we get into the golden hour", and
"foliage and other decorative items (stones, rocks, old towers, etc) too". The owner's answers: SEVEN
positions, fixed per level, the lead proposes the list, LOOK ONLY (no rule reads it), and the painted
bright side of towers and figures moves to the sun's side (they picked it from a trial,
`node scripts/sun-sides.mjs`). Built overnight by an Opus team (brief, ownership and status:
`art/briefs/time-of-day.md`). The owner saw the preview shots ("breathing some fresh life into this
game") and had it pushed live 2026-11-22; pending their playtest on a device.
- **`src/data/sun.js`** (a leaf): `SUN_POS` (sunrise, early, morning in the EAST, the right, over the
  castle: shadows fall left; noon; afternoon, late, golden in the WEST), the live sun `DAY` (`on` false at
  noon, `side`, `elev`, `L`, `fall`, `len`, `col`, `warm`, `rim`, `shade`, `tone`, `v`), `setDay(id)`,
  `onDay(fn)` for cache clearers, `SUN_PLAN` (15 a chapter for greenwood / iron / rime; a level may set
  `sun: "golden"`), `sunFor(lv)`. **Noon is the game as it was: every painter stays pixel-identical at
  noon** (guard new paths with `DAY.on`). The Hollowfen has no plan (its own sunset and moon), and a
  blood-moon level is forced to noon in `startLevel`. A level has ONE sun, so everything bakes once and the
  old sun's bakes are dropped (no seven-fold memory).
- **Sculpted light:** pix.js `resolve` reads `spriteSun(flip)` (or `o.sun`), so every pix figure, hall and
  prop is lit from the level's sun; bake.js hands a figure's draw `flip` = "the light is on my right"
  (`lightRight`); bake.js and pix/halls.js clear on `onDay`.
- **The seam:** `src/render/daylight.js` (`dayGround` in the ground pass, `dayOver` after everything
  standing, `dayLights` with the frame's lights; off at noon and under the blood moon).
  `dayshadows.js` + sunset.js (generalised: optional direction / colour parameters, the blood moon's calls
  unchanged, checked 0 pixels): halls' own silhouettes and every soldier's and foe's long shadow along
  `DAY.fall`, the halls' sunward edge line and wash (`dayFrame`); the hall's small baked ellipse is skipped
  while a sun is up. `daygrade.js`: the hour's colour, three dithered layers baked per sun and board
  (soft-light rake from the sun's edge, a warm / cool multiply, an additive edge glow and water glints;
  dials in `GRADE`; `dayGradeRect` for the apron), and one far key light for the figures' edge
  (`dayKeyLights`; shows only with "Spell light" on, as the moon's does). ~0.5 ms a frame, ~110 ms bake.
- **The castle** (castle.js `castleDay`, `castleDayGround`, `dayStoneBake`, `dayGroundShadow`): west suns
  wash the west faces in `DAY.col` (peach-amber at golden) with a hot west edge and tower shadows east
  over the walks; east suns shade the west faces, light the tops' east rims and throw the castle's skyline
  (merlons, towers, stair-turret roofs, the keep) west onto the ground.
- **Scenery** (`src/render/sceneryday.js`, scenery*.js, world.js, apron.js): under an eastern sun
  `drawTree` draws each piece MIRRORED about its anchor (its painted light lands on the right; pix parts
  are baked with the sun's west twin, `decorSun()`, so nothing flips twice); `NO_MIRROR` (scenery-gwpix.js)
  lists pieces that must not turn (mills, boats, quays, gates, rune stones...). Each piece's own silhouette
  is its cast shadow, all in one mask baked into `groundLayer` (keyed on `DAY.id`); `sunRim` is a stepped
  warm edge on sunward sprites. The apron mirrors and casts with the board.
- **UI:** the level card's WEATHER label names the hour at its right (not at midday); Free Play's Hero
  and Pace tab has "Time of day" chips (`sun` in sandbox.js; look only, not in isHonest).
- **Labs:** `sun-lab.html?realm=&faction=&sun=&tag=` (`all=1`: every sun) saves `.shots/sun_<tag>_*.png`;
  `scn-apron-lab.html?sun=` for the land beyond the board; `col-lab.html` (`&perf=1`). No playwright on
  the owner's Mac: open labs in the built-in browser (own tab), not `scripts/shoot.mjs`.
- Second pass the same night: no short painted shadow under a long one (`longShade()`), the spawn crag /
  Iron camp / Rime gate and the bridges cast (not mirrored, their lit side unchanged), hem bushes cast, the
  apron's trees throw shadows onto the board (`setEdgeCasters`, world.js; the ground layer rebuilds once
  after the apron's first paint). A level's first ground bake under a sun is ~1 s on the dev Mac.
- **Weak / not done** (see the brief's STATUS for the latest): rally flags, banners and the ballistae cast
  nothing; a hall on a beach casts onto the water; hall and figure shadows double-darken where they cross;
  the sun's rim beats nearby firelight on a figure at sunrise / golden; a hurt castle's lost merlons still
  cast; none of it seen on a phone or iPad (the soft-light blend's cost there is unmeasured).
- **Future** (owner: "mark it down"): the time of day changing play (wishlist).
