# The Iron overhaul, rolled out: the other fourteen Iron boards (2026-11-29, owner: "Fantastic. Go for the rest")

Ironford carries the approved Iron look (art/briefs/overhaul-build-ironford.md: read it first, every rule there
holds). Now every Iron board gets it, as the Greenwood's rollout did after Millrace
(art/briefs/overhaul-greenwood-rollout.md). The approved pictures are still the concept painters `concept/ovi5-*.js`
and `concept/ovi4-trees.js`; nothing in src/ imports from concept/.

## What already works on every board (the lead's first look, `.shots/ovhb_roll_<realm>_7.png`)

With `?ovh=1&ovhset=iron` every Iron board already draws the paved road, the Iron trees and wood edge, the erratics,
the gorge on Ironmouth and Coldwater (their bridges included) and today's sea on the coasts. The storm's look is
generic. What is missing is mostly the PLACES: the old tents, wagons, pikes, banners, towers, ruins and beacons
still draw as the old decor pieces. And the moors are bare.

## The plan, board by board (the lead's; mood: open moor early, worked stone and camps toward the Citadel)

| board | water | crags | places |
|---|---|---|---|
| ir1 kingsroad | none | B erratics | the drover's INN by the road; ruins for `irtower` |
| muster | 2 ponds: WALLED (stone-lined tanks) | B | CAMP B for the tents / pikes / banners (no wagon); the hand-placed drill field stays |
| ir2 stonewatch | none | B | QUARRY B (without the inn: the inn stands on the King's Road); RUINS for `irruin` / `irtower` |
| brinewick | coast (today's sea) | B | none new (its salt works are hand-placed and stay) |
| ironmouth | river: GORGE B | B | QUARRY C (the mine-mouth country) |
| gallowscross | none | B | the GRINDSTONE by the cross; ruins for `irtower`; the gibbet stays |
| kestrel | coast | B | BEACON C for `irbeacon` (off the road, on the headland side) |
| ir4 greyhelm | none | C crag line | BEACON C; ruins (`irtower`, some WHOLE) |
| coldwater | 2 rivers: WALLED A | B | ruins for `irtower` |
| crowstair | none | C crag line | ruins |
| wardenmoor | none | B | none new (heather moor; its hand pieces stay) |
| blackcliff | coast | C crag line | none new |
| undercliff | pond: GORGE pool | B | BEACON C; ruins |
| ir5 citadel | none | B | STOCKADE C + CAMP B for the tents / pikes / banners; BEACON C |

Every place stands OFF the road and its verge and, wherever the board allows, on ground no hall could use anyway
(the edges, the corners, between the wood and the road's first bend). Each builder REPORTS each place's `blocks`
ellipses per board (as `placeBlocks(id)` does for Ironford); the lead adds them to the realm and re-sims.

## Builders (each owns only the files named; artists never run git that changes anything)

- **P, places: camps, stockade, beacons, ruins** (`iron/places.js` + any `iron/places-*.js` helpers it makes, NOT
  `places-work.js`). Generalise from Ironford's one beacon to a per-board LAYOUT table. Camp B and stockade C from
  `concept/ovi5-places.js` (no wagon anywhere), the beacon wherever an `irbeacon` decor piece stands (moved off the
  road if it stands on it), the ruins (round 5's masonry, ruined AND some whole watchtowers / wall stubs) wherever an
  `irtower` or `irruin` stands. Export `ownsPlace(d)` true for every decor piece a place replaces (`irtent`,
  `irwagon`, `irpikes`, `irbanner` in a camp; `irbeacon`; `irtower`, `irruin`), so the old piece is not drawn; a
  piece the layout does not take over keeps drawing as today. `placeBlocks(id)` for every board.
- **O, places: the inn, the grindstone, the quarries** (an Opus artist; new file `iron/places-work.js` + helpers
  `iron/work-*.js`). The inn as approved in round 6 (`concept/ovi5-inn.js`, 1.3x), the grindstone (fixed bones every
  frame), quarry B (no wagon, no inn: every stone on the ground with a contact shadow) and quarry C, no workers in the
  quarries. Exports like P's: `workDrawables`, `workShadowExtras`, `workGroundMarks`, `workKey`, `workBlocks(id)`,
  `ownsWork(d)`.
- **W, water + bridges** (`iron/water*.js`, `iron/bridges.js`): WALLED A (round 5's panel) on Coldwater's two rivers
  and its confluence, stone-lined tanks for the Muster's two ponds, the gorge pool on Undercliff; the gorge stays on
  Ironmouth and Ironford. Every bridge on every Iron board checked: an up-screen crossing is the flat middle bridge
  (lift 0), the others humpbacks. Courses and widths unchanged.
- **C, crags + road** (`iron/crags*.js`, `iron/road.js`): a per-board kind, C crag line (round 6 tops) on Greyhelm,
  Crowstair and Blackcliff, B erratics elsewhere. The road everywhere (check the coasts and Wardenmoor's hand pieces).
- **T, trees** (`iron/trees.js`, `iron/tree-*.js`): the moors are too bare (Ironford's weak spot, now 14 boards).
  More groves and lone trees where no hall could stand (the board's edges, behind the wood edge, the castle's
  corners, between ponds and places once their blocks are known), each board its own mix by mood (rowan and larch on
  the open moor, Scots pines on the crag boards, dark spruce toward the Citadel). Never on a place's block or water.
- **The storm** (S) is generic; the lead checks it on a coast board and a crag board.

## The lead

Combines the new halves in `iron/wire.js` (`owns`: crag || tree || place || work; drawables, shadowExtras,
groundMarks, key), switches each realm (`look: "overhaul", ovhSet: "iron", season: "lateautumn"`, `blocks`,
`layout: 1`), sims every board whose blocks changed (`--level <id> --endure`, seeds 1-2), runs `ovh-identity.html`
on the Greenwood, Hollow and Rime boards (same list, same order), shoots every Iron board at noon, golden and under
a storm, and shows the owner a page before anything goes to main.

## Checks every builder runs before reporting

`ovh-millrace.html?realm=<id>&faction=iron&ovh=1&ovhset=iron&frames=8&tag=<prefix>_<id>` for each of its boards at
noon and `&sun=golden`, cropped at 2x round each piece. Name every weak spot (or "NOT CHECKED"); never leave one
unsaid. `node --check` every module after a scripted edit. Delete scratch PNGs when done (the disk is shared).

## STATUS

- 2026-11-29: plan written; builders P, O, W, C, T dispatched.
- 2026-11-29 (later): BUILT on every Iron board (branch only, not main). Builders' reports in this session; per board:
  places (P: camps, stockade, beacons, ruins; `iron/places.js`, `places-kit.js`), work places (O, Opus:
  `iron/places-work.js`, `work-*.js`: the inn on the King's Road, the grindstone on Gallows Cross, quarry B on
  Stonewatch, quarry C on Ironmouth), water (W: walled A on Coldwater, stone tanks on the Muster, gorge pool on
  Undercliff), crags (C: the crag line on Greyhelm, Crowstair, Blackcliff; road kept off the beach), trees (T: groves
  on unbuildable ground, a mood per board, off ponds). ENGINE: the layout moved to `src/data/iron-places-layout.js`;
  `src/data/iron-places.js` gives each realm its `blocks` and the decor pieces a place replaces, which data/terrain.js
  REMOVES from DECOR at the end of the decor build (with every old `irbeacon`), so nothing invisible blocks a hall.
  maps.js switches the 14 realms on (`IRON_OVH`). Sims `--chapter iron --endure`, better doctrine, seeds 1/2:
  16026 / 15328 -> 15633 / 15123, all held; the Citadel after the stockade fix 3173 / 2948. ovh-identity on
  Greenwood / Rime / Hollow / Ironford: identical. The Citadel's stockade lost its fire tower (it stood over the road).
  Review page: private Artifact "Crownguard: the Iron Marches, every board" (slug be52c81a-f49a-4c9b-afd0-c02307f44331,
  note boxes, db collection `notes`; source `scratchpad/iron-roll-page/gen.py`). Waiting on the owner's notes and the
  call: main or a preview first.
- 2026-11-30, the owner's notes on the review page (db `notes`): the inn 1.5x (O); the beacon's top a plain platform
  with a fire pit and logs, no fencing (O, Opus: a fix that came back weak); ruins re-toned to the castle's stone, a
  step darker, charred and battle-stained, and Gallows Cross's ruin moved off the foes' exit (P); trees never touch
  the castle (T, the Muster's right edge). To the to-do (`notes/wishlist-and-open-threads.md`): a standalone bridge-logic session, and
  the foes' exits reworked in every chapter.
- 2026-11-30, the notes done and republished (same page, new version): inn 1.5x (WORK_BLOCKS kingsroad 405/64/96/48);
  beacon tops (`iron/work-beacon.js` `beaconTower`, used by places.js); ruins in the castle's stone (places-kit.js);
  trees 16 clear of the wall face, chosen clear before placing (trees.js `WALL_GAP`); places kept off every spawn
  (x <= 160, y spawn -150..+100): five moved, Greyhelm's beacon and the Citadel's stockade dropped. Sims after: all
  held, flat (Undercliff ~+2%).
