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
