# The Gryphon Knight's wings: a concept round (2026-11-29, owner request)

The owner, reviewing the gryphon's new front / back views: the "wings on the gryphon ... need a redo ...
even for the side view. Let's get some more feathers and stuff in there, more detail. Wanna draft some
ideas". This round DRAFTS IDEAS for the SIDE view. Nothing goes into the game yet.

## What is there today (read it whole first)

`src/render/pix/fig-gryphon.js`: the war-gryphon (eagle head, lion body, Iron knight with a lance). Its
wings are `wing()` (one function, called twice: the far wing in shade at z 1, the near wing from z 3.6 at
its root to 9.2 at its tip) driven by `KEYS` / `shape(wp)`: four key shapes of the wing (0 high, 1 driving
down, 2 low, 3 swept back and rising) blended by a spline. `walk` / `idle` IS the wingbeat (8 frames,
560 ms); `attack` (14 frames, 900 ms) rears on a raised wing and strikes on the downstroke. Variant
`loose` = no rider. Wing, tail and plume lag a beat (`lag1`, `lag2`).

What is weak about today's wing (the lead's read of `.shots/gw_today_sheet.png`):
- It reads as ONE flat brown paddle: one fill, a darker band, a few tone lines. No feather rows, no
  layering, no separate primaries at the tip, so at game size it is a brown blob.
- The steel leading edge is a grey capsule, which reads as an extra arm (worse in the front / back views,
  where the wing goes edge-on and leaves only the grey stick).
- On the downbeat (frames 3-5) the near wing almost vanishes behind the body and legs; the beat reads
  as "wing there / wing gone" rather than a stroke.
- The silhouette is small for a flier this heavy.

## The ask

Draw ONE option of feathered wings on the REAL gryphon, a file of your own:

- **A, layered eagle wing** (Opus): a real bird's wing read in rows: the leading edge (marginal coverts,
  pale-ish, small scale-like feathers), the covert rows (a tone each, overlapping like shingles), the
  secondaries (long, squared, a band along the trailing edge), the primaries (the longest, darkest,
  separate at the tip). Each row its own tone of the brown, a one-pixel tinted line between rows where it
  helps. No armour on the wing at all (the plate stays on the body).
- **B, barded war-wing** (Opus): A's feathers, plus steel barding on the wrist and the leading edge only:
  overlapping lames that follow the bone and a cop at the wrist, drawn as PLATE ON A WING (sitting on the
  feathers, feathers showing either side), never as a separate grey limb. Brass rivets to match the
  peytral. It must still read as feathers first, armour second.
- **C, bold fingered wing** (Fable): a bolder, bigger silhouette (an eagle's / vulture's "fingered"
  primaries: 5-7 long separate feathers at the tip with clear gaps of sky between them) that SPREAD on
  the downstroke and CLOSE / fold on the upstroke, so the beat reads in the silhouette alone. Feather
  rows inside as A, simpler if need be.

For every option:
- The full wingbeat (`walk`, every frame) AND the `attack` strike must look right. Both wings: the far
  one in shade behind, the near one in front. Fix the vanishing near wing on the downbeat (it should
  sweep down past the belly, partly in front of the legs, or at least show its leading edge and tips).
- The motion should feel like a heavy bird: the downstroke strong and spread, the upstroke folded and
  feathers trailing (the tips a beat late is already in `wing()`: keep that idea).
- Keep the beast, the rider, the lance and the colours (`WING` #7a5a3c, `WINGD` #4e3828, `MANE`, `CREAM`
  are there to use; add tones with `mat()` if you need them, within the same browns, plus a cream /
  pale-brown for undersides if it helps). One sun, upper left. The one-pixel tinted outline (outline C).
- Size: the owner has ruled the gryphon stays at a soldier's scale (it was turned down once for being
  too big). The wings may span up to about 15% more than today; the figure's height must stay within
  about 80 art px. Grow `BOX` if you need room (say so in your report).
- It must read at GAME SIZE (1 art px = about one screen pixel, the figure ~110 x 70): feather rows
  have to show as rows there, not noise. Check the 1x strip, not only the zoom.
- Later the same wing will be redrawn for the front and back views (`src/render/pix/fig-gryphon-views.js`,
  where today the wing goes edge-on into a thin stick). Design something that can work seen from the
  front / back too (a thickness at the leading edge, primaries that fan). A rough front / back is a
  BONUS only if you have budget left: copy that file to `concept/gryphon-wings-<x>-views.js` and change
  only its wing (it imports `CLIPS` from fig-gryphon.js: point it at your concept file instead).

