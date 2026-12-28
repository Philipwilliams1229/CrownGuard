# The Walled Town picked: a gate over the whole road, and cities for every land (2026-12-28)

**The owner, on Castle 4 (the Walled Town):** "I fux with it. Let me see a version where the the gate actually spans the road correctly. And then some variations on the cities including for things like in the rimewater and the hallowfen since the environments will be
different there. Use as much usage as you want make no mistakes." Concepts only: nothing in `src/`, no pull request, never main, ZERO PixelLab generations. READ `art/briefs/castle-five.md` first (kit, crews, damage, room, mistakes to look for): all of it still holds.

## The gate that spans the road (every city; the owner's first ask, so it must be RIGHT)
- The road comes from the left, its centre on `gy`, ~62 wide (gy -31 .. gy +31); foes march in three lanes at gy -21 / 0 / +21, figures ~24-46 tall drawn UP from their feet (a troll 46, a siege ram ~100 x 61). The opening must take all of it: its foot line runs from the road's NORTH
  edge to its SOUTH edge, both piers standing OFF the road, on the grass. Turned to the road (steep, rot ~60-70 looks mostly left and a little down) so you see into it; the arch high enough for a troll (45+ to the crown, more is grander), never a small door in a big wall.
- The road runs in under it: its dirt or paving goes through the opening and a little way up the street behind before the dark or the first houses, no step, no grass, no kerb across it. Teeth of a raised portcullis, a deep vault with a lit inner side, two torches or lanterns, the crown's shield over it.
- The road's end is x 756. North pier's foot ~x 742-750, south pier's further right, whatever the turn gives. The three halberdiers stand on the road at x 722 (gy -19 / 0 / +19, 24 tall): nothing may cover them.
- **Foes walk THROUGH it:** the castle is drawn after everybody, so return `info.pass = [polygon, ...]` (board units, header of `cutPass` in `concept/castle-td-live.js`): the opening with its floor and dark, plus any castle face just north of the road where a marcher's head shows against it. Those pixels go
  under the walkers; the arch, its crown and the near (south) tower stay over them. Prove it: `through=1&towers=&secs=60&wave=8&frames=6&dt=700` (no `works`, no `calm`) in a `shot.mjs` query lets foes march on through the gate; every lane must walk in under the arch, no head cut off in front of it, nobody over masonry.
- Damage must leave the opening readable; crews over the gate stand on its walk behind battlements.

- **THE GATE IS DONE AND APPROVED (2026-12-28): lift it** from `concept/castle-3d-4.js` (`GATE` and its how-to comment, `warp`, `footX`, `archZ`, `roadX`, `inTunnel`, `spanGate`, `S.road`, the road material): one dark tunnel mouth over the whole road, a ring of pale and dark arch stones, portcullis teeth, twin towers. See `.shots/t4_close_gate.png`.
  Keep its numbers, its darkness and its ring; dress it in your own stone, roofs and lights, and change its towers' tops so no two cities' gates are twins. The south tower must not be cut by the board's edge more than it is there.

## The cities (one Opus artist each; own only your file)
Same world, same people: the crown's royal blue and gold on banners, shields and one landmark roof, so every city is OURS. What changes is the land, the stone, the roofs, the shape of the wall, what people live from. Each needs: its own silhouette at 1x (a stranger names the place), one great landmark, one moving
thing, one place to rest the eye, its own trees and ground at its feet that MATCH the board beside it (sample the board's own colours: shoot it with today's castle first), and calm roofs quieter to the back, the wall and gate read first (the lesson of Castle 4: groups of roofs, few tilts, lanes and air). No crosses, no faces.

| file | city | board to judge by (and a second) |
|---|---|---|
| `castle-3d-4.js` | **The Walled Town** (as approved, only the gate and what touches it change) | greenwood, gullwick |
| `castle-city-g2.js` | **The Forest Town** (Greenwood): younger, humbler: a stone gate in a timber palisade on a grassy bank, thatch and shingle, great oaks standing among the houses, a moot hall, beehives, an orchard, a treehouse watch | greenwood, wolfrun |
| `castle-city-g3.js` | **The Hill City** (Greenwood, the proud one): terraces climbing a green hill to a small blue-roofed keep, stairs and arches, hanging gardens, an aqueduct bringing water to a fountain | greenwood, millrace |
| `castle-city-r1.js` | **The Harbour of the North** (Rimewater): dark granite sea-walls under snow, steep slate roofs with snow lying on them, icicles, warm orange windows, a stone harbour in sea ice, a lighthouse fire, ships laid up | frostwake, whalebone |
| `castle-city-r2.js` | **The Timber Hold** (Rimewater): a log-and-stone rampart, steep stave halls with carved gables and turf or snow roofs, smoke, racks, a great fire in the square, northern lights kept for night; clearly ours, not the raiders' | skerryway, frostmere |
| `castle-city-h1.js` | **The Stilt Town** (Hollowfen): crooked timber houses on posts over black fen water, plank walks and lantern strings, reed thatch, willows, punts, a stone gate and causeway sinking a little; teal and amber light | bellmarsh, stillmere |
| `castle-city-h2.js` | **The Lantern City** (Hollowfen): old violet-grey stone, tall narrow gabled houses, crooked slate, mist round the feet, hundreds of warm windows against the dead land, a great lantern tower burning blue-white, crows, a moat of reeds | lichgate, graveroad |
| `castle-city-i1.js` | **The Forge City** (Iron Marches): red-brown brick and granite, heavy square towers, foundry chimneys with glowing mouths, a hammer-mill wheel, cranes, slag heaps, copper pipes and iron roofs, soldiers' barracks | ironford, kingsroad |
| `castle-city-i2.js` | **The Royal City** (Iron Marches, the last level): the capital itself, the grandest of all: white-gold walls, ranks of blue roofs, triumphal gate with two stone knights, domes and spires, statues, banners from every tower | citadel, stonewatch |

Boards outside the Greenwood have no new ground picture: use `realm=<id>&faction=<rime|hollow|iron>&px=0&works=1&calm=1&towers=&frames=1&sun=noon&newcastle=<name>` (a file `concept/castle-<name>.js` is `newcastle=<name>`, so `city-r1`). `gy` runs 122 .. 496 over the 60 levels: the layout must hold everywhere (check a
high, a middle and a low one on your chapter's real boards). The Hollowfen also under its red moon (`blood=1&light=1`), since that is its weather: torches and windows must look lit there.

## Sharing
Copy from `castle-3d-4.js` freely (houses, tiles, broken roofs, people's clutter) into your own file with your own prefix for every MATS / PAL name; import nothing from another castle. Don't edit the kit, `castle-td-live.js` or `shot.mjs`: report. At most 2 shots a call, crop close-ups; the machine is shared by several artists and slow.

## Before you report (about 60 tool calls)
Passes: silhouette and gate on the whole map at 1x, big parts, detail, crews, foes through the gate, damage 1-3 (`castle-lab.cjs`, `faction` and `realm` in its query), golden and sunrise, second board, a high and a low gate. Then hunt mistakes as in castle-five.md, plus those the last round had: a man with no floor under his feet, water with no source,
black blobs for roof holes (use brown rafters over a dark hole), a low sun's shadow cut in a straight line at x 640 (thin it in dithered steps), camouflage-blob lawns, floating spire feet, a road wider than what it leads to. Report under 200 words: what it is, WEAK, NOT CHECKED, shot paths with crop boxes.
