# World map: ten more close-up patches (2026-12-12)

The owner approved the look and called it "about ready for the full map rework". Before the continent is assembled,
these patches settle the places and borders nobody has drawn yet. Each is one NEW file by one artist.

## Read first (in this order)
1. CLAUDE.md, section "The world map rework" (the RULES FOR EVERY MAP PATCH are law).
2. `art/briefs/worldmap-look-r3.md` (the owner's notes, word for word), `worldmap-look-r2.md`, `worldmap-patch-fixes.md`.
3. `concept/worldmap/layout-final.js` (+ `levels.json`): find your place, its rivers, roads, coast, level stops.
4. Your BASE: the region's approved patch (`style-<region>-r2.js`). Copy it to your new file and keep its palette, water,
   roads, houses, trees, light, sun handling and helpers; replace the geography and places. The look must be
   indistinguishable from the base (the owner approved THAT look).

## The contract
- 240 x 160 map units at 4 art px a unit (960 x 640); exports `paint(cv,{frame,sun})`, `FRAMES`, `note`; suns noon,
  golden, sunrise; a short living loop (water, smoke, boats, fog...). The window's position is given per piece; the
  geography inside it follows layout-final (rivers, coast, roads, level stops where they fall), drawn with intent.
- Look: `NODE_PATH=$(npm root -g) timeout 110 node scripts/worldmap-shot.cjs "worldmap-style-lab.html?mod=<your-mod>&suns=golden,sunrise"`
  -> `.shots/wms_<mod>*.png`. Many artists are editing at once, so the page may reload mid-shot: retry, or load the lab
  page yourself with Playwright. Dev server: `bash scripts/dev-server.sh up` (never stop it).
- Rules that bite: no farmland in round outlines, plots >= ~56 x 40 art px, no slivers, no stair-stepped field edges; no
  building / yard / prop on a road (write and run the script test); a village is built along its lane with crofts behind;
  rivers widen smoothly into sea or lake; a bridge deck is the road continued; nothing in water is a clean triangle,
  circle or oval; every water has a source and an end; no barrow mounds, standing stones or stone circles; three seats
  must not be three ovals (only Kingshold is a true ring); flat stepped tones, 1-px tinted lines.
- Edit ONLY your file. No git commands that change anything. `node --check` your file. Never search outside the repo.
  Scratch files in `scratchpad/<your-mod>/`, deleted at the end.
- Report: what is in the patch, what you looked at (board size FIRST, then 3x; all three suns), NOT CHECKED, weak spots,
  the shot paths. Budget: about 60 tool calls.

## The pieces (mod name = file name without .js; window = x0..x1, y0..y1 in layout units; nudge it up to 30 units
## if that frames the place better and say so)
1. `style-greenwood-warrens`  (base greenwood-r2) The Goblin Warrens, the Greenwood's LAST level, in its north: a
   goblin-dug hill country (burrow mouths, spoil, palisades, totems, smoke) eating into old forest. Find gw5 in levels.json.
2. `style-rime-jarlshall`     (base rime-r2) Jarlshall and the Jarl's Fjord, the Rimewater's LAST level: window about
   940..1180, 220..380. The great hall above a winding fjord, the fleet, the Drake river.
3. `style-hollow-throne`      (base hollow-r2) Dusthold and the Throne of Dust, the Hollowfen's LAST level: window about
   930..1170, 800..960. The dead king's seat; the Dust Mere, Weir Pool, the Wend.
4. `style-crown-rimewall`     (base crown-r2) The Rimewall border: Kingsgate Gorge and the Greyhelm Pass, window about
   600..840, 430..590. The Aldwater through the gorge, the pass road, Ealdwatch ruin; snow line north, autumn fields south.
5. `style-rime-ravengate`     (base rime-r2 for the north half, greenwood-r2 for the south) The Greyfells and the
   Ravengate, the land border Rimewater | Greenwood: window about 220..460, 500..660. Snow grades to fell to forest.
6. `style-hollow-heart`       (base hollow-r2) The Drowned Heart, the fen's great lake: window about 1090..1330, 880..1040.
7. `style-delta-border`       (base greenwood-r2 west, hollow-r2 east) The Ald Delta where meadow grades into fen, NO line:
   window about 800..1040, 1140..1300. Channels, reed, the border wandering in fingers.
8. `style-greenwood-eldwood`  (base greenwood-r2) The Eldwood interior and Wolfrun: window about 260..500, 930..1090.
   Deep old forest, Aldwin's Tower (ruin), the river, clearings, a woodcutters' hamlet.
9. `style-rime-hrafnhaven`    (base rime-r2) Hrafnhaven and the north-west fjord coast: window about 180..420, 90..250.
   A clan port, winding fjords, Frostmere.
10. `style-crown-wealdstow`   (base crown-r2) The Crownlands' farm heart: Wealdstow Abbey, the Muster Tanks, the King's
    Road: window about 840..1080, 760..920. Big hedged fields, a market village on its street, the abbey.