## Files and tools

- **Your file:** copy `src/render/pix/fig-gryphon.js` to `concept/gryphon-wings-<x>.js` (x = a, b or c),
  change its three imports to `../src/render/pix/pix.js`, `../src/render/pix/bowlayers.js`,
  `../src/render/pix/rig.js`, update the header comment to say what this option is, then redraw the
  wings (`wing()`, `KEYS`, anything the wings need). Keep the rest of the figure as it is. You own ONLY
  your file(s). Never edit anything under `src/` (another session is wiring the gryphon's views right
  now; `fig-gryphon.js`, `fig-gryphon-views.js` and `pixrigs.js` are off limits).
- **Look at it:** `node scripts/gryphon-wings-render.mjs mod=concept/gryphon-wings-<x>.js tag=<x>` writes
  `.shots/gw_<x>_sheet.png` (every frame of walk, attack and the riderless walk at zoom 4) and the raw
  1x strips the page plays (`gw_<x>_walk.png`, `_attack.png`, `_loose.png`). `frames=0,2,4,6` and
  `zoom=` narrow the sheet; add `views=concept/gryphon-wings-<x>-views.js` for the bonus views. TODAY is
  `mod=src/render/pix/fig-gryphon.js tag=today` (already rendered: `.shots/gw_today_sheet.png`).
  Big PNGs: shrink before reading them (`sips -Z 1600 <in> --out <scratchpad>/x.png`). Scratch files
  go in your own scratchpad subfolder, never the repo.
- `node --check concept/gryphon-wings-<x>.js` after every scripted edit.
- No browser needed. No git at all. Stay inside this repo (never search outside it).
- Budget: about 50 tool calls. At most two or three look-fix passes.

## Before you report

Look at every frame of walk, attack and loose, at zoom AND at 1x. Then report, briefly: what you drew
(two or three sentences in plain words the owner can read: this goes on the page), the BOX if changed,
the files, and any weak spot named plainly ("WEAK: ..."), never shrugged off.

## Added mid-round: the knight's legs (owner, 2026-11-29)

"We gotta fix the knight's legs flopping up and down too." In the wingbeat the Iron knight's legs read as
bobbing up and down against the beast as it flaps. A rider's legs stay SEATED: thigh along the saddle, shin
down the gryphon's flank to the stirrup, moving only with the body (a little give at the knee at most), never
with the wings. Fix it in your option's file (`rider()`, and whatever else makes it read as flapping: the
lead suspects the near wing's root and covert rows passing over the leg on the downbeat, and the beast's
own near foreleg bobbing right under the boot; find the real cause on a zoomed crop of walk frames 0-7,
e.g. `crop=30,28,34,30 zoom=10`). Say in your report what caused it and what you changed.

## Round 2: narrowing on A fixed (owner, 2026-11-30)

The owner picked **A fixed** (`concept/gryphon-wings-a-fix.js`) and asked: "make that last two shades a little
less dark. And right now the wing is behind the man. It should be in front! Maybe don't have it flap so high, or we
can reposition man."

Three variations, each a copy of `gryphon-wings-a-fix.js` (leave that file untouched), all sharing:
- **Lighter darks:** the two darkest tones of the wing (the dark flight-feather band and the darkest primaries /
  trailing-edge band) a step lighter, still clearly darker than the mid coverts so the three bands keep reading.
  Same values in all three files.
- **The near wing IN FRONT of the knight** in every frame (over his leg, surcoat, arm and torso where they overlap),
  still behind the lance and the eagle's head if those cross it. The far wing stays behind everything.

Then one dial each:
- `concept/gryphon-wings-r2-1.js`, **lower flap:** the raised keys don't climb as high, so the raised near wing
  covers less of him (aim: his helmet and face always clear, his shoulders mostly). The downstroke unchanged.
- `concept/gryphon-wings-r2-2.js`, **knight moved back:** the flap as in A fixed; the knight (and saddle cloth, seat)
  sits further back toward the haunch, so the raised wing rises mostly in front of him. Keep him on the saddle and the
  lance clear of the eagle's head.
- `concept/gryphon-wings-r2-3.js`, **a bit of both:** half the lowering and half the move.

Render tags `r2a`, `r2b`, `r2c`. Keep the seated legs. Report per file: what moved and by how much, and WEAK spots.

## Round 2, the head (owner, 2026-11-30)

