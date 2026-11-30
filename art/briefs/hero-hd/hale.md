# Captain Hale at 3x (brief for one Opus artist; read `art/briefs/hero-hd/README.md` first: it is part of this brief)

You own `src/render/pix/hero-hd/hale.js` only. Board figure: `src/render/pix/fig-captain.js`.

**Who he is** (`art/STORY.md`): captain of the guard at the king's castle gate for years and years; a commoner,
a man of the people whom the king knew by name; Aldric's old rival (the noble knight and the commoner captain:
friendly rivalry, deep respect). Slot 4 of the lineup, at Aldric's left hand (our right of centre). The owner
gave Aldric a CLOSED helm partly "to differentiate between [Captain] Hale too": so Hale is the OPEN,
weathered face beside the faceless knight.

## Approved choices that must stand

- **Look C without the banner:** NO banner or pennant on the halberd (the owner's words). The red tassel stays.
- The crested **sallet** with the tall red horsehair crest, the **grey moustache**, steel plate with **spiked
  pauldrons** over a **navy tabard** and cloak, the **halberd** (crescent axe blade, back hook, top spike).
- No chainmail texture. The board's head has a grey coif round the jaw (`MAIL`): keep its COLOUR as a smooth
  padded collar round the jaw and neck (a plain shape, a seam, no `mailTex`), with the gold gorget line under it.

## Materials (copy these lines from fig-captain.js, hex for hex)

```js
const STEEL = mat("#98a2b6", { contrast: 1.05 }), STEEL_D = mat("#7a8296", { contrast: 1.05 }), MAIL = mat("#6c7488", { contrast: 1.05 }), GOLD = mat("#e0b84a", { contrast: 1.15 });
const NAVY = mat("#2e4a7a"), NAVY_D = mat("#24365c"), RED = mat("#c8383a"), RED_D = mat("#8a2630"), SKIN = mat("#e2b08a"), HAIR = mat("#b0aca4");
const LEATHER = mat("#5a3c28"), WOOD = mat("#7a5232", { contrast: 1.1 }), EYE = flat("#2a1c2c");
```
His STEEL is the board captain's softer one (contrast 1.05), not Aldric's 1.18 (`mat()` keys on hex AND options,
so they are two materials): keep the board's. A guardsman's plate is a little duller than the king's knight's.
New, his alone: `IRIS = flat("#4a6078")` (blue-grey); the keys `KEY = mat("#3a3c44", { contrast: 1.25 })` (old
black iron) on a ring of `mat("#b88a3a")` (brass, the board friar's hex).
Where each goes: STEEL the sallet, breastplate, near forearm, knee cops, the halberd's blade and spike, the near
pauldron; STEEL_D the upper arms, the whole far arm, far pauldron, greaves, gauntlets, the halberd's socket and
butt cap; NAVY the tabard; NAVY_D the thighs and the cloak; GOLD the brow band, gorget line, belt buckle, the
line down the tabard's skirt, a lip under the near pauldron, a band on the vambrace; RED / RED_D crest and tassel.

## Facing and stance

Faces our **LEFT**, toward Aldric (README, "If you face our LEFT": read it twice, the light does not mirror).
Turned only a little. Feet apart, toes to our left, planted like a man who has stood a gate for twenty years.
The NEAR side is screen RIGHT: the big two-spiked pauldron and the halberd are there; the crest streams back to
our RIGHT. The sun falls full on his face: use it, this is the lineup's most open face.

## Measured anchors (board final px x about 3.4; feet at 0,0; y up is negative; x already mirrored)

- Head: middle `H = [-3, -136]`. The sallet: a dome about rx 20, ry 17 with its **top at -154**, a short tail
  flaring over the nape (screen right), the gold brow band about y -140..-136 riding LOW (the brows sit just
  under it), cheeks open. Give it Aldric's plate craft: a plate line over the dome, a low comb, rivets on the
  band, a one-pixel gold line on the face opening. Chin -117; the padded collar to -112; gorget line -112.
- The crest: RED, rooted along the comb, its top at **-168**, streaming back and down to a ragged end at about
  (30, -144), RED_D strand lines, one lit ridge. Tall horsehair, not a feather: straight-ish, heavy.
- Shoulders: near `SN = [19, -108]`, far `SF = [-18, -109]`. Near pauldron about rx 13.5, ry 11 with TWO spikes
  (about 24 and 19 px tall, 8 px wide at the base, leaning a little outward) and a gold lip; far pauldron
  (STEEL_D) rx 10.5, ry 9.5 with ONE spike (20 px). Every spike stays 4 px clear of the face, the crest and the
  halberd.
- Breastplate over the tabard: chest half-width 17 at the collar to 21 at y -100, down to the belt; one lit
  line down its sunward side and one dark line down the other (the board's two lines), a keel seam, 4 rivets.
  Belt y -82..-76 (LEATHER, gold buckle left of centre). The tabard's skirt: NAVY to a hem at **-57**, split at
  the front, the gold line down its middle, three fold lines; `floor: 1` on NAVY_D parts.
- Legs: hips `[6, -67]` near, `[-6, -67]` far; knees `[9, -37]`, `[-10, -38]`; ankles `[10, -8]`, `[-12, -10]`.
  Thighs NAVY_D r 9, greaves STEEL_D r 7.5 -> 6.5 with a shin ridge, knee cops STEEL r 7.5, LEATHER shoes about
  20 long (no sabatons: he is a guardsman, not a knight). The far leg `bias: -1`.
- Arms: one `limb()` each, radii about `[7.8, 7.4, 6.4]`: STEEL_D upper arm, an elbow cop, the near forearm
  STEEL with a gold band near the wrist; gauntlet fists STEEL_D (use `fist`).
- Cloak: NAVY_D down his back to a hem at y -22..-28, showing at screen right of the body and between the legs.
- The halberd: one straight line, about **188 px** butt to tip when grounded (tip no higher than -188: the BOX
  ends at -192). WOOD shaft r 3.6, a STEEL_D butt cap and socket, the top spike about 28 px, the crescent blade
  about 30 tall and 26 out (a liberty: the board's x 1.25, so it reads), built of flat planes with fixed
  normals and a lit edge line, the back hook about 16 px, the RED / RED_D tassel 22 px long under the head.

## The face (README rules, left-facing; his: weathered, open, the commoner captain)

A man in his fifties, out in all weathers. Against Aldric's `FACE_POLY[1]` (mirrored): broad cheekbones, the jaw
square but with a rounded chin (softer than Osric's block), about 25 wide; only about 22 px of face shows under
the low band. The cheek shade starts HIGH on the near side (a leaner, lined face) and there are crow's feet:
two shade pixels at the outer corner of each eye. Brows grey (`HAIR`), bushy: two full rows, just under the
band, a pixel of the band's cast shadow over them. Eyes blue-grey, the lash line dark brown. **The moustache:**
grey, two rows, about 9 px wide, drooping one pixel past each corner of the mouth, its lower row a tone down;
the mouth is only a 3 px dark line under it, set into the flat (no lip). A day's weather on the skin, not dirt.

## The story touch (one clear item): the keys of the castle gate

A brass ring about 9 px across hung from the belt at his FAR hip (screen left, the side toward Aldric), with
three big `KEY` iron keys, each about 14 px long (a 2 px shank, a round bow, a two-tooth bit), fanned a little.
Black iron against the navy skirt: they must read as keys at 1x. Nothing else new (no badge as well).

## The two takes (they differ in how he holds the gate, and in his look)

- **`h1` "At the Gate"**: at ease. The halberd grounded upright in the NEAR hand at about x 44 (butt on y 0
  by the near foot), the near fist on it at about (44, -88), elbow out a little. The blade is turned OUTWARD
  (to our right), the hook inward, the head's lowest steel above y -150. The far hand rests on the belt, thumb
  hooked by the key ring. A small smile under the moustache (its ends lifted a pixel, the crow's feet deeper),
  brows level: the captain who knows every carter by name.
- **`h2` "None Shall Pass"**: barring the way. The halberd in BOTH hands at port arms, slanting across his
  body: butt down by the far foot at about (-34, -16), the far fist about (-10, -76), the near fist about
  (20, -104), the head up past the near shoulder (about (48, -160)), blade forward (to our left) and above his
  crest's tail. The shaft passes OUTSIDE the near pauldron and never across the face; the keys hang below it,
  still clear. Brows drawn down a pixel at the nose, jaw set, the moustache level: the same man, on duty.

## His to get wrong

- Reading as a second Aldric: he is navy and open-faced, a guardsman's plain plate (fewer plates, no gold
  edges on everything), leather shoes, a commoner's sturdy build.
- The sallet's band or its shadow hiding the eyes; the pauldron spikes or the crest tangling with the halberd's
  head (leave 3 px of air between every pair; look at the silhouette alone).
- The far limbs blown out by the sun, or the face shaded as if he faced right (README).
- `h2`: two arms across the body is where "broken arm" happens. Each arm one tube, both elbows visible, each
  fist on the shaft at the shaft's angle.
- The moustache as a white bar: it has a lit top row and a shaded lower row, and it is grey, not white.

Report as README "Before you report", plus the measured tops for both takes.
