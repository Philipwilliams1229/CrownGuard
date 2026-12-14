# The painted continent, fix round 1 (2026-12-13; Fable's diagnosis of the first painted bake of Y)

The bake: `.shots/map/continent_noon_z1.png`. Numbers are starting values to tune in the re-bake.
ROOT CAUSE of items 1, 2, 4: ground kinds are chosen by region polygon + isotropic fbm thresholds (`world.js`
`groundLayer`, `pickRegion`): that makes camouflage blobs and polygon-shaped edges. Choose them from TERRAIN fields:
height, aspect, distance to water, distance to road.

## 1. Rimewater (one white mass, a ruled diagonal snow edge on the Greywall, green camouflage fringe)  [B]
- Cold field: `cold = bil(W.seaW[RID.rime], x, y)` (exists, blurred ~70 units, no polygon edge).
- Snowline: `SL = lerp(21, 2, sstep(0.3, 0.8, cold)) + 6 * sstep(18, 4, dWat) * sstep(0.95, 0.55, cold)` (the second
  term thaws valley floors; store `W.dRiv` into `S`).
- Snow test, in EVERY region (replaces `R.snowline`): `h + 3*north - 2.5*sunward + n1*2 > SL`,
  `north = max(0, -ny)`, `sunward = light - Lz`.
