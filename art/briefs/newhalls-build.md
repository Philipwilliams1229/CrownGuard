# Brief: the towers and their crews into the game (PixelLab), one group of halls an artist

2026-12-24, owner: "Once you got that done go ahead and get everything into the game." Every building and person is PICKED
(`art/halls/pixellab-forms/`, README there; `picked/` holds the finals). Your job: animate your halls' people and machines with
PixelLab and wire your halls into the game behind the "New towers" switch, exactly as the Archer Tower was (the worked example).
Look only: no rule, number or timing in the engine changes, and every sim stays identical.

## Read first
1. `art/halls/pixellab-forms/README.md` (owner's words on your halls), and the hall sheets `art/halls/pixellab-forms/<kind>.png`: how
   the crew stands on each form, as the owner approved it. The scenes' exact spots are in `tools/*sc.py` there.
2. The worked example: `art/halls/game/archer/prep.py` (cuts, spots, hall.json), `scripts/build-newhalls.py` (its header = hall.json's
   format), `src/render/pix/newhalls/{on,index}.js`, `newArchers` in `src/render/halls/archer.js`, `newBowman` / `bowKey` in
   `src/engine/muzzles.js`, and what it looks like: run the hallstrip and shotlab commands below with `kind=archer`.
3. Your halls' files `src/render/halls/<kind>.js` whole: what moves, on which clock (t.cd, t.anim, t.lastAim, idle, noFolk...), and
   which live effects the hall draws itself. Your engine's shot points in `src/engine/muzzles.js`.
4. `notes/halls-look.md`, and `notes/towers.md` for your halls (grep the kind).

## The road
1. **Animate.** `scripts/pixellab/run.py` (header) from your scratch folder `/tmp/claude-0/s/219001787376/scratchpad/<your prefix>/`, LIM=3.
   One `animate_image_pixminimax` job does a whole clip: the still on a 64x64 canvas (feet at (32, 60); pad with real pixels, never scale;
   a bigger figure up to 128), `first_frame_url` AND `last_frame_url` = the same still so it loops, `direction` "south-east", `view` "low
   top-down", and ONE sentence of motion that names each beat in order and ends "Feet stay planted, body stays in place." 16 frames (2
   generations) for a shot or blow, 12 for a small one, 8 (1 generation) for breathing or a walk. This drew all eleven archers right the
   first time; `/tmp/claude-0/s/219001787376/scratchpad/inn/a1.py` has the exact prompts. A pose it will not find: `edit_image_pro_flash` a key
   pose from the still, then animate from still to key and back. A machine animates the same way (crop it, or the whole hall up to 256).
   Turned views (soldiers, blades: front = south, back = north) come from `edit_image_pro_flash` / `rotate_image` of the still, SAME height,
   clothes and weapon, then a walk each. Budget is in your task; count what you spend.
2. **Look at every frame** (`scripts/pixellab/strip.py`). Body, face, weapon and height must hold through the clip. A free-flying shot in a
   frame is dropped with `order` (the engine draws the real one). Redo what is off; PixelLab draws, our hands only clean (specks, recolours, cuts).
3. **Place.** `python3 scripts/newhall-frames.py <out folder> art/halls/game/<kind>/clips/<name>`, then your own `art/halls/game/<kind>/prep.py`
   writes `pics/` and `hall.json`; `python3 scripts/build-newhalls.py <kind>` makes `src/render/pix/newhalls/<kind>.{js,webp}` and `sets.js`.
   Keep the source stills you made in `art/halls/game/<kind>/src/`.
4. **Wire.** In `src/render/halls/<kind>.js`: `if (H?.isNew) return newThing(...)` right after its `drawHallBack`, your own painter below it,
   the old code untouched as the fallback. Everything the hall shows today must still be there in the new look (rings, novas, beams, coins,
   warnings, a `noFolk` build, idle against fighting, facing). Shot points: `src/engine/muzzles.js` through `formOf(t, kind)` (null in the sims),
   measured off YOUR drawing: every shot leaves what is drawn (staff head, gun muzzle, hand, cup). Edit only your halls' functions there,
   in small edits, re-reading right before each: other artists share that file.
5. **Check** (shared dev server, `scripts/dev-server.sh status`):
   `node scripts/shoot.mjs "/hallstrip.html?kind=<k>&form=3,b,a&n=12&crop=-34,-95,68,112&tag=<prefix>_x&scale=2"` for every form (and `&idle=1`),
   `node scripts/shoot.mjs "/shotlab.html?kind=<k>&form=3&frames=8&every=2&side=1&tag=<prefix>_y&set=hp:9999&scale=3" "" 6000` for shots leaving, both sides
   (`side=-1`). Pictures land in `.shots/`. Compare with `&oldhalls=1`. `node --check` every file you save. No console errors.
   One sim before and after must be byte-identical: `node scripts/sim.mjs --level gw3 --endure`.

## Rules
- **The hall's anchor.** The building's bottom row sits at +12 (art px) under `oy` as the Archer's does, its middle on `ox`; footings
  (`src/data/hallfoot.js`) do not change. If your building's body is wider than its footing by more than ~4 units a side, say so in the report.
- **Men stand ON the deck behind its front fence** (owner): the fence, parapet or canopy goes into the FRONT picture, drawn over their shins.
- **Flags wave.** Cut the painted cloth off the still and use a `live` clip (`wind: true`). The Archer's nine waving flags
  (`art/halls/game/archer/clips/flag_*`, a small pennant on a pole in several colours) can be recoloured in code for any hall with a pennant
  of that shape; another shape gets its own 8 frames. A hanging banner may stay still.
- **Fire moves.** Cut a painted torch flame out and use the game's `flame` (Archer's `torch()` does it). A forge, brazier or cauldron: an 8-frame
  PixelLab crop, or the game's own flame, whichever sits better.
- **Night.** `lights` on every form that shows a flame, lamp, crystal or lit window (colour, reach up to 24 warm / 18 magic). The Covert has NONE,
  and no idle people (owner).
- Hard pixels, nothing scaled, no colours added. No crosses or cross-like marks, no religious symbols, no blue boats (owner). Changing an
  approved design is never yours to do: ask in the report.
- Soldiers: heroes stay taller than every ordinary man; keep the picked sizes.
- Own only your files (your task lists them) plus small edits in `muzzles.js`. No git that changes anything, no build, no dev-server restarts, no
  other artist's folder. Scratch in your own prefix folder; delete your big scratch PNGs when done, keep `.shots` tags on your prefix.
- Commands: short (about a minute), in parallel where they do not depend on each other. Never print or save a key.
- Images are expensive to look at: contact sheets, not single frames; two look-fix passes a hall, more only for something broken.

## Report (short)
Per hall: what is animated, what moves, shot points checked (yes / no), forms checked on the strip (list), anything weak in plain words with
frame numbers, generations spent, shot paths, files touched. "NOT CHECKED" for anything you did not look at.