"Can you also make the gryphon's face a little more eagle like? I'm thinking Buckbeak from Harry Potter." Read
that as: a REAL eagle's head, not a cartoon bird. Do NOT copy that film creature's own look (its grey
colouring, its particular design); take only what any real eagle has. Today's head (`HEAD`, a 19 x 13 stamp
grid with `CRY` / `BLINKH` swaps, near the top of the file; stamped in `draw()` with the steel brow plate and
spike) reads as a round cream chick with a big yellow beak. A real eagle:
- a FLAT head with a heavy, overhanging brow ridge, so the eye sits deep in shadow under it and looks fierce;
- a long, deep beak with a hard hooked tip, the yellow cere at its base, a clear gape line running back
  under the eye; the beak is a smaller share of the head than today's;
- feathers that sweep BACK from the face into a ruff / hackles at the nape (a few ragged tips breaking the
  outline), the head joining the neck through them, not as a ball on a stalk;
- a gold-orange eye with a dark pupil; the cream may warm toward tawny at the nape.
Keep the steel brow plate and its spike (it is an armoured war-gryphon), fitted to the new brow. Same size
class as today (it may grow a couple of pixels longer); the blink and the cry (open beak) frames too.

Files: `concept/gryphon-head-1.js` and `concept/gryphon-head-2.js`, each a copy of `concept/gryphon-wings-a-fix.js`
changing ONLY the head (`HEAD`, `CRY`, `BLINKH`, `HLEG`, the stamp and brow-plate lines, the neck's top if needed),
so the chosen head drops into the chosen wing file later. Two takes: 1 a faithful real eagle (golden eagle
proportions); 2 a bolder, fiercer take (heavier brow, more ragged hackles). Render tags `h1`, `h2`, plus a zoomed
head crop of walk frames 0 and 4 and attack 7 (`crop=` on the renderer). Check it reads at 1x.

## Round 3: combining the picks (owner, 2026-11-30)

The owner on round 2: "I like the movement of lower flap, placement of knight as is, but the look of the wing you
show in wing 2 knight moved back. Eagle head is dope. First one, real golden eagle."

The lead built the base: `concept/gryphon-wings-r3-base.js` = wing variation 1 (`LOWER = 1`, `BACK = 0`: the lower
flap, the knight where he sits today) + head take 1 (the golden eagle, transplanted from `gryphon-head-1.js`).
Leave the base untouched; each variation is a copy of it.

What "the look of wing 2" means: in variation 2 the raised wing STANDS UP broad and open, its feather rows (pale
edge, coverts, wing-bar, dark flight feathers) showing as a wide fan above the back; in variation 1 the raised
wing is laid back and foreshortened, a long splay of fingers pointing behind him ("a fan swept back"). Keep wing
1's beat (timing, the downstroke, how low it flaps: his helmet and face clear in EVERY frame) and get wing 2's
broad, upright, open wing. Two readings, one artist each:
- `concept/gryphon-wings-r3-1.js` (tag `r3a`), **wing 2's shape, flapped lower:** the raised keys take A fixed's
  raised SHAPES (upright, broad, open) scaled / tilted about the shoulder so they top out lower: the wrist below
  his shoulders, the primaries rising behind his head, not past it toward the back.
- `concept/gryphon-wings-r3-2.js` (tag `r3b`), **wing 1's beat, wing 2's fullness:** wing 1's keys and positions as
  they are, but the raised wing drawn broad: fuller chord, the covert rows and wing-bar showing as wide bands,
  the primaries shorter and more upright, so its silhouette reads like wing 2's rather than a backward splay.
Both: near wing in front of the knight; lighter darks kept; seated legs kept; the head untouched; BOX may grow.

**Handover from the round-2 wing artist** (read before starting): the file's dials `LOWER` / `BACK` blend the
raised keys; the near wing sits in front of the rider past ~4.5-8 px from its root, the lance was lifted a layer so
it draws over his fist and the wing; wing pixels inside the eagle head's box stay behind the head; the tips' lag
(`TIP_LAG` 0.2) and the trailing-edge lag blend 0.35 were lowered on purpose (a full lag cancelled the drawn level
keys at wp 1.5 / 2.5); the chord guard keeps a minimum wing depth; A fixed's raised wing rises up AND back from a
shoulder in front of the seat, which is why it swallowed a seated rider in variation 2. Report as before, with the
frames where his face is closest to being covered.
- **Added (owner, same day): "make sure the down stroke of the wing covers the guy's leg."** On the downstroke frames
  the near wing passes IN FRONT of the knight's leg and boot (today it stays behind them), as it already does over
  his body on the upstroke. Both files.

## Round 4: Version 2, as a simple bounce (owner, 2026-11-30)

The owner picked **Version 2** (`concept/gryphon-wings-r3-2.js`): "definitely version 2 ... is a great look". But the
folded upstroke frame (the wing crumpled on the flank as it comes back up) "looks weird. It should really be a simple
bounce loop animation. Up, hit ceiling, down, hit floor. Bounce between."

So the wingbeat becomes a PING-PONG: the wing goes from its top pose down through the level pose to its bottom pose,
then back UP THROUGH THE SAME POSES in reverse (no separate folded / swept-back upstroke). Top = the broad raised
wing of Version 2; bottom = the downstroke over his leg. Ease in at the top and bottom (a short hold where it "hits
the ceiling / the floor"), fastest through the middle. The body's bob and the tail follow the same bounce. Same 8
frames and 560 ms; the attack keeps its own keys but its upswing should also retrace rather than fold. File
`concept/gryphon-wings-r4.js` (a copy of r3-2.js), tag `r4`. Everything else (look, head, leg cover, face clear) as
Version 2.

## Round 5: the legs in flight (owner, 2026-11-30)

Round 4 is in the game (`src/render/pix/fig-gryphon.js`). The owner, with a reference painting of a flying
hippogriff (not in the repo; the lead's scratchpad `legs-ref.webp`, path given in your prompt): "can you also make
his legs look like this while flying". Copy the POSE only, never that painting's creature or style:
- **Forelegs (the eagle's):** reaching FORWARD and DOWN from the breast, long and open: feathered thigh, then the
  scaly golden shank angled forward-down, the talons spread wide and curved like grabbing hooks, the far leg a
  little behind and higher than the near one. Today they are tucked short under the breast.
- **Hind legs (the lion's):** hanging DOWN and slightly back under the haunch, knees bent, the lower legs dangling
  loose (paws hanging, not stretched straight back), the far one offset from the near one. Today they trail
  straight back almost level.
- The legs move a little with the bounce (they lift a touch as the body drops and hang as it rises), never
  flapping. The attack's rake (talons thrown forward on the strike) stays.
- Keep everything else exactly: the wings, the bounce, the head, the knight, the near wing over his leg on the
  downstroke. The near wing passes in front of the near foreleg on the downstroke, as now. BOX may grow downward.
Files: copies of `src/render/pix/fig-gryphon.js` with imports changed to `../src/render/pix/...`; never edit src/.
Version 1 `concept/gryphon-legs-1.js` (tag `lg1`), **held pose:** the reference pose held through the beat with a
small give. Version 2 `concept/gryphon-legs-2.js` (tag `lg2`), **legs in motion:** the same pose, but the forelegs
reach further and the talons open on the downstroke and curl closed and tuck slightly on the up, and the hind
legs swing gently with the body, like a real flier's legs. One artist each, in parallel.
- **Added (owner, same day): "Add some hooves on those back legs. They look nubby. No change on the length though."**
  The hind legs end in HOOVES instead of lion paws: a dark horn hoof (a slate / near-black brown with a lit front
  edge and a flat sole), a short pastern above it angled forward, and a fringe of feathering / a fetlock tuft at the
  back of the joint so the lower leg reads as a slim shank ending in a hoof, not a knot. Leg LENGTH stays as it is
  now (hip to sole). Both files, both hind legs (the far one a tone darker). The tail's tuft stays.
- **Correction (owner, same day): "these look too grabby human. Look at that picture again. The forearm goes practically
  in line parallel with the body, then the long foot with sharp talons at the end."** Redo the FORELEGS in both files:
  - the upper foreleg (the feathered part, dark-feathered "trousers") leaves the breast and runs FORWARD nearly LEVEL,
    parallel to the body's line (at most ~15 degrees below it), about as long as the old thigh plus knee;
  - at its end a joint, then a LONG scaly golden foot hanging DOWN, nearly vertical (a little forward at most), longer
    than the upper part;
  - at the bottom the talons: long, sharp, curving down and BACK under the foot like hooks (the toes point down-back,
    not forward), the back toe a short spur. Closed or open, they read as a bird's foot, never a reaching hand.
  - the far foreleg the same, a step behind and a little higher, darker. Version 2's open/close is the talons
    curling tighter or looser, not the foot reaching forward. The attack's rake keeps the strike (the feet swing
    forward and the talons open on the hit) but returns to this pose.
  The hind legs and hooves stay as they are.
