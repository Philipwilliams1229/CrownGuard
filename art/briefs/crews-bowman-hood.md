# The bowman's hood: three fresh designs (2026-12-15)

The owner, after round 5's short cowl: "Couldn't figure out exactly what was wrong with archer hoods, so I didn't say
anything. But I don't love them. Can you give me 3 fresh designs?" Before that (round 4): "i actually dont like his long
little hoody thing ... I want it to still clearly be a hood."

## What is weak about today's hood (the lead's reading)
Look at `.shots/hs_r5n_bowman_idle.png` (4x crops in `.shots/r5_bowman_hood.png`). The hood is one shapeless green mass
round the head: no structure (no rim, peak, seam or fold that says "cloth hood"), the face peeps out of a small window,
and the hood runs into the cowl on the shoulders and the jerkin in near the same greens, so at 1x his head and body read
as one lump. Turned down already: the long pointed tail trailing back (round 4) and the short rounded sack (round 5).

## The three options (one file each, every one a whole copy of today's figure)
- **A, the forester's hood** (`concept/hero-rig-bowman-hood-a.js`): a close-fitting hood with a crisp edge round a WIDE
  face opening, a small upright point at the crown (2-4 px, not a tail), and a short shoulder capelet whose hem is cut in
  dags (scallops) over the shoulders. The hood and capelet a step LIGHTER and warmer green than the jerkin, so head and
  body separate at 1x. Lit upper left, the opening's inner edge dark.
- **B, the ranger's deep hood** (`concept/hero-rig-bowman-hood-b.js`): a deeper, looser hood with a firm rim that juts a
  little over the brow and throws the upper face into shadow (eyes still readable: a glint or iris lit under the rim), one
  or two big soft folds down the back of the head, falling into a mantle to the shoulders. Moody and solid: a clear
  silhouette, the rim the brightest line.
- **C, hood down** (`concept/hero-rig-bowman-hood-c.js`): the hood pushed back off his head and lying in thick folds round
  his neck and shoulders as a cowl collar (its peak lying on his back), his head bare: hair in our palette and a simple
  leather band or cord round the brow so he still reads as a woodsman archer. Clearly a hood, worn down.

## Every option keeps
The figure everywhere else pixel for pixel (body, arms, bow, arrows, quiver, legs, marks, every clip and aim); the
head stays a stamp (`HEAD`, `HEAD_BLINK`, `HEAD_AX/AY`) so every clip and aim gets it; the face recipe
(art/CHARACTER-DESIGN.md: a 2-px lash over a glint and iris, the rose mouth, a blink); the archer draws to the chest,
the string hand never behind the head; soldier size (a head no bigger than today's by more than a pixel or two each way);
every LOOK (base a b aa ab bb wall) recoloured sensibly through the look letters (add new letters to each look if the
hood needs its own tones); navy `a` line in the file, judged with `tint=1`; one sun upper left; no symbols.

## Render and look
`node scripts/hero-style-render.mjs mod=concept/hero-rig-bowman-hood-<x>.js tag=hood_<x> tint=1` (checks ok; `look=<k>`
for a look), `node scripts/hero-rig-check.mjs` on your file (0 problems; it takes a name: copy-check via the module path
if the script allows, else say how you checked). Make `.shots/hood_<x>_sheet.png`: idle frame 0 and shoot@-30 frame 5
and shoot@40 frame 8 at 4x and 1x, today beside yours (today = tag `r5n_bowman`), plus idle frame 0 in every look at 4x
and 1x. Look at every aim at 1x for the hood's outline.

## Before you report
Every clip and aim at 1x and 4x; diff against `concept/hero-rig-bowman.js` outside the head box (must be 0); name WEAK
plainly; "NOT CHECKED" where you did not look. Report under 12 lines. Budget about 45 tool calls. Stay inside the repo,
no git that changes anything, nothing in `src/` or `scripts/`, only your own file and `.shots/hood_<x>*`.

## Status (same day): published as draw-review round `r6_` on the crews page
A `concept/hero-rig-bowman-hood-a.js` (new `CAPE` stamp on the chest at z 5.12, letters y o O u from `hoodOf`), B `-b.js`
(sent back once: read too close to today; now an 18 x 14 dome, `HEAD_AX` 10 / `HEAD_AY` 11), C `-c.js` (`COLLAR` stamp,
sandy hair y Y T). Renders `r6h_<today|a|b|c>` (+ `_L<look>`, idle only), tint=1. Words / pics:
`art/briefs/crews-draw-r6-words.json` / `-pics.json`. Awaiting the pick.

# Round 2: three takes on TODAY's hood (2026-12-15)

The owner on round 1: "ooh i like C as ike a variant. Maybe thats good for wrens archer buddies but not for the tower. Lets
try three new ones for the today version, messing around with the placement and thickeness of the hood." So A and B are
out; C is an idea for Wren's followers, not this. Each new file starts as a copy of TODAY (`concept/hero-rig-bowman.js`, the
round-5 cowl: its `HEAD` stamp is the hood) and turns ONE dial:
- **1, thinner and closer** (`concept/hero-rig-bowman-hood-1.js`): the same placement as today, the cloth a pixel or two
  thinner all round, fitted to the skull, so the head reads rounder and smaller and the face opening a little wider.
- **2, thicker, pulled forward** (`concept/hero-rig-bowman-hood-2.js`): heavier cloth with a rolled edge round the face,
  pulled forward and down over the brow (eyes still readable under it), the cowl a little fuller on the shoulders.