- Rime pairs in `SOFT`: S 8, hk 0 (the `pickRegion` dither fbm/7 amp 1.5 draws the green blobs).
- Not snow: `cold > 0.5` -> new ramps `tundra` (grey-olive to ochre, e.g. #4a4c3c .. #8c8662) on floors, `fell`
  (grey-brown) on slopes; `cold < 0.5` -> the neighbouring region's ordinary branch.
- Rock: `rockSlope` 1.1 -> 0.65; snow on a rock plane only if `tRock > 0.62`; wind-scoured crests
  `h > 13 && ridged(x/6, y/6) > 0.72`.
- Lee shadow: delete `n2 > 1 - altK` (fbm/60 mottling); `g.alt` where `S.shade` or `sunward < -0.06`, one step darker
  below -0.16; `tLow` noise 0.45 -> 0.15.
- Terraces: blur H once (3x3) after the valley carve (the rings round Frostmere and Bergwater are grid steps).
- [C] a thin taiga scatter wherever it is not snow and under the tree line, not only in the polygons.
- LOOK FOR: bare ribbons up the Aldwater to ~y 450 and up the Drake; dark massifs on the Ice Crown and Frost Teeth;
  white tops spilling west over the Greyfells / Greywall with brown fell tongues climbing the cols. Squint: no diagonal.

## 2. Crownlands fields (giant Voronoi crazy paving, a black net)  [B]  `relief.js fieldAt`, the `R.fields` branch
- Blocks ~42 x 30 units (warped, bounded by lanes), each split into 2-4 parallel strips on one hashed axis.
- Where: `S.road < 45` or `dWat < 35` or within 50 of a town; and `h < 8`, slope < 0.2; ~30% of the region
  (replaces `fbm/110 > 0.4`). Evaluate the mask at the FIELD'S CENTRE (a field wholly in or out: no slivers).
- px < 2: no hedge lines; three tones within one ramp step of the pasture (field colour 50% toward `g.base`), plough
  at most 12%. px 2: block lanes only, tint 0.25. px 4: hedges 1 px with hedge trees, full tones.
- The rest: pasture in broad shapes, moor (`highFrom` 12 -> 8) on the Greywall's feet, copses, water meadow by the
  Aldwater.
- LOOK FOR at z1: a soft tawny weave along roads and river, no black net.

## 3. Ashcrown (three straight black spokes: a car badge)  [B]  `relief.js volcanoOf / flowNear / volcanoH / volcanoMat`
- Winding: resample each flow every 4 units, offset perpendicular `(fbm(a/14, id) - 0.5) * 14 * sin(pi*f)^0.6`
  (pins crater and toe).
- Taper and toe: half-width `w * (0.12 + 0.2*f)` to f 0.8, then a fan to `0.8*w` with a lobed edge at the shore.
- Branches: 1-2 a flow at f 0.45 / 0.7, +-30 degrees, 0.3 of the length, 0.6 of the width.
- Levees: `volcanoH` +1.2 at d/hw 0.7-1, -0.4 in the channel; levees basalt steps 3-4 by the rock rule, channel
  steps 1-2; never flat #121016. Glow only f < 0.25, in broken dashes.
- Add 3 DEAD flows at other bearings (`cone` ramp minus one step, scrub creeping on).
- [C] woods clearance on `L.volcano.flows` `w * 1.2`.

## 4. Hollowfen (loud rust blobs, lollipop woods with a wire through them, straight wires)  [B, C]
- Rust: delete the fbm/64 rule; rust only on dry rises (`h > 2.6`: the Barrow Rise, the downs' side), at most 6% of
  the fen, no `t -= 0.12`. Ochre reed where `dWat < 10 + noise*6`, not fbm/90 patches.
- Grain anisotropic `fbm(x/150, y/45)`: east-west strands. Pools: scatter cell 14, r 1-3, where `wet > 0.6`.
- Rivers (`buildWorld`): resample every 6 units, offset perpendicular `fbm(a/40)*9 + fbm(a/12)*3`, pinned at ends and
  confluences, every river `w <= 4`; a second braid in the fen. px < 2: river 60% toward the ground, no pale edge.
- [C] carr / willow / dead: density from water `sstep(16, 3, dWat) * fbm`, the polygon only a loose gate (warp 28 ->
  45), no water clearing for these kinds: RIBBONS along channels, not discs.
- Roads: `link` segments smoothed and wandered +-6; mix `m` 0.42 -> 0.3 at px < 2.

## 5. Others that would read as "blocks" or "blob"
- Hoarfirth's Crownlands shore: a dark band (cliff face + skyline ink + 0.42 bank line on one unbroken kind). [A] add
  `coast` stretches (coves of beach / flats between rock heads, runs <= 60 units; KINDS ONLY, the shape is the
  owner's). [B] face `t` +0.15, bank tint 0.25 on faces.
- Target-ring lakes [B]: `lakeDist` angle lobes +-30% (low frequency), the carve scaled by noise 0.3-1 (a basin on one
  side only), no `lshore` at px < 2.
- Bramblewood's two rows and diamond holes [C]: at px < 2 `CLEAR_ROAD` ~1.5, `CLEAR_POS` [4, 9], stronger noise.
- Eldscarp [B]: colour change and tree line on the same polygon line: `SOFT` greenwood | crown 20 -> 45, meadow up the
  valleys. [C] the deep old-oak band (`deep > 18`) reads as a channel in narrow woods.
- Delta border [B]: a ruled vertical colour edge ~x 510, y 1255-1300 (the `S.w2 < 0.5` gates on fen patches).
- Coasts [B]: Greenwood one beach + teal halo all round; Rime an identical white rim on every fjord: `defaultCoast`
  noise scale 46 -> ~25, a third kind per region.
- [A] a stray `{ kind: "carr", pts }` sits in `coast`: move it to `woods`.
- [B] woods hookup: `worldmap-bake.html` calls `(await import("/mapgen/kit/woods.js")).install?.(M)`; optional
  `S.north` rows north of the window so crowns can stand (see the woods report in CLAUDE.md's pointer).

# Round 2 (2026-12-14): the owner's notes on the page "Painted continent"

Their words: "yeah really good first attempt! id like to see some more forest in the crownlands. not sure where you
are planning on having levels and stuff but some more forest would be nice. / hard lines still exist where river meets
water. make sure all rivers fully connect too. / dont worry about the volcano anymore, its good how it is. We will
update it later. / we need something to help blend the crownlands and the meadow better. open to ideas. / on the next
round can you put a rough map of where levels will go? / some of the inlets on the ice continent look strange, avoid
the really long bays that are cutting in. also idk how i feel about rivers crossing that mountain range."

Not yet the yes for the Greenwood pilot: a second round on the whole continent. Still NEVER change: the Hoarfirth's
own shore, Ashcrown (now ALSO its painting: leave `volcano`, relief.js's volcano code and ashcrown.js exactly as they
are), the horn leaning at the island, the Crownlands central.

## [A] layout (`concept/worldmap/layout-final.js`)
1. More forest in the Crownlands: three or four real woods (autumn broadleaf, some pine on the Greywall's feet) as
   uneven polygons, plus the King's Chase enlarged; every wood clear of the level stops (`pos`, 14 units) and of the
   march between consecutive stops. The Crownlands stay farm country along the Aldwater and the roads.
2. The Rimewater's inlets: "avoid the really long bays that are cutting in". No inlet longer than ~3x its breadth:
   the Kraken Firth, Wolf Sound, the Whale Fjord, the Ice-Fjord and the Jarl's Fjord become SHORTER, BROADER bays
   and sea-lochs with a bend, each different. A level whose stop sits at an inlet's head (krakenfirth, skaldhold,
   jarlsfjord, icefjord, wolfsound...) keeps a shore within the checker's coast distance: move the stop only if
   there is no other way, never more than ~25 units, and list every move. Checker FAIL 0 / warn 0.
3. Rivers and the mountains: "idk how i feel about rivers crossing that mountain range". ONLY the Aldwater may
   cross a range, at the Kingsgate Gorge (it is the approved idea since the first layout; the page will say so and
   ask). Every other river rises on one side of a range and runs down that side: re-route any that crosses a
   `ranges` crest (check by script: river segments against range polylines) and list them.
4. Every river connects: its LAST point lies in the sea, in a lake, or on another river's line (a confluence at a
   shared point); its FIRST point is a named source (a lake, a glacier, a range's foot). Write the check as
   `node scripts/worldmap-rivers.mjs` (prints each river: source kind, mouth kind, gaps; exit 1 on a loose end)
   and make it pass.
## [B] ground (`mapgen/world.js`, `kit/relief.js` EXCEPT the volcano, `regions/*` EXCEPT ashcrown.js,
##     `worldmap-bake.html`, `scripts/worldmap-bake.cjs`)
5. River mouths: no hard line where a river meets the sea, a lake, the bay or another river. The river's water
   becomes the receiving water over a funnel (width opening smoothly over the last ~12 units, the river's colour
   ramp crossfading by dither into the sea's shallows, the bank line ending at the funnel's lips, no pale edge or
   ink line drawn ACROSS the mouth, a small fan / bar of shallows outside). Same at confluences and where a river
   leaves a lake. Check at 4 px on six mouths (the delta, the Gullwater, the Ice, the Drake's confluence, a fen
   creek, the Aldwater leaving the Ald Tarn) and say which you looked at.
6. Crownlands | Greenwood: "we need something to help blend ... open to ideas". THREE options, switchable by a
   bake option `blend=a|b|c` (query on worldmap-bake.html, argument on worldmap-bake.cjs, `W.opt.blend` for
   layers; default a):
   a. THE GRADED BELT: no line at all. Over ~120 units either side of the Eldscarp the ground hue grades from
      summer meadow to autumn pasture (dithered, driven by a slow noise so it wanders), strip fields thin out
      westward into hedged meadow, the scarp itself low.
   b. THE WOODED SCARP: the Eldwood becomes a broad, continuous forest belt (40-70 units deep) the whole length of
      the border, summer crowns on its west side turning to autumn on its east, so the two grounds never meet in
      the open; the scarp shows as a step inside the wood.
   c. THE DOWNS: a third ground between them, pale chalk downs / heath (sheep-cropped, dry valleys, a few thorn
      clumps, bare scarp face) ~50-90 units wide, meadow lapping its west foot and plough its east.
   In every option the Crownlands' own ground should read warmer (tawny autumn), clearly not the Greenwood's green.
7. Do not touch the volcano. Keep seams 0 px.
## [C] woods (`mapgen/kit/woods.js`)
8. Read `W.opt.blend`: (a) hedgerow trees and small copses thinning westward across the belt; (b) the forest belt
   itself: a continuous wood along the Eldscarp line of the layout (not just the polygons), summer to autumn across
   it; (c) thorn clumps and a few wind-bent trees on the downs, the Eldwood kept to the scarp's foot.
9. Crownlands copses and hedgerow trees along field blocks and lanes at 4 px (more trees in farm country), autumn
   tones; the new Crownlands woods from the layout. Nothing on Ashcrown changes.

# Round 3 (2026-12-14): the plateau. SKETCHES ONLY.

The owner on round 2, their words: "Hmm im thinking maybe teh meadow and the marshalnds are on a lower plane, and the
crownlands sits up on a plateau overlooking them. the downs (C) is actually kinda close to that. / but then the
mountains will need to be a bit more "towering" over the meadows, since itll be a big height difference. can you give
me some sketches for that?"

So: THREE HEIGHT STEPS. The Greenwood's meadow and the Hollowfen are LOWLAND; the Crownlands are a PLATEAU above both
with an edge that overlooks them; the mountains tower over the plateau. This replaces the blend question (start from
C, the downs). A sketch means a sketch (the owner's standing rule): quick, rough, different takes, no polish.
Not answered and still open: the Aldwater through the gorge, the inlets, the yes for the Greenwood pilot.
Unchanged: the coastline, the Hoarfirth, Ashcrown and its painting, the horn, the Crownlands central.

## [B] three rough takes, switchable `plateau=a|b|c` (worldmap-bake.html query, worldmap-bake.cjs argument,
## `W.opt.plateau`; unset = today's map exactly; the continent file gets `_p<a|b|c>` in its name)
The plateau is the Crownlands region; its edge is the Crownlands' border with the Greenwood (the Eldscarp line) AND
with the Hollowfen (the Sallow line). Plateau top ~14-18 units above the lowland (today's Eldscarp step is 4.6), so
with the map's lift the edge shows as a real face. Mountains about twice today's height and broader, with long cast
shadows, so they tower over the plateau as the plateau towers over the meadow. The downs' pale ground (blend c) on
the plateau's rim.
  a. THE WALL: one continuous cliff the whole way round, a rock face by the rock rule with scree at its foot, cut
     only where the Aldwater comes down (a great fall or a short gorge) and where the march's roads climb (a ramp or
     a notch at each crossing).
  b. THE BROKEN SCARP: the edge comes and goes: cliffed bastions and headlands standing out over the lowland,
     between them combes and long ramps of downland where roads and streams come down, waterfalls where rivers
     cross, outlying hills (a piece of the plateau left standing in the meadow).
  c. THE STEPS: no single cliff: the land falls in two or three broad terraces / downs benches, each with a low
     scarp, wide enough to carry fields and woods, the lowland lapping the lowest.
Each take must also answer, in the picture: how the Aldwater gets down (it runs plateau -> lowland below Ironford
toward the delta); how the march crosses the edge (Greenwood -> ... and Hollow -> Crownlands at the King's Road);
what the plateau does at the Hoarfirth (sea cliffs along the bay's Crownlands shore, coves at Brinewick / Kestrel /
Crow Cove where the stops sit); the Rimewater stays its own high country behind the Greywall (say which level you
gave its valleys). Rough is right: flat tones, the edge's shape and the three heights reading at a glance matter;
no field / hedge / tree polish. The woods layer will follow whatever `S.noTree` and heights say.
Shots, per take: the continent at cz=2, and ONE 4-px window with plateau edge, meadow and mountains all in frame
(about x 380-760, y 250-560: the Greyfells' foot, the Eldscarp, the Greenwood). Seams 0 px at 4 px for each take.

## Round 4 (2026-12-14): the owner's drawing on the steps (option C)

The owner, word for word: "the steps are fawkin sick brah. thats so good. ive marked some things. ive drawn on the page
and left notes. If anything is unclear just ask." **Option C (broad steps) is the plateau's edge.** They drew on C's
whole-continent picture: `art/briefs/ref/worldmap-plateau-drawn-c.png` (their strokes and pins over the picture) and
`.json` (the raw drawing, 0-1 picture coordinates; x * 1520, y * 1430 = map units). LOOK at the picture first.

Their notes, word for word, with the lead's reading (map units):
1. Red scribble, x 1000-1175, y 830-940 (the small tawny corner east of the Hoarfirth's head, under the snow): "remove
   this area, the mountains can go to the sea. Have them get a bit smaller though as they get there." = that Crownlands
   corner becomes mountain; the range runs down to the bay, lower toward the water. Land stays. The bay's own shore is
   NOT moved.
2. Red line (810,333) -> (504,176), yellow rings round the northern horn: "follow this path for the mountain range, you
   can get rid of the little piece above marked in yellow." ON HOLD: the line runs ~190 units past the coast into the
   sea; asked the owner whether that is new land. Do not touch the horn or the Greyfells' line yet.
3. White ring x 706-808, y 694-770: "move the river circle to here." = the Aldwater's loop round the capital's island
   moves there (centre ~(757,732)); the Citadel (ir5) and Kingshold move with it; Coldwater's stop steps aside.
4. Red zigzag x 1355-1438, y 738-826 (a small snow headland, far south-east): "remove this one" = sea there.
5. Two white lines, (884,494) -> (1008,726) and (855,538) -> (957,714): "add some steps here like as an elevation
   change leading up to the mountains." = two more terrace steps there, rising toward the Greywall.
7. Yellow line along the plateau's north and west rim band; white line (825,375) -> west -> south to the Aldwater at
   ~(470,980): "make the "scarred" looking area more like a flatlands, and make it green again like the other areas.
   Put a river down the middle, coming from the mountains. follow the white path for the river. , and bring in more
   forest." = the rim band becomes flat green lowland (Greenwood-like), a new river on the white line (source at the
   range's foot, mouth a confluence with the Aldwater), more woods along it; the plateau's steps on that side start
   east of the new river (asked the owner to confirm).
(There is no note 6.)

**The owner's answers (2026-12-14, relayed by the parent session):**
- A (mark 2): "new mountaitn cape plus add a few little mini islands between it and the volcano." = NEW LAND: a mountain
  cape reaching out along the red line toward the island, replacing the horn (the horn goes), and a few small islets in
  the strait between the cape's tip and Ashcrown. Ashcrown itself is untouched. This supersedes "the horn leaning at
  the island".
- B (mark 3): "Yes, move it too" (the Citadel moves with the river island; Coldwater steps aside).
- C (mark 7): "Low ground" (the new valley is lowland like the Greenwood; the steps start east of the new river).
- D: "No, nothing missing." (no note 6).
The red line, map units: (810,333) ... (504,176); read its points from the .json (stroke 2).

## Round 5 (2026-12-14): the layout is liked; polish

The owner on round 4, word for word: "looks really good! yeah those bands need some more rocky dfetailes or something.
a lot more polish across the whole thing, but i like the layout."
= THE LAYOUT STANDS (the steps, the vale and the Eldbourne, the Ravenbeak and its islets, the moved ring, the ness, the
Greywall to the bay): do not move it unasked. The grey step bands (the north-east risers of note 5, and any step face
drawn as a flat band) need rock detail. Then polish everywhere.

Polish list for the whole continent (plateau=c is the map now), the lead's, in order:
1. Step faces as ROCK, everywhere on the plateau: broken crag courses, ledges, cracks, scree fans at the foot, turf
   lips and tufts on top, gullies where a face is notched, the odd fallen block; lit and shaded sides; never a flat
   grey band and never a road-like strip. The south-facing dark bench lines the owner loved keep their read.
2. Mark 1 (the Greywall to the bay): separate tops stepping down, crags and scree, less flat fell.
3. The snow country's shores: break the heavy dark cliff rim (beaches, ice foot, skerries, lower cliffs with snow
   ledges); the Jarl's Ness's south side.
4. The Ravenbeak: crags along its spine, snow reading on the north side from far up.
5. The fen: more than one dark tone from far up (pools, reed beds, pale sedge strands, carr).
6. The vale: east-bank woods green down to the first step; meadow detail along the Eldbourne (bars, gravel, reeds).
7. The Crownlands' new woods less round and even; field edges on step lips follow the lip.

## Round 6: the owner's drawn marches (2026-12-14)

On the zones / levels / paths page the owner drew on the whole-continent picture (`z1_all`) and wrote:
"drawn and left notes! ask me any questions". The note on the picture, word for word: "yellow start, white
path, res finish. hallowfen looks good. For corwnlands im thinking the marshal was waiting for them with a
foritified cliff edge where i drew the black like in the crownlands. so they hop on a boat and go to the island,
fight once there, then move on through the rest of the crownlands."

The drawing: `art/briefs/ref/worldmap-zones-drawn.png` (rendered over the map) and `.json` (raw, 0-1
picture coordinates; the picture is the whole map, 1520 x 1430 units). Read it back with
`NODE_PATH=$(npm root -g) node scripts/draw-readback.cjs`. Yellow ring = a zone's first level, white = the
march, red ring = its last level (the boss).

The lead's reading, in map units (to be confirmed by the owner where marked ?):
- **Greenwood.** Start at the far SOUTH (384,1240). North to about (400,880), west to (315,840) and round
  the south-west woods, north by (330,700) to (350,630), then north-east across the meadow by (450,440) and
  (590,360). A first finish at (702,428) is scribbled out in black (?); the finish is the north tip at
  (630,238), by the root of the Ravenbeak.
- **Rimewater.** Start (820,180), east over the north to (1100,278), south down the middle by (1060-1200,
  400-690), finish on the Jarl's Ness (1302,774). Close to today's stops.
- **Hollowfen.** "looks good": unchanged. (One stray white dot at (1157,1148).)
- **Crownlands.** Start on the south-bay peninsula (982,1090), west to (744,1027). A black bar from about
  (714,965) to (643,1059) west of that is the Lord Marshal's fortified cliff edge: the march cannot go on
  west. So: by BOAT from (744,1025) to the bay's island (the islet at about (828,960)), ONE level fought on
  the island, on by boat to the north shore at about (953,833), then one anticlockwise coil: north-west to
  (880,600), west along the plateau's north to (560,700), south and round to (640,860), east to (750,840)
  and in to the Citadel on the river island, finish (762,738).
- The layout's shapes do not change (the layout stands). Only stops, marches and the places that go with
  them move.

Round 6, the owner's answers (same day): "yes scribble crosses it out, boat to the fen, valley is greenwood.
well the idea was more that they were avoiding the crowns troops, but maybe a elvel down there is ok".
Done: the Greenwood's 15 stops on the drawn line (two `minor` ponds, Fox Pond and Oak Pond, for the lake
levels), the greenwood / crown border on the vale's east edge, `boats: [["jarlsfjord","hl1"]]`, a
`places` entry "The Marshal's Wall" with `pts`. Checker FAIL 0 / warn 3 (Greenwood legs 112-120 at the
north end). NOT moved: the Rimewater (the drawn middle route has no coast for whalebone / sealrocks /
saltreach, no lake for bergwater) and the Crownlands (water kinds in today's level order do not fit the
drawn route; the coil is ~1020 units for 8-9 stops). Put to the owner as A / B / C on the page (Version 7,
picture ids `z2_*`).

Round 6, later: the owner picked **B for the Crownlands** (their route kept, the levels reordered along it),
"few long marches are fine", and on the Rimewater "sure thats fine but i want the river bend path to stay";
the lead's reading of that was wrong ("i meant something else. Let me draw it"). Their second drawing:
`art/briefs/ref/worldmap-zones-drawn-rime.png` / `.json`. Reading (map units): start (840,180), east ALONG
THE NORTH COAST by (940,140) and (1100,150) to (1210,170), south down the east side to the glacier
(1165,330), then down the Aldwater's bend south-west to (1045,520), east along the Drake to (1170,620),
south to (1180,740), east to the Jarl's Ness (1305,772). The east-coast swing by the Seal Rocks and
Saltreach is NOT on it.
Done the same day: both zones laid on the drawn routes with reordered levels (`story`, `boats` in
`layout-final.js`); see CLAUDE.md "The marches re-laid on the owner's drawings" for orders, seats, lakes and
warnings. Page Version 8.
