# The hero portraits at 3x: the style kit (2026-11-29, pilot: Sir Aldric)

Read with `art/briefs/hero-portraits.md` (the owner's decisions). Worked example:
`src/render/pix/hero-hd/aldric.js`; shared helpers: `src/render/pix/hero-hd/kit.js`. Lab:
`hero-hd-lab.html` (`?hero=`; add your hero to its `HEROES` table). PENDING the owner's pick of an Aldric
take: nothing here is approved yet.

## What a hero-hd figure is

- A NEW sculpt in the pix sculptor (`pix.js`), about 165 art px to the top of the head (headwear and plumes
  may add to that), drawn straight in art pixels from the feet at (0, 0), y down. No rig, no clips: one
  stance. Bake it in the kit's `BOX` (176 x 204, feet at 92, 192) with `newPix()` / `finish()`: the kit
  fixes the sun at the upper left, whatever the level's time of day, and the outline at "tint" (one pixel).
- Export `TAKES` (id, name, note, the pose's numbers), `draw(px, take)`, `sculpt(id)` (no DOM), `canvas(id)`.
  Takes change the POSE only: arms, weapon, shield, expression. One body, one costume, one drawing.
- **Same materials as the board figure, hex for hex** (`mat()` memoises by hex, so they are the same
  materials). The `fig-*.js` files do not export their palettes: copy the `mat(...)` lines and say so.
- **Proportions are the board figure's, times three** (about 3.8 heads, chunky). Do not slim him or
  lengthen the legs. Measure the board figure (shape numbers x SC x 3) before you place anything. The one
  liberty taken on Aldric: the sword is ~86 px (the board's would be ~70) so it can stand planted.

## The stance

Three-quarter, turned a little to OUR right (the way board figures face). The weapon arm is the NEAR arm
(screen left, in the sun); the far arm and far leg sit a tone down (`bias: -1`), as on the board. Shoulders
about 40 apart, the near pauldron bigger than the far. Feet apart, toes to our right. The features of the
face sit 2-3 px toward the far side of the skull.

## Where the extra pixels go

- **Big forms first, by the sculptor.** Limbs are `limb()` tubes, the chest a barrel with a welded swell,
  heads are balls. Let the sculptor's four tones band them: no dithering, no gradients.
- **Parts, not one body.** Unlike the board figures, give each piece its own `part()` so pieces in front
  drop their 1-2 px shadow (skirt on thighs, pauldron on arm, chin on gorget, sash on plate). Use
  `cast: 2` on big overhangs and `shade()` for a deeper band under a hem.
- **Plate:** an edge is `seam()` / `arcSeam()`: a dark line with the next plate's lit lip beside it.
  `rivet()` = one lit pixel and its shadow. Two or three seams and rivets a plate, no more. Trim is the
  board figure's gold, as thin shapes (collar, a lip under each pauldron, buckle, brow band), never outlines.
- **Mail:** `mailTex()` (rows of two-pixel links, staggered) on real mail only (a coif), not on gauntlets.
- **Cloth:** folds are `toneLine` -1 from the gather to the hem, one or two +1 ridges between; a dark cloth
  takes `floor: 1`. Hems may carry a one-pixel trim line.
- **Blades:** a capsule with `round: 0.8`, a fuller (dark line, lit wall beside it), and the half away from
  the sun pushed a tone down, or the blade reads as a white bar.
- **Emblems** (the shield's crown) are hand-pixelled `stamp` grids on whole pixels with fixed tones.
- **Wear** is small: a couple of one-tone cuts in paint, one nick. Story touches are one clear item in a
  colour the figure does not otherwise wear (Aldric: a sash in the crown's blue `#3a5474`, gold-edged).

## Faces (about 25 px wide, 38 tall inside the headwear)

- **Planes are sculpted, features are hand-pixelled.** Skull = an ellipse, jaw = a narrower ellipse welded
  under it (a round one-ellipse face reads as a child). The sculptor lights it: near cheek lit, far cheek
  in shade. Then `feat()` lays the features as short letter runs; every letter must be in the legend (it
  throws otherwise).
- **Eyes:** a dark-brown lash line (never black), then two rows: white, glint, pupil, iris, white (near
  eye 5 wide, far eye 4 wide and hard against the nose), a one-tone shadow under each. The iris colour is
  the hero's own; whites and glint are the kit's.
- **Brows** carry the expression: two rows (lighter above, darker below), a clear skin row between brow and
  lash on an open face; drawn down to the lash line only for a set, resolute look.
- **Nose:** a lit pixel column with a shadow column on the far side, a wider lit tip, two dark nostril
  pixels under it. **Mouth:** a 5-7 px line in the skin's deepest tone, corners shaped (soft, up, or
  short and set), the lower lip one tone down under it, a shadow under that. Nothing runs straight across
  the whole face. Faces are not mirrored halves.
- Approved choices stand (Aldric clean-shaven; Wren's cap and feather, no hood). Headwear covers the crown
  and near side; the far cheek stays within 2 px of the head's outline.

## Round 2: what the owner's notes on the first Aldric taught (2026-11-29)

The owner on round 1: the Oath's pose is right but with the shield forward; the shield arm "looks like his
arm is broken around the shield"; the face "has something real weird about it. Like Thomas the train
engine ... that bulbous area around the mouth"; "helmet could use some work"; "drop the chainmail".

- **A face is a flat-planed mask, never welded balls.** Round 1's skull + jaw ellipses were each lit as a
  ball, so the jaw came out as a raised, shiny muzzle with the mouth on it. Now (`drawHead` in aldric.js):
  ONE polygon with corners (temple, cheekbone, jaw corner, chin), `round: 0.5`; below the cheekbone line
  every skin pixel's normal is set to face the viewer, so the lower face is one flat mid tone edge to edge;
  the far side plane drops a tone by hand (`PLANES`). The only lit skin is forehead, near temple and
  cheekbone, and the nose's ridge. Nothing low on the face is lighter than its surroundings.
- **The mouth is set INTO that flat:** a 5 px line in the skin's deepest tone, a soft pixel at each corner,
  a 3 px shadow two rows under it. No lit or coloured lower lip, no chin highlight.
- **Face builds differ by the polygon's jaw and chin points, the brows' height, and where the cheek's shade
  starts** (higher = leaner, older), not by new feature drawings.
- **No mail on these figures.** Under an open helm show a little neck in the jaw's shade and a standing
  steel collar with a gold lip. (`mailTex` stays in the kit, unused.)
- **Helmets get plates:** a plate line over the dome (`arcSeam`), a comb, cheek plates or sides as their
  own parts with a seam and rivets, one-pixel gold on the face opening's edge, a boss with the blue stone
  on the band, a gold tube as the plume's seat. No thin plate may end in a point hanging beside the face.
- **A shield held forward is carried on a visible arm:** the far pauldron stays clear above the shield's
  top edge, the ELBOW (with its cop) shows past the shield's outer rim, the forearm is implied behind it.
  Never tuck shoulder, elbow and hand all behind the shield. Look at that arm zoomed and at 1x.
- A story item placed on the chest is hidden by a forward shield (Aldric's sash shows only its knot and
  tails now): put it where the final pose leaves it clear.

## Round 3: Aldric's helm is CLOSED (owner, 2026-11-29)

"Let's drop the face altogether and go for a closed helmet. Will help differentiate between [Captain] Hale
too." Reference: `art/briefs/ref/aldric-helm-ref-*.png` (a Gothic close helmet). `drawCloseHelm` in
aldric.js; round 2's open helms are `OLD2_TAKES`. Aldric shows no skin now. **The other four heroes still
show faces: the round 2 face rules above stand for them.**

- **Plate is flat planes with fixed normals** (`poly(..., { n: [x, y, z] })`), one tone a plane, meeting in
  hard edges; pick each normal for the tone you want (lit 3, mid 2, shaded 1) and add the highlight as a
  one-pixel `fix: 4` line on the plane's sunward edge. Balls and tubes are for domes and limbs only. A
  first try with every near plane at tone 4 read as a white bucket: polished steel needs its darks.
- **The visor** is four facets round the beak's point: near upper lit, near lower mid, far upper mid, far
  lower dark. In three-quarter the point must BREAK THE SILHOUETTE on the far side or there is no beak.
  The visor and bevor taper to the chin so the helm does not sit on a column.
- **The sight** is a flat near-black band (`unlit`), 4-5 px tall, under a brow plate that overhangs it and
  comes down to a point at the keel; a lit lip on the visor's edge under it. It must read dark at 1x.
- **Breaths** are 1 x 2 near-black pixels in two staggered rows that follow the plane's slope; a few,
  closer together, on the far side.
- **The comb** is a ridge three pixels wide over a pointed apex: a two-pixel lit near face (`fix: 4`) and a
  shaded far face (`fix: 1`), mostly its FRONT run from apex to brow (drawn from far back it reads as a roof).
- **Gorget lames** are stacked, each its own part a tone down with a lit lip and rivets on the lower edge;
  the pauldrons hide their flare, so do not rely on it. A round pivot boss at the near temple.
- What carries over to the faced heroes: fixed-normal planes for any hard plate or blade, the lit-lip
  line, dark `unlit` flats for holes and deep gaps, and "the feature must break the silhouette".

### Round 4: the owner picked B (plume and gold); what the polish changed

`drawCloseHelm4` + `drawGorget` (takes `b1`, `b2`; round 3 is `OLD3_TAKES`). These replace three of the
round 3 bullets above:

- **The visor is TWO planes and a keel, not four facets.** Round 3's crease across the visor out to a far
  point at mid-height read side-on, "a duck's bill". Now the point is the TOP of the keel (`beak`), where
  the visor's upper edge runs out past the far outline by 1-5 px; from a `knee` just under it the keel
  runs nearly straight down the front, a little right of centre, to the chin. Near plane broad and lit,
  far plane a narrow shaded strip, a one-pixel highlight on the keel. No crease across.
- **Breaths** sit in three short rows on the near plane, placed FROM the keel (`kx(y)`), so they follow it.
- **Gorget lames are drawn in front of the pauldrons** (z above them, below the shield): each is two
  planes meeting at the keel line, a `fix: 4` lip on top, a `fix: 1 / 0` underside line, three rivets a
  side; the lower one is wider and carries the gold edge. Keep each lame about 5 px tall: taller ones
  swallowed the bevor and read as a bib.

## Looking at it

`hero-hd-lab.html?hero=<key>`: each take at 1x and 3x on dark and on the title vista, and the before /
after sheet beside the board figure. Canvases carry ids (`take-<id>`, `sheet`); `window.__ready` when
painted. Look at the head alone at zoom 8 AND the whole figure at 1x before you report.
