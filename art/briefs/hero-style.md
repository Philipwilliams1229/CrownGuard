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

# Round 2 (2026-12-11, the owner's answer to round 1)

The owner, on round 1: "I like the tallness of B but with the designs of C. More expressive faces are nice. Here's
some more references for size and proportions [two pictures of HD-2D style RPG party sprites]. Can you try some in
this style too? So do some like B and C, but then also some in this other style. I like our color palette and stuff
better, but these sprites feel so detailed besides being so pixelated."

New references (Read all three; they are someone else's game art: take the WAY OF DRAWING, never the characters,
costumes or poses): `art/briefs/ref/hero-style-ref2-tall.png` (one figure at two heights: the owner's size and
proportion guide; the taller one is the target), `hero-style-ref2-sheet.png` (many small figures in many poses),
`hero-style-ref2-close.png` (a row enlarged).

Round 1's files stay as they are (`concept/hero-r1-*`). Round 2's are `concept/hero-r2-<hero>-<t|o1|o2|o3>.js`, same
format and kit (`import ... from "./hero-r1-kit.js"`), same renderer
(`node scripts/hero-style-render.mjs mod=concept/hero-r2-<hero>-<x>.js tag=<hero>_r2<x>`), same "Before you report".
Every hero keeps OUR colours and gear (the list above); the owner likes our palette better than the references'.

## T, "tall, our finish" (the artist who drew that hero's round-1 C)
Your C design, redrawn on B's taller body: head about 30% of the height (not 40%), longer torso and legs, 56-60 px
tall. Keep everything that made C: the tinted one-pixel outline (never black), three flat tones a material lit from
the upper left, shine on metal, the same gear in the same hands. For proportions look at that hero's round-1 B
(`.shots/hs_<hero>_b_sheet.png`, `concept/hero-r1-<hero>-b.js`) and the taller figure in `hero-style-ref2-tall.png`.
**A more expressive face** (the owner asked): the eyes may now have a white and a dark pupil (2 x 2 or 2 x 3 with one
light pixel), brows that say something, a mouth of 1-3 pixels, a blush or a shadow under the brow. Each hero a
character: Aldric steady and earnest, Wren keen and a little wry, Osric warm and smiling, Hale gruff under the
moustache, Ysolde calm and far-seeing. And fix your C's named weak spot:
aldric: brows hidden under the brow band, stubby sword arm. wren: the cap read as a flat pointed hat (show the
upturned brim and the crown). osric: the tonsure read as a bowl cut (an older man: a clear bald dome, hair only as a
ring low at the sides, grey in it). hale: the tabard read as blue shorts (an unbroken skirt hem across), brows lost.
ysolde: the hair read as a veil (loose locks breaking the outline, a visible hairline and parting).

## O1, O2 and O3, "the detailed RPG style" (three fresh artists per hero, each on their own; do not look at each other's)
Our hero drawn the way the new references draw theirs. What makes those sprites "so detailed besides being so
pixelated" (copy these things):
- **Proportions:** about 3 heads tall at this size (head ~30-33% with hair or helm), a real torso, arms that reach
  the hip, legs with knees and feet. 56-60 px tall for us.
- **A three-quarter turn**, not square to us: the body angled a little to one side, one shoulder nearer, the face
  turned with it (the far cheek narrower, the far eye a pixel smaller). A stance with weight and attitude: a foot
  forward, a hand on a hip or the weapon held ready, the head tipped. Not a toy standing to attention.
- **A dark outline all the way round** each figure: near-black but tinted (deep brown, deep navy, deep plum by what
  it bounds), one pixel, and the same dark line separating overlapping parts inside.
- **Many small tone steps in clusters:** 4 to 5 tones a material (deep shade, shade, base, light, a few pixels of
  highlight), laid as small clumps that follow the form: folds in cloth, strands in hair, plates in armour. Hard
  pixel clusters, no dithering checkerboards, no single stray pixels except highlights.
- **Hair and headgear as big sculpted masses** with a bright highlight band and dark strand gaps.
- **Faces with life:** eyes 2-3 px tall with a white, a coloured or dark pupil and often a 1-px highlight; a brow
  line; a shadow under the fringe or brim; skin in 3 tones; a mouth only if it reads.
- **Costume detail everywhere it can fit:** belts with buckles, straps crossing the chest, trims and hems in a
  second colour, cuffs, boot tops, layered cloaks with a lining colour, small gold or steel accents. Every area of
  the figure has something to look at; nothing is a plain flat block.
- **High contrast and saturation**, light from the upper left.
Use OUR hero's palette (start from the fig file's colours and build a 4-5 step ramp for each; push saturation a
little), OUR gear, and a pose that suits the hero. The weapon large and readable, clear of the face.
O1, O2 and O3 are the same ask given to three artists; make it your own best version.
Idle loop as before (4-6 frames: breath, blink, one live thing); with a turned pose, a cloak or hair sway reads well.
Budget about 40 tool calls. Report the same things, plus: does every area have detail, and does it still read at 1x?

## Keep today's shading (the owner, same day, after round 2 started; applies to T, O1, O2, O3)
"I like the shading a lot on our 'OG' ones from today, so let's be careful not to lose that." So: open today's
figure of your hero (`.shots/hs_<hero>_today_sheet.png`, and its colours in `src/render/pix/fig-*.js`) and carry its
SHADING over: the same light from the upper left, the same ramp of tones on each material (its lit top, its body
tone, its shaded right and underside, the bright shine on steel, the darker tinted one-pixel line), the same
softness of step between them. The new style changes the proportions, pose, face and amount of detail; the way a
surface is lit should still look like ours. Never flat fills. Say in your report how you matched it.

# Round 3 (2026-12-11): the owner picked Detailed 1 (O1)

"Wow detailed 1 is I think what I'm looking for, let's work on the weak spots, and go ahead and give me another 3 per
character." So every hero's base is now `concept/hero-r2-<hero>-o1.js` (sheet `.shots/hs_<hero>_r2o1_sheet.png`). Its
rendering is the approved look: keep its palette and ramps, its tinted dark outline, its amount of detail, its face
style, today's upper-left light. Nothing from the other attempts comes back unless named here.

Files `concept/hero-r3-<hero>-<1|2|3>.js` (same format and kit; start from a COPY of the o1 file, never edit it),
render `node scripts/hero-style-render.mjs mod=concept/hero-r3-<hero>-<n>.js tag=<hero>_r3v<n>`. One artist a file.
- **1, "fixed"** (the O1 artist, resumed): the same pose and design, every weak spot below fixed. Change nothing the
  list does not name.
- **2, "bolder turn"** (a fresh artist): the common fault of round 2 was "the face turns, the body stays square".
  Redraw the BODY in a true three-quarter turn with weight and attitude: far shoulder and hip narrower and partly
  hidden, the chest's centre line off-centre and curving, far leg behind and darker, a clear lean or hip shift, cloak
  / skirt / hem following the turn. Keep the head, the gear, the colours and the rendering of O1; fix the weak spots too.
- **3, "a second eye"** (a fresh artist): your own best fix of the weak spots. You may change the pose (how the weapon
  is held, the free hand, the feet) if it cures a weak spot, but it must still be plainly O1's figure and rendering.
