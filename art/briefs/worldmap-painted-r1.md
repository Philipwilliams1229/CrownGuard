# The painted world map: the owner's first notes (2026-12-14)

The owner looked at the paint run's review page (pictures `p1_*`, words in `scripts/worldmap-painted-run-page.json`)
and drew on eight pictures: "Ok whole bunch of drawings and fixes in. Go nuts". Each drawing rendered over its
picture is in `art/briefs/ref/painted-r1/drawn_<id>.png`; the raw strokes are in `drawings.json` there. LOOK at
your picture before you start. Coordinates below are map units (the map is 1520 x 1430).

Rules for everyone: read `art/briefs/worldmap-paint-run.md` (its rules at the top still bind, except where a note
below asks for a layout change) and `mapgen/kit/README.md`. Own only the files your task names. Run your own bake
server (`CG_NO_HMR=1 PORT=<port> bash scripts/dev-server.sh up`, `export BASE=http://127.0.0.1:<port>/`,
`NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs px=8 shot=x0,y0,x1,y1:<name>`; ONE `shot=` a call) and
stop it when done; never touch 5173. No git commands that change anything. Look at your bake, fix, look again (at
most three passes). Report: what you changed, the checks you ran with results, the shot paths (before and after),
what is weak, what is NOT CHECKED. Delete scratch PNGs you do not report.

## The notes

1. **`p1_after` (whole continent), a red ring round x 409-660, y 1051-1343** (the delta country between the
   Greenwood's south and the fen's west end): "Can we make this area actually more just bay? I'm thinking we
   separate off hallowfen like turkiye sits. Makes the wall make a lot more sense too." Reading: the ringed land
   becomes SEA, a bay opening south, so the Hollowfen is a peninsula of its own, joined to the rest only by the
   neck of land south of the Hoarfirth where the Marshal's Wall stands (as Anatolia hangs off its land bridge),
   and the wall then guards the only way by land. The Aldwater and the Eldbourne reach the sea at the new bay's
   head. A LAYOUT change the owner asked for: land outline, coast kinds, regions, rivers' mouths, the delta, any
   wood / lake / place in the ring. No stop lies in the ring (check). The Hoarfirth's own shore does not move.
2. **`p1_gw_area`, a ring at x 95-192, y 935-1058** (the Greenwood's south-west headland): "Don't put farm plots
   too close to the shore." Two crop plots stand on the cliff-top by the beach. Rule for every region: no farm
   plot within about 30 units of a shore.
3. **`p1_rime_border`, a ring at about (987,572)** where the Aldwater leaves the snow through the Kingsgate: "Water
   bends, can you make it a bit more waterfally?" The river makes a hard square kink there with a flat grey patch.
   Make it a waterfall: the river drops off the Rimewater's height in a fall (white water, a plunge pool, spray,
   rock either side), and the kink goes.
4. **`p1_hl_throne`, a ring across the castle's north-west side, about (1002-1048, 1102-1130)**: "A lot of the
   castle is in the water, make the river go around." A dark river channel runs under the Throne of Dust's walls.
   The river goes round the castle (a moat-like bend), nothing built stands in water.
5. **`p1_hl_fen`, two rings, at about (1248,1165) and (1165,1208)**: "Still issues with water connecting." A pond
   whose stream starts beside it, not from it; and a stream end that stops short of the pool it should join.
   Fix the cause (how fen streams meet ponds), not just these two.
6. **`p1_cr_ironmouth`, a ring round the two gatehouses on the road through the town, about (871-889, 618-653)**:
   "Very nice but can we make these bridge keeps look better over the road? They look pasted on, not part of the
   scene. Can you incorporate them into the scene better, think about how the road would go through it, along the
   bottom."
7. **`p1_cr_kingshold`**: "Let's make the whole city bigger, include a church in the yellow circle. If that is a
   church, make it better haha make no mistakes. Make the main castle in the red circle bigger, it should be
   impressive. Based off the Home Screen castle." Yellow ring: the north-west quarter with the green close and the
   grey hall (716-758, 686-720). Red ring: the castle on its rock in the north-east (774-807, 694-731). A short
   yellow line at (731, 733-759) from inside the south-west wall out across the river: read as "this much bigger"
   (the city grows past today's wall), to be confirmed with the owner. The home-screen castle is
   `src/ui/titleArt.js` (read it for its shapes: do not import it).
8. **`p1_cr_vale`, a ring at about (530-560, 753-805)**: "Road gets too close to the cliff side." The march runs
   along a step's lip there. Keep any road at least ~8 units back from a step's edge except where it climbs one.
