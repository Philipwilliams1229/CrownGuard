# The other four heroes at 3x: what all four artists share (Fable, lead artist, 2026-11-29)

This file is PART OF YOUR BRIEF. Read it, then your own `art/briefs/hero-hd/<hero>.md`. Before either, read:
`CLAUDE.md` ("The new sprites"), `.claude/agents/artist.md`, `art/briefs/hero-portraits.md` (the owner's
decisions), `art/briefs/hero-portraits-kit.md` (ALL of it: rounds 2-4 are what the owner turned down, and the
HEIGHTS plan at its end), `src/render/pix/hero-hd/kit.js`, and `src/render/pix/hero-hd/aldric.js` (the approved
worked example, take `b1`; its `drawHead` is round 2's flat-planed FACE, unused on Aldric now but the pattern
for yours), plus your hero's board figure `src/render/pix/fig-*.js`.

## The job

One hero each, as a 3x "hero portrait" figure matching Sir Aldric (`b1`): a NEW sculpt in the pix sculptor, one
standing stance, **two takes** that differ in a real choice (named in your brief), for the home screen's Honor
Guard lineup and later the story's comic panels. The owner picks one take per hero.

- **You own ONE file:** `src/render/pix/hero-hd/<hero>.js`. Same exports as `aldric.js`: `BOX` (re-export the
  kit's), `TAKES` (`id`, `name`, `note`, the pose's numbers), `draw(px, take)` (take = an id or a take object),
  `sculpt(id)` (no DOM), `canvas(id)`. Do NOT export `APPROVED` (the owner has not picked).
- `kit.js`, `aldric.js`, `hero-hd-lab.html`, the scripts and every other file are READ-ONLY. Need a change? Say
  so in your report.
- No git that changes anything. Never run a command outside the repo. Never start, stop or restart the dev
  server (it runs on 5173). `node --check` your file after every edit: a syntax error breaks the lab for all four.
- Budget: about 60 tool calls. Images cost far more than text: at most 3 look-fix passes, about 5 PNG reads a
  pass (heads first, then the sheet, then 1x).

## The lineup, and which way you face

Left to right: **Wren, Osric, ALDRIC, Hale, Ysolde.** One sun, upper left, on all five (`kit.SUN`). The guard
closes round the king's knight: the two on his left (**Wren, Osric**) face our RIGHT, as Aldric and every board
figure do; the two on his right (**Hale, Ysolde**) face our LEFT, toward him. All three-quarter, bodies turned
only a little (Aldric is nearly square to us); Wren and Ysolde, the ends, a little more than Osric and Hale.
Tall things stand clear of the neighbours: Wren's feather and ponytail and Ysolde's staff are the lineup's two
outer edges.

### If you face our RIGHT (Wren, Osric): the kit's stance as written
Toes to our right. The NEAR side is screen LEFT, in the sun. Features sit 2-3 px toward screen right; the far
eye (4 wide) is the right one, hard against the nose. The side plane of the face (a tone down) is on the right.

### If you face our LEFT (Hale, Ysolde): the board figure as it looks walking left, under the SAME sun
The board mirrors a figure that walks left, so the weapon stays in the NEAR hand; you draw that mirror image,
but the light does not mirror. Concretely:
- Geometry mirrors: toes to our left; the NEAR side is screen RIGHT (near shoulder bigger, weapon in the near
  hand on the right); features sit 2-3 px toward screen LEFT; the far eye (4 wide) is the LEFT one.
- Far limbs (screen left) still take `bias: -1` (the board does the same for a left-walker): it is the depth
  cue, and it keeps the body's sunward edge from blowing out.
- **The face is lit from its front.** Lit skin: forehead, the FAR cheekbone (screen left), the nose's ridge.
  The hand-laid side plane (a tone down, 2-3 px wide) goes on the NEAR edge (screen right, toward the ear), and
  under the headwear and the chin. The nose's shadow column is still on its RIGHT; the eye's glint is still
  upper left of the pupil. `kit.mirrorSegs` flips eyes, brows and mouth; write the nose and every shade letter
  by hand.
- Cast shadows fall down and to the right: the head shades the near shoulder; a staff or halberd on the right
  never shades the body.

## Proportions and heights

Aldric measures about **3.25x** his board figure (helm top 162, plume 181), so "times three" means: the board
figure's final pixels (shape numbers x its own `SC` / `K` / `S`) x 3.25. Your brief gives the anchor points
already worked out; keep within 3 px of them. Chunky, about 3.8 heads: do not slim the figure or lengthen the
legs. `node scripts/hero-hd-measure.mjs <hero> aldric` prints each take's top, width and whether it touches the
BOX edge (176 x 204, feet at 92, 192: nothing may touch the edge). The heights are in the kit file's HEIGHTS plan.

## What the kit gives you (use these, do not re-invent them)

