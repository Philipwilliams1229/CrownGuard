# Wren's hair round (owner, 2026-12-14: "quick hair pass ... options for hair? front and back view. 3 new styles, plus 1 remastered ponytail")

Read first: `art/HERO-DIRECTION.md` (the look: one navy line `a`, 3 flat tones a material, light from the upper left, no
dithering, one art pixel must matter), `art/briefs/hero-rig.md` ("Wren's own session" at the end: everything the owner
has asked of her), then `concept/hero-rig-wren-v13.js` (Wren as the owner approved her) and `concept/hero-rig.js`.

## Your job
1. `cp concept/hero-rig-wren-v13.js concept/hero-rig-wren-hair-<x>.js` and work ONLY in that file. Change ONLY her hair.
   Body, hat (shape, height, feather), face, cape, cowl, boots, bow, quiver, every motion: untouched (check by pixel diff
   against v13: only hair pixels, and pixels the hair now covers or uncovers, may differ).
2. The views that matter: `front` (walking toward us) and `back` (walking away). Make the hair right in both; the owner
   judges these two. If your style changes what shows in the side clips (a ponytail / braid / bun seen from the side),
   update the side head too so the file is consistent, but front and back come first.
3. Hair is her red-brown, the three tones she has (`h / H / o` in her LEGEND; you may add ONE more hair tone if the
   style needs it, same hue, and say so). A flat mass with a hard edge, shaped by tone, the light on the upper left.
   The back of her head must read as HAIR (strands / locks / a parting / the way it falls), never the flat orange disc
   that is there today (the owner's weak spot).
4. It moves: whatever hangs (tail, braid, loose ends) trails a beat behind the step and swings a little side to side,
   using the phase / lag the file already uses for the ponytail. Whole-pixel moves only; the torso and head do not
   jitter (the owner was firm: a clean 1-px bob, shoulders lean toward the bow on one step and back). The hair never
   separates from the head (no gap, no floating piece: the checker fails loose parts).
5. Under the hat: the hat sits where it is; hair shows below its brim at the sides and back as your style needs.
   Toward us, keep her face clear: hair may frame it but never covers the eyes or mouth.
6. Check: `node scripts/hero-rig-check.mjs wren-hair-<x>` -> 0 problems; render `node scripts/hero-style-render.mjs
   mod=concept/hero-rig-wren-hair-<x>.js tag=rigwrenhair<x>`; look at the `front` and `back` strips zoomed (crop with PIL,
   6x) AND at 1x, beside `rigwrenv13` (render v13 with that tag). Fix what you see before reporting.
Stay inside the repo; run no git command that changes anything; nothing in `src/`.

## Report (short, plain words)
What the style is, how it reads front and back, how it moves, any extra tone, the checker result, honest weak spots.
