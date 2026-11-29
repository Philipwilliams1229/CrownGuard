# The up-screen bridge over a diagonal river (Fable's diagnosis, 2026-11-28)

Ironford's middle bridge failed twice (round 1: a flat paved square; round 2: short, sharp corners with water
poking out). The owner: "stretch the bridge to meet the end of the road ... match in road style ... It's actually
correct in the 'today' view."

## Why it failed
- The engine span is centre-line only (terrain.js: where the road's centre line is wet, +16): Ironford's middle
  span d0 636, d1 700, 64 long; the river crosses ~33 degrees off horizontal, half-width 17.
- Today's bridge extends it: `endsOver` (src/render/bridge.js 197-229) scans the full deck width (v = +-36) for
  water and runs the deck 3 units past the last wet spot: +18 north, +16.5 south, 98.5 long (y ~294.8-393.3).
- The concept sized it from the centre's perpendicular half-width (~70 long), then widened the river 1.25x and added
  quay faces after the engine measured its spans: the NW and SE wedges are wet outside the deck. The pale wing slabs
  were a patch that can't follow a diagonal bank. And it registered its short span as `drawnSpans`.

## The rule
- Ends: scan the concept's OWN widened wet mask (quay faces included) across v = +-36; each end = last wet row + 3
  units of dry ground, never shorter than today's; a straight line square across the road, on land; the kerb runs
  into the parapet with no step in width.
- The hump only over the engine's centre span; the extensions are level causeway over the wedges.
- Paving: the road's own flags, palette and kerb line running straight through; only the row pitch changes (wider on
  the near slope, tighter on the far, a 1-px lit lip at the crown). No separate brick grid.
- Parapets: one 2-px coping line a side, the full drawn length, bowing up-screen by the rise at the crown; sunward
  lit, the other shaded; end newels on land.
- Abutments: no wing slabs. The bank wall turns and dies into the bridge flank on both banks; in each acute corner
  (NW and SE here) a solid masonry triangle fills between flank and quay line, coped at quay height. No wet pixel
  within 2 units outside the flank beyond the arch mouth.
- Arch mouths: one on each flank (the 0.4 x height battered strip), where the channel meets that flank; on a skew
  they are offset (~23 units north of centre on the west flank, ~23 south on the east: 35 x tan 33 deg). Dark
  half-ellipse, 1-px voussoir rim, nothing standing in the water.
- Shadows: a gloom band on the water hugging each mouth; the thrown shadow on the down-sun water only, zero at the
  ramp feet, never a rectangle on land.

## Numbers
`PATH_HALF` 32 (road 64 wide); `BRIDGE_HALF` 35 (deck 70 rail to rail; the concept's W 60 is too narrow); kerbs and
parapets from 32.2 out. `BRIDGE_RISE` 8 for walkers; hump slope cap 0.5 (the concept's Hc 10 on 64 is at it).
`END_LAND` 3, `END_MAX` 34 (if the widened river needs more, narrow the widening at this crossing). Flank strips
0.4 x 10 = 4 a side. Road chevrons within 5.5 of a new end go under the deck. Register the lengthened span as
`drawnSpans` (puddles and floods stay off it). Barricade refusal still reads the engine's 64.