- **3, set back** (`concept/hero-rig-bowman-hood-3.js`): today's hood worn pushed back on the head: the front edge sits
  behind the hairline so the forehead and a band of hair show, the hood's bulk riding the back of the skull and neck. Still
  clearly UP, not down (down is round 1's C).
Each keeps today's colours, the face (lash, glint, iris, rose mouth, blink) and everything outside the head box pixel for
pixel; the round-1 rules above ("Every option keeps", "Render and look", "Before you report") all stand. Render tags
`hood2_<n>`; sheet `.shots/hood2_<n>_sheet.png` with today beside it (today = tag `r6h_today`). Round-1 files A/B/C show
how a new hood letter goes into every LOOK (`hoodOf`), if you need one.

## Round 2 status (same day): published as draw-review round `r7_`
1 `-hood-1.js` (sent back once: too close to today; now one cloth column at the back, one row over the brow, an inner rim on
the near cheek), 2 `-hood-2.js` (HEAD 18 x 14 at 10,10, a rolled edge; the CHEST stamp's rows 0-3 one column wider each side for
the fuller cowl, `ax` 6 -> 7), 3 `-hood-3.js` (13 rows, `HEAD_AY` 10, brown hair letters y Y T; sandy in the wall look).
Renders `r7h_<today|1|2|3>` (+ `_L<look>`), tint=1. Words / pics `art/briefs/crews-draw-r7-words.json` / `-pics.json`.

# Round 3: after the owner's references (2026-12-15)

The owner on round 2: "heres some inspo. none of th4e ones you gave are good. I think the issue is there is no green on the far
side. also our dude face is too squished, he need space betwen ihs mouth and eyes." References: `art/briefs/ref/bowman-hood/ref-1.png`
(a chunky stock pixel archer: a peaked green hood whose cloth runs down BOTH sides of the face, a big face window), `ref-2.png`
(a hooded ranger: the hood frames the whole face and runs on into a cape over the shoulders and back), `ref-3.png` (a small
archer girl: a light green hood framing her face on both sides, open face). Copy HOW they are drawn; never trace them (ref 1 is
a stock picture).

**The two faults the owner named, fixed in every option:**
- **Green on the far side.** Today the face's front (screen-right) edge ends straight on the outline (`HEAD` rows 4-8: the face
  runs to the line with no cloth beyond it), so the hood looks like it only covers the back of his head. The hood must WRAP the
  face: a band of green cloth down the far side of the face too, from the crown to the jaw/chin, as in all three references
  (in a three-quarter view the far band is narrower than the near one: 1-2 px, but it must be there at every aim).
- **A taller face.** Today the lash and eye are on row 6 and the mouth on row 7, touching. Give him at least one clear row of
  skin (cheek, the nose's shade) between the eyes and the mouth, two if it reads better; the head may grow a row or two for it.
  The face recipe stays (art/CHARACTER-DESIGN.md: navy lash over a glint and iris, rose mouth, a blink).

**The three options (one artist each, files `concept/hero-rig-bowman-hood-r3-<n>.js`, each a copy of today's figure):**
- **1, today's hood mended**: today's hood shape and colours with only the two faults fixed. The smallest change.
- **2, the peaked hood (after ref 1)**: a fuller hood with a soft peak at the crown leaning back, a clear green frame round the
  whole face window (near side wider, far side 1-2 px), flaring a little onto the shoulders. Chunky and readable at 1x.
- **3, hood and mantle (after refs 2-3)**: the hood frames the face on both sides and runs on into a short green mantle over both
  shoulders and down his back (a cape to mid-back at most; it may need pixels on the chest / back stamps: keep them to the mantle
  and say so). Face open and lit, not in shadow (round 1's shadowed hood was turned down).
Everything else as round 1 ("Every option keeps", "Render and look", "Before you report"); render tags `hood3_<n>`; sheet
`.shots/hood3_<n>_sheet.png` with today (tag `r7h_today`) beside it. Look at it at 1x: does the green show on BOTH sides of the
face at every aim, and is there skin between the eyes and the mouth?

## Round 3 status (same day): published as draw-review round `r8_`
1 `-hood-r3-1.js` (17 x 13, `HEAD_AY` 10; far band sent back once: it read as shadow, now mid green), 2 `-hood-r3-2.js`
(18 x 14 at 9,11, CHEST rows 0-3 one column wider; sent back once for the same band and a squarer peak), 3 `-hood-r3-3.js`
(`HEAD_AY` 10, rows 11-15 the mantle over the near shoulder, CHEST rows 3-4 a row longer). Renders `r8h_<n>` (+ `_L<look>`),
today `r7h_today`. Words / pics `art/briefs/crews-draw-r8-words.json` / `-pics.json` (the mage and watchman sections repeated
from r7, unanswered).

## The pick (same day): option 2, trimmed
The owner: "ok 2 but make it 1 or 2 pixels less wide on the back (in red), and make one of the lines closest to his face on
the inside of the hood black, like a shadow." Done in `-hood-r3-2.js` (HEAD 16 x 14 at 7,11; the far band's inner column a
new letter `o`, `nearBlack(look.q)` in every look), then copied over `concept/hero-rig-bowman.js` (before: `-v7.js`) and the
game data rebuilt (`newheroes/bowman.js` only; frame size, anchor and marks unchanged, so the shot points did not move).
