# The hero style rounds (a record, 2026-12-11 to 2026-12-14)

Split out of CLAUDE.md on 2026-12-27, word for word. Every concept round of the hand-pixelled heroes, with the owner's words, the files and the page links.

**Newest rules**
- **This is history.** On 2026-12-15 the heroes were redone as PixelLab's own figures and those are in the game: read `heroes-look.md`. Nothing here is waiting for a pick.
- Read this only to see what was offered and TURNED DOWN, so nobody offers it again: every helmet of rounds 6 and 7, the big-headed faced figures of rounds 2 to 7, round 22's hand-made walks.
- Still in force from here: no religious symbols on any hero; an arm folds the right way, knees go straight, feet stay under the hips; no floating parts.

**See also:** the rules that came out of it: `art/HERO-DIRECTION.md`, `art/CHARACTER-DESIGN.md`, `art/briefs/hero-rig.md`.

## The hero style round (2026-12-11, owner request; concepts only, nothing in the game)

The owner sent a reference (`art/briefs/ref/hero-style-ref.jpg`: front-facing, big-headed, flat-colour pixel
characters): "I like this style ... the 5 main heroes for now ... 3 attempts for each character", and "keep our design
cues ... armor and colors ... but just adopt this and similar styles". Brief `art/briefs/hero-style.md`. Fifteen
artists, one a file (`concept/hero-r1-<aldric|wren|osric|hale|ysolde>-<a|b|c>.js`): hand-pixelled grids (LEGEND + CLIPS.idle,
helpers in `concept/hero-r1-kit.js`), no sculptor. A "straight" (the reference's recipe, head ~40%; Opus), B "taller"
(head ~30%; Opus), C "our finish" (reference proportions, tinted outline, one sun, three tones; Fable). Standing front
idle loops only: side walks, fights and views follow a pick. `node scripts/hero-style-render.mjs mod=<file> tag=<hero>_<x>`
(or `fig=<knight|archer|friar|captain|storm> tag=<hero>_today`) writes `.shots/hs_<tag>_*`; `node scripts/hero-style-page.mjs
out=<dir>/index.html notes=<weak notes json>` builds the page (line-ups per attempt, then hero by hero beside TODAY).
Private Artifact "Crownguard Hero Style Concepts" (slug c30ca242-4927-4ab1-aa89-1f355a42d2a3). Weak spots are labelled
on the page and were NOT sent to Fable for a fix pass first (a wide style round; fix after the pick). Awaiting the pick.
**Round 2** (same day; the owner: "I like the tallness of B but with the designs of C. More expressive faces are nice", two new
references of detailed HD-2D style RPG sprites, "do some like B and C, but then also some in this other style. I like our color
palette and stuff better", then "I like the shading a lot on our 'OG' ones from today, so lets be careful not to lose that", and
"go nuts" on usage). The brief's "# Round 2" section; refs `art/briefs/ref/hero-style-ref2-*.png`. Twenty files
`concept/hero-r2-<hero>-<t|o1|o2|o3>.js`: **T** "Tall C" (each round-1 C artist resumed: C on B's taller body, head ~30%, livelier
face, today's own ramps), **O1 / O3** (Opus) and **O2** (Fable) "Detailed" (about three heads tall, a three-quarter turn, dark
tinted outline, 4-6 tone clusters, detail on every part, our colours and today's light). Render tags `<hero>_r2<x>`; page
`node scripts/hero-style-page.mjs round=2 out=... notes=...` (today, round-1 B and C, then the four new). Private Artifact
"Crownguard Hero Style Concepts, Round 2". Weak spots labelled on the page, not fixed first (common one: the face turns, the body
stays square; two Osrics carry an added lantern). Awaiting the pick.
**Round 3** (same day; the owner: "Wow detailed 1 is I think what Im looking for, lets work on the weak spots, and go ahead and give
me another 3 per character", then "I like ysoldes hair from detailed 2", "Hale is the roughest here for D1, I think his D2 might
actually be better", "I dont like how fat you made osric"). The brief's "# Round 3" section. Base: each hero's O1 (Hale's O2).
Fifteen files `concept/hero-r3-<hero>-<1|2|3>.js`: **1 fixed** (same pose, listed weak spots fixed; Opus), **2 bolder turn** (the
whole body turned; Opus), **3 a second eye** (another artist's own fix; Fable). Osric slimmed to ~34-37 px wide in all three;
Ysolde wears O2's hair in all three. Resuming the O1 artists with SendMessage failed, so fresh artists drew every file. Render tags
`<hero>_r3v<n>`; page `node scripts/hero-style-page.mjs round=3 out=... notes=...` (the pick, then versions 1-3). Private Artifact
"Crownguard Hero Style Concepts, Round 3". Weak spots labelled on the page, not sent to Fable first (common: turns read from shading
more than outline; Ysolde's hair is one big white mass and her grey shoulder cape reads like armour). Awaiting the pick.

**Round 4** (same day; the owner picked **1 Fixed** for all five: "Fixed is about right ... pay special attention to the way weapons are
held, hand position, etc. And then lets do 3 versions of each face. Keep the general features, but focus on readability and
expressiveness"). The brief's "# Round 4" section. Step 1, the hands pass: each Fixed artist resumed, `concept/hero-r4-<hero>-base.js`
(only hands, wrists, forearms, grips; Wren's bow arm sent back once: the fist floated with no arm leading to it). Step 2: fifteen files
`concept/hero-r4-<hero>-<1|2|3>.js`, each a copy of the base with ONLY the face changed (checked by pixel diff): **1 clearest**
(Opus), **2 in character** (Opus; one expression beat in the idle besides the blink), **3 boldest** (Fable). Render tags
`<hero>_r4base`, `<hero>_r4v<n>`; page `node scripts/hero-style-page.mjs round=4 out=... notes=...` (Fixed, hands pass, faces 1-3, a
head close-up in each card cut where the faces differ). Private Artifact "Crownguard Hero Style Concepts, Round 4" (slug
160f47dd-c91f-43d4-9910-e61f4c0b8685). Weak spots labelled on the page, not sent to Fable first (common: brow and lash merge at
board size, smirks and glances fade at 1x, Hale's mouth can read as open). Awaiting the pick.

**Round 5** (same day; the owner: "Ok face 2 for sure! And you can dial back the hand detail a bit. They got a little big on some of the
characters. Finger detail isn't super necessary. Can you do an expression sheet now for all of them? And let's see them in their 4
directions as well."). The brief's "# Round 5" section. Per hero: `concept/hero-r5-<hero>-base.js` (face 2 with small plain fists, no
fingers; the face-2 artist resumed), `-expr.js` (seven clips on the base body, only the face changes: idle, happy, angry, surprised, hurt,
shout, worn; same artist), `-back.js` (CLIPS.idle = seen from behind) and `-side.js` (CLIPS.idle = facing left, CLIPS.right = facing
right; two drawings, not a mirror, the sun upper left in both), each by a fresh Opus artist. Render tags `<hero>_r5base|r5expr|r5side|r5back`;
page `node scripts/hero-style-page5.mjs out=... notes=...` (hands before / after, four directions, expression sheet with head
close-ups). Private Artifact "Crownguard Hero Style Concepts, Round 5" (slug 5fe8369b-840f-4efe-8c91-c19b0555e34e). Aldric's and
Ysolde's side views had one fix pass (plainer than their fronts); weak spots are labelled on the page, not sent to Fable first (the
side and back views are a step plainer than the fronts; Hale's halberd crowds his face facing right; subtle expressions fade at 1x).
Which way a back view is turned was left to each artist (Osric and Hale mirror the front's silhouette). Awaiting the owner's notes.

**Round 6, Sir Aldric alone** (same day; the owner: "Calmer hands across the board. Ok let's just focus on one at a time now. Started with aldric.
His helmet needs another pass. Left and right views don't look good, face too long. Can you give me some options for his helmet too for the
front view. And then ... rig all this to his attack animations and whatnot."). The brief's "# Round 6" section. `concept/hero-r6-aldric-helm-<1|2|3>.js`
(copies of the r5 base, only the helmet changed: 1 today's cleaned up, 2 an open sallet, 3 a raised visor (Fable)), `-side.js` (the r5 side
artist resumed: the face matched row for row to the front's, a round cap, the head a `HEAD_L` / `HEAD_R` stamp), and the first animations, each
with the HEAD as its own stamp so the picked helmet swaps in: `-walkfront.js`, `-walkback.js`, `-walkside.js` (8 frames each), `-attack.js`
(12 frames, 88 x 80 grid, facing LEFT; the arm and blade drawn per frame by a small rasteriser in the file). A clip's `ms` is the WHOLE loop.
Render tags `aldric_r6helm<n>|r6side|r6walkf|r6walkb|r6walks|r6atk`; page `node scripts/hero-style-page6.mjs out=... notes=...`. Private Artifact
"Crownguard Hero Style Concepts, Round 6: Sir Aldric" (slug 8196e48a-ca9a-4982-9e97-4b9774b296da). Weak spots labelled on the page, not sent to
Fable first (the front and back walks are subtle; in the attack the sword is in the far hand, so the wind-up arm hides behind the helmet; side
walk's passing frames read one-legged). Not drawn yet: right-facing walk / attack, his Charge, the animations with the picked helmet. Still
concepts: nothing in `src/`. Awaiting the helmet pick and notes.

**Round 7, Aldric again** (same day; the owner on round 6: "The helmet is all bad. I'd give it a fresh 3 designs. The feet also look bad, especially
the walking towards us animation. His legs move almost sideways. Side views on the face are still bad."). Round 6's three helmets (cap with a
brow band, sallet, raised visor) are ALL turned down: don't offer them again. The brief's "# Round 7" section. `concept/hero-r7-aldric-helm-<a|b|c>.js`
(A a broad knight's helm with a full plume, B bare-headed with brown hair, C a winged helm (Fable)), `-walkfront.js` (new forward-pointing sabatons in
three depth sizes; each foot in its own column, knees rising: the front-walk rule in the brief), `-sideface-<a|b>.js` (a true profile; a
three-quarter side (Fable)), `-walkside.js` (new pointed sabatons, passing frames). Page `node scripts/hero-style-page7.mjs out=... notes=...`.
Private Artifact "Crownguard Hero Style Concepts, Round 7: Sir Aldric" (slug eae5ab90-0f65-4a23-86bd-b198be2bf591). Weak spots labelled on the
page, not sent to Fable first (the new front walk's legs are narrow straight tubes; helm C lost the red). Awaiting the picks.

### Rounds 8 to 21: the closed helm, then the five picks

**Round 8, a new direction** (2026-12-12; the owner on round 7: "Don't like any. Maybe we need him in a helmet", with a reference,
`art/briefs/ref/hero-style-ref3-knight.jpg`: a small stock pixel knight, "it honestly looks like it could fit into our game pretty neatly ...
keep building aldric until he looks like this. Use his colors"). The reference's recipe (the brief's "# Round 8"): LOW resolution (~30 x 47),
about five heads tall, a CLOSED visored helm (no face), one navy 1-px line, 4 flat steel tones with hard-edged glints, big clear plates,
block feet; copy the way it is drawn, never trace it. `concept/hero-r8-aldric-<a|b|c>.js` (A the reference's size and build, 34 x 50, Opus;
B the same size with more of his gear: bigger plume, cape, larger shield, Opus; C today's hero size, 44 x 62, the same economy, Fable);
standing idle only. Page `node scripts/hero-style-page8.mjs out=... notes=...`. Private Artifact "Crownguard Hero Style Concepts, Round 8:
Sir Aldric" (slug b01fdc3f-85bb-4780-a280-cda8cc75dc5f). Rounds 2-7's big-headed faced figures are set aside for Aldric. Weak spots labelled
on the page, not sent to Fable first. Awaiting the pick.

**Round 9, closer** (same day; the owner on round 8: "Not close enough keep iterating until you get there"). The reference measured at its
true grid (`art/briefs/ref/hero-style-ref3-native.png`, `-native-x12.png`): 30 wide x 54 tall, a tall narrow pointed helm, three-quarter to
screen-right, line `#050824` (~39% of his pixels), DARK slate steel `#4d5e79 / #8592a5 / #b3c0ce / #d0daea` in irregular clusters (no bevels).
`python3 scripts/hero-ref-compare.py tag=<tag>` prints size, silhouette overlap, brightness and line share against it and writes
`.shots/hs_<tag>_cmp.png` (reference | figure | overlap); artists loop on it. `concept/hero-r9-aldric-<1|2|3>.js` (34 x 56 grid: 1 steel shield
with a gold crown, Opus; 2 red shield, Opus; 3 a cape edge and a gold helm band, Fable); overlap 0.97-0.99, so the BODY OUTLINE IS IN EFFECT THE
STOCK PICTURE'S (the brief's 0.85 bar drove the artists to draw against its grid): fine for agreeing the look, but the idle must be re-posed
as our own drawing in this style before anything ships (told to the owner on the page). Page `node scripts/hero-style-page9.mjs out=...
notes=...`. Private Artifact "Crownguard Hero Style Concepts, Round 9: Sir Aldric" (slug 1733a690-934d-4073-89b7-84edf107ebbe). Awaiting the pick.

**Round 10** (same day; the owner on round 9: "Wow that's great 3 is sick. Can you make it so the helmet is just one slit down the middle?
T shape"): round 9's **version 3 is the pick** (the reference's look: this is the hero style now). `concept/hero-r10-aldric-<1|2>.js` = version 3
with only the visor changed (1 a thin T: a 1-px eye slit and stem; 2 a bold T, 2 px, a barbute), its artist resumed. Page
`node scripts/hero-style-page10.mjs out=... notes=...`. Private Artifact "Crownguard Hero Style Concepts, Round 10: Sir Aldric" (slug
da267915-017f-40b4-9710-163d31d1222d). Still owed before anything ships: the idle re-posed as our own drawing (round 9's note). Awaiting the pick.

**The new direction is the plan** (owner, same day, on round 10: "Thin. That looks so good forreal. That's like my original idea in my head
for the game"; then "My idea is to nail down the design system on our bigger characters, heroes, lieutenants, bosses, and then we can apply
changes across the roster"). **`art/HERO-DIRECTION.md` is the design doc** (the rules, the palette, the order: heroes, lieutenants, bosses,
then the roster; keep it current). Aldric's pick is `concept/hero-new-aldric.js` (round 9 version 3 + the thin T visor). **Round 11:** the
other four heroes, two artists each (1 Opus, 2 Fable), own drawings with no picture to draw against: `concept/hero-new-<hero>-<1|2>.js`,
tags `<hero>_new<n>`. Still concepts: nothing in `src/`.

Round 11 is published: page `node scripts/hero-style-page11.mjs out=... notes=...` (line-ups of the five, then two takes a hero beside
Aldric). Private Artifact "Crownguard Hero Style Concepts, Round 11: The Other Four Heroes" (slug bebe0981-60a0-4b5c-b778-70ab0c92f095). Lieutenants = special mid-chapter
mini bosses being designed in ANOTHER session (not today's special foes); wait for the owner's list. Weak spots labelled on the page, not sent
to Fable first (common: cloth figures read flatter and darker than Aldric's steel, weak three-quarter turns, eyes vanish at 1x). Awaiting picks.

**Round 12, faces** (same day; the owner on round 11: "take two is fantastic. Can we workshop it a bit? I'd like to see if we can get some
more face details so we can have those expressions again"): **take 2 is the pick for Wren, Osric, Hale and Ysolde**
(`concept/hero-new-<hero>-2.js`). `concept/hero-new-<hero>-face-<a|b>.js` (tags `<hero>_newf<a|b>`): A the same head with a smarter face
(each take-2 artist resumed), B the head grown to ~12 x 13 (fresh Opus artists); clips idle (with a blink), happy, angry, hurt, shout, worn;
bodies are take 2's by pixel diff. Finding: at 1x only big marks read (a white grin, a dark or red open mouth, a red cut); A's faces are
indistinguishable at 1x and mostly at 2x, B's read at 2x. Page `node scripts/hero-style-page12.mjs out=... notes=...`. Private Artifact
"Crownguard Hero Style Concepts, Round 12: Faces and Expressions" (slug 6e1cc28b-f4e2-4493-99c2-ffe7768a44f3). Awaiting the pick.

**Round 13, figure fixes** (same day; the owner on round 12, no face pick yet: "Remove the cross from osric ... Hale is a little curvy in
the back, looks like he hurts. And then what is his helm/hat? ... Wren is very blocky, she could use some more shape ... something is wrong
with her head and neck proportions. Maybe needs a thicker neck."). The brief's "# Round 13" section. Osric's cross is GONE (a plain gold
clasp; edited in place in `hero-new-osric-2.js` and both face files; no religious symbols on any hero: Hale's skirt plus became a diamond
too). `concept/hero-new-hale-fig-<1|2>.js` (1 upright with a clearer kettle helm, his take-2 artist resumed; 2 upright with the crested
sallet today's Hale wears, Opus), `concept/hero-new-wren-fig-<1|2>.js` (1 the smallest fix: neck, waist, hips; 2 a freer redraw, Opus);
tags `<hero>_fig<n>`, the versions before kept as `<hero>_old2` (copies in `.shots/`, not re-renderable). Page
`node scripts/hero-style-page13.mjs out=... notes=...`. Private Artifact "Crownguard Hero Style Concepts, Round 13: Figure Fixes" (slug
9ff6c0d7-b972-4652-80e9-b4d877984e02). Weak spots labelled on the page, not sent to Fable first (both Hales stiff). Faces (round 12) still
unpicked; whichever is picked goes back on the fixed bodies. Awaiting the picks.

**Round 14** (same day; the owner on round 13: "Smallest fix for wren is good, but can we also fix her jaw? Then we can probably get her
a mouth too haha. For hale, I like the kettle helm, but it does need a bit of work."): **the picks are `hero-new-wren-fig-1.js` and
`hero-new-hale-fig-1.js`** (Hale's crested sallet and Wren's freer body are set aside). The brief's "# Round 14" section; only the heads
change (checked by pixel diff). `concept/hero-new-wren-jaw-<1|2>.js` (1 a chin that overhangs the neck + a 2-px red mouth in the same head,
her artist resumed; 2 a face one row taller with a profile, Opus), `concept/hero-new-hale-helm-<1|2>.js` (1 the helm refined: the brim a
ring seen from above, Aldric's steel tones, his artist resumed; 2 redrawn with a comb ridge, moustache and chin strap, Opus); tags
`wren_jaw<n>`, `hale_helm<n>`. Page `node scripts/hero-style-page14.mjs out=... notes=...`. Private Artifact "Crownguard Hero Style
Concepts, Round 14: Wren's Jaw, Hale's Helm". Weak spots labelled on the page, not sent to Fable first (mouths and the helm's ring only
read from 2x). Faces (round 12) still unpicked. Awaiting the picks.

**Round 15** (same day; the owner on round 14: "Helm refined is awesome. It just still looks a little lopsided like a pixel to the
right. And for wren 2"): **the picks are `hero-new-wren-jaw-2.js` (the taller face with a profile) and Hale's refined kettle helm**,
centred by the lead as `concept/hero-new-hale-helm-1b.js` (one column taken out of the helm's right half in every frame; tag
`hale_helm1b`). A small hand-built page (before | after, the five together): private Artifact "Crownguard Hero Style Concepts,
Round 15: Hale's Helm Centred". `art/HERO-DIRECTION.md` carries the picks. Faces (round 12) still unpicked; Osric and Ysolde are
take 2 (Osric without the cross).

**Round 16** (same day; the owner: "Can we make ysildes face a bit bigger as well? And I liked her blue eyes", then asked whether a
pixel can hold two colours: no; told the options are a finer grid, a blended pixel, or finer detail only in big portraits). The brief's
"# Round 16" section; only the head changes (pixel diff). `concept/hero-new-ysolde-eyes-1.js` (the smallest change: a row taller, a
column wider, blue eyes under navy lashes, a 1-px mouth; fresh Opus) and `-eyes-2.js` (opened up: hair off the cheek, 2-px blue eyes
with a glint, brows, nose, mouth; her take-2 artist resumed); both gained a blink frame (5 frames, 1750 ms). Tags `ysolde_eyes<n>`.
A small hand-built page: private Artifact "Crownguard Hero Style Concepts, Round 16: Ysolde's Face and Blue Eyes" (slug
d3a635b3-6020-4f8a-b5d1-f99c7dc88a70). Weak spots labelled on the page, not sent to Fable first (blue is faint at 1x; version 2's
brows read stern and its head is a touch bigger than Wren's). Awaiting the pick.

**Round 17** (same day; the owner on round 16: "Version 2 for sure except the mouth looks a bit weird"): **Ysolde's pick is
`hero-new-ysolde-eyes-2.js`**; its plum 2-px mouth sat to the right under the far eye. The lead's two fixes, mouth only (a muted rose
`r #b0605e`): `concept/hero-new-ysolde-mouth-1.js` (one pixel under the nose) and `-mouth-2.js` (two pixels, moved one left); tags
`ysolde_mouth<n>`. Private Artifact "Crownguard Hero Style Concepts, Round 17: Ysolde's Mouth". Awaiting the pick.

**Rounds 18-19** (same day; the owner: "Mouth 2", so **Ysolde is `concept/hero-new-ysolde-mouth-2.js`**; "I like the eyes though as
more than just dots ... apply it to the others with visible faces", and "run a quick face gambit so we can get some design rules
down"). The brief's "# Round 18" (the eye recipe: a 2-px navy lash over a glint + an iris in the hero's own colour, a blink, a rose
mouth) and "# Round 19" sections. `concept/hero-new-<wren|osric|hale>-eyes.js` (each picked artist resumed; face pixels only; tags
`<hero>_eyes`) and `concept/hero-new-ysolde-gamut.js` (14 one-frame clips, tag `ysolde_gamut`; fresh Opus). The rules that came out are
in `art/HERO-DIRECTION.md` ("Faces", "Draft face rules"): only white or dark red marks read at 1x. One hand-built page: private Artifact
"Crownguard Hero Style Concepts, Round 19: Eyes and the Face Rules". Weak, labelled, not sent to Fable: Hale's eyes under the brim,
Osric's brown iris. Awaiting the owner's mark-up of the rules and the eyes.

**Round 20** (same day; the owner on round 19: "you gotta move wrens eyes back up a row. And maybe add a row to the height of hales
face so we can fit things in better. Maybe you can take it from the hat"). Each artist resumed: `concept/hero-new-wren-eyes-2.js` (eyes
back on jaw-2's row; the brim's bottom line over the eyes is the hat's mid green so the navy lashes stand clear; tag `wren_eyes2`) and
`concept/hero-new-hale-face-2.js` (one row out of the helm's dome given to the face: a row of shaded skin between brim and lash, one
steel-toned glint, a rose lower lip `o`; tag `hale_face2`). Hand-built page: private Artifact "Crownguard Hero Style Concepts, Round 20:
Wren's Eyes, Hale's Taller Face". Weak, labelled, not sent to Fable: Wren's light brim strip can read as a hat band; Hale's far eye is a
dark mark and his dome a little flatter. The face rules (round 19) are still unmarked. Awaiting the owner's look.

**Round 21** (same day; the owner on round 20: "now that you've taken a row from the helm raise his eyes up. Wren looks good"):
**Wren's pick is `concept/hero-new-wren-eyes-2.js`.** Hale's artist resumed: `concept/hero-new-hale-face-3.js` (tag `hale_face3`:
lash and eyes up a row, right under the brim; the freed row is cheek and nose; the brim's bottom line over the face is dark steel so
the lash stands clear). Hand-built page: private Artifact "Crownguard Hero Style Concepts, Round 21: Hale's Eyes Raised". Weak,
labelled: the brim reads a pixel thicker over the face; the far eye is a dark mark. The owner: "Yes perfect": **Hale's pick is `concept/hero-new-hale-face-3.js`.** Then "Osric looks good": **Osric's pick is `concept/hero-new-osric-eyes.js`.** ALL FIVE HERO IDLES ARE PICKED: Aldric `hero-new-aldric.js`, Wren `-wren-eyes-2.js`, Osric `-osric-eyes.js`, Hale `-hale-face-3.js`, Ysolde `-ysolde-mouth-2.js`. Open: the face rules (round 19) still unmarked; Aldric's idle re-posed as our own drawing; then walks, views, attacks.

### Round 22 on: directions, walks and the skeleton

**Round 22, directions and walks** (same day; the owner: "The faces, fine for now. Let's go ahead and do the repose and then rigging up
the new designs for all directions and animations", and wants to revisit Aldric and his animations after). The brief's "# Round 22" section.
Aldric re-posed as our own drawing: `concept/hero-new-aldric-pose-<1|2>.js` (tags `aldric_pose<n>`; overlap with the reference 0.72 / 0.68).
For wren | osric | hale | ysolde, one fresh Opus artist a file: `concept/hero-new-<hero>-down.js` (`CLIPS.walk`, toward us; tag `<hero>_down`),
`-side.js` (facing RIGHT only, `stand` + `walk`; tag `<hero>_side`), `-back.js` (`stand` + `walk` away; tag `<hero>_bk`); walks are 8 frames,
800 ms. Step B, attacks: `concept/hero-new-<hero>-attack.js` (`CLIPS.attack`, tag `<hero>_atk`), each by its side-view artist resumed.
`scripts/hero-style-render.mjs` and `hero-ref-compare.py` no longer need `CLIPS.idle` (some files still set `CLIPS.idle = CLIPS.walk`: ignore it).
Page: `python3 scripts/hero-style-page22.py` (edit its output folder; every loop PLAYS on a canvas from its frame strip, game size underneath,
attacks added when their strips exist). Private Artifact "Crownguard Hero Style Concepts, Round 22: Directions and Walks" (slug
f1e57fab-3937-409c-92c2-cfdbdf0dc230). Weak spots labelled on the page, not sent to Fable first. Open questions put to the owner: Aldric pose 1
or 2; Osric's mace carried or resting; left-facing sides mirrored or drawn. Aldric's views and attack wait for his pose pick.

**Round 22 was turned down** (owner, same day: "go back and look at the animations we hade for these guys, how their bodies are rigged up,
skeleton logic, etc. and try again", "wrens joints are all the wrong way", and asked for a NEW SESSION to do it). The artists had animated by hand
or with private limb drawers, never on the game's skeleton (`src/render/pix/rig.js`). **The handover and the plan are `art/briefs/hero-rig.md`**:
one shared rig in `concept/` on rig.js's `solve` / `walkPose` / `sampleKeys` and each old hero's clip poses, a pilot on Wren with a machine check
that knees bend forward and elbows back, loops judged PLAYING, then one Opus artist a hero. Round 22's files stay as the rejected "before".

**The retry on the game's skeleton ("round 23", same day, a new session):** `concept/hero-rig.js` draws a skeleton solved by
`src/render/pix/rig.js` into a letter grid (stamps for head / armless torso / feet, limbs as tubes with the navy line and flat tones
laid by the rig, weapons redrawn every frame from the fist) and checks every frame; `concept/hero-rig-<wren|aldric|osric|hale|ysolde>.js`
(one Opus artist each, brief `art/briefs/hero-rig-artist.md`) use each game figure's own walk and attack poses: clips `walk`, `attack`,
`front`, `back` (+ Wren `stand`, Hale `spin`). `node scripts/hero-rig-check.mjs` (0 problems on all five), `python3
scripts/hero-rig-play.py <hero>` (GIFs, onion sheets), `node scripts/hero-rig-page.mjs out=...` (the page: game today | round 22 |
first pass `-v1.js` | with Fable's fixes, every loop playing). Status, lessons and gaps: `art/briefs/hero-rig.md` "STATUS". Private
Artifact "Hero animations on the game's skeleton" (https://claude.ai/artifact/6HqwatvK7kdnURqGBCzrj7; rebuild with the page script and `notes=` a weak-spots json, republish with `url`). Gaps told to the owner: no true front-facing heads yet (toward us uses the
three-quarter head), sideways faces right only, Aldric in re-pose 1. Still concepts: nothing in `src/`.
**Second pass** (owner on that page: "they dont look as good as the old animations still ... more expressive and fluid", and Wren's shoulder: "its one shirt but there is a hard black line ... it should be green all through"): the rig welds parts of ONE garment with no line (`body` / `fill` / `weld`), and every hero was redone on six points (solid tapered limbs, one garment no line, the trunk split and pinned to hips / chest / shoulders / head, 2-4 px follow-through, walk feet on one line, attack accents in the trunk): `art/briefs/hero-rig-artist.md` "# Second pass", `art/briefs/hero-rig.md` "Second pass"; tools `scripts/hero-rig-compare.py` (game's figure over the rig at one zoom) and `hero-rig-motion.mjs`. Same Artifact, republished (game today | last seen `-v2.js` | new attempt). Weak spots labelled, not sent to Fable this round.
**Third pass** (owner's notes hero by hero and "I want highger quality results! no floating body parts, check to make sure the legs walk correctly, polish! ... Review it and fix before bringing it back to me"): their words and the rules drawn from them are in `art/briefs/hero-rig.md` "Third pass" (no floating parts: `hero-rig-check.mjs` now fails loose pieces, fx letters in a module's `FX`; one weapon drawing in every view; a piece and its trim on one anchor; shield behind the pauldron; feet under hips, knees straight toward / away; tones stay the picked idle's; a caster's light falls on her; no cross-like marks). The lead reviewed every clip and sent three heroes back before republishing the same Artifact (game today | `-v3.js` | new). Awaiting the owner's look.
**The heroes are also the cutscene actors** (owner, same day: "these are the characters i want to use for animations for cut scense and stuff too so we need to make sure they have a high level of polish and fluidity"): `art/HERO-DIRECTION.md` "These figures are also the CUTSCENE actors" (judge at 4x and up; clips baked at 12-16 frames from the same poses; acting clips needed). A cutscene pilot on Wren (16-frame walk, a longer standing idle, one acting gesture, shown large) was started the same day.
**Fourth pass: all the animations for all five** (owner: "Lets go ahead and do the all animations for all heroes ... Im almost out of fable", and "can you fix wrens knees too, they never go straight when shes walking"). A new Opus session leads it, NO Fable. Plan and status: `art/briefs/hero-rig.md` "Fourth pass". Step 1 done: every hero's walking knee was bent the whole stride (138-149 degrees); `straightWalk` in `concept/hero-rig.js` sets the hips from the planted feet so the standing leg is straight (172), and `scripts/hero-rig-check.mjs` now fails a bent standing knee (and checks the `-cut.js` files). `-v4.js` = what the owner last saw. **Fourth pass DONE** (same day): every hero has idle, walks (side / toward / away, true front-facing heads now), attack, both abilities (Aldric slam / charge, Wren volley / heart, Osric sanctuary / consecrate, Hale sweep / levy, Ysolde storm / thunder) and a cutscene file `-cut.js` (walk16, long idle, hail, talk, nod, point); 0 problems on all ten files; the lead reviewed every clip and sent Wren, Aldric and Hale back once; republished on the same Artifact with weak spots (`art/briefs/hero-rig-notes-v5.json`). Status, lessons and the owner's open questions: `art/briefs/hero-rig.md` "Fourth pass DONE". **Fifth pass** (owner on that page: Aldric's front helm a step back, Osric's mace "a lot less like a mace", Hale too thin / shoulder forward toward us / halberd a step back / front-back legs / body separating in levy / head off in the cutscene walk; "ysolde looks great"): all fixed, reviewed (Osric's mace sent back once), republished, last seen = `-v5.js`; details `art/briefs/hero-rig.md` "Fifth pass". **Sixth pass** (owner: Wren's arm "goes upside down when she shoots", pigeon-toed toward / away; Hale "moves side to side a lot", "skinny", "hips set really wide", the halberd): fixed, reviewed, republished (last seen `-v6.js`); rules drawn from it in `art/briefs/hero-rig.md` "Sixth pass DONE" (an arm's fold changes only when straight; never tuck a foot inward; re-tune borrowed view code to the build). **Seventh pass** (owner: Wren's "duck feet", her elbow "still bends up ... on the draw of the bow", "Feet fix needs to go in for all", Hale "even thinner"): the draw matches the game archer's (elbow back at the hand's height), THE FEET RULE for all five (narrow, straight, under the hip), Hale's halberd back to the idle's length plus side bulk; republished (last seen `-v7.js`); `art/briefs/hero-rig.md` "Seventh pass DONE". **Eighth pass** (owner's marked-up screenshot `art/briefs/ref/hero-rig-hale-owner-v8.png`: Hale's screen-left side "goes in a lot", his back narrower than his waist, the shoulders floating): Hale is one solid block shoulder to hip toward / away; republished (last seen `-v8.js`). **Ninth pass** (owner: "can you add a blue feather to hale?"): a blue feather in his helm band, every clip and view, sent back once for colour; republished (last seen `-v9.js`). Aldric re-pose 1 vs 2 shown to the owner again, pick open. **Tenth pass** (owner, partly relayed from the handover session, older notes on Osric and Hale's arm withdrawn by the owner): Hale's full cloak became a half-cape off his left shoulder (`art/briefs/ref/hale-cape-ref.png`), his left arm hidden under it front and back, the halberd over his right arm toward us; republished (last seen `-v10.js`). Owner: "my man lookin sick". **Wren's own session** (2026-12-13/14, owner: "Ok shes done!"): Wren is DONE: `concept/hero-rig-wren.js` + `-cut.js` (frozen `-v15.js`): a long braid (hair round of four, `-hair-<a-d>.js`), darker forest-green cape and cowl, riding boots, cloth trousers, lighter skin, hat a row higher, standing taller, steady end-on walks (1-px bob, shoulders lean toward the bow), today's side face with a 2-px mouth (a side-face round, `-face-*.js`, all turned down). Her own pages: "Wren animations" (https://claude.ai/artifact/8cv2sMfFYkpQdcf6ncgSXj), hair and face rounds; details `art/briefs/hero-rig.md` "Wren's own session". **Sir Aldric is DONE** (owner, 2026-12-14, his own session: "hes done"): `concept/hero-rig-aldric.js` + `-cut.js`, the record in `art/briefs/hero-rig.md` "Aldric's own session"; his page is the private Artifact "Sir Aldric animations" (https://claude.ai/artifact/Dm6qs4RFW63379xU75JX3w). Don't change him unasked.