All three: 56-60 px tall (the weapon may stand a little higher), head with headgear 30-34%, idle loop of 4-6 frames
with a whole-upper-body breath where it does not tear a held weapon, a blink, one live thing. Same "Before you
report", plus one line per weak spot: fixed / partly / not, and how.

## The weak spots of each O1 (from its artist's report and the lead's look)
- **aldric:** the sword fist is a small grey block and the far forearm hardly shows (a real gauntlet with knuckles, a
  visible forearm); the lines round coif / gorget / surcoat neck make a noisy dark bracket on the upper chest; the
  mouth reads as a frown (he is steady and earnest); the breath is only a head dip; legs read a little short under
  skirt and shield.
- **wren:** the hand-on-hip arm merges with the green mantle at board size (give the sleeve or bracer a different
  value, or a gap); the bow is thin (2 px stave) with a bright string (a sturdier stave, a quieter string); the
  turned-out cloak lining reads as a dark strap; the quiver's fletchings read as a pale blob; the cloak's folds are
  mechanical; the breath kinks the bow.
- **osric:** too wide and squat (51 px wide for 59 tall: a stout man, not a bell; aim for ~42-44 wide); the habit
  does not turn with him; the cowl is plain and its folds read as scribbles; the hem band is noisy; the belt line is
  covered on breath frames. Keep the pouch and patch; no lantern.
- **hale:** the tall crest makes the head 37% (a crest that reads as a crest at 30-34%: sweep it BACK rather than
  up); the far cheek's dark outline reads as a sideburn; the halberd's back hook is a thin spur; the cloak is mostly
  hidden; hips and legs stand square; the belt thins on breath frames.
- **ysolde:** at board size the grey mantle under her chin reads as a BEARD (the worst one: open the collar wider,
  show neck skin and the indigo robe under the chin, keep the grey to the shoulders); the turn is modest; the blink's
  far eye is a smudge; the hand on the hip is a plain block; with the crystal she is 64 tall (bring the staff down to
  ~61-62).
- **ysolde, the owner's note (same day):** "I like Ysolde's hair from Detailed 2". ALL THREE of her versions wear the
  hair of `concept/hero-r2-ysolde-o2.js` (sheet `.shots/hs_ysolde_r2o2_sheet.png`): its shape, length, parting and
  how it falls, redrawn in O1's rendering and hair ramp. Everything else stays O1's.
- **hale, the owner's note (same day):** "Hale is the roughest here for D1, I think his D2 might actually be better."
  So HALE'S BASE IS DETAILED 2: `concept/hero-r2-hale-o2.js` (sheet `.shots/hs_hale_r2o2_sheet.png`), not o1; the o1
  list above does not apply to him. O2's weak spots: the turn is mild (shoulders and hips still near square); the
  halberd's blade is a broad axe, not today's crescent with a spike and a back hook (see fig-captain.js /
  `.shots/hs_hale_today_sheet.png`); check the crest keeps the head at 30-34% and that the cloak's red lining and the
  belt hold on every breath frame. His version 1 is drawn by a fresh artist (same "fixed" task, from o2).
- **osric, the owner's note (same day):** "I don't like how fat you made Osric." In ALL THREE versions he is a sturdy,
  broad-shouldered battle friar of ordinary build, NOT fat: no belly bulge, no bell-shaped habit, the habit falling
  near straight from the shoulders and gathered at the rope belt, a normal-width face (no jowls). Body about 34-38 px
  wide without the mace (today's Osric in `.shots/hs_osric_today_sheet.png` is the build to match).

# Round 4 (2026-12-11): "Fixed is about right": hands and weapons, then three faces

The owner: "Fixed is about right. Let's do one more pass, I want you this time to pay special attention to the way
weapons are held, hand position, etc. And then let's do 3 versions of each face. Keep the general features, but focus
on readability and expressiveness." Base: `concept/hero-r3-<hero>-1.js` (sheet `.shots/hs_<hero>_r3v1_sheet.png`).
Everything not named below stays exactly as in that file (pose, body, gear, palette, rendering, loop).

## Step 1, the hands pass: `concept/hero-r4-<hero>-base.js` (tag `<hero>_r4base`), the Fixed artist resumed
Copy the r3-1 file; redraw only hands, wrists, forearms and how each thing is HELD. Rules for every hand:
- A weapon is IN the fist: the haft / grip / stave passes THROUGH the hand (visible above and below it), the fingers
  wrap its front (2-3 finger gaps or knuckle lights where there is room), the thumb is on the near side. Never a
  block beside a pole, never a pole drawn over a flat hand.
- The wrist lines up with the forearm, and the forearm leads back to an elbow and shoulder that could exist: no arm
  that is too short, no straight bar, no hand floating off its sleeve.
- The grip suits the weapon and its weight: a sword held at the grip under the crossguard with the blade's line
  running through the fist; a grounded pole (halberd, staff) held at about chest height with a relaxed closed hand,
  the pole plumb; a bow held at its grip in the middle of the stave with the string clear of the arm; a mace held
  below its head at the balance, not at the very end.
- A resting hand (on a hip, on a belt, on a shield strap) has a back, knuckles and a thumb, sits ON the hip or belt
  with the wrist bent as a real one would, and reads apart from what it rests on (a value step or a 1-px line).
- Gloves, gauntlets, bracers and cuffs stay each hero's own; skin hands use the face's skin ramp.
- Every idle frame: the hand and what it holds move together; nothing slides in the grip.
Per hero: **aldric** sword fist and the shield arm (the shield hangs from a forearm we can believe, its top edge not
floating); **wren** the bow hand at the grip and the hand on her hip; **osric** the mace arm is stubby (lengthen the
forearm, show a wide friar's sleeve falling from it, grip below the head) and the fist on his hip; **hale** the fist
on the grounded halberd (the long level forearm reaching to it is the weak one: bend the elbow, bring the pole a
little nearer if it helps) and the fist on his hip; **ysolde** the staff hand is a plain block (fingers round the
staff) and the hand on her hip.
Report one line per hand: what was wrong, what it is now, and how it reads at 1x.

## Step 2, three faces: `concept/hero-r4-<hero>-<1|2|3>.js` (tags `<hero>_r4v<n>`), one artist a file
Copy the hero's `-base.js`; change ONLY the face (skin area, eyes, brows, nose, mouth, cheeks, and facial hair
where he has it; for the blink and any expression frames too). Hair, headgear, head size and outline, and everything
below the chin stay pixel for pixel. Keep the general features: the same person, the same age, eye and hair colour,
moustache or clean chin, the same turn of the head. Who they are: **aldric** steady, earnest young knight;
**wren** keen, quick, a half-smile; **osric** warm, jolly old friar; **hale** stern old captain, grey moustache;
**ysolde** cool, proud, a little amused.
- **1, "clearest":** the same expression as now, drawn for READING at board size: eye whites and pupils that survive
  1x, a clear brow line, a mouth of 2-4 px that cannot be mistaken for shadow, the nose as one shade step, no stray
  dark pixels, no noise on the cheeks.
- **2, "in character":** the hero's own temper pushed further than now (brow angle, eye shape, mouth corners,
  cheek) and one small expression beat in the idle besides the blink (a brow lift, a smile widening, eyes glancing
  aside).
