# The painted world map: the owner's second notes (2026-12-14)

On the "Painted map fixes" page (pictures `p2_*`, words `scripts/worldmap-painted-r2-page.json`). Drawings rendered
over their pictures: `art/briefs/ref/painted-r2/drawn_<id>.png`; raw strokes `drawings.json` there. The rules at the
top of `art/briefs/worldmap-painted-r1.md` still bind (own bake server on your own port, ONE `shot=` a call, no git,
look-fix-look, report with checks / shots / weak / NOT CHECKED). Map units; the map is 1520 x 1430.

1. **`p2_after`, two white strokes: "Try this shape for the hallowfen."** A new outline for the whole fen: from the
   new bay's head at about (522,1109) down the bay's east shore by (610,1200) and (625,1330), east along the south
   at y ~1350-1360 to about (1000,1355), then curving up north-east by (1150,1300), (1260,1230), (1320,1150) to
   (1337,1073); the north shore runs from about (1291,1106) west along the Hoarfirth's south coast to (699,997).
   Everything of today's fen SOUTH-EAST of that curve becomes sea. A layout change the owner asked for. The
   Hoarfirth's own shore does not move. The fen's fifteen levels are re-laid INSIDE the new shape (same order, same
   water kinds, first level still reached by boat from the Jarl's Ness, last the Throne of Dust where it stands).
2. **`p2_fen_a`, four rings on stream junctions and a pond's outlet: "Still just border lines where it should be read
   more like flowing water. No lines running across the stream!"** Where a side channel joins a stream, or a stream
   meets a pond, a pale bank line is drawn ACROSS the water. Water bodies must be unioned first and edged once: no
   bank, rim or tone step across any water-to-water join, anywhere on the map; the flow reads through the join.
3. **`p2_im_a`: "Much better but now can you angle it so it sits correctly over the road? Follow the roads angle for
   the orientation of the tunnel."** Ironmouth's gatehouses face square south while the road through them runs at a
   slant: the arch (the tunnel) must be oriented along the road's own heading, the gatehouse's faces turned to match.
4. **`p2_kg_a`: "Hmm maybe we need to rethink this a bit. The water is running from the mountains? The steps and the
   path of the water seem to go towards the mountains."** The Kingsgate fall reads as dropping TOWARD the mountains.
   The river runs from the snow country (north-east) down to the plateau (south-west), but in the height model the
   snow side is LOWER than the plateau there, so any fall at that spot faces the wrong way. Rethink (advisor first).
5. **`p2_kh_a`: "Castle just needs more detail but I think it looks great."** Kingshold's castle: keep size and
   design, add detail.
6. **`p2_th_a`: "Feels like you just removed the river? I liked the river, just push the north side of the castle
   complex up a bit to be off of it"** The dark band under the Throne of Dust read as a river and the owner LIKED it:
   make it a real river (layout + water painter) along that line, and move the castle's north part up (north) so no
   wall stands in it.
Not answered by the owner: the Marshal's Wall shore to shore; the short yellow line by Kingshold's south-west wall.

## Later the same day (relayed by the parent session, the owner's words)

- "Yellow mark was accidental": ignore the short yellow line by Kingshold's south-west wall.
- "Yes to the long wall": the Marshal's Wall runs shore to shore across the fen's neck, fitted to the new fen shape,
  with a gate where the march passes.
- "Let's put a similar fortified wall at the opening in the mountains where the river comes theough": read as the
  Kingsgate Gorge (the Aldwater through the Greywall). A wall cliff to cliff, a water gate for the river, the same
  masonry family as the long wall. This also settles that the Aldwater keeps its gorge. New file
  `mapgen/places/crown-kingsgate.js`; say on the page which opening it stands at so the owner can correct it.