`newPix`, `finish(px, lights?)`, `canvasOf`, `BOX`, `feat` (hand-pixelled features; throws on a letter missing
from the legend), `faceMask` (the flat-planed face: ONE polygon, the lower face one flat tone), `mirrorSegs`,
`fist` (a closed hand on a haft), `seam`, `arcSeam`, `rivet`, `shade`, `EYE_WHITE`, `EYE_GLINT`, `HOLE`
(near-black for a sleeve's mouth or a deep gap, with `{ unlit: true }`), `KING_HEX`, `bounds`. `mailTex` is NOT
to be used: no chainmail texture on any hero (owner).

Materials: copy your board figure's `mat(...)` / `flat(...)` lines hex for hex (your brief lists them) and say
so in a comment. New colours only where your brief names them (the iris, the story item).

## The face (all four of you show one; Aldric does not)

Built exactly as kit rounds 2 says. In short:
1. `faceMask(px, poly, SKIN, z, flatY)`: one polygon with corners (temple, cheekbone, jaw corner, chin). Start
   from `FACE_POLY` in aldric.js and move the jaw and chin points as your brief says.
2. The side plane and under-chin shade by hand (`{ t: -1 }` letters), on the side your facing says.
3. Eyes: dark-brown lash line (never black), two rows of white / glint / pupil / iris / white, near eye 5 wide,
   far eye 4 wide, a one-tone shadow under each. Brows: two rows. Nose: a lit column, a shadow column on its
   right, a wider lit tip, two nostril pixels.
4. **The mouth is set INTO the flat lower plane:** a 5 px line in the skin's deepest tone (or the board's `LIP`
   flat for Wren and Ysolde), a soft pixel at each corner, a 3 px shadow two rows under it. NO lit lower lip, no
   chin highlight, nothing low on the face lighter than what is round it.
5. Not mirrored halves. The far side of the face stays within 2 px of the head's outline.
6. Ears and hair: a bare ear is a small 4 x 7 shape with one shade pixel; hair is a few big sculpted masses with
   3-5 strand lines (`toneLine`), never per-hair noise.
The four faces must be four people: your brief says how your jaw, chin, brows and shade line differ.

## Known failure modes (each one has already cost a round with the owner)

- **"Thomas the train engine":** a raised, lit, bulbous area round the mouth. See rule 4. If the lower face is
  lighter than the cheekbone in your render, it is wrong.
- **A "broken" arm:** every arm must read as ONE whole limb from shoulder to hand: one `limb()` tube per arm
  (shoulder, elbow, wrist), the elbow visible, the hand a `fist` at the end of the forearm and ON the thing it
  holds. Never hide shoulder, elbow and hand all behind something. An arm that crosses the torso must stay
  apart from it by its part shadow or a tone (the owner: arms "blend too much" when welded into the body).
- **The weapon not in the hand:** the fist is drawn over the haft at the haft's own angle; the haft runs
  straight through it; the butt of anything "grounded" is on y = 0, not floating.
- **White bars and white blobs:** blades, white hair and cream cloth need their darks (a shaded half, a
  shadowed underside). Polished plate is flat planes with fixed normals, not all tone 4.
- **A thin point hanging beside the face** (helmet tails, brims, spikes): keep them chunky and 4 px clear of it.
- **Grit at 1x:** the home screen shows these at 1x-2x. A detail that only reads at zoom 3 and turns to noise
  at 1x comes out. Two or three seams and rivets a plate; folds are a few long lines.
- **Dither, gradients, black outlines:** none. The sculptor's four tones and the one-pixel tinted line only.
- **Slimmed, long-legged, small-headed figures:** measure against the anchors.
- **A story item hidden by the pose** or in a colour the figure already wears: it must be clear in BOTH takes.
- **Takes that differ only in trim.** Takes change pose, weapon carriage and expression. One body, one costume.
- **Deleting what is behind:** cloak, quiver, hair down the back are still drawn at a lower depth; the part
  that sticks out past the body shows.
- **Religious symbols:** none (no cross, star or the like): the owner has turned one down before.
- **A floating figure:** both soles on y = 0, the near foot a little lower on screen than the far (as Aldric).

## Looking at it

- `NODE_PATH=$(npm root -g) node scripts/hero-hd-shoot.cjs <hero> <suffix>` saves `.shots/herohd_<hero>_sheet<suffix>.png`
  (all takes, 3x and 1x, dark and meadow), `_heads<suffix>.png` (zoom 6), `_vsboard<suffix>.png` (beside the
  board figure at 3x) and one PNG per take. Use a new suffix per pass; delete old passes' PNGs when done.
- `... hero-hd-shoot.cjs lineup <suffix>` (the page `hero-hd-lab.html?hero=lineup&takes=<hero>:<id>`) stands
  you beside Aldric with guide lines at his helm (162) and plume (181).

## Before you report (mandatory; answer each line in the report)

1. `node --check` passes; `hero-hd-measure.mjs` output pasted: tops within 3 px of the HEIGHTS plan, no FAIL.
2. Both takes looked at: the whole figure at 1x (feet and weapon tip in frame) AND zoomed; the head alone at
   zoom 6. Anything not looked at is "NOT CHECKED".
3. Beside Aldric in the lineup shot: same ground line, head about the same size as his helm, the same weight of
   outline and the same four-tone banding; facing the right way.
4. The mouth: is anything on the lower face lighter than the cheekbone? (must be no)
5. Each arm, both takes: can you follow shoulder, elbow, wrist, hand in the 1x render? Is the hand on the weapon?
6. Materials: every hex is the board figure's, except (list them).
7. Every approved board choice in your brief still stands; the story item is clear in both takes at 1x.
8. Weak spots: each one FIXED, or BLOCKED with what you tried and what you need. Shot paths (absolute).