- **3, "boldest":** bigger features inside the same head: eyes a pixel larger with a highlight, stronger brows,
  the most readable mouth; the strongest expression that is still this hero. Must not turn cute or chibi.
All three: check frame by frame at zoom AND at 1x; the eyes must show at 1x. Report what changed, feature by
feature, and how it reads at 1x.

# Round 5 (2026-12-11): face 2, calmer hands, expression sheets, four directions

The owner: "Ok face 2 for sure! And you can dial back the hand detail a bit. They got a little big on some of the
characters. Finger detail isn't super necessary. Can you do an expression sheet now for all of them? And let's see
them in their 4 directions as well." Base: `concept/hero-r4-<hero>-2.js`. Still concepts only: nothing in `src/`.

## Step 1, calmer hands: `concept/hero-r5-<hero>-base.js` (tag `<hero>_r5base`), the face-2 artist resumed
Copy the r4-2 file; change ONLY the hands (and a wrist pixel where a smaller hand needs it). Keep where each hand is
and what it holds (the round 4 grips, elbows and forearms were right). Make every hand a SIMPLE small closed shape:
- No finger gaps, no knuckle rows, no separate thumb unless it is one pixel that helps the read. Two or three tones
  at most (lit, mid, shade) plus the outline.
- Size: a fist is about as wide as the wrist plus 1-2 px, never wider than the face's eye-to-eye distance plus 2 and
  never bigger than it was in round 3. If a hand got bigger in round 4, shrink it back.
- The weapon still passes through the fist (visible above and below); the hand on a hip still reads apart from the
  hip by one value step.
Report per hand: size before -> after (w x h px), and how it reads at 1x.

## Step 2, the expression sheet: `concept/hero-r5-<hero>-expr.js` (tag `<hero>_r5expr`), the same artist
Import nothing from the base at run time: copy it. The body, hair, headgear and pose stay pixel for pixel; only the
face changes (brows, lids, eyes, mouth, cheeks, moustache where he has one; a 1-px head tilt or hair pixel is
allowed only for `hurt` and `shout`). One CLIP per expression, each a short loop of 2-4 frames (`ms` 900-1600) that
settles into the expression and holds it (a blink or a small beat allowed):
`idle` (neutral, the base's face), `happy` (their own kind of smile or laugh), `angry`, `surprised`, `hurt`
(a wince: eyes shut tight or one eye shut, teeth set), `shout` (battle cry / casting a spell, mouth open),
`worn` (tired or grieving: lids low, brows up in the middle, mouth down).
Each must be THIS hero: Aldric earnest, Wren quick with a half-smile, Osric warm and jolly (his anger is a
disappointed scowl), Hale stern (his happy is a small grim smile under the moustache), Ysolde cool and proud (her
happy is a smirk, her surprise is one raised brow). Every expression must be told apart from the others at 1x: check
the 1x row of the sheet. Report one line per expression and which pairs are hard to tell apart at 1x.

## Step 3, four directions (one artist per file, fresh Opus artists)
The base is the FRONT (facing down the screen, the three-quarter turn as approved). Draw the other three as standing
idle loops (2-4 frames: breathing, cloth, the base's rhythm and `ms`), the same height, head size, proportions,
palette (the base's LEGEND, add letters only if needed), outline, light (ONE sun, upper left, in every direction:
a mirrored figure is NOT a direction) and the base's calmer hands.
- `concept/hero-r5-<hero>-back.js` (tag `<hero>_r5back`): CLIPS.idle = facing UP the screen, seen from behind with
  the same slight turn as the front. Hair / helmet back, cloak or cape, belt, what hangs on the back; the weapon and
  shield stay in the SAME hands as the front (so they swap screen sides) and are hidden only where the body covers
  them. No face (at most a cheek or ear edge).
- `concept/hero-r5-<hero>-side.js` (tag `<hero>_r5side`): CLIPS.idle = facing LEFT, CLIPS.right = facing RIGHT. True
  profiles: one eye, the nose and chin in outline, the expression of face 2. Left and right are two drawings: the
  weapon stays in its own hand, so in one it is on the near side and in the other on the far side (partly behind the
  body); a shield or cloak likewise. The light stays upper left in both.
The owner's standing rules for views: shields clear of the head; every weapon kept, at its true depth; feet on one
ground line under the body; the weapon IN the fist. Osric stays slim (body 34-38 px wide from the front; a profile
is narrower). Ysolde keeps Detailed 2's hair. Check with `node scripts/hero-style-render.mjs mod=<file> tag=<tag>`
(must print "checks ok"), look at the sheet at zoom and at 1x beside the base's sheet. Report: sizes (tall / wide per
direction against the base), what is in which hand on which side, and every weak spot named plainly.

# Round 6: Sir Aldric alone (2026-12-11)

The owner: "Calmer hands across the board. Ok let's just focus on one at a time now. Started with aldric. His helmet
needs another pass. Left and right views don't look good, face too long. Can you give me some options for his helmet
too for the front view. And then since we're doing one at a time, go ahead and rig all this to his attack animations
and whatnot." Still concepts (nothing in `src/`). Everything from rounds 1-5 stands: `concept/hero-r5-aldric-base.js`
is the approved front (face 2, calm hands); our colours, the one sun upper left, the shading of today's figure
(`src/render/pix/fig-knight.js`, read it for his design cues and his clips).

## Step 1, helmet options for the FRONT: `concept/hero-r6-aldric-helm-<1|2|3>.js` (tags `aldric_r6helm<n>`)
Each is a copy of the r5 base with ONLY the helmet changed (crown, brow, cheek pieces, crest / plume, what frames the
face; the face itself, body, hands and idle rhythm stay pixel for pixel, except face pixels the new helmet covers or
uncovers). CLIPS.idle only. The helmet must read as steel at 1x, sit ON the head (no floating rim, a clear brow
line), keep the face open and readable, and keep his red.
- **1, today's helmet done properly** (the base's own artist): the same design, another pass: cleaner silhouette,
  clear planes (lit crown, mid side, shaded far side), a clean brow line, the plume / crest tidy.
- **2, a different classic shape**: e.g. an open sallet or barbute with a nasal-less open face and a red plume
  swept back; the artist picks ONE and says which.
- **3, the boldest**: the artist's own (a raised visor, a tall crest, a mail coif under a kettle helm, a circlet...),
  still plainly Sir Aldric.
Report: what the helmet is, its size against the base's (w x h), how it reads at 1x, weak spots.

