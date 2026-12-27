# The Wizard Spire in the PixelLab look, drawn by hand (2026-12-22)

The owner is nearly out of PixelLab generations: "lets see if you can recreate that pixellab look". Level 3 only,
painted in Python (numpy + PIL), NO PixelLab calls. Concepts: nothing in `src/`.
Private Artifact "Crownguard Wizard Spire, Drawn by Claude" (link in `notes/halls-look.md`). **Turned down by the owner (2026-12-22): not quite there, the mage's face above all.** Kept as a record.

- `kit.py`: the painter. A part = a mask + a brightness field cut to a 5-8 tone ramp (`RAMP`), one near-black ink line
  round it, lone pixels merged (`tidy`: clusters, never dither). `masonry` (coursed stone on a round wall), `round_light`.
- `tower.py`: the pieces (crown, brackets, shaft, footing, door, window, rose window, banner, moss, crystal, torch, flame,
  crescent, slate roof, shard). `mage.py`: the long-beard, `k` 0.89 brings him to crew size (62 tall with hat and line).
- `one.py` = Spire 1 (today's tower in the new look), `two.py` = Spire 2 (slate skirt, round window, stair turret, shards).
  `build(crew, f)`: 8 frames.
- `python3 sheet.py` writes `out/` (stills, 8-frame strips 132x204 a frame, the line-up); `python3 page.py <out.html>` the page.
- It keeps the engine's numbers (hall-wizard.js `geom`, level 3): his feet at -86, crown radius 30 (28 on Spire 2), foot at +14.

What made it read as PixelLab: oversized chunky features (door, straps, brackets), hard tone steps from a coloured dark to a
warm light, gold that runs dark brown to near white, one ink line, a bright cap on every stone edge that faces the sun.

Weak: the archer tower is lit from the RIGHT, these from the upper left as the game is; cleaner and brighter than the archer
tower; Spire 1's crescent tip is hidden by hat and orb; Spire 2's skirt is 71 wide against today's 60 crown; the mage has no cast.
Before the game: the other eight forms, his casting, night lights, the sun's side, the staff's shot point, footprint.
