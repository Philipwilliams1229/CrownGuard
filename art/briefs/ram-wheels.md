# The Siege Ram: four wheels a side, sat on them, an open underside (2026-11-30, owner)

The owner looked at the magic ram animated (`notes/figures.md`, "The big ones and the fliers have views too":
the crew-less ram driven by a pale-blue ward crystal in an iron cage on the ridge). Their words:

> "Siege ram still need a bit of work, mostly a fourth row of wheels and making sure the body is sat
> properly on those wheels, from the side you can see both sides of the wheels. and we can revisit that
> dark space underneath. it reads like a wall behind the wheels, not sure if that was the intention."

It was not the intention. Today (`.shots/ramx_before.png`, zoom 2, side / FRONT / BACK): three wheels
a side; the far wheels sit only 2.4 art units behind the near ones, so they hide almost entirely; the
space under the shed is four flat bands of near-black (`UNDER0..3`, z 0.4) from the eave to the road,
so it reads as a solid wall the wheels stand in front of; the shed's plank wall floats on a sill with
nothing visibly carrying it down to the axles.

## You own
- `src/render/pix/fig-ram.js` (side)
- `src/render/pix/fig-ram-views.js` (FRONT / BACK)
Nothing else. Both are already switched on in `VIEWS_ON` (pixrigs.js): don't touch it.

## Read first
`art/briefs/views-big.md` (the ram's paragraph and the contract), `art/briefs/views-artist.md` (the
standing rules: one machine in three projections, nothing deleted, every frame checked) and your
profile's standing rules. Keep the `big()` 2x wrapper and draw at the same scale.

## What to do
1. **Side: four wheels a side**, evenly spaced under the shed (today `WX = [-22, 1.5, 25]`, `WR` 7.4).
   They must fit between the shed's ends with a little gap between neighbours; you may trim `WR`
   slightly (not below ~6.4) if four don't fit cleanly.
2. **The shed SITS on them.** Axles directly under the sills; the hubs visibly fixed to the frame (an
   axle block / bracket from the sill down to each hub, or the sill running across the hubs); no gap
   and no overlap between the body and the wheels' tops. Readable at board size (zoom 1).
3. **Both sides' wheels show.** The far row: four darker wheels, offset back and a little UP (the far
   side seen from our slightly-high camera), clearly visible between and above the near ones under
   the shed, turning with the same `roll`. Their axles run across to the near hubs.
4. **Open underside, not a wall.** Drop the solid dark bands. Under the shed we should read: the
   underside of the floor / sills in shadow at the top, then through it the far wheels, the axles
   across, and a little of the ground/road beyond (leave real gaps: transparent pixels, so the board's
   own ground shows through where nothing is). The magic underglow (pale blue, the Magister's
   crystal colours `WARD` / `WARD2` / `GLOW`) lights the underside of the floor and the road under
   the machine; keep the dithered look, but it must not fill the space into a solid block again.
5. **FRONT / BACK follow.** Two wheels each side edge-on (front pair nearer the camera, rear pair
   behind and a little higher, both visible), axles across under the shed, the underside open (ground
   showing through between the wheels, the far end's axle and wheels visible through it), the glow on
   the road and the floor's underside. BACK: the open end of the shed as now, but not a black wall
   under it.
6. **Keep:** the magic look (caged crystal on the ridge, underglow, rune bands on the log, the hubs'
   blue, the blue flash and sparks on `hit`), the hide roof, lames, skirt, pennant, ram's head; the
   BOX (side 252 x 140, ox 102, oy 130; views 104 x 140); clip names, frame counts, `ms`, `hit` 0.5 and
   the attack's timing (the engine times the blow off it); the head point returned by `draw` (`head`).
   The ground line must not move (lowest wheel pixels on the same row as today).

## Look and check
- `node scripts/views-render.mjs fig=ram zoom=2 tag=ramx_<n>` and `zoom=1` (board size FIRST),
  `frames=` to pick; the attack: write a tiny script or crop if needed. Delete scratch PNGs you don't
  report.
- `node scripts/views-check.mjs only=ram` must stay 0 fail; `node --check` both files after every edit.
- At most three look-fix passes. About 60 tool calls. No browser.

## Report
What each view shows now, the wheel x's / radius, check results, the shot paths (zoom 1 and 2, all
three rows, walk + one attack frame at the hit), and every weak spot as "WEAK:" (never shrugged).