## Step 2, the sides again: `concept/hero-r6-aldric-side.js` (tag `aldric_r6side`), the r5 side artist
"Left and right views don't look good, face too long." Measure the front's head (helmet top to chin, brow to chin)
and make both profiles match it: the face from brow to chin no taller than the front's, the chin no lower. Redraw
the helmet in profile with clear planes and a clean brow line, and bring the rest up to the front's finish (same
tone count on plate, cape and shield). CLIPS.idle = LEFT, CLIPS.right = RIGHT, as before. Build the head as its own
stamp (a `HEAD_L` / `HEAD_R` grid laid on the body with the kit's `put`) so a new helmet can be swapped in later.

## Step 3, the animations (one artist per file; hand-pixelled frames, the body cut into stamps where it helps)
Every file keeps the HEAD as its own stamp grid placed per frame (so the picked helmet swaps in), the feet on one
ground line, the weapon IN the fist in every frame, the shield clear of the head, the near arm never behind the head.
Timing and character come from today's clips in fig-knight.js (his approved swing: keep its beats: guard, wind-up,
strike, follow-through, recover).
- `concept/hero-r6-aldric-walkfront.js` (tag `aldric_r6walkf`): CLIPS.idle = the r5 base's idle, CLIPS.walk = 8
  frames walking toward us (feet under the body, a 1-px bob, cape and plume lagging, sword and shield carried).
- `concept/hero-r6-aldric-walkback.js` (tag `aldric_r6walkb`): the same from behind, on `hero-r5-aldric-back.js`.
- `concept/hero-r6-aldric-walkside.js` (tag `aldric_r6walks`): on the r6 side (LEFT): CLIPS.idle, CLIPS.walk
  (8 frames, a real stride: contact, down, pass, up for each leg; arms and cape counter-swing).
- `concept/hero-r6-aldric-attack.js` (tag `aldric_r6atk`): on the r6 side (LEFT): CLIPS.idle, CLIPS.attack
  (10-12 frames, `ms` per frame as needed: the sword swing with a 1-2 frame smear arc on the strike, the body's
  weight shifting onto the front foot, the shield held in guard).
Check every clip with `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` ("checks ok"), look at every frame
at zoom and at 1x. Report frame counts, timing, and every weak spot named plainly ("NOT CHECKED" where you did not look).

# Round 7: Sir Aldric again (2026-12-11)

The owner on round 6: "The helmet is all bad. I'd give it a fresh 3 designs. The feet also look bad, especially the
walking towards us animation. His legs move almost sideways. Side views on the face are still bad." Nothing from
round 6's three helmets carries over (the cap-with-a-brow-band, the sallet and the raised visor are all turned down).

## Helmets, three FRESH designs: `concept/hero-r7-aldric-helm-<a|b|c>.js` (tags `aldric_r7helm<a|b|c>`)
A copy of `concept/hero-r5-aldric-base.js` with only the head's gear changed (face, body, hands, idle pixel for pixel
except what the new gear covers or uncovers). CLIPS.idle only. Before drawing, look at the owner's references
(`art/briefs/ref/hero-style-ref2-*.png`: how those sprites build a helmet from a few big, clean, well-lit shapes) and
at round 6's three (`.shots/hs_aldric_r6helm<1|2|3>_sheet.png`) so yours is nothing like them. What went wrong there,
the lead's reading: small fussy shapes, a tall narrow bullet dome, a thin crest stuck on top, noisy pixel detail, a
helmet that looks like a cap sitting on the head rather than a designed piece of a hero's armour.
- **A, the knight's helm, big and simple**: a broad rounded helm that wraps the head (wider than the face, as low as
  the jaw at the sides), built from 3-4 big tone shapes with one strong highlight, a face opening with a clear
  shape (a T or an arch), a full plume that flows back from the crown as one bold red mass with 3 tones.
- **B, no helmet**: bare-headed, clean-shaven, his own hair (short, practical, one of our browns, big readable
  clumps with a highlight) and at most a thin gold circlet or nothing; the red moves to a gorget scarf or stays in
  the cape. The hero's face is the read.
- **C, the artist's own**: a designed hero helmet that is none of the above nor round 6's: e.g. winged or with a
  swept-back horsehair crest in a raised comb, a coif and open helm with a nasal-free brim... ONE clear idea, big shapes.
Report what it is, its size against the base's head, how it reads at 1x, weak spots.

## The feet and the walk toward us: `concept/hero-r7-aldric-walkfront.js` (tag `aldric_r7walkf`)
"The feet also look bad, especially the walking towards us animation. His legs move almost sideways." Redraw the
sabatons (a clear toe cap, an instep plate, a heel; lit top, shaded sole line; the two feet a matched pair, the far
one a tone darker) and the greaves, then a new 8-frame walk TOWARD the camera. In a front walk nothing travels
sideways: each foot stays in its own column under its hip. The stepping leg: the knee comes UP (the thigh
foreshortens, the knee cap rises 2-3 px), the shin hangs, the foot lifts and tips so the sole / toe shows, then it
comes down LOWER on the screen and slightly bigger (nearer to us) than the standing foot; the standing foot ends a
row or two HIGHER and a touch smaller (behind) before it lifts. The stance is narrower than the idle's (feet under
the hips). A 1-2 px bob, the hips and shoulders counter-rock 1 px, sword and shield carried, cape and plume lag.
CLIPS.idle = the base's idle with the new feet; CLIPS.walk `ms` = the whole loop (~800). HEAD as its own stamp.

## The side face, two approaches: `concept/hero-r7-aldric-sideface-<a|b>.js` (tags `aldric_r7sidef<a|b>`)
"Side views on the face are still bad." A copy of `concept/hero-r6-aldric-side.js` with only HEAD_L / HEAD_R redrawn
(the helmet stays round 6's cap for now: a new helmet is being picked; spend the work on the FACE: brow, eye, nose,
cheek, mouth, jaw, chin, neck). It must be the same man as the front's face 2 (earnest, clean-shaven, strong brow,
the same skin ramp and eye colours) and read at 1x. CLIPS.idle = LEFT, CLIPS.right = RIGHT, the light upper left.
- **a, a true profile done well**: a real skull shape (the face is the front third of the head), a brow ridge that
  overhangs the eye, the eye as a small wedge with its lid, a nose with a bridge and a tip, lips, a firm chin and
  jaw line running back to the ear / cheek guard, 4 skin tones.
- **b, a three-quarter side**: the head turned a little toward the camera as many RPG side sprites do: the near eye
  whole, the far eye a sliver or just its brow, the nose overlapping the far cheek, so the front's face carries
  over almost intact. The body stays in profile.

