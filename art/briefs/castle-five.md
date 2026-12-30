# Five totally new castles (2026-12-27)

**The owner's words**, on the three castles seen from above: "Park it for now I don't like any of them. Actually give me five totally new takes. Make them so crazy good and detailed and perfect make no mistakes. Do whatever you want with the
perspective." So: not today's layout, not a floor plan, not a beige strip. Five castles that could each be the poster of the game. Concepts only: nothing in `src/`, no pull request, never main, ZERO PixelLab generations of any kind.

**Turned down already, don't come back to them:** everything seen from straight above (`castle-td-*`), `castle-new.js`, `castle-r3.js`, PixelLab's A-H (pictures `art/briefs/ref/castle-*.png`). **What the owner loves:** the new halls
(`art/halls/pixellab-round1/picks.png`), the ruins, the cottages, big trees: things that STAND UP, with rich hard-edged pixel detail, "dark fantasy designs with lighter and more vibrant colors", royal blue and gold for the crown; shadows a darker
shade of the same colour, black only in the very darkest places; the maps simple enough that the towers stand out.

## The kit
`concept/castle-3d-kit.js`: a small 3D pixel renderer. READ ITS HEADER FIRST, then `concept/castle-3d-sample.js` (a rough example already good beside the halls: `.shots/pxmap_s3_0.png`; copy its shape, not its design). You build real solids; it gives
arches with depth, glowing windows, slates, stones, cast shadows, ink lines, any sun, damage. Each castle picks its own camera (`pitch`: 24 nearly from the front, 45 high) and turns things with `rot`.
- Your materials: `MATS.t<N>name = (c) => [palette, tone offset]`; your palettes: `PAL.t<N>name = 8 [r,g,b]`. Small hand-drawn marks: `stamps(c)` in the info (board units, half-unit pixels). Don't edit the kit; report a real bug (the lead fixes it at once).
- Detail comes from SOLIDS: corbels, string courses, buttresses, dormers, chimneys, balconies, hoardings, stairs, lean-tos, gutters, gold finials, window hoods, banners, barrels, ivy, hanging lanterns, birds. A thin box costs nothing. Three sizes of detail: a
  bold silhouette first, then the big parts, then the small ones; and quiet stretches of wall between, or it turns to noise at 1x. Vary: no two towers the same height, width or roof. Bigger stones on big towers (`sw`, `sh`).
- The road ends in your gate. `gy` = the road's end (756, gy), the road about 62 wide, coming from the left. The gate is a REAL ARCH you can see into, turned to the road (rot 35-50 looks down-left), 20-26 wide, its foot on the road's end. Foes vanish at x ~736-745.
- Room: the castle stands in x 738-840 (the board's right edge cuts it; it may run on behind). Its feet nowhere west of ~736 except the gate's own footings near the road (not under the halberdiers at x 722, gy -19 / 0 / +19); tall things may lean over the grass to x ~728.
  Things stand UP the screen from their feet, so what stands south hides what stands north: plan it back to front.
- It runs the whole right edge or only part; what is not castle is whatever your theme says (water, cliff, forest from `art/maps/greenwood/round1/tone7/tries/{oakA,oakB,pine}/<n>.png`, as `concept/castle-td-3.js` loads them). Laid out by code from `gy` and `ya..yb`: gy goes from 121.6
  (Gullwick Sands, Greenwood 3) to 496 (The Barrowfields, Greenwood 8), and the edge runs on past the board (`ya` -160, `yb` 720), so repeat or vary by seeded chunks counted from `gy`. Near the top edge tall things may be cut: put the grandest part where it shows on both.
- Crews at the top tiers, all with `S.stand` (it lays the battlement in front of them over their legs again; men stand BEHIND the front battlement, chest clear, never on a roof or in a wall): 4 bowmen (two over the gate), 2 ballistae (about 22 wide: a tower top of radius 14+), 2 wizards,
  2 masons with their block (24 wide), the sentry's level beat (30+ long, x fixed). Figures are 14 wide, 24 tall, all drawn facing left.
- Damage by `tier` 1-3: `g.bite` balls out of corners, roofs and battlements, `miss` on merlons, scorch, `burn` spots at 2-3. Still standing at 3.
- Live bits: flags (`"standard"` at the highest point, a few pennants), torches, chimney smoke, and `over(ctx, time)` for what your theme moves (falling water, a wheel, lanterns): cheap, baked frames.
- No crosses or religious symbols; no faces drawn on people; no copying of a castle from any film or game.

## The five (one Opus artist each; own only `concept/castle-3d-<N>.js`)
1. **The Crown Citadel** (pitch ~32): the storybook royal castle. White-gold stone, a forest of royal blue spires of every height climbing a green rocky hill to one soaring keep; terraces, stairs, gold finials, hanging blue banners, rose windows, a grand twin-towered gate.
2. **The Lake Castle** (pitch ~38): it rises straight out of water. A broad moat-lake along the right edge, a timber drawbridge on chains across it into the gate, weathered grey mossy stone, teal-green roofs, a water gate with boats, reeds and lilies, warm windows mirrored in the water.
3. **The Mountain Gate** (pitch ~28): the castle carved in a cliff. Layered rock the height of the edge, a colossal doorway between two giant stone kings leaning on their swords, ledges and carved galleries with lit windows, waterfalls dropping into pools, pines on the rock, bridges between crags.
4. **The Walled Town** (pitch ~42): a stout rampart and gate, and a whole crowded medieval town climbing behind it: half-timbered houses with red and orange roofs at every angle, dormers, smoking chimneys, a clock tower, market awnings, washing lines, lanes, a great hall. The warmest, most whimsical one.
5. **The Black Keep** (pitch ~26): the dark fantasy one, but it is OURS and splendid, not evil: tall narrow blue-black stone, needle spires, flying buttresses, pointed arches, violet and gold light burning in tall windows, blue fire in iron baskets, great banners of royal blue and gold, ravens.

## Look
`node art/maps/tools/shot.mjs "realm=greenwood&tone=7&wood=1&works=1&calm=1&newcastle=3d-<N>&frames=1&sun=noon&tag=t<N>_map"` -> `.shots/pxmap_t<N>_map_0.png` (whole map; the final judge). Close: add `&x=700&w=140&y=..&h=..&zoom=3`. Boards: greenwood (gy 256), gullwick (122), millrace (160, a river), wolfrun (208, a river). Suns `sun=golden&light=1`, `sun=sunrise&light=1`.
Damage: `node art/maps/tools/castle-lab.cjs "realm=greenwood&mod=castle-3d-<N>&works=1&only=1&z=2&x=660&hp=0.6|0.4|0.1&tag=t<N>_d"`. For low gates (barrowfields, foxmere) the lab has no ground picture: use any way you like, in your own scratch folder. At most TWO shots a call. The dev server runs: never stop it. Every shot costs you; crop.

## Before you report (about 60 tool calls)
Work in passes: (a) silhouette and camera on the whole map at 1x until it makes you grin, (b) big parts, (c) detail, (d) crews, suns, damage, four boards, low gates, past the board. Then look for mistakes like the owner will: floating pieces, a roof not sitting on its walls, windows cut by corners,
z-gaps, men in walls, stairs to nowhere, things clipped in half at the board's edge that look like errors, noise at 1x, a gate that does not read. FIX them. Report: what it is in five lines, WEAK (plainly), NOT CHECKED, shot paths (whole map, close-ups worth showing with their crop boxes on the whole-map picture).
