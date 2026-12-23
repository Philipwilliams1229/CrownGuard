# Iron Marches horde, round 2 (2026-12-21): the owner's notes on the first look

Read `artist-brief.md` (tools, checks, helpers `scripts/get.sh`, `scripts/side.py`) and `LESSONS.md` first.
New pictures go in `art/hordes/iron/pass2/<name>.png`. Never overwrite pass1. Ids to `ids-r2-<you>.json`.

## THE ARMY RULE (owner: "it looks like an army, so the red and gold need to be the same throughout all")
The levy (`pass1/levy-A.png`) holds the army's ONE red and ONE gold. Every finished picture is run through
`python3 scripts/army.py <in.png> <out.png> [red] [gold]` (it maps the picture's reds and golds onto the levy's ramps,
keeping the shading; tan cloth is left alone). Save the raw PixelLab picture as `pass2/<name>-raw.png` and the army
version as `pass2/<name>.png`. Look at both: if the script misses a red/gold part (or hits something it shouldn't), say so.

## The owner's notes, per foe
- **Levy A, Aegis Magister A:** approved as they are (the lead recolours them).
- **Crossbowman A** (`pass1/crossbow-A.png`, the ORIGINAL, not the face fix: "the face fix is not necessary"): hold the
  crossbow a bit LOWER (at the waist / hip, nose still forward-up a little, not at the shoulder). Keep the tan shirt.
  Red scarf to the army red (script, `red` only).
- **Knight-Sergeant A** (`pass1/sergeant-A.png`): "another pass on the helmet ... a fully enclosed helmet with no face
  showing". Change ONLY the head.
- **Battle Chaplain** (`pass1/chaplain-A-small.png`, "A fixed and redrawn looks great"): army red and gold, and "bring
  the gold back into the details on the helm and the lamp" (gold bands on the mitre, a gold / brass lantern with warm
  lit windows). Small parts: by script first (see LESSONS.md), PixelLab only if the script fails.
- **Cavalier A:** "it should be more facing to the right" (side-on, the horse's head to the right, its body long across
  the picture, the lance couched and pointing right, clearly visible). AND "the unhorsed knight look the same on the
  horse as he does on the ground ... a bit smaller on the horse is ok, but the color and styling should be the same":
  the rider must be `pass1/unhorsed-A.png`'s knight (crest, surcoat, cape, plate). Today's cavalier figure for the pose:
  `today/cavalier.png`. The ready-made east turn of the first try (`pass2/cavalier-A-rot-east.png`) faces right but
  lost its lance. Keep the horse's look (dark horse, white stockings, oxblood caparison with the grey tower).
- **Gryphon Knight: three brand new tries** ("gryphon needs a full new try ... the unseated knight below looks great, so
  use that as the knight on top"): the rider is `pass1/unseated-A.png`'s knight; the beast keeps the owner-approved
  gryphon (artist-brief.md, the gryphon). Side-on in flight, facing right, at a soldier-rider's size (~64 tall with wings
  raised). Three different routes / takes, each `pass2/gryphon-<1|2|3>.png`.
- **Siege Ram: three brand new tries** (owner: A "is cool, but I don't like how far out the ram sticks and that it is
  four wheels wide instead of 3. Lets see some options"): a magic machine, no crew, the pale-blue ward crystal in an iron
  cage driving it, oxblood hides / dark iron / brass, the grey tower, facing south-east (three-quarter). **THREE wheels
  along the near side**, and the ram's head sticks out only a LITTLE past the front (short: a head close to the body,
  not a long log). About 200 long x 100-110 tall. Three different designs: `pass2/ram-<1|2|3>.png`.