## The side walk's feet and passing frames: `concept/hero-r7-aldric-walkside.js` (tag `aldric_r7walks`)
The round 6 side walk with the sabatons redrawn (toe cap, instep, heel, as above) and frames 3 and 7 fixed so two
legs read at 1x (the passing leg's knee forward and its foot clearly behind / above the standing shin).

# Round 8: Sir Aldric after the owner's knight reference (2026-12-12)

The owner turned down all of round 7 ("Don't like any. Maybe we need him in a helmet.") and sent a reference:
`art/briefs/ref/hero-style-ref3-knight.jpg` (a small stock pixel knight). "It honestly looks like it could fit into
our game pretty neatly. Can you use it as a reference and keep building aldric until he looks like this? Use his
colors and stuff." LOOK AT THE PICTURE FIRST (Read it). Concepts only: nothing in `src/`.

**What the reference does (copy the WAY it is drawn, never trace its pixels: this is our own Aldric):**
- LOW resolution: the whole knight is about 30 px wide and 46-48 tall. Every pixel is big and counts.
- Grown-up proportions: about five heads tall, a small head, broad pauldrons, a solid chest, sturdy straight legs.
- A CLOSED helm IS the character: no face. A rounded visored helm with two dark eye slits and a centre ridge, a
  plume curling up and back from the crown.
- One dark navy line, 1 px, round the outside and between the big parts (never black, never tinted per material).
- FEW colours: the steel is 4 tones (dark, mid, light, a white glint) in big flat blocks with hard edges; the light
  comes from the upper left; a glint is a 1-2 px block or a short line, placed once per plate. No dithering, no
  gradients, no texture.
- Every plate is one clear shape: round pauldron, breastplate with a centre line, banded tassets, a couter, a
  gauntlet, knee cops, greaves. Small warm accents (brown leather belt, tabard, boots) break the grey.
- A three-quarter stance turned a little to one side, shield on the forward arm, sword held low and angled down.
- Feet are simple chunky blocks, flat on the ground, a pixel or two of toe.

**Ours:** Aldric's colours from `concept/hero-r5-aldric-base.js` LEGEND, cut down to the reference's economy: steel
(4 tones of the #98a2b6 family), RED plume and a red tabard / surcoat skirt between the tassets and a red field on
the shield, GOLD for a few trims (helm ridge or brow, shield rim or device, belt buckle, sword guard), brown leather.
The light from the UPPER LEFT. A heater shield (ours: red with a gold device, not the reference's cross), a
longsword. Kit: `concept/hero-r1-kit.js`. Module shape as every round: `NAME, NOTE, LEGEND, CLIPS` with
`CLIPS.idle` (4-6 frames, `ms` = the WHOLE loop, ~1200-1600: a 1 px breath of the upper body, the plume sways; no
blink, he has no face). Render: `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` until it prints
"checks ok" (a foot on the last row every frame), then READ `.shots/hs_<tag>_sheet.png` and the strip, and compare
with the reference side by side. At most three look-fix passes. Stay inside the repo. Own only your file.

- **A, the reference's size and recipe** `concept/hero-r8-aldric-a.js` (tag `aldric_r8a`): a grid about 34 x 50,
  the knight ~46-48 tall. As close to the reference's build, stance and economy as our Aldric can stand.
- **B, the same size, more Aldric** `concept/hero-r8-aldric-b.js` (tag `aldric_r8b`): the same grid and recipe, but
  his own gear pushed: a bigger red plume, a short red cape showing behind the shoulders, the red tabard, gold trim
  on the helm and shield, his kite / heater shield larger. Still a closed helm, still few tones.
- **C, our grid, the reference's recipe** `concept/hero-r8-aldric-c.js` (tag `aldric_r8c`): a grid about 44 x 62,
  the knight ~56-58 tall (today's hero size in the game), the same proportions and the same economy (4 steel
  tones, flat blocks, one navy line); the extra pixels go to cleaner curves, not more detail or more tones.

Report: grid and figure size, tone count per material, how it reads at 1x, what differs from the reference on
purpose, weak spots (say "NOT CHECKED" for anything you did not look at).

# Round 9: closer to the knight reference (2026-12-12)

The owner on round 8: "Not close enough keep iterating until you get there." Round 8's three were too light, too clean
and bevelled, too wide and too short against the reference. The reference at its true pixel grid is now in the repo:
`art/briefs/ref/hero-style-ref3-native.png` (1 px = 1 art px) and `-native-x12.png` (to Read). Measured from it:
- The knight is **30 wide and 54 tall** (plume included; the body without the plume ~49). Use a grid of **34 x 56**.
- Helm: TALL and narrow, ~10 wide x 13 tall, a pointed armet / sallet shape leaning a little forward, the visor's
  two eye slits are tall vertical dark bars either side of a lit centre ridge; the plume is a thin stalk that curls
  forward over the crown. Shoulders ~22 wide at the pauldrons, torso ~16 rows, tassets and the cloth ~7, legs ~16.
- He is turned THREE-QUARTER to screen-right: the sword-side pauldron (left on screen) is the big near one, the
  chest's centre line sits right of the middle, the shield hangs on the right edge seen almost edge-on (narrow,
  ~9 wide x 17 tall), the sword runs from the fist at the left hip down-right across the legs to past the right foot.
- Tones: line `#050824` (very dark navy, ~39% of his pixels: thick, and it also cuts between EVERY plate); steel
  dark `#4d5e79`, mid `#8592a5`, light `#b3c0ce`, glint `#d0daea` to near white; leather `#936e57` / `#4b434b`.
  The steel is DARK SLATE BLUE overall (mean brightness ~85): mostly dark and mid, light only in small hand-placed
  patches on the upper left of each plate. NOT a bevel round every plate: irregular clusters, like chipped facets.
- Legs: straight, set apart, plain greaves with one light stripe each, small brown boots.

**The job:** our own redraw that matches all of that: the same grid size, proportions, stance, plate layout, line
weight, steel values and cluster style, so that side by side they read as the same artist's work. Aldric's marks are
only colour and device: a RED plume (same thin curling shape), RED cloth where the reference has brown, a few GOLD
pixels (sword guard / pommel, a buckle, the shield's device). Draw every pixel yourself; do not paste the
reference's grid (ours must differ in the small things: the helm's exact facets, the shield's device, the plume's
curl), but the measurements above are to be hit.

**The loop (mandatory):** render (`node scripts/hero-style-render.mjs mod=<file> tag=<tag>`, "checks ok"), then
`python3 scripts/hero-ref-compare.py tag=<tag>` and READ its `.shots/hs_<tag>_cmp.png` (reference | yours | overlap).
Keep going, up to SIX passes, until: tall 53-55 and wide 29-32; silhouette overlap 0.85 or better (the plume and
shield device may differ); mean brightness within 8 of the reference's; dark-line share within 0.05; AND by eye the
two read as one style. Report the numbers of every pass.
CLIPS.idle: 4-5 frames, `ms` ~1400 whole loop, 1 px breath of the upper body, the plume's tip sways.

- **1** `concept/hero-r9-aldric-1.js` (tag `aldric_r9v1`): the closest. A steel shield like the reference's with a
  gold device (not a cross); red plume; red cloth; gold only on guard, pommel, buckle.
- **2** `concept/hero-r9-aldric-2.js` (tag `aldric_r9v2`): the same, the shield's face RED (three dark-leaning red
  tones, steel rim), a small gold device.
- **3** `concept/hero-r9-aldric-3.js` (tag `aldric_r9v3`): the same as 1 plus a short dark-red cape edge showing
  behind the near shoulder and hip, and a thin gold band on the helm's brow.

# Round 11: the new direction on the other four heroes (2026-12-12)

The owner picked round 10's thin T ("That looks so good forreal. That's like my original idea in my head for the
game") and: "I'd like to take this new direction to all the other heroes." The direction is written up in
**`art/HERO-DIRECTION.md`: read it whole, it is the brief.** The worked example is `concept/hero-new-aldric.js`
(render it: `node scripts/hero-style-render.mjs mod=concept/hero-new-aldric.js tag=aldric_new`, and Read its sheet).
Two artists a hero, each drawing their own standing idle from scratch: `concept/hero-new-<wren|osric|hale|ysolde>-<1|2>.js`,
tags `<hero>_new1` / `<hero>_new2` (1 Opus, 2 Fable). The hero's gear and colours: Read `.shots/hs_<hero>_r5base_sheet.png`
(the set-aside big-headed version: take the GEAR and COLOURS from it, nothing of its drawing) and the LEGEND of
`concept/hero-r5-<hero>-base.js`. There is NO picture to draw against this time: the figure must be your own, in
Aldric's style (rule 10). Loop: render, `python3 scripts/hero-ref-compare.py tag=<tag>` (line share and brightness
only), Read the sheet, and stand your frame 0 beside Aldric's at the same zoom; up to five passes. Report: size,
tones per material, the two numbers, how it reads at 1x beside Aldric, weak spots ("NOT CHECKED" where true).

