# The castle, stood up (concept round, 2026-11-30)

## Why
The owner: "the perspective ... makes no sense", noticed with "the castle next to the towers".
The halls are drawn with their HEIGHT GOING UP THE SCREEN: a tall south front, a small, squashed
top (the Wizard Spire is ~30 wide and ~75 tall on the board, its round top a thin ellipse). The
castle (`src/render/castle.js`) is drawn almost from straight above: big flat square tops (tower
decks, wall walks), short faces, and its height leaning sideways (`LEAN` 0.5 east). Turning the lean
down was tried and does NOT fix it (`.shots/castle-lean-try.png`): the castle still reads flat, and
the gate arch (which lives in the leaning west face) vanishes.

The owner picked **"Stand it up"**: same layout and gate, taller, slimmer towers whose fronts rise up
the screen like the halls, smaller tops, lower walls between them. The halls' camera: we look north
and down; a point z high is drawn z UP the board (no sideways lean); a flat top is squashed to about
`GROUND_SQ` 0.6 of its depth or less (`src/engine/ground.js`); you see SOUTH faces, a north-south wall
shows only its top and the south ends of what stands on it.

## The round
Three variations of "stand it up", one artist each, one file each:
- **A, square towers stood up:** today's square towers, but each drawn as a TALL upright block (about
  1.5-1.7x today's 38.5 height), south face lit stone with windows / slits / string courses, a shallow
  battlemented top (squashed), walls between them low and plain (their tops a narrow strip).
- **B, round drum towers:** round towers like the Wizard Spire's build (cylinders, coursed stone,
  battlements, some with conical slate or tile roofs), the gatehouse a pair of round towers either
  side of the gate.
- **C, two-stage towers:** a broad square base the height of the wall, then a slimmer square or round
  turret rising well above it with a roof or an open fighting top: the height cue comes from the slim
  upper stage.

## Rules for all three
- Read `art/STYLE-GUIDE.md` (pixel style, tinted one-pixel line, one sun from the upper left, the
  castle stone `#aca494`, roofs `#a8505c`) and the "One ground" rule under Camera.
- The castle keeps its PLACE: the band down the right edge (the wall's foot at x ~738-749, running off
  the board's right edge at 840), the gate where the road ends (`info.gy`), a gate tower north and
  south of it (`GATE_TOWER_N` / `GATE_TOWER_S` from gy), a tower at each `info.drums` foot y. Towers
  may now RISE UP over the grass north of their foot (that is the point), never stand west of x ~730.
- **The gate**: the road runs straight into the wall from the west. The gate must still read: the road
  meets a gatehouse and an opening (a portcullis / dark passage), and enemies can be seen walking into
  it. In an upright drawing a west-facing arch is edge-on, so solve it honestly (e.g. a gatehouse whose
  passage mouth shows on its south-west, a barbican stepping out toward the road, or the arch drawn in
  the gatehouse's lower west side with the courses turning) and say in your report how you did it.
- **Crews** stand on the castle: wall bowmen on the walk (`info.wallSlots`, x ~778), ballistae and court
  wizards on tower decks (`info.towerDeck(foot)`), halberdiers on the road before the gate
  (`info.guardSpots`). You don't have to wire them, but leave each kind a plausible place to stand and
  mark in your report where each would go (a tall tower's deck is now much higher up the screen).
- Bigger is fine, but the castle must not cover the road or the halls' space west of x ~730.
- Light from the upper left; south faces mid, west faces (if any show) lit, east sides shaded.

## How to work
- Your file is `concept/castle-standup-<opt>.js` (a, b or c): export `paint(ctx, info)`. ctx is scaled
  to BOARD units (840 x 560); paint OVER the band: first cover today's castle (repaint the ground right
  of x ~728 with grass / the castle's ground: `drawCastleGround` in castle.js is exported and repaints the
  baked ground under the castle, or paint your own), then your castle. `info`: `{ W, H, gx, gy, time,
  drums, TOWER, GATE_HALF, GATE_TOWER_N, GATE_TOWER_S, towerDeck, wallSlots, guardSpots, towers, g }`.
  Import from `/src/render/paint.js`, `/src/render/pix/*` etc. with literal absolute paths if you want
  the game's helpers; nothing in src/ may import your file. Draw in art pixels (0.5 board units: snap).
- Look at it: the dev server must be running on a port of your own: `CG_VITE_CACHE=<scratchpad>/vc-<opt>
  npx vite --port 52<NN> --strictPort` (a: 5211, b: 5212, c: 5213) in the background, then shoot with
  playwright (pre-installed: `require('playwright')`, `chromium.launch()`):
  `http://localhost:52NN/castle-standup.html?opt=<opt>&realm=thornbrook&tag=v1` waits for `DONE` in the
  title and saves `.shots/csu_<opt>_thornbrook_v1.png` and `..._crop.png` (look at the crop). Check
  `realm=ironford` too (a different gate height) before reporting. `opt=today` is the castle as it is.
- Edit ONLY your own file (and scratch files in your scratchpad subfolder `castle-<opt>/`). No git that
  changes anything. Stay inside the repo. `node --check` your file after every scripted edit.
- Two or three look-fix passes. Then report: what you drew, how the gate reads, where each crew would
  stand, the shot paths, and anything NOT CHECKED. Budget: about 100 tool calls.
