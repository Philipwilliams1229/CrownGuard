# Ysolde at 3x (brief for one Opus artist; read `art/briefs/hero-hd/README.md` first: it is part of this brief)

You own `src/render/pix/hero-hd/ysolde.js` only. Board figure: `src/render/pix/fig-storm.js`.

**Who she is** (`art/STORY.md`): a prodigy, head of the college of magic in the capital and a trusted adviser of
the old king; she exposed the necromancers. Young for her office, exact, sure of herself; she argues with
Osric about gods and the arcane. Slot 5 of the lineup, the far RIGHT.

## Approved choices that must stand

- **Look A** (the owner's pick): the **indigo robe** to the ground with **silver trim**, **long white hair**,
  the **grey mantle** over the shoulders, the **staff** whose silver claw holds a **pale-blue crystal**. No hat,
  no hood, no armour. White hair, a YOUNG face (it is the storm's mark, not age).

## Materials (copy these lines from fig-storm.js, hex for hex)

```js
const ROBE = mat("#3c3a7e"), SILVER = mat("#c8d0e4", { contrast: 1.15 }), SKIN = mat("#ecd0b4"), HAIR = mat("#dfe4f2", { contrast: 1.25 }), HAIR_D = mat("#aeb4cc");
const CAPE = mat("#6a7082"), WOOD = mat("#5e4a38", { contrast: 1.15 }), EYE = flat("#2a1c2c"), LIP = flat("#c07a76"), BOOT = mat("#2c2a40");
const CRYS = flat("#bfe6ff", { emis: true, line: "#6aa8d8" }), CRYS_C = flat("#ffffff", { emis: true, line: "#bfe6ff" }), SPARK = flat("#e8f8ff", { emis: true, line: "#7cc4f0" });
```
New, hers alone: `IRIS = flat("#5a8fc0")` (storm blue); the book `BOOK = mat("#7a2e36", { contrast: 1.15 })`
(oxblood leather) with pages `mat("#e4e0d4")` (the friar's cream hex). Where each goes: ROBE the robe and bell
sleeves; SILVER the hem's two lines, the collar, the line down the robe's front, the cuffs, the mantle's edge
and clasp, the staff's collars and claw, the book's corners and clasp; CAPE the mantle; HAIR the lit hair,
HAIR_D its shaded masses and strands; BOOT the toes under the hem; SPARK only in take `y2`.

## Facing and stance

Faces our **LEFT**, in across the lineup (README, "If you face our LEFT": read it twice, the light does not
mirror). Turned a touch more than Hale: she is the right end. Upright, still, chin level: the slimmest
silhouette of the five. The NEAR side is screen RIGHT: the staff stands there, grounded, the lineup's outer
edge; her hair falls down her back, showing along her right side. The sun is full on her face.

## Measured anchors (board final px x 3.25; feet at 0,0; y up is negative; x already mirrored)

- Head: middle `H = [-3, -139]`; skull about rx 16.5, ry 17.5, the hair adding 2-3 px over it: **hair top
  -158**; chin -121; a slim neck to -117.
- Hair: parted off-centre; one long lock falls in front of the FAR shoulder (screen left, lit) to about y -100;
  the mass goes back over the near shoulder and down her back to a tapering end at about (22, -74), HAIR above,
  HAIR_D below and behind. Four or five strand lines in all. White hair must keep its darks or it is a blob.
- Shoulders: near `SN = [15, -111]`, far `SF = [-14, -112]` (the narrowest of the five). The mantle covers
  them: about x -23..22 from y -123 to a soft point on the chest at (-2, -97), a silver line along its edge, a
  round silver clasp at the throat.
- The robe, one column: chest half-width 20 at y -100, 18 at the hips (-75), flaring to the hem x -28..28 at
  y -4. Silver: two hem lines (y about -7 and -18), the collar at -119, a line down the front from the clasp to
  the hem set 4 px toward screen left (her front). Three long fold lines from hip to hem, one lit ridge;
  `floor: 1` (a dark cloth). A thin belt is NOT on the board: do not add one in `y1` (see `y2` for the strap).
- Sleeves: bells: one `limb()` each, radius about 8.5 at the shoulder widening to 10 at the mouth, a silver
  cuff line near the mouth, the mouth a `HOLE` ellipse with the bare wrist and hand coming out of it. Far arm
  `bias: -1`.
- Boots: BOOT toes at x -11 and 9 under the hem, each about 16 long.
- The staff: grounded at about x 38, about **180 px** (a liberty like Aldric's sword: the board carries a
  shorter one off the ground; the crystal stands 22 px over her head as it does there, x 3.25). WOOD shaft
  r 3.4 with a lit and a shaded side, a SILVER butt cap, a SILVER collar at about y -148; the claw: two SILVER
  prongs flaring from the collar to 10 px either side at -164 and curling in to 6 px at -177; the crystal a
  CRYS ellipse about rx 8, ry 10 centred at -167 with a CRYS_C core (3 x 3, up and to the left) and two facet
  lines. **Top of the claw -180.** Light it: `finish(px, [{ x: 38, y: -167, r: 46, col: "#8ad8ff", k: 0.35 }])`
  (the kit's `finish` takes lights): a faint blue on the near sleeve, hair and cheek edge, no more.

## The face (README rules, left-facing; hers: young, fine, composed)

A woman of about thirty at most. Against Aldric's `FACE_POLY[3]` (mirrored): an oval, the jaw corner soft, a
narrow chin (not pointed like Wren's heart shape: longer and smoother), about 23 wide and 34 tall. High
cheekbones: the lit cheekbone patch is small and high; the cheek shade starts LOW and stays thin: no hollows,
no lines. Brows thin and pale (`HAIR_D`, one and a half rows), arched HIGH with a clear row of skin between
brow and lash: the composed, slightly raised look. Eyes storm blue, the near one 5 wide with two iris pixels.
The mouth: a 4-5 px `LIP` line set into the flat, level. The white hair frames the face: its inner edge needs
a HAIR_D line where it meets the skin, or face and hair run together.

## The story touch (one clear item): the college's book

A closed book bound in oxblood `BOOK` leather, about 22 x 28 px, three or four pixel rows of cream page-edge
showing on one side, SILVER corners and a SILVER clasp. Red-brown against indigo: it must read as a book at 1x
in both takes. Nothing else new (the mantle's clasp is trim, not a second item; no sigil stamped on the cover
unless it stays a plain silver lozenge).

## The two takes (they differ in what the free hand does, and in which Ysolde you meet)

- **`y1` "Head of the College"**: the scholar. The staff grounded upright in the NEAR hand (fist about
  (38, -92)). The FAR arm cradles the book against her side, spine down in the crook of the elbow, at about
  (-20, -84), the far hand curled over its top edge. Chin level, the cool level gaze, the mouth straight: she
  has read your thesis and has notes.
- **`y2` "Stormcaller"**: the mage. The staff as before. The FAR hand is raised before her, open, palm up, at
  about (-26, -104), a small crackle of lightning standing in it: four or five short `SPARK` lines and a
  2 x 2 `CRYS_C` knot (add a second, smaller light there: r 26, k 0.3). The book hangs closed at her far hip
  from a thin silver-buckled strap over the near shoulder (the strap is a tone line on the robe, not a belt).
  The hair's end and the mantle's point lift a few pixels toward the charge; chin a touch up, the brows a pixel
  lower at the nose, one corner of the mouth a pixel up: she is enjoying this.

## Hers to get wrong

- A tube with a head: the robe needs the mantle's overhang and shadow, the sleeves as their own parts, the
  folds, the hem's two silver lines following the hem's curve.
- White on white on pale: hair, silver, crystal and pale skin all sit near the top of the value range. Keep
  the HAIR_D masses, shade the silver, and let the indigo and grey do the contrast.
- An old woman (lines, hollows) or a child (a round ball face): neither. Smooth planes, a long oval.
- The crystal's glow washing the figure out: it is a faint blue edge light. Emissive pixels only on the
  crystal and, in `y2`, the spark.
- The staff as a thin line or leaning: it is straight, vertical, its butt on y 0, the fist drawn over it.
- The face shaded as if she faced right (README).

Report as README "Before you report", plus the measured tops for both takes.
