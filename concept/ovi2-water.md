# Iron overhaul concept round 2, panel 2: WATER (painter `concept/ovi2-water.js`, lab `ovi2-water.html`, a copy of round 1's)

Lab: `/ovi2-water.html?scene=today|A|B|C&realm=ironford|coldwater|ironmouth&sun=&towers=0&x=&y=&w=&h=&zoom=&frames=&dt=&cols=&secs=&save=1&name=` (options need `&ovh=1&b3off=1`, TODAY `&ovh=0`; `&repath=0` shows Coldwater's old T).

## What changed

- **A (walled river, Ironford):** the quay apron / coping now follows the river's own LEFT / RIGHT side (the field's `SIDE`), not the bank's compass direction, so the wall
  and apron keep one character through every bend (before they flipped where a bend turned). A skew span (the middle bridge: the river crosses it on the diagonal) gets wing walls:
  low cheek blocks stepping down outward beyond the deck's sides, so no water shows at the deck's corners. Only a skew span gets them (`sp.wings`, river direction vs road > ~15 degrees).
- **B (granite gorge):** polished: the face is mostly drawn inside the (1.4x widened) water band, so the pale granite loaves tumble 18-36 art px up the bank, varying in width; boulders with foam
  in the stream and tumbled blocks above the lip. Shown on a second board: the upper reach of Ironmouth (`ovi2_water_ironmouth_B`), plus Ironford (A and B differ at board size).
  The gatehouse, torches and banner from round 1 stay.
- **C (wide river, Coldwater) REPATHED:** the Greywater (tributary) now narrows (hw 19.5 against the main river's 35-42), bends south-east and meets the Coldwater at ~30 degrees, with a gravel bar
  downstream of the join. Banks: tributary = turf lip with a stone embankment only at its bridge and a bracken margin downstream; main river = low granite bank, bracken on the east
  side, embankment at its bridges; pale granite boulders strewn on both banks.

## What the ENGINE DATA would change (Coldwater, `src/data/realms-iron.js`, `coldwater`; tile units; board x = tx * 54.5, y = ty * 63.8)

- River 0 (the Greywater) now ends at (9.75, 5.6), a right angle onto the Coldwater at (9.7, 5.6). The picture's path, in board units, is
  (-40,371) (217,367) (247,365) (330,361) (392,357) (436,356) (474,364) (503,382) (524,404) (533,428) (537,455), i.e. in tile units
  `[-0.7,5.8] [4.0,5.75] [4.5,5.7] [6.05,5.65] [7.2,5.6] [8.0,5.6] [8.7,5.7] [9.25,6.0] [9.6,6.3] [9.8,6.7] [9.85,7.1]`. It runs ON as a tributary to join the Coldwater (the second river) at about tile (9.8, 6.3); give it `w: 22` (was 26) and,
  to taper into the join, a per-point `ws` ending near 30. The Coldwater (river 1) keeps its points; its `w` swells ~20% below tile y 6.7 (per-point `ws`, 32 -> ~38).
- Bridges: NONE moves. The Greywater bridge (256, 367) still crosses the Greywater on its straight reach (the path is unchanged west of x 330). The three Coldwater bridges stay.
- What does change: road clear-zones and buildable ground round the bend (the pocket between the two road arms is ~50 units of water wider at x 440-530: a hall can no longer stand where the
  bend now runs), the River Watch patrol (it follows the river's own line: the confluence is the "meeting of the waters" the level blurb names, a few tiles south and east of today's), the
  `check-map-water.mjs` waypoint (a coast / river is unchanged in kind). Rivers here are 2.2x wider in the picture (wide river, "wider only"): that is a data change too (`w` 26 -> ~40 and 32 -> ~70); halls stand
  clear of the new waterline by `riverPast`, so a re-sim of Coldwater (sim cost: one board, both doctrines, 2 seeds) is the price. NOT simmed here.

## Loops

- `.shots/ovi2_anim_water_A_bend_golden_c6r4_fps10.png`: the river past the diagonal bend and under the skew bridge at golden hour. 24 frames, 420x380. Live game clock: not seamless (as round 1).
- `.shots/ovi2_anim_water_A_walker_bridge_c6r5_fps10.png`: soldiers over the middle bridge (the up-screen span with wings). 30 frames.
- `.shots/ovi2_anim_water_C_confluence_c6r4_fps10.png`: the new confluence, water only, late sun. 24 frames.

## Weak spots

- The gravel bar is a pasted pale teardrop with few stones; it should be a long low bar with a wet edge and a shoaling tail. The tributary's join is soft but still lacks a visible bank corner on the point.
- The wings on the skew bridge read as pale bars; real abutments would be coursed with a plinth. The up-screen deck is still a plain paved rectangle at board size.
- On the wide river the bridges read small. Halls near the widened water were not checked this round.
- NOT CHECKED: sunrise / night, a phone-size crop, Ironmouth's lower estuary, the golden stills, the loops beyond four frames each.