# Round 12: faces that can carry expressions (2026-12-12)

The owner on round 11: "Yeah take two is fantastic. Can we workshop it a bit? I'd like to see if we can get some more
face details so we can have those expressions again." **Take 2 is the pick for Wren, Osric, Hale and Ysolde**
(`concept/hero-new-<hero>-2.js`). This round changes ONLY the head (and for B the neck / shoulder join); the body,
gear, colours and idle motion stay take 2's, pixel for pixel wherever the head does not touch them.

The problem: a 9-10 px head with two eye pixels cannot smile or scowl. Two ways to buy a face, one file each:
- **A, the same head, a smarter face** `concept/hero-new-<hero>-face-a.js` (tag `<hero>_newfa`): the head's outline
  and size unchanged. Inside it, spend every pixel: eyes as 1 px dark + a 1 px white / light beside it where the
  face is wide enough, a brow as a 2-px dark-tone stroke that can tilt, a mouth of 1-3 px, a nose as one shade
  pixel. Still flat tones, still the navy line only on the outside. Hats and hair may give up a row to the face.
- **B, a slightly bigger head** `concept/hero-new-<hero>-face-b.js` (tag `<hero>_newfb`): the head grown to about
  12 wide and 12-13 tall (about 4.5 heads tall overall), hat / hair / hood grown with it, set on the same shoulders
  (the figure may gain 1-2 rows of height). The face gets about 7 x 6 px of skin: 2-px eyes (dark + light), brows,
  a nose shade, a 3-px mouth, a cheek tone. It must still look like Aldric's game beside `concept/hero-new-aldric.js`.

