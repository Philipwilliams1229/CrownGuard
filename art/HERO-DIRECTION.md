# The new character design system (in the making; owner, 2026-12-12)

"That looks so good forreal. That's like my original idea in my head for the game ... I'd like to take this new
direction to all the other heroes. Can you create a separate design doc, we'll see how it works out."

**The plan (owner, 2026-12-12):** "My idea is to nail down the design system on our bigger characters, heroes,
lieutenants, bosses, and then we can apply changes across the roster."
1. **Heroes** (now): Aldric is picked; Wren, Osric, Hale and Ysolde are being drawn.
2. **Lieutenants:** special mid-chapter mini bosses, being designed in another session (owner: "More info
   soon"). They are NOT today's special foes (warchief, necromancer, magister...). Wait for the owner's list.
3. **Bosses:** the dragon, Lord Marshal, Hollow King, Rime Jarl. Big bodies test the rules hardest (what "few big
   pixels" means on a figure three times a hero's size).
4. **The roster:** only once 1-3 have settled the system, the rank and file, crews and the rest, a group at a time.
Each step may change the rules below; keep this page current so the roster is redrawn once, from a settled system.

Nothing here is in the game; the board's figures, halls and scenery still follow `art/STYLE-GUIDE.md` until the
system is settled. The record of how we got here is `art/briefs/hero-style.md` (rounds 1-11).

## Where it came from

The owner's reference: `art/briefs/ref/hero-style-ref3-knight.jpg` (a small stock pixel knight; its true pixel grid
is `hero-style-ref3-native.png`). The worked example in our colours: **`concept/hero-new-aldric.js`** (Sir Aldric,
the owner's pick: round 9 version 3 with the thin T visor). Look at both before drawing anything.

## What makes the look (and how it differs from what we had)

| | Rounds 1-7 (set aside) | The new direction |
|---|---|---|
| Size | 48-56 wide, 63 tall | about 30 wide, 49 tall to the top of the head (plumes, hats, staffs above that); grid 34 x 56 |
| Build | 3 heads tall, a big head for the face | about 5 heads tall, a small head (9-10 wide), grown-up and solid |
| Face | the main read: brows, lids, a mouth | none, or nearly: a closed helm, or a few flat skin pixels in shadow |
| Line | tinted per material, soft | 1 px round the outside and between every part; drawn navy `#050824`, shown in the game as a dark shade of each part's own colour (rule 2) |
| Tones | 5-6 a material, blended | 3-4 a material, flat, hard edges, no dithering |
| Shading | an even bevel round each part | dark-leaning; light in small hand-placed patches on the upper left |
| Told apart by | the face | silhouette, gear and one or two colours |

## The rules

1. **The grid is 34 x 56.** The body stands about 49 tall on the last row; hats, plumes, bows and staff heads may
   use the rows above. About 30 wide including what is carried. One art pixel must matter: no 1-px noise.
2. **The line** is 1 px, round the whole figure and between parts of DIFFERENT materials (skin on cloth, steel on
   cloth, a weapon on anything). About 35-40% of a still figure's pixels are line.
   - **In the game it is TINTED, not navy** (owner, 2026-12-14/15, after the five heroes side by side: "i like that
     better!", then "yeah thats FLIPPIN fantastic"): each line pixel is a much darker shade of the part it borders, in
     that part's own hue, with its red cut hard and no plum ink (steel gets a neutral dark grey, brown a dark umber,
     blue a deep blue, violet an indigo; "that dark brown red color ... doesnt look good on most of them"), a step
     lighter on the sunny upper-left outer edge. The part a line pixel borders is its right / lower neighbour first,
     then left, then above.
   - **Artists still draw it as the navy `a` (`#050824`)**, one colour, never black, never a second line colour.
     `scripts/lib/tint-line.mjs` turns it into the tinted line when the game data is built (`scripts/build-hero-sheets.mjs`,
     every hero, follower and crewman) and in review renders (`node scripts/hero-style-render.mjs mod=... tint=1`), so
     always judge and show figures with `tint=1`.
   - **Face marks stay navy:** a small island of line (up to 10 px) that touches no empty pixel: eyes, lashes, brows,
     a mouth line. A mark that must read black and joins the outline (Sir Aldric's visor slit, the owner: "make
     aldrics slit in his helm black") is its own LEGEND letter, not `a` (Aldric's `v`, `#08080c`).
3. **Tones:** every material has a dark, a body and a light tone; metal adds one glint. The figure leans DARK:
   mostly dark and body tones, light only in small irregular patches on the upper left of each part, a glint once
   per plate. No even bevels, no gradients, no dithering, no texture.
   - Steel: `#4d5e79`, `#8592a5`, `#b3c0ce`, glint `#dde5f1`.
   - Red: `#6e1a28`, `#a82c3a`, `#cf4a54`. Gold: `#9c7426`, `#d8ac40`. Leather: `#4b434b`, `#936e57`.
   - Other cloths and skin: three tones each, taken from the hero's own colours, pulled to the same darkness and
     the same slightly cool, muted range as the above (nothing brighter than the steel's light tone except a glint).
4. **The light** comes from the upper left. One sun, as everywhere in the game.
5. **Proportions:** head 9-10 wide and about a fifth of the height; shoulders the widest part; straight sturdy
   legs set apart; small plain feet (a block with a pixel or two of toe) flat on the last row.
6. **Stance:** a three-quarter turn (Aldric faces screen-right). Weight on both feet. Weapons held low or planted,
   never crossing the head.
7. **Heads:** a helm, hood, cowl or hat does the work. Where skin shows it is 2-3 flat tones with at most two dark
   pixels for eyes in the shadow of a brim or hood; no brows, lids, mouths or expressions. Hair is a flat mass of
   three tones with a hard edge.
8. **Hands** are closed blocks of 2-3 pixels a side; the weapon passes through or beside them.
9. **Colour budget:** each hero is mostly ONE dark-leaning material (steel, cloth, leather), one signature colour
   in two or three places, and a few gold or metal pixels. At board size the signature colour is what you see.
10. **Every drawing is our own.** The reference is somebody else's artwork: copy the WAY it is drawn, never its
    pixels or its outline. (Aldric's standing pose still follows the reference's outline closely: it is to be
    re-posed as our own before anything ships.)
11. **Idle:** 4-5 frames, about 1400 ms for the whole loop: a 1 px breath of everything above the belt, one small
    thing swaying (a plume tip, a feather, a robe hem). Nothing else moves.

## Checking a figure

- `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` until "checks ok"; read `.shots/hs_<tag>_sheet.png`
  (zoomed, 2x and 1x on grass). Judge at 1x first.
- `python3 scripts/hero-ref-compare.py tag=<tag>` prints tall / wide, mean brightness and the dark-line share
  beside the reference's (85 and 0.39). Aim: line share 0.33-0.42; brightness 70-95 for cloth and leather figures.
  Ignore its silhouette overlap for any hero but Aldric: it should NOT match the knight.
- Stand the figure beside `concept/hero-new-aldric.js`: same height at the shoulder, same line weight, same
  darkness. If it looks like it came from another game, it is wrong.

## The five heroes in this direction

Each keeps the gear and colours it has in the game (see the rig's figure and `concept/hero-r5-<hero>-base.js`).
- **Sir Aldric** (done, standing pose): closed armet with a thin T visor and a gold brow band, red plume, slate
  steel, a steel shield with a gold chevron, red cloth under the belt, a dark red cape edge, sword held low.
- **Wren** (archer; DONE in her own session, 2026-12-14, owner: "shes done!": `concept/hero-rig-wren.js` + `-cut.js`, frozen
  as `-v15.js`: a long braid, a darker forest-green cape and cowl of their own, dark brown riding boots, grey-brown trousers,
  lighter warm skin, the hat a row higher, today's side face with a 2-px rose mouth; details `art/briefs/hero-rig.md`
  "Wren's own session". Picked idle, round 15: `concept/hero-new-wren-jaw-2.js`): leather and forest green, the
  hunting cap and feather the owner chose, a longbow, a quiver. A neck, a waist and hips (not a block), a chin that
  overhangs the neck, a face with a profile and a small mouth. Slimmer than Aldric, the same height.
- **Brother Osric** (battle friar; `concept/hero-new-osric-2.js`): a brown habit with a cowl, a rope belt, a mace, a
  plain gold clasp. NO cross (owner, round 13): no religious symbols on any hero. Not fat (owner, round 3).
- **Captain Hale** (the Watch; body and helm PICKED, round 15: `concept/hero-new-hale-helm-1b.js`): standing upright
  (a curved back read as hurt), a KETTLE helm (round bowl inside a brim drawn as a ring seen from above, Aldric's
  steel tones, centred over the face), a breastplate over a navy gambeson, the halberd planted at his side (no banner).
- **Ysolde** (stormcaller; head PICKED, round 17: `concept/hero-new-ysolde-eyes-2.js`, its mouth fixed in
  `hero-new-ysolde-mouth-2.js`, the working version until the owner names a mouth): robes in her storm colours, long
  pale hair pulled back from the cheek, an open face with BLUE eyes, a staff with its head above her own.
  Her hair is near WHITE (owner, 2026-12-12: "could still be whiter"): `#8f95b8 / #c3c9de / #e9ecf4`, set in
  `concept/hero-rig-ysolde.js`'s LEGEND (the picked idle file still has the older blue-grey: use the new tones from now on).
  DONE (owner, 2026-12-14: "she looks great ... shes done"): her chest piece is a HOOD LYING BACK (a rolled collar opening in a
  straight V to the sternum, the clasp at the point; never two rounded lobes), her long hair hangs close down her back and sways
  at the tip, her free arm stays low in attack and casts. Final: `concept/hero-rig-ysolde.js` (+ `-cut.js`).

## Faces: eyes are more than dots (owner, 2026-12-12)

"I like the eyes though as more than just dots ... apply it to the others with visible faces." On every hero with a
visible face (not Aldric's closed helm): a 2-px navy lash directly over 2 px of eye, a light glint and an iris in the
hero's own eye colour, both eyes looking the way the figure is turned; a blink frame in the idle; a 1-2 px muted
rose mouth under the nose (never plum or grey: the owner found that "weird"); a brow only where a row is free, never
on the lash. A pixel holds one colour: finer eyes belong in big portraits, not on the board figure.

### Draft face rules from Ysolde's gamut (round 19; awaiting the owner's mark-up)

From `concept/hero-new-ysolde-gamut.js` (14 clips on her picked face, only face pixels changed):
1. At game size only BIG marks read: white (teeth, a wide eye) or dark red (an open mouth, a cut). An emotion that
   must show in play needs one; the rest is for close-ups and portraits.
2. The eye: glint and iris swap to look the other way; no glint = narrowed; the lash one row down = shut; the lash
   over the glint pixel only = half lid; a wide eye grows DOWN a row (white + iris), never up into the hair row.
3. Emotion brows are navy, 1 px, one row above the lash: the outer end for anger, the inner end for worry / pain /
   sadness. Hair-coloured brows vanish at 2x; no brows at all reads doll-like.
4. Mouths under the nose column: rose closed (flat, U smile, frown, smirk), dark red open (2x2 shout, 1x2 surprise,
   3 wide clenched), white teeth (grin over red = laugh; white with navy corners = grimace). Never grey or plum.
5. Recipes: angry = outer brows + 3 dark px; shout = angry + 2x2 dark; laugh = shut eyes + white grin + red under;
   hurt = one eye shut + white grimace + red cut; surprised = 2-row white eyes + dark 1x2; sad = inner brows + no
   glint + frown; happy = U mouth; worn = half lid + bags; focus = narrowed eyes + flat mouth; smirk = one brow, one
   narrowed eye, mouth offset.
6. Both eyes do the same thing unless on purpose; never a mirrored face (the far side stays shaded).
7. Reads at 1x: laugh, hurt. From 2x: surprised, angry, shout, look down. Only enlarged: happy, worn, sad, smirk,
   focus, look left / right (rest / happy / smirk / focus collapse at 2x).
Eyes applied to the others (round 18): `concept/hero-new-wren-eyes.js` (green), `-osric-eyes.js` (brown),
`-hale-eyes.js` (brown, weak under the brim: the lash merges with the brim's line).
**Wren's face is PICKED (round 21, owner: "Wren looks good"): `concept/hero-new-wren-eyes-2.js`** (eyes on jaw-2's row; the
brim's bottom line over the eyes is the hat's mid green so the navy lash stands clear). **Hale's face is PICKED too (owner: "Yes perfect"): `hero-new-hale-face-3.js`**
(a row taken from the helm's dome for the face, eyes right under the brim, the brim's line over the face dark steel).
**Osric's face is PICKED (owner: "Osric looks good"): `concept/hero-new-osric-eyes.js`.** All five idles are now picked.
Rule from both: where a lash would touch a hat's dark bottom line, turn that line over the eyes to one of the hat's own
tones; never drop the eyes a row to clear it.

## These figures are also the CUTSCENE actors (owner, 2026-12-12)

"these are the characters i want to use for animations for cut scense and stuff too so we need to make sure they have a high
level of polish and fluidity." So the bar is higher than a board sprite's: a figure will be seen LARGE (3-6x) and held on
screen, where a one-pixel pop, a stiff trunk or a floating part shows at once. What follows from it:
- Every motion is on the game's skeleton through `concept/hero-rig.js` (art/briefs/hero-rig.md), so a clip can be baked at any
  frame count: 8 frames for the board, 12-16 for a cutscene walk, with the same poses.
- Each hero needs ACTING clips besides walk / attack / views: a rigged standing idle (breath, blink, weight shift), talk,
  nod / shake, point, hail, flinch, kneel, turn; faces from the picked expression sets (round 12 / 19 rules).
- Judge at cutscene size (4x and up) as well as at 1x; follow-through, arcs and eased starts and stops matter more than on
  the board.

## Open questions (to settle as the trial goes)

- How this size sits on the board beside the soldiers and foes (a hero is 55-56 art px tall in the game today).
- Whether soldiers, foes and crews follow, or only the heroes.
- Faces: none at all, or the two-pixel eyes.
- The walks, attacks, front / back / side views and each ability's clips in this style.


## Settled by the owner (2026-12-13)
- Aldric is re-pose 1 (`concept/hero-new-aldric-pose-1.js`).
- Facing left is a mirror of facing right, as the game draws it today.
- Hale: no mark on his tabard; his horn appears only when he sounds the levy; a half-cape off his left shoulder (`art/briefs/ref/hale-cape-ref.png`) and a blue feather in his helm.
