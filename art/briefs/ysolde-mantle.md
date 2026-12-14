# Ysolde's mantle: three trial designs (owner, 2026-12-14; Ysolde's own session)

The owner, on Ysolde's animation page: "I want to also visit the cowl type thing she has on her chest. It moves a lot in the
walking towards us and it almost reads like big breasts lol. Can we play around with the design of that?"

What the lead sees (`front`, walking toward us): the short dark mantle over her shoulders (`MANTLE` stamp, letters s / S / T, body
"mantle") is drawn as two ROUNDED, shaded lobes either side of a central clasp, with a curved navy line under each and a rounded
bodice line just below; it is a separate stamp that rides up and down on the walk's bob, so the two lobes bounce. That shape and that
bounce read as a bust. From the side the mantle is a dark hump over the near shoulder; from behind (`BMANTLE`) a dome.

## Rules for every trial
- Repo `/home/user/CrownGuard`; stay inside it; run NO git command that changes anything; nothing in `src/` changes.
- First read and follow `.claude/agents/artist.md` (its repo path is out of date: the repo is /home/user/CrownGuard).
- Read `art/briefs/hero-rig-artist.md`, `art/HERO-DIRECTION.md` (the look: one navy line `a`, 3 flat tones a material, light from
  the upper left, no dithering, no 1-px noise; her colours: storm-blue robe, darker mantle, near-white hair, a blue crystal clasp)
  and your own file (all of it).
- You own ONLY `concept/hero-rig-ysolde-mantle-<x>.js` (a copy of what the owner last saw). Another artist is reworking her HAIR
  in `concept/hero-rig-ysolde.js` at the same time: never edit that file, its cut file, the `-v*` copies or anyone else's file.
- Change ONLY the mantle / collar / upper chest drawing (and the bodice line under it where needed), in EVERY view and clip it
  appears in: `front`, `back`, side `idle`, `walk`, `attack`, `storm`, `thunder`. Keep the hair, head, face, arms, staff, light,
  poses and timing exactly as they are. Keep her silhouette and colours in the family of the picked idle.
- Whatever the design: NOTHING on the chest may read as two rounded lobes; no shading that rounds two shapes either side of the
  middle; no curved line under each side. The chest piece rides WITH the chest (`C`): it never bobs or bounces on its own, at
  most it tilts with the shoulders by a whole pixel. Toward us it is drawn face-on and symmetric in shape, lit from the upper left
  (screen-left a tone lighter), not a mirror of the three-quarter stamp.
- Checks before you report: `node scripts/hero-rig-check.mjs ysolde-mantle-<x>` 0 problems;
  `node scripts/hero-style-render.mjs mod=concept/hero-rig-ysolde-mantle-<x>.js tag=rigysmantle<x> zoom=4` "checks ok";
  `python3 scripts/hero-rig-play.py ysolde-mantle-<x>`: read the `front` frames at 4x (cropped, a few frames at a time) and at 1x,
  then side `walk`, `attack` and `back`. Compare with `python3 scripts/hero-rig-play.py ysolde-v12` (what the owner saw). At most
  three look-fix passes. Delete scratch images beyond what the scripts write. Budget about 70 tool calls.
- Report (short): what the design is in one plain sentence, what changed per view, the checks' output, WEAK / NOT CHECKED plainly.

## The three trials (one artist each)
- **A, a flat capelet:** a short shoulder cape with a STRAIGHT, level bottom edge across the upper chest (a squared yoke, about
  the width of the shoulders), the crystal clasp at the throat; folds as 1-2 vertical tone stripes, not curves. Plain and solid.
- **B, a hood lying back (a cowl):** the mantle becomes a hood fallen back off her head: a thick rolled collar round the neck and
  shoulders, opening at the front in a V that points down to the sternum (the clasp at the V's point, or at the throat); seen from
  behind the hood's folds hang between the shoulder blades over the hair's root. Diagonal lines, no rounded lobes.
- **C, a high collar and a stole:** no shoulder cape at all toward us: a stiff high collar standing up behind the neck (storm-blue,
  a pale rim), and two narrow dark bands (a stole, the mantle's colours) falling straight from the shoulders down the front to the
  belt, the clasp joining them at the throat. Vertical shapes break up the chest. From the side the collar shows behind the head and
  one band down the front; from behind the collar and a plain back.
