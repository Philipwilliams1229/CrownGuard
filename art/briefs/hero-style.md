# Hero style round 1 (2026-12-11, owner request)

The owner sent a reference (`art/briefs/ref/hero-style-ref.jpg`: five small pixel characters on dark grey) and wrote:
"Can we get another round on our pixel characters? I like this style here. Talking about the 5 main heroes for now.
Can you try to make some in this style? 3 attempts for each character."

LOOK AT THE REFERENCE FIRST (Read the jpg). What it has, and what we copy:
- **Facing us**, standing square, feet apart. A calm, toy-like stance.
- **Big heads**: the head (with hat / helm / hair) is about 40% of the figure's height; the body is short and
  wide, the legs stubby (about 3 heads tall in all, ~45-50 px tall on its own pixel grid).
- **Faces of a few pixels**: two dark eyes (2 px tall blocks), set wide and low on the face; a brow or a
  moustache / beard / mask as one flat shape; no nose line, no mouth unless it is a beard.
- **Flat colour blocks**: each material is one flat fill plus ONE darker tone used in big simple shapes (the
  underside of a cloak, the far side of a helm), sometimes one light accent (gold trim, a helm's shine).
  No dithering, no soft gradients, no anti-aliasing.
- **Dark separating lines only where needed**: black-brown gaps between arm and body, under the chin, inside a
  cloak. Outer edges are mostly the colour itself against the background, with dark pixels at corners.
- **Chunky, readable gear**: one big prop each (a staff, a bow, sword + shield), drawn large and simple.
- Each figure has a strong, different SILHOUETTE (turban, hood and cape, wide cloak, pointed helm).

What we do NOT copy: those five characters themselves (their costumes, faces, colours, poses). We take the way
of drawing, and draw OUR five heroes with it. Our heroes keep their identity (below).

What is weak about today's heroes, measured against that reference (the lead's read): they are side-on with small
heads (~20% of the height), so the faces are 5-6 px and the costume's ideas are thin; soft shading makes them read
grey at game size; their silhouettes are much alike (a thin body with a pole).

## The five heroes (keep each one's identity: gear, colours, who they are)
Read your hero's file header and palette in `src/render/pix/fig-<file>.js`, and look at today's figure:
`.shots/hs_<hero>_today_sheet.png` (rendered by the lead; side view, ~56 art px tall).
- **aldric** (fig-knight.js), Sir Aldric the Steadfast: steel plate with gold trim, a red surcoat and red cape, a red
  plume, an open-faced helm with a gold brow band (clean-shaven, the face shows), a kite shield, a longsword.
- **wren** (fig-archer.js), Wren of the Greenwood: auburn hair in a ponytail under a peaked green hunting cap with a
  red-tipped feather (the owner's own pick: keep the cap, no hood), green mantle and cloak, brown legs and boots,
  a longbow, a quiver.
- **osric** (fig-friar.js), Brother Osric the Lantern, a battle friar: a brown habit, a pale rope belt, a tonsure
  (bald crown, a ring of grey-brown hair), a short gold-headed flanged mace. Stout and kindly.
- **hale** (fig-captain.js), Captain Hale of the Watch: a steel sallet helm with a tall red horsehair crest, a grey
  moustache, steel plate with spiked pauldrons over a navy tabard and navy cloak, a halberd (crescent blade, back
  hook, spike) with a red tassel. An old soldier.
- **ysolde** (fig-storm.js), Ysolde the Stormcaller: long white hair, an indigo robe with silver trim, a grey mantle,
  a wooden staff whose silver claw holds a glowing pale-blue crystal. No hat.
Two of the reference's figures are close to ours in type (a knight with sword and shield, a white-haired elder in
blue). Do not let ours drift into them: Aldric's face is open and his colours are red and gold; Ysolde is a woman
with a staff and a storm crystal.

## The three attempts (one artist per hero per attempt; your task names yours)
- **A, "straight"**: the reference's recipe as closely as we can: head ~40% of the height, short wide body,
  stubby legs, flat fills with one shadow tone, dark gaps, near-black line only where shapes meet. 50-56 px tall.
- **B, "taller"**: the reference's way of drawing (facing us, flat blocks, the few-pixel face, chunky gear) on a
  more grown-up body: head about 30% of the height, longer legs and torso, so a hero still stands like a hero
  beside the soldiers. 54-58 px tall.
- **C, "our finish"**: the reference's proportions and stance (as A), finished the way the rest of the game is:
  a one-pixel outline that is a DARK TINT OF THE COLOUR IT BOUNDS (never black), one sun from the upper left
  (a lit left / top edge, a shaded right / under side: three tones a material, still in flat steps, no dither),
  a pixel of shine on metal. 50-56 px tall.
All three: facing us; the hero's main colours bright and saturated enough to read on green grass at game size;
the weapon large and clear of the face; the silhouette unlike the other four heroes'.

## Your file and how it works
You own ONE file: `concept/hero-r1-<hero>-<a|b|c>.js`. Nothing else (never `src/`, never another option's file).
It is hand-pixelled grids, no sculptor:
```js
import { put, shift, nudge, swap } from "./hero-r1-kit.js";   // read the kit: 40 lines
export const NAME = "Sir Aldric, attempt A";
export const NOTE = "one or two plain sentences: what you went for";
export const LEGEND = { K: "#1c1a22", S: "#e8b990", ... };      // one character a colour; "." is empty
const BASE = [ "......", ... ];                                  // equal-length rows, row 0 the top, feet on the LAST row
export const CLIPS = { idle: { ms: 1600, frames: [BASE, f1, f2, f3] } };
```
- The grid: as small as holds the figure and its weapon with 2 empty columns each side and 1 empty row on top
  (about 40-56 wide, 56-64 tall). The figure centred. Every frame the same size.
- `idle` is 4 to 6 frames, a quiet loop: a breath (everything above the waist down 1 px and back), a blink, and one
  small live thing of the hero's own (a plume or cape hem swaying a pixel, the crystal pulsing, the tassel).
  Build the other frames from BASE with the kit's helpers so the drawing exists once.
- Comment the legend (what each letter is). Keep a material's letters together.

## How to look (images cost far more than text)
`node scripts/hero-style-render.mjs mod=concept/hero-r1-<hero>-<x>.js tag=<hero>_<x>` checks the grids (row
lengths, legend, feet) and writes `.shots/hs_<hero>_<x>_sheet.png`: every frame at zoom 6 on the reference's dark
grey, then 2x and 1x on grass (1x is about game size). `zoom=10` for a closer look. It prints the figure's height.
Read the sheet, compare it with the reference jpg and with today's sheet, fix, repeat. About 4 look-fix passes.
First pass: get the silhouette and big colour blocks right before any detail.

## Budget
About 35 tool calls. If it runs short, leave the file rendering cleanly and report.

## Before you report
- The render's checks pass (paste its last line). Every frame looked at, at zoom AND at the 1x row.
- Answer plainly: Is the head the share of the height your attempt asks for (count the rows)? At 1x can you still
  tell who it is, and see the eyes? Is anything a muddle at 1x (name it)? Does the loop have a pop or a jump?
- Anything weak: named plainly as WEAK with what you tried. Anything you did not look at: NOT CHECKED.
- Report: the file, the figure's height and head height in px, your NOTE, weak spots, the sheet's path.
