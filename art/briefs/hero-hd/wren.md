# Wren at 3x (brief for one Opus artist; read `art/briefs/hero-hd/README.md` first: it is part of this brief)

You own `src/render/pix/hero-hd/wren.js` only. Board figure: `src/render/pix/fig-archer.js`.

**Who she is** (`art/STORY.md`): the old king's huntsman's daughter; her father died saving the king on a hunt.
A loner huntress, the youngest of the guard, watchful, spare with words. Slot 1 of the lineup, the far LEFT.

## Approved choices that must stand

- The peaked **hunting cap with the red-tipped feather. NO HOOD** (two hoods were rejected by the owner).
- Auburn hair swept across the brow, a ponytail tied with gold. Green mantle and cloak, the quiver on her back,
  the longbow in the FAR hand (the string hand is the near one). No armour, no mail.

## Materials (copy these lines from fig-archer.js, hex for hex)

```js
const RANGER = mat("#3d7448"), TUNIC = mat("#5a8c44"), CLOAK = mat("#335a30"), SKIN = mat("#eccaa4"), HAIR = mat("#b5623a");
const LEG_C = mat("#6a4c34"), BOOT = mat("#4a3224"), LEATHER = mat("#7a5232"), BOW = mat("#6a4424", { contrast: 1.15 }), GOLD = mat("#d8b34a");
const SHIRT = mat("#d8cdb0"), STEEL = mat("#c4cad6", { contrast: 1.2 }), EYE = flat("#2a1c2c"), LIP = flat("#b86a5a"), STRING = flat("#f2ead4", { line: "#6a5a48" });
const FLETCH = mat("#e8dcc0"), FLETCH_R = mat("#b03440");
```
New, hers alone: `IRIS = flat("#4e6b3a")` (green-hazel); the horn `HORN = mat("#efe6cf", { contrast: 1.2 })`
with a cord in the old king's blue `mat(KING_HEX, { contrast: 1.1 })` (Aldric's sash colour).
Where each goes: RANGER the mantle and the cap; TUNIC the tunic and sleeves; CLOAK the cloak down her back;
SHIRT the forearm's cuff; LEATHER the bracer, belt, quiver and strap; LEG_C breeches; BOOT boots; GOLD the
mantle's pin, belt buckle, quiver rim and hair tie; STEEL arrowheads only.

## Facing and stance

Faces our RIGHT (README, "If you face our RIGHT"), turned a touch more than Aldric: she is the lineup's left
end, looking in across it. Weight on the far leg, the near foot a half step out toward us. Ponytail, feather,
cloak and quiver all trail to screen LEFT (the lineup's outer edge); the bow stands on her far side (screen right).

## Measured anchors (board final px x 3.25; feet at 0,0; y up is negative)

- Head: middle `H = [3, -136]`; skull with hair about rx 17, ry 18: **hair top -154**; chin -118; neck to -114.
- Cap: crown from x -14..22, y -150 up to **-162**; the brim a long wedge from x -15 to a POINT at about
  (33, -144), `bias: -1`, `cast: 2`; the point must break the silhouette past her forehead (board: 3 px past).
  The brim's lower edge stays 2 px above the brows so the eyes read. Feather: root (-3, -155), through
  (-16, -168), tip (-25, -172), cream `FLETCH` with the last third `FLETCH_R`, a quill line: **top -174**.
- Ponytail: from (-15, -139) out to (-27, -129), down to a point at (-31, -108); the gold tie at (-17, -136).
- Shoulders `SN = [-17, -108]`, `SF = [16, -109]` (narrower than Aldric's 20). The mantle covers both: about
  x -24..23 from y -119 down to a point on the chest at (2, -92), the gold pin at (2, -100).
- Tunic: chest half-width 19, waist 16; belt y -86..-80 (LEATHER, gold buckle a little to our right); the
  skirt's hem at **-59** (mid-thigh), a small front notch. The quiver strap crosses near shoulder to far hip.
- Legs: hips `[-6, -70]`, `[6, -70]`; knees `[-8, -38]`, `[9, -39]`; ankles `[-9, -8]`, `[11, -10]`; one tube
  each, radii about `[8.3, 7, 6.3]` in LEG_C; BOOT from y -24 down with a turned cuff, feet about 20 long.
- Arms: radii `[7.2, 6.8, 6.1]`: TUNIC sleeve, the forearm SHIRT, the LEATHER bracer over its middle; bare hands.
- Cloak: from the shoulders down her back to a ragged hem at y -36..-43, showing at screen left of the body
  and between the legs, `floor: 1`.
- Quiver: behind the near shoulder, from (-10, -101) up to its mouth at (-23, -137), r 7, a gold rim; three
  cream fletchings stand out of it to about -152 (clear of the feather: the two must not merge).
- The bow: a liberty like Aldric's sword: about **118 px** tip to tip (the board's would be 95) so it can
  stand. BOW wood, a LEATHER grip, the STRING a one-pixel `unlit` line. Limbs taper 3.4 -> 1.6 with recurved tips.

## The face (README rules; hers: young, lean, watchful)

A woman in her early twenties. Against Aldric's `FACE_POLY[1]`: the jaw corner 2 px higher and 2 px in, the
chin narrow and a little pointed (a heart shape), the face about 23 wide. Cheek shade starts LOW and is thin (a
young face). Brows thin (one and a half rows: a 2-row brow only over the inner half), fairly straight, set low
over the eyes: the watchful look comes from them, not from a frown. Eyes green-hazel, the near one 5 wide. A
few hair strands cross the brow under the cap. The mouth: a 4-5 px `LIP` line set into the flat, small. Optional
and only if it reads at 1x: three one-tone freckle pixels on the near cheekbone.

## The story touch (one clear item): her father's hunting horn

At her NEAR hip (screen left), hung from the belt on a cord of the old king's blue: a curved horn about 22 px
long, pale `HORN` with its darker underside, a gold rim at the bell and a gold mouthpiece, the bell's mouth a
`HOLE`. It hangs clear of the near arm in both takes and must read as a horn at 1x (the curve and the pale
colour carry it). Nothing else new.

## The two takes (they differ in how she carries the bow, and in her look)

- **`w1` "The Watcher"**: at rest. The bow stands upright on her far side, its lower tip on the ground by the
  far foot, the far fist on its grip at about (32, -70), upper tip about -122; the string faces her. The near
  hand hangs easy, thumb hooked in the belt just behind the horn. Head level, eyes ahead, mouth straight: calm
  and wary.
- **`w2` "Arrow Nocked"**: ready. The bow held low and slanting across her front in the far hand (grip about
  (22, -74), upper limb up and to our right, lower limb down past the near knee), an arrow on the string
  pointing at the ground to our right, the near hand's two fingers on the string at the hip (the near forearm
  crosses the waist: keep it apart from the tunic by its shadow). Chin a little down, eyes up under the brim,
  one corner of the mouth a pixel up: the hunter who has seen you first.

## Hers to get wrong

- The cap sitting like a helmet or a hood: it is small, soft, perched; the auburn hair shows under it all round.
- The brim's shadow swallowing the eyes; the feather merging with the quiver's fletchings.
- The bow as a thin stick: it is a longbow, 3-4 px thick at the grip, with its own lit and shaded side.
- A blank doll face: the low straight brows and the small set mouth are the character.

Report as README "Before you report", plus the measured tops for both takes.
