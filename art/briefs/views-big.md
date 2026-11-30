# Front and back views for the big ones: dragon, gryphon, siege ram (2026-11-29, owner)

Owner: "some enemies like dragon, gryphon, and seige ram need their front and back angles as well!"
The rest of the cast has them (VIEWS_ON in pixrigs.js). These three are not people, so most of
`views-artist.md` (hands, arms, BACK stack) applies only to the gryphon's knight; its spirit
applies to all: the SAME creature / machine in three projections, one pose read from the side
clip, nothing deleted, every frame and variant checked, side / FRONT / BACK only.

## Read first
1. `art/briefs/views-artist.md` (the job, the file contract, the owner's rules, "The BACK stack",
   "One weapon pose", "Before you report" if present) and `.claude/agents/artist.md`.
2. Your figure's side file `src/render/pix/fig-<name>.js` in full. Match it exactly: colours, build,
   finish. Never edit the side file.
3. A worked example close to yours (read whole):
   - dragon / gryphon (big body, legs and wings that pose themselves): `fig-mammoth-views.js`
     (one drawer `make(s)`, s = +1 front, -1 back), and for the gryphon's rider `fig-cavalier-views.js`.
   - ram (a machine): `fig-mammoth-views.js` for the one-drawer shape; no machine has views yet.

## The contract (unchanged)
`src/render/pix/fig-<name>-views.js` exporting `FRONT` and `BACK`, each
`{ NAME: "<name>-front"|"<name>-back", BOX, BONES, draw, CLIPS: { walk: { ...SIDE.walk } } }`.
`oy` = the side BOX's `oy` (same ground line: the dragon and gryphon hover over it exactly as the
side does, so their lowest pixels sit at the same height as the side's in each frame). `ox` at the
body's centre. Drawn unmirrored, one sun upper LEFT of the screen. You own only that file.

## Per figure
- **dragon** (`fig-dragon.js`; `walk` IS the wingbeat, played on a clock): FRONT flying at us: the
  head foreshortened toward us (snout, nostrils, both gold eyes, horns either side, the cream throat
  plates below), the two wings spread out to BOTH sides in the same beat as the side (raised = tips
  high, down = tips low; membranes seen from below/front, the near-left and far-right equal), forelegs
  tucked, the tail hidden behind or its spade peeking under. BACK flying away: the back's spine ridge
  running toward us, the tail coming toward us and down, the wings spread both sides (membranes from
  above/behind, darker), the back of the head and horns past the shoulders. The barrel stays ~30 art
  px above its ground point as the side. Its width: let the wings span what they span in the side
  (about 190 px nose to tail; a wingspan of ~200-230 art px is right) and size BOX to fit. Variants: none.
- **gryphon** (`fig-gryphon.js`; `walk` is the 8-frame wingbeat). Two variants: the knight on it,
  and `loose` / `riderless` (no rider: the empty saddle, the stirrup swinging, the reins streaming).
  FRONT: the eagle head facing us (hooked gold beak, both gold eyes under the steel brow plate and
  spike), the steel peytral and brass studs on the breast, the golden talons of the forelegs, wings
  spread both sides in the side's beat; the Iron knight behind the head, sallet + oxblood crest over
  it, the raised lance in his right hand (screen LEFT in front) held as the side holds it (one pose:
  raised, so it stands up past his shoulder, not through the beast's head). BACK: the lion's haunch
  and crupper plate, the tail with its dark tuft toward us, hind legs trailing, the saddle cloth
  (grey tower), the knight's back (oxblood surcoat, back of the sallet), the lance in his right hand
  on screen RIGHT rising past his shoulder; wings both sides from behind.
- **ram** (`fig-ram.js`; game type `ram`; a machine rolling on the road; its 2x `big()` wrapper:
  keep it, draw at the same scale). FRONT coming at us: the cast-iron ram's head with its curled horn
  and battered brow in the middle, the iron-banded log behind it foreshortened (short), the shed's
  front: the riveted iron lames on the roof's front slope, the hide roof's gable, the post, the
  dagged skirt, the front pair of wheels either side turning (seen edge-on: tall narrow ovals
  rocking with the side's roll), the crew's straining legs under the skirt. BACK going away: the shed's
  open back end (the crew's backs and legs pushing, in the dark under the roof), the rear wheels
  edge-on, the iron-capped ridge, the pennant at the back stirring as the side's, the log's butt
  maybe showing inside. Width: the shed is narrower than it is long (about 40-46 art px at 1x across
  the wheels, so ~80-92 after `big`). The rock and bob come from the same walk clip.

## Look and check (every frame, both views, every variant)
- `node scripts/views-render.mjs fig=<name> zoom=2` (and zoom 4 crops) for the board read and detail.
- `node scripts/views-check.mjs only=<name>` and `node scripts/views-sheet.mjs only=<name>`: report every
  FAIL / warn. A flier's "ground" line is its lowest pixel against the side's: wing tips on the
  downstroke may legitimately reach lower in FRONT/BACK; if so say which frames and by how much.
- `node --check` your file after every edit.
- At most three look-fix passes. About 50 tool calls. No browser needed (the lead wires and looks).
- Report: what each view shows, variants, BOX, check results, shot paths, weak spots marked
  "NOT CHECKED" / "BLOCKED" where true.

## Round 2 (owner, same day: "look through all the enemies that are missing front and back views")
Left after the dragon, gryphon and ram: the bat, the ice drake, the wraith and the Barrow Wight.
(The sea serpent is left out: it swims mostly under water and the board never turns it; the kraken
is not in the game.) Same contract and checks as above; the views file is named after the figure's
NAME (`fig-bat-views.js`, `fig-icedrake-views.js`, `fig-wraith-views.js`, `fig-wight-views.js`).
The dragon's views (`fig-dragon-views.js`, done and in the game) are the worked example for a winged
flier: wings spread to both sides in the side's own beat, the body hovering at the side's height.
- **bat** (`fig-bat.js`, tiny: ~28 px span): FRONT the furry face with big ears, two red eyes, the
  snub pink nose and fangs between the wings; BACK the furry back, the ears from behind, wings from
  above. At board size it is a handful of pixels: the ears and eyes must still read.
- **icedrake** (`fig-icedrake.js`): the dragon's small cold cousin; FRONT the head at us (cold white
  eyes, icicle crest), white belly, glacier-blue wings both sides; BACK the icicle spines down the back,
  the tail's ice blade toward us, wings from above.
- **wraith** (`fig-wraith.js`, `idle`/`walk` is its drift) and **wight** (the same file's `WIGHT`
  export, variant "wight": a third bigger, barrow-dark, blue eyes, bronze weed, a circlet). One artist,
  two files: `fig-wraith-views.js` (FRONT/BACK built from the wraith) and `fig-wight-views.js` (its own
  FRONT/BACK with WIGHT's BOX and CLIPS; share the drawer through an import from fig-wraith-views.js and
  a scaling wrapper as fig-wraith.js does). FRONT: the deep hood at us with both eyes glowing in its
  dark, both clawed hands forward (the side has one reaching), the shroud hanging behind in tatters,
  wisps for a hem, the `fx` glow. BACK: the hood's back with a seam or rent, the shroud streaming
  toward us in tatters, the rusted chain, motes off the hem; no eyes. Keep the wight's circlet and weed.
  Its FRONT/BACK must carry the figure's `fx` (the glow) the same way the side does, if the side exports
  one: export `fx` on FRONT/BACK too (read how bake.js calls `fx`).
