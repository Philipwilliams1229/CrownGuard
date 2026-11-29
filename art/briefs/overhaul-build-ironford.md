# The Iron overhaul, built: Ironford first (2026-11-29, owner: "Everything else looks ready")

ONE Iron board, Ironford (`ironford`, level ir3), gets the approved Iron look in the real game, behind the overhaul's
switch, so the owner can play it before any other Iron board is touched. Every other board stays pixel-identical and
sim-identical. Read first: `art/briefs/overhaul-build-millrace.md` (HOW the Greenwood was built: slots, seams, rules,
checks; all of it holds here) and the Iron concept briefs `overhaul-iron-round1.md` ... `round6.md` (WHAT was
approved). The approved pictures are the concept painters `concept/ovi5-*.js` (water, places, crags, storm, inn) and
`concept/ovi4-trees.js` with the round-4 WEAK deep-wood colours (the owner's pick).

## The owner's choices for Ironford (2026-11-29)

- River: **B, the granite gorge** (the walled river goes to a camp board later). Course and widths UNCHANGED (art
  only, as in the Greenwood). Bridges: the up-screen (middle) crossing = today's bridge as approved in round 6 (no
  side pieces, plain paving, walkers at lift 0: a per-bridge lift factor, see `concept/ovi5-water.md`); the other
  crossing in the gorge's own humpback as drawn on the gorge panels.
- Crags: **B, erratics** (Greyhelm B with round 6's tops). The paved road (flags, worn and patched, no ruts).
- Places: **the beacon** only (C, the timber tower in its palisade, off the road), fire always lit.
- Trees: the Iron set (dark conifers that never change colour, gold airy larch, red rowan, orange oaks, ochre aspen,
  leaning Scots pines), the wood edge in the round-4 deep-wood colours, falling leaves.
- Wind: **follows the storm**: calm with no storm, mild at a mild storm's height, strong at a fierce one's, easing in
  and out with the storm's k (read `g.weather`; art only).
- Storm: yellow lightning, the yellow paralyze sparks (round 7's c-hooks, longer paths, some across the body) on
  stunned foes, soldiers and struck halls, wet dark stone and glossy paving, the puddle strike's look. Ironford's own
  level may have no storm (the chapter plan starts storms after its first third): check it in Free Play / labs with
  `weather=storm:1`.

## The switch

`look: "overhaul"`, `ovhSet: "iron"`, `season: "lateautumn"` on the `ironford` realm (lead, last, after the builders'
work is checked). Iron modules live in `src/render/overhaul/iron/`, register with `register(name, impl, "iron")`
(src/render/overhaul/index.js), and are imported from `iron/all.js` (lead). Shared slots are combined in
`iron/wire.js` (lead). Flags: `ovhFlags("iron")` (set them from your module: `ovhFlags("iron").hem = false`).
Labs: `ovh-millrace.html?realm=ironford&ovh=1&ovhset=iron&faction=iron&sun=&weather=storm:1&frames=6&tag=`.

## Builders (each ports their OWN concept panel; owns only the files named)

- **W, water + bridges** (`iron/water.js`, `iron/bridges.js` + helpers `iron/water-*.js`): slots `bakeWater`,
  `waterLive`, `openWater`, `apronRiver`, `bridgesBack`, `bridgeFronts`, `deckLift`, `drawnSpans`. The pond (132, 300)
  as a small gorge pool. Publish `waterDist` / `openWater` first.
- **T, trees** (`iron/trees.js` + `iron/tree-*.js`): `owns`-half `ownsTree`, `drawTreeDecor`, `treeShadowItem`,
  `treeDrawables`, `treeFrame`, `treeKey`; the wood edge; the storm-driven wind.
- **C, crags + road** (`iron/crags.js`, `iron/road.js`): `ownsCrag`, `drawCrag`, `cragShadowItem`, and the road's
  paving through `ground` / `groundMarks` (or tell the lead which seam the road needs: today's paving is road.js).
- **P, the beacon** (`iron/places.js`): `ownsPlace` / `placeDrawables` / `placeShadowExtras`, `blocks` ellipse for it
  (report numbers: the lead adds them to the realm), its fire as `noteLamp` light, always lit, brighter at low sun.
- **S, storm look** (`iron/storm.js`, reads only): the yellow bolt sprite and yellow sparks through new slots the
  lead adds in weatherbake.js / weatherfx.js / statusfx.js (`stormBolt`, `stunSparks`, `hallShock`, `wetGround`); the
  puddle-strike look on the puddle's own shape.
- **Lead**: the seams and slots, `iron/wire.js`, the per-bridge lift factor, the realm data, the puddle strike in the
  ENGINE (`art/briefs/iron-puddle-strike.md`: puddles to `src/engine/puddles.js`, the rule, pips block it, sims), the
  checks below.

## Rules

As the Millrace brief section 4: own only your files; `node --check` after every edit; nothing in src/ imports
`concept/`; bake per sun, drop on `onDay`, no per-frame getImageData; report MB and ms; every other realm unchanged
(your code runs only through the "iron" set's slots); NOT CHECKED where you didn't look. Dev server
http://127.0.0.1:5173 has a watchdog: on a failed load wait 30 s and retry 3 times, then say BLOCKED.

## Checks before the owner sees it (lead)

`ovh-identity` (every other realm x sun unchanged; the Greenwood boards too); `sim.mjs --level ir3 --endure`;
`--chapter iron --endure` seeds 1-2 for the puddle strike (print `pool-strikes`); frame time vs today's Ironford; bake
memory; a look at its own sun, golden, sunrise, noon, storm (mild and fierce), Blood Moon in Free Play.

## STATUS

- 2026-11-29: brief written; the painter sets are in (`b0771fc`, identity unchanged); builders dispatched.
- 2026-11-29 (evening): all five builders in and wired (`iron/all.js`, `iron/wire.js`, storm slots in overhaul/index.js
  with seams in weatherfx.js, fx.js, pix/halls.js, enemies.js). Ironford switched on (`look`, `ovhSet: "iron"`,
  `season: "lateautumn"`, the beacon's `blocks`, `layout: 1`). Checks: ovh-identity on the other boards identical;
  ir3 `--endure` 829 / 593 -> 813 / 671; frame +1 ms (7.1 vs 6.1 headless); noon, golden, sunrise, afternoon, Blood
  Moon and a storm at its height looked at. Shots page: private Artifact "Crownguard: Ironford, built" (slug
  406d3aaa-f87d-4aaa-b856-6cc0ee997664). On the branch, not main; awaiting the owner's play.