Both files carry these clips (each `ms` = the WHOLE loop; body as in take 2's idle frame 0 unless said):
`idle` (take 2's loop, now with one blink frame), `happy`, `angry`, `hurt`, `shout`, `worn` (tired, wounded): each
1-2 frames, only the face (brows, eyes, mouth, a 1-px head tilt at most) changing. The test is at 1x and 2x: can you
tell happy from angry from hurt WITHOUT zooming? Say honestly which read and which do not.
Render (`node scripts/hero-style-render.mjs mod=<file> tag=<tag>`, "checks ok"), Read the sheet and the per-clip
strips `.shots/hs_<tag>_<clip>.png`; make yourself a head close-up of every clip side by side; up to four passes.
Report: head size, what each expression changes, which read at 1x / 2x, weak spots, "NOT CHECKED" where true.

# Round 13: figure fixes (owner, 2026-12-12)

The owner on round 12 (no face pick yet): "Remove the cross from osric. And then we need to work on the figure for
hale and wren. Hale is a little curvy in the back, looks like he hurts. And then what is his helm/hat? It looks a bit
strange. Not sure what it is. Wren is very blocky, she could use some more shape. And then something is wrong with her
head and neck proportions. Maybe needs a thicker neck."

Rules for everyone: read `art/HERO-DIRECTION.md` first (the rules, the palette, how to check). Same grid family
(about 34 x 56), same line, same tones, our own drawing. Only the `idle` clip is needed (keep the breathing loop).
Render with `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` until it prints "checks ok", LOOK at the PNG at
1x and enlarged, and compare beside Aldric (`.shots/hs_aldric_new_idle.png`) and the take 2 you start from.

- **Osric** (in place, `concept/hero-new-osric-2.js`, `-face-a.js`, `-face-b.js`): no cross anywhere (chest, book,
  mace, belt). No other religious symbol in its place: a plain habit front, the rope belt, at most a plain gold clasp
  or a round sun disc with no arms. Nothing else changes. Tags `osric_new2`, `osric_newfa`, `osric_newfb`.
- **Hale** (`concept/hero-new-hale-fig-<1|2>.js`, tags `hale_fig1|2`, start from `hero-new-hale-2.js`): he stands
  UPRIGHT like a watch captain on parade: straight spine, chest up, shoulders square over the hips, head over the
  shoulders, no hollow back, no forward stoop, no pushed-out seat. The helmet must be readable at 1x as a helmet a
  player can name. Version 1: keep the kettle helm but make it read (a clear round steel bowl, a wide flat brim, a
  lit crown, the face under it). Version 2: a different helm that says "captain" at a glance (look at today's Hale,
  `src/render/pix/fig-captain.js`, for what he wears in the game; a plain open-faced steel helm with a short red
  crest is the fallback). Keep steel over navy, the halberd, the red tassel.
- **Wren** (`concept/hero-new-wren-fig-<1|2>.js`, tags `wren_fig1|2`, start from `hero-new-wren-2.js`): she is too
  blocky and her head and neck are off. Give her a figure: shoulders, a taken-in waist under the belt, hips, legs
  that taper to the boots, the cloak hanging off the shoulders instead of boxing her in; arms with an elbow. Head and
  neck: a neck at least 3 px wide and visible, the head sitting ON it (not floating, not sunk into the collar), head
  size in keeping with Aldric's helm. Version 1: the smallest change that fixes it. Version 2: a freer redraw of the
  body (a lighter hunter's stance, weight on one leg) with the same gear and colours: cap and red-tipped feather,
  auburn ponytail, cloak, longbow, quiver.

Report: what you changed, the numbers from `python3 scripts/hero-ref-compare.py tag=<tag>` (line share and brightness
only), and any weak spot you could not fix, named plainly.

# Round 14: Wren's jaw and mouth, Hale's kettle helm (owner, 2026-12-12)

The owner on round 13: "Smallest fix for wren is good, but can we also fix her jaw? Then we can probably get her a
mouth too haha. For hale, I like the kettle helm, but it does need a bit of work." So `hero-new-wren-fig-1.js` and
`hero-new-hale-fig-1.js` are the picks (Hale's crested sallet and Wren's freer redraw are set aside). Osric's cross
stays gone. Read `art/HERO-DIRECTION.md` first. Idle clip only; render to "checks ok"; look at 1x, 2x and enlarged
beside the pick and Aldric (`.shots/hs_aldric_new_idle.png`); report changes, line share / brightness, weak spots.
ONLY the head changes (helm / face / hair / neck join); the body below the shoulders stays pixel for pixel.

- **Wren** (`concept/hero-new-wren-jaw-<1|2>.js`, tags `wren_jaw1|2`, copies of fig-1): look hard at her jaw first
  and say what is wrong with it (too square, too wide, juts, no chin, merges with the neck?). Give her a clean
  jawline that tapers to a chin, set off from the neck by a shadow, and a MOUTH (1-2 px, darker skin or a muted
  red, never a black hole) with room around it. Keep the cap, feather, ponytail and eye. Version 1: the smallest
  change inside the same head size. Version 2: the face one row taller / redrawn a little more freely if that is
  what the jaw and mouth need, the head still in keeping with Aldric's helm.
- **Hale** (`concept/hero-new-hale-helm-<1|2>.js`, tags `hale_helm1|2`, copies of fig-1): the kettle helm stays but
  must look like a well-drawn piece of armour that sits ON his head: bowl and brim in proportion to the face, the
  brim reading as a ring seen slightly from above (near edge lower and lit, far edge behind the bowl), a shadow
  under it across the brow, steel tones as on Aldric's helm, no hat-like droop. Version 1: refine the helm as drawn.
  Version 2: redraw it from scratch with the three-quarter turn shown in the helm itself (the brim an ellipse, the
  bowl's highlight off-centre, a chin strap), whatever reads best at 1x.

# Round 16: Ysolde's face a bit bigger, with her blue eyes

Owner (2026-12-12): "Can we make ysildes face a bit bigger as well? And I liked her blue eyes. Any way we can do
that here?" ("as well" = as Wren's face grew in `concept/hero-new-wren-jaw-2.js`: one row taller, a real profile, a
small mouth.) Her blue eyes are the ones in rounds 2-5 (`concept/hero-r5-ysolde-base.js`): storm blue irises.

Start from `concept/hero-new-ysolde-2.js` (the pick). ONLY the head changes: face, the hair framing it, hood edge.
Everything from the shoulders down, the staff and its light stay pixel for pixel (prove it with a pixel diff of the
rows / columns you did not touch). Same 34 x 56 grid, same line colour, same palette plus at most 2 new legend
colours for the eyes (a blue iris that reads against her pale skin and hair, e.g. a mid storm blue and a lighter
glint). The eye must read as BLUE at 2x and not vanish at 1x: a 1-px navy lash over a 1-2 px blue iris works; a
single dark dot does not. Keep the blink in the idle. No religious symbols.

- `concept/hero-new-ysolde-eyes-1.js` (tag `ysolde_eyes1`): the smallest change. Face about one row taller and / or
  one column wider, blue eyes, a small mouth if it fits. Her head must not outgrow Wren's (`hero-new-wren-jaw-2.js`).
- `concept/hero-new-ysolde-eyes-2.js` (tag `ysolde_eyes2`): a step further. The face opened up: hair pulled back
  from the cheek so more skin shows, eyes 2 px wide with blue iris and a glint, brow, nose shadow, mouth; head no
  bigger than `concept/hero-new-ysolde-face-b.js`'s.

Check: `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` until "checks ok";
`python3 scripts/hero-ref-compare.py tag=<tag>` (line share 0.33-0.42, brightness 70-95; ignore overlap). Look at
`.shots/hs_<tag>_sheet.png` at 1x and enlarged beside `hs_wren_jaw2_idle.png` and `hs_aldric_new_idle.png`.
Report: what changed, the diff proof, the numbers, what is weak (say NOT CHECKED for anything you did not look at).
Own only your one file. No git commands that change anything. About 40 tool calls.

# Round 18: the eye recipe on the other visible faces

Owner (2026-12-12), on Ysolde's picked face (`concept/hero-new-ysolde-mouth-2.js`): "I like the eyes though as more
than just dots. So let's get it down here and then we can apply it to the others with visible faces."

**The eye recipe (now a rule in art/HERO-DIRECTION.md).** An eye is never a lone dark dot. It is a 2-px navy lash
(the line colour) directly over 2 px of eye: a light glint pixel and an iris pixel in the hero's own eye colour,
both eyes looking the same way (the way the figure is turned). The far eye may lose a pixel where the face turns
away, but keeps its iris. A brow only if a row is free; never sitting on the lash (it reads stern). A blink frame
closes the eye to the lash line one row down. The mouth is 1-2 px of a muted rose under the nose, never plum or grey.
Read Ysolde's head rows in `hero-new-ysolde-mouth-2.js` as the worked example.

Each file: a copy of the hero's pick with ONLY the head's face pixels changed (prove it by pixel diff: nothing
outside the face block differs in any frame). At most 2 new legend colours (iris, glint; reuse a light tone for the
glint if one fits). Eye colour from `concept/hero-r5-<hero>-base.js` (colour reference only; that style is set aside).
Add a blink frame if the idle has none (keep the per-frame pace). The head must not grow.

- Wren: from `concept/hero-new-wren-jaw-2.js` -> `concept/hero-new-wren-eyes.js` (tag `wren_eyes`). She is in
  profile / three-quarter, so one full eye and at most a sliver of the other.
- Osric: from `concept/hero-new-osric-2.js` -> `concept/hero-new-osric-eyes.js` (tag `osric_eyes`). Rose mouth too if
  it fits his face; no cross anywhere.
- Hale: from `concept/hero-new-hale-helm-1b.js` -> `concept/hero-new-hale-eyes.js` (tag `hale_eyes`). His eyes sit
  in the brim's shadow: the iris must still read at 2x (a lighter iris than you think), the helm untouched.

Check: `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` to "checks ok"; `python3 scripts/hero-ref-compare.py
tag=<tag>`; look at 1x, 2x and the head at 12x beside `.shots/hs_ysolde_mouth2_idle.png` and your own before.
Report: what changed, diff proof, numbers, weak spots, NOT CHECKED for what you did not look at. Own only your one
file. No git commands that change anything. About 35 tool calls.

# Round 19: the face gamut (Ysolde), to write the face rules from

Owner (2026-12-12): mouth 2 is picked (`concept/hero-new-ysolde-mouth-2.js` IS Ysolde now), and "Want to run a
quick face gambit so we can get some design rules down?" A quick run through everything this face can do, so the
rules for every hero's face come from what actually reads.

File: `concept/hero-new-ysolde-gamut.js` (tag `ysolde_gamut`). Body, hair outline, staff: `hero-new-ysolde-mouth-2.js`
pixel for pixel in every frame (use its rest frame; no breath, so only the face differs between clips). Only pixels
inside the skin block of the face change (eyes, lash, brow, nose shade, mouth, a cheek pixel). No new legend colours
except, if needed, one white for teeth / an open eye and one dark red for an open mouth.

CLIPS (each 1-2 frames, `ms` 900 for a still, the blink loop as it is): `idle` (rest + blink), `lookleft`,
`lookright` (iris and glint swap), `lookdown`, `happy`, `laugh` (open grin), `angry`, `shout`, `surprised`, `hurt`,
`worn` (tired, half-lidded), `sad`, `smirk`, `focus` (casting: narrowed eyes, set mouth).

The real deliverable is the RULES. For each clip look at 1x, 2x and the head at 12x and write down, in your report,
as short rules another artist can follow for ANY hero's face in this style:
- what each part can do in this many pixels (lash up / down / tilted, iris and glint positions, brow or no brow,
  mouth shapes that read and those that do not);
- which expressions are told apart at 2x, which only enlarged, which pair collapses into the same face;
- the smallest set of marks that carries each emotion (e.g. "angry = lash row drops one pixel on the inner side +
  mouth one pixel wider and darker");
- anything that broke the face (looked cross-eyed, sleepy, like a moustache...).
Say NOT CHECKED for anything you did not look at. Check with `node scripts/hero-style-render.mjs mod=... tag=ysolde_gamut`
to "checks ok". Own only that file. No git commands that change anything. About 45 tool calls.

# Round 20 (2026-12-12): Wren's eyes back up, Hale's face a row taller

Owner on round 19: "you gotta move wrens eyes back up a row. And maybe add a row to the height of hales face so we can fit things in
better. Maybe you can take it from the hat." Wren: `hero-new-wren-eyes-2.js` from `-eyes.js`, eyes on jaw-2's row, the brim handled so
the lash does not merge (a lighter brim underside). Hale: `hero-new-hale-face-2.js` from `-eyes.js`, one row out of the helm's dome
given to the face, calmer glints, room for a lip. Face and helm pixels only, proved by pixel diff.

# Round 21 (2026-12-12): Hale's eyes raised a row

Owner on round 20: "now that you've taken a row from the helm raise his eyes up. Wren looks good." Wren is picked
(`hero-new-wren-eyes-2.js`). Hale: `hero-new-hale-face-3.js` from `-face-2.js`: lash and eyes up one row, the freed row below them,
the brim's bottom line over the face a steel tone so the lash does not fuse with it. Face rows and that line only.

# Round 22 (2026-12-12): Aldric re-posed; every hero in all directions, walking

Owner: "The faces, fine for now. Let's go ahead and do the repose and then rigging up the new designs for all directions
and animations." All five idles are PICKED (art/HERO-DIRECTION.md): Aldric `hero-new-aldric.js`, Wren `-wren-eyes-2.js`,
Osric `-osric-eyes.js`, Hale `-hale-face-3.js`, Ysolde `-ysolde-mouth-2.js`. Still concepts: nothing in `src/`.
Everything below is hand-pixelled grids in the picked file's format (LEGEND + CLIPS; a clip's `ms` is the WHOLE loop).
Read `art/HERO-DIRECTION.md` first (the rules of the look), then the hero's picked file: it is the only source for his
colours, gear, proportions and the way plates / cloth are drawn. Reuse its LEGEND letter for letter (add a letter only
when a view truly needs a tone the pick lacks, and say so). One artist a file. Scratch files in `scratchpad/<tag>/`
inside the repo. No git commands that change anything. Never search outside the repo.

## Step A1: Sir Aldric re-posed as our own drawing (two versions, one artist each)

His picked idle's outline is in effect the stock reference picture's (overlap 0.97): fine for agreeing the look, not to
ship. Redraw him STANDING IN A POSE OF OUR OWN, same look: the same helm (thin T visor, gold brow band, red plume), the
same palette and plate drawing, the same size (34 x 56 grid, ~54 tall), three-quarter to screen-right, one navy line.
Change the pose enough that the silhouette is clearly different: arms, sword, shield, the set of the legs and the cape.
`python3 scripts/hero-ref-compare.py tag=<tag>` now measures DISTANCE: silhouette overlap with the reference must come
out UNDER 0.75 (line share 0.33-0.42 and brightness 70-95 still apply). Never open the reference picture to draw from.
- `concept/hero-new-aldric-pose-1.js` (tag `aldric_pose1`): his own artist's choice of stance.
- `concept/hero-new-aldric-pose-2.js` (tag `aldric_pose2`): the stance of TODAY's game Aldric
  (`node scripts/hero-style-render.mjs fig=knight tag=aldric_today`: our own art), in the new look.
Idle: 4-5 frames, a 1 px breath, the plume's tip swaying.

## Step A2: three files a hero (Wren, Osric, Hale, Ysolde now; Aldric after his pose is picked)

Tags and files, `<hero>` = wren | osric | hale | ysolde:
- **`concept/hero-new-<hero>-down.js`** (tag `<hero>_down`): `CLIPS.walk`, 8 frames, ms 800: walking TOWARD US (down the
  screen) as the picked three-quarter figure. The upper body is the picked idle's frame 0 with a 1 px bob (down on the
  two contact frames) and a 1 px sway of arms, weapon and loose gear. The legs follow the front-walk rule: each foot
  stays in ITS OWN COLUMN under its hip, never sliding sideways; the stepping leg's knee comes UP (the foot is drawn 1-2
  rows higher and a little smaller), then lands lower and bigger (nearer to us); the other leg does the same half a loop
  later. Robes (Osric, Ysolde): the hem swings and one toe shows after the other; the robe never splits into trousers.
- **`concept/hero-new-<hero>-side.js`** (tag `<hero>_side`): the hero in true PROFILE facing screen-RIGHT.
  `CLIPS.stand` (1-2 frames) and `CLIPS.walk` (8 frames, ms 800). Same height, same head size, same colours and every
  piece of gear as the pick; the weapon IN the fist. The face in profile: ONE eye by the eye recipe (a navy lash over
  the iris in the hero's colour), a 1 px nose bump on the outline, the mouth a rose pixel; hats and helms seen from the
  side keep their picked shape (Hale's kettle brim a thin ring, Wren's cap and feather, Ysolde's hood). The walk:
  contact, down, passing, up, twice; the far leg and far arm one tone darker so a passing frame never reads one-legged;
  arms counter-swing; a 1 px bob; cloak, quiver, tassel, robe hem trail a frame behind. The grid may be wider than 34
  (say how wide); the feet stand on the last row.
- **`concept/hero-new-<hero>-back.js`** (tag `<hero>_bk`): the picked figure TURNED ROUND ON THE SPOT (three-quarter,
  seen from behind: what the pick shows on screen-left is now on screen-right). `CLIPS.stand` and `CLIPS.walk`
  (8 frames, ms 800, walking AWAY up the screen: the front-walk rule seen from behind, heels and calves). No face.
  Everything worn on the back shows (quiver, cape, hood, pack); everything held stays visible at its true depth, hidden
  only where the body really covers it: never delete a weapon.
In every view the light is upper left (never a mirrored drawing), the line is the one navy, and the figure keeps the
pick's size.

## Before you report (every artist)

1. `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` prints "checks ok".
2. You LOOKED at `.shots/hs_<tag>_sheet.png`: every frame enlarged, and the 1x row.
3. Beside the pick: a sheet of the pick's frame 0 next to your stand / first frame at 4x: same height, head, colours.
4. The walk loops: frame 7 leads into frame 0; no frame where a foot, hand or weapon jumps more than 2 px or vanishes.
5. Report: grid size, what each frame is, what is weak, and "NOT CHECKED" for anything you did not look at.

## Step B (after A): attacks, one file a hero, by the side view's artist

`concept/hero-new-<hero>-attack.js` (tag `<hero>_atk`): the hero's attack seen from the side, facing right, on the side
stand's body: 10-12 frames (guard, wind-up, strike, follow-through, recover), a wider grid. The weapon arm is never
hidden behind the head; the weapon stays in the fist. Wren draws and looses; Ysolde casts from the staff; Osric swings
the censer / mace; Hale thrusts and sweeps the halberd; Aldric cuts.
