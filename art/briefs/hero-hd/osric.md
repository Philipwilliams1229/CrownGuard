# Brother Osric at 3x (brief for one Opus artist; read `art/briefs/hero-hd/README.md` first: it is part of this brief)

You own `src/render/pix/hero-hd/osric.js` only. Board figure: `src/render/pix/fig-friar.js`.

**Who he is** (`art/STORY.md`): the battle chaplain of the old wars, who marched with the young king. An old
soldier under the habit: big, weathered, kind, and not to be pushed. He argues with Ysolde about gods and magic.
Slot 2 of the lineup, at Aldric's right hand (our left of centre).

## Approved choices that must stand

- **Look A** (the owner's pick): a plain brown habit to the ground, a rope belt with its knotted end hanging, a
  **tonsure** (bare crown, a ring of grey-brown hair), sandalled feet, the **gold-headed mace** with a short
  flanged head. No armour, no mail, no hood up, clean-shaven (the board face has no beard).
- **No religious symbol of any kind** (no cross, no star): his faith shows as gold and light only.

## Materials (copy these lines from fig-friar.js, hex for hex)

```js
const HABIT = mat("#86502f"), ROPE = mat("#e4dcc4"), CREAM = mat("#e4e0d4");
const SKIN = mat("#e8b48a"), HAIR = mat("#86705c"), GOLD = mat("#e8c860", { contrast: 1.15 }), WOOD = mat("#6a4424", { contrast: 1.15 });
const IRON = mat("#9aa2b0", { contrast: 1.2 }), EYE = flat("#2a1c2c"), LIP = flat("#b86a5a");
```
(`BRASS`, `WINDOW`, `HOLY` are for his effects: not needed.) New, his alone: `IRIS = flat("#5a4a3a")`
(grey-brown) and the beads `BEAD = mat("#7e2434", { contrast: 1.2 })` (the crown army's dark red: he was their
chaplain). Where each goes: HABIT the whole robe and sleeves; CREAM a line of undershirt at the collar; ROPE the
belt and the mace's grip wrap; GOLD the mace's head and pommel; IRON its collar and top spike; WOOD the haft and
the sandal straps. The mouth is a SKIN-dark line as on Aldric's round 2 face (LIP is too pink for him).

## Facing and stance

Faces our RIGHT (README, "If you face our RIGHT"), nearly square to us, like Aldric beside him. Feet apart under
the hem, weight even: a man who has stood through sermons and sieges. He is the lineup's widest and tallest
body; Aldric's plume still tops him.

## Measured anchors (board final px x about 3.2; feet at 0,0; y up is negative)

- Head: middle `H = [3, -151]`, a big round skull about rx 20, ry 21: **top of the bare crown -172** (the
  board gives 175; trimmed so Aldric's plume, 181, stays the lineup's peak). Chin -131; a thick neck to -127.
- Tonsure: the crown is SKIN; the hair is a band from the near temple round the back of the head at ear level
  (about y -158..-146 on the near side, 6-7 px deep), a sliver showing on the far side. The near ear shows.
- Shoulders `SN = [-21, -120]`, `SF = [20, -121]`.
- The habit, one robe: shoulders x -22..22 at y -127, chest -27..27 at -107, the belt line -24..24 at -83, the
  hem -32..34 at y -4 with a shallow scallop over each foot. Two long fold lines from the belt to the hem, one
  lit ridge between; `floor: 1` is NOT needed (it is a mid brown) but give the hem a `shade()` band.
  CREAM collar line x -12..13 at y -127.
- Rope belt at y -83 (two rows, a twist every 4 px); the knotted end hangs from (11, -82) to (12, -54), a knot
  and a short tassel.
- Sleeves: WIDE: radius about 11.5 at the shoulder to 9 at the wrist, one `limb()` each; the cuff's mouth is a
  `HOLE` ellipse with the bare wrist and fist coming out of it (so the hand reads as part of the arm).
- Feet: bare toes in sandals at x -9 and 11, each about 22 long and 11 tall, SKIN with two WOOD strap lines.
- The mace, about **92 px** (board x 3.25 = 88): WOOD haft r 3.7; a ROPE wrap 12 px long where the fist
  holds it; a GOLD ball pommel r 4.2; the head a GOLD ball rx 7.6, ry 8.3 on a short IRON collar, two short
  GOLD flanges a side (to 9.5 px out), a 5 px IRON spike on top. **Battered:** one flange dented (a notch),
  two one-tone cuts on the head, the rope a little frayed (one loose pixel).

## The face (README rules; his: broad, lived-in, the oldest of the four after Hale)

A man in his fifties. Against Aldric's `FACE_POLY[1]`: wider (about 28), the jaw corner low and wide, a heavy
square chin, the face 40 tall under the bare crown; a neck almost as wide as the jaw. Cheek shade starts LOW
(a full face), plus one shade pixel each side of the nose running down toward the mouth's corners (not joined to
them). Brows heavy: two full rows, a pixel longer than Aldric's, grey-brown. The nose a little broken: its lit
column steps one pixel sideways halfway down. Eyes grey-brown, with one shade pixel at each outer corner.
**The scar:** an old cut through the NEAR brow and down onto the cheekbone: a one-pixel diagonal 6-7 px long, a
tone UP (old scars are pale), the brow's pixels broken where it crosses. It must read at zoom 6 and stay
quiet at 1x. The mouth: a 6 px SKIN-dark line set into the flat.

## The story touch (one clear item): his prayer beads

A string of dark red `BEAD` beads (each 2 x 2 px with one lit pixel, a 1 px gap), ending in a plain IRON token
(a small disc: an old campaign token, NOT a symbol) and a short tassel. Where they are is the takes' business
below; in both they must read as beads at 1x: a dotted dark-red line against the brown. The scar and the
battered mace are wear, not the item.

## The two takes (they differ in what the hands do, and in the man you meet)

- **`o1` "The Shepherd"**: the chaplain. The mace rests on his NEAR shoulder, head up behind the shoulder
  (head centre about (-30, -140), clear of the face by 6 px), the near fist low on the haft at about (-20, -84).
  The far hand is raised before his chest, palm toward us, the beads wound twice round it and hanging 14 px
  below it. Brows level and open, the mouth's corners a pixel up, crow's feet: warm.
- **`o2` "The Old Soldier"**: the veteran. Both hands on the mace held slanting across his body at the
  waist: the near fist at the grip about (-14, -86), the far hand under the haft just below the head at about
  (16, -104), the head up by the far shoulder at about (28, -118) (below the jaw, never across the face). The
  beads hang looped from the rope belt at the near hip, 16 px long. Brows drawn down a pixel at the nose, the
  mouth shorter (5 px) and set, the scar at its clearest: you would not pick a fight with this priest.

## His to get wrong

- A brown sack: the habit needs its big forms: the chest's barrel over the belt, the belly's slight swell,
  the sleeves as their own parts shading the robe, the hem's shade on the feet.
- The bald crown as a shiny ball: light it as the sculptor does a ball but keep ONE highlight, up and to the
  left; the hair band and the ear break it up.
- A monk-doll face: he is a soldier. The scar, the broken nose and the heavy brows carry it. No beard.
- The mace's head merging with his head in `o1`, or sitting in front of the face in `o2`.
- Hands lost in the sleeves (README, "A broken arm").

Report as README "Before you report", plus the measured tops for both takes.
