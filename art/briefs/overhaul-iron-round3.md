# The overhaul in the Iron Marches: concept ROUND 3 (2026-11-28)

The owner's notes on round 2 (saved from the page's note boxes, their words in quotes). Panels they have not
commented on yet (crags, storm, and parts of others) are carried to round 3's page as they are; the owner will
comment there. Rules of rounds 1 and 2 still hold (`overhaul-iron-round1.md`, `overhaul-iron-round2.md`).

Files: copy your round-2 painter and lab to `concept/ovi3-<panel>.js` / `ovi3-<panel>.html` (leave ovi2 as the
record), shots `.shots/ovi3_<panel>_*`, loops `.shots/ovi3_anim_<panel>_*`. Look at every still at 840 wide and 4
frames of every loop before reporting; say NOT CHECKED otherwise.

## Trees
- "Wind in general looks great." Keep the three levels as they are.
- "Leaves are too much, drop by half." (the falling-needles / leaves loop)
- "Use more of the red orange and yellow trees to sell the fall effect." More broadleaves on both boards (rowan,
  orange oak, aspen, larch), conifers still dark green and still the wood's mass.
- Oak colour: "1 and 2 can be used as variation on the oaks" (steps 1 amber-orange and 2 copper, mixed).

## Water
- The up-screen (skew) bridge on Ironford, A: "still not up to par. The sharp corners with the river poking
  through looks really bad." "Stretch the bridge to meet the end of the road. And make sure to make that bridge
  match in road style." "It's actually correct in the 'today' view." The owner wants A ROUND OF JUST THIS BRIDGE.
  A Fable diagnosis comes first (the fault returned twice); the water artist builds from it.
- "I don't like the toll booth thing, take it out." (the lead reads this as B's gatehouse on the fortified bridge;
  the fortified kind is dropped unless the owner says otherwise)
- Coldwater (C): "Looking good on the wider bridges", but "the 'base' that stretches across the river looks really
  bad. Needs a complete redo. Let's try not to have stuff blocking the water like that because it will look weird
  when the boats go through." (no band, plinth or cutwater wall across the water; the arches spring from piers or
  the banks and the water runs clear under them)
- "The plank bridge needs work, especially the supports or whatever they are on the sides. Look like grey blobs."
  (the ruined span patched with timber: real timber trestle legs and the broken stone ends must read as what they are)

## Places
- "Love the camp but I think the soldiers training is kinda silly when there's a 'war' going on right up the road,
  literally." Remove the drill and parade ground.
- Stockade "looks great but same note about the soldiers. Let's have other helpers and workers instead. Dudes
  sharpening swords, making shields etc." (camp and stockade: a man at a grindstone, a shieldwright, a fletcher,
  a farrier, carrying, cooking; working, not drilling)
- Fire: "needs some more work, it looks like it's just squishing up and down." Use the game's approved flame
  look (`src/render/torchflame.js`, Round 20's torches A; `src/render/flames.js` ground fire B) for cookfires,
  braziers and the beacon: tongues that lick and flicker, not a sprite scaled up and down.
- Quarry: "you have a spinning lever for the pulley, but nobody using it. You can probably reuse the animation from
  the bladewheel." A man turning the winch crank, his arms on the handle every frame (the Bladewheel's operator,
  `src/render/pix/` figures used by `src/render/halls/` for the bladewheel, is the worked example).

## Crags, storm
No notes yet. Carried to round 3's page unchanged.

## Published (2026-11-28)

Private Artifact "Crownguard Iron Overhaul, Round 3" (slug 10cc3cf4-1061-4147-bbc5-0c10f3b59af6), note boxes on
(db collection `notes`, read with db_list). Page source in the session scratchpad `iron-page3/`. Crags and storm are
round 2's, unchanged. The skew bridge is TODAY's bridge.js drawing (the river's widening tapers to meet it); not yet
restyled for Iron: asked on the page. The golden skew stills in .shots are stale (the old deck): not on the page.
