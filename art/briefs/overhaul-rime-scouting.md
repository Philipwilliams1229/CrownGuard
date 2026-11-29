# The overhaul in the Rimewater: scouting (2026-11-29)

NOTHING here is built or drawn. Owner: "start identifying what aspects of the rimewater chapter we can apply visual
upgrades to. Look back at iron marches and greenwood for an idea as to what we will be bringing in as opposed to
building from scratch. Preliminary scouting phase." This is the survey, then the questions a first concept round
should answer, as `overhaul-iron-questions.md` was for Iron.

Shots of today (lab `ovh-millrace.html?realm=<id>&faction=rime&sun=<its own>`): `.shots/ovhb_rmscout_<realm>_3.png`
for frostwake, icefjord, frostmere, runestead, glacierfoot, sealrocks, drakesfell, jarlsfjord; 3x crops
`ovhb_rmscout_cropA_2.png` (Frostwake's shore) and `cropB_2.png` (Glacierfoot's gate, bridge, icefall row).
Local to this container, not committed.

## Where the other two areas stand

- **Greenwood:** all 15 boards on the overhaul, on main (`overhaul/*.js`, set "greenwood").
- **Iron Marches:** all 15 boards built, but ONLY on branch `claude/cool-cannon-tz47ct` (126 commits, not on main,
  waiting on the owner's notes; review page slug be52c81a-f49a-4c9b-afd0-c02307f44331). It added PAINTER SETS
  (`ovhSet`, `register(name, impl, set)`), Iron's modules in `overhaul/iron/`, storm slots, and engine data for
  places (`data/iron-places.js`: `blocks` + decor a place replaces). **A Rime build must start from that branch
  (or after it reaches main)**, or it would rebuild the set machinery a second time.
- **Neither touched the sea.** Coast boards in both chapters keep today's sea and beach (coast.js). There is no coast
  slot in the registry.

## The Rimewater's 15 boards by what they hold

| kind | boards | today |
|---|---|---|
| coast (9) | frostwake, skerryway, whalebone, wolfsound (inlet), sealrocks, saltreach, krakenfirth, skaldhold, jarlsfjord | today's sea with fast ice, grey shingle, floes / bergs / seals / skerries; landings on 7 |
| river (3) | icefjord (1 river), glacierfoot (2 + a confluence), drakesfell (1, three bridges) | dark band, thin ice rim, today's flat stone slab bridges |
| ponds (2) | frostmere (7), bergwater (5) | iced ponds with floes |
| dry (1) | runestead | the stone rows |

Pieces (`scenery-rime.js`): rmspruce, rmrock, rmcairn, rmrunestone, rmskaldstone, rmwhale, rmboat, rmlongship,
rmrack, rmicefall, rmsealrock, rmtussock, rmlonghouse, the glacier gate (rmgate / rmice). Sculpted in the 2026-11-15
sweep, but at the old scale and density, before the overhaul's standard. Sun plan: every hour used (SUN_PLAN.rime).

## What we BRING IN (exists; adapt, don't redraw from zero)

From the overhaul's shared machinery (Greenwood, main):
- The slot registry, the switch (`look`, `ovhSet: "rime"`), `ovh-millrace.html` / `ovh-identity.html`, the per-board
  `PLANS` / `LAYOUTS` / `blocks` pattern, the rollout order (one pilot board, then the rest).
- Water: `field.js` (distance field from the engine's own river segments), `waterlive.js` flow, the LAKE bodies
  (mere / tarn / reed fen) for Frostmere's and Bergwater's ponds with an ice rim.
- Trees: `treeart.js` welded trunks and crowns, the wood edge (`wood.js`), `sway.js`, and `life.js` (wildlife that
  flees: here hares, ptarmigan, foxes, seals hauled out).
- Places: `decor-kit.js` / `decor-layout.js` / `lights.js` (`noteLamp`) for a lived-in place with its own lights.
- The apron running past the board's edge (`apron.js`, `meadow.js`'s method for a snowfield).

From the Iron set (branch):
- `iron/water*`: the GORGE (rock banks) fits Ice-Fjord, Glacierfoot and Drakesfell as rock-and-ice gorges.
- `iron/bridges.js`: the humpback + the flat up-screen bridge (lift 0) on the up-screen rule; re-skinned in snowy stone
  or as a Rime timber bridge (the Greenwood's trestle kit is the other donor).
- `iron/crags-kit.js`: erratics and the crag line, for Rime rocks, ice crags and the icefall.
- `iron/tree-art.js`: dark conifers and the weather-driven wind (storm k there; blizzard k here).
- `iron/places-kit.js` / `work-*.js`: the beacon (fire always lit), stockade, the Opus-drawn inn's standard for the
  longhouse.
- The storm slots' pattern, for a blizzard look of its own (new slots, same seams).

Already done and kept: the Rime army, the longship landing / sinking, the serpent's boil, the frozen hall
(fx round 4), the sea's ice sheet cap (`SEA_CAP` 11, keeps the River Watch's water open).

## What we BUILD NEW (no precedent)

1. **The sea and the beach** (9 boards, the chapter's signature). Seen today: bays with hard straight sides
   (Frostwake, the Seal Rocks read as a cut-out rectangle), a flat grey shingle band, floes all one shape. Needs a coast
   slot (or set) and touches engine truth: landings put their parties on the sand line, `atWaterEdge` docks, the
   kraken / serpent routes, `SEA_CAP`. Art only on the same waterline first, as the rivers were.
2. **The snow ground.** Today's sastrugi are one blue smear repeated over the whole board, the same on every board.
   The Rime's answer to the calm meadow: drifts, wind-scoured patches, rock and dead grass showing, frozen pools,
   varied by board. The owner once said terraces "look cool on rimewater": height (snow scarps, ice steps) could
   be tried here.
3. **The road.** A flat grey band with a hard, even edge, the same width everywhere (the brief says old flagstones
   show through trodden snow; at board size they don't). Iron's patched paving is the method, not the look.
4. **Shadows on snow at low sun.** Under golden / late suns the edge wood's long shadows lie brown on the snow
   (Frostmere, the Jarl's Fjord): they read as mud. Snow shade should go blue-violet. A daygrade / sunset tint per
   chapter, small and worth doing early.
5. **The spawn glacier** reads as a flat pale slab on the board's edge; the **icefall row** on Glacierfoot is
   identical crystal clusters in a line, like a fence.
6. **Places.** The story (art/story/2-rimewater.md): "each level saves a fishing town or a harbour fort." Today that is
   one to three small longhouses and a drying rack. Candidates: a fishing hamlet (longhouses, racks, boats drawn up,
   smoke, lamps), a harbour fort / jetty, a clan beacon, a whaling strand. Mostly new drawing (Opus artists, per the
   "More Opus in the drawing" rule).
7. **The blizzard's look** (not checked in this pass; Iron got a storm look of its own).

## Not in the overhaul so far, worth asking

- **The castle** is the same crown sandstone in every chapter, with a dusting of snow at its edge. No overhaul has
  touched it.
- **The story moves the Rimewater to chapter 2.** It then follows the Greenwood, and its look should read as a
  second triumph, not the frozen far end of the map. The campaign map's region moves with it (later).

## Questions for the owner (the lead's suggested answers in brackets)

1. Mood: wild coast (ice, rock, sea), the coast's towns (fishing hamlets, harbour forts), or a mix by level?
   [mix: strands and skerries first, towns in the middle, the Jarl's war host at the end, as the story's movements]
2. Season and light: deep winter, or late winter with thaw (dark water, bare rock, slush on the road)? Snow shadows
   blue-violet at every hour? [deep winter; blue shadows]
3. The sea: keep today's sea and fix its shapes, or a full overhaul (shelving ice, beaches, surf against fast ice)?
   [full overhaul, the chapter's centrepiece]
4. Rivers: Iron's gorge in ice and rock, or something of their own (frozen channels with open leads)?
5. Bridges: snowy humpbacks, Rime timber bridges, or both by board?
6. Height: try snow terraces / ice steps here (parked in the Greenwood)?
7. Trees: snow-laden spruce only, or a mix with birch and dead pine? Wildlife?
8. Places: which recur: the fishing hamlet, the harbour fort, the beacon, the whaling strand?
9. The castle: snow on the castle in this chapter, or leave it?
10. Order: Iron to main first? A pilot board (suggested: Whalebone Bay or Frostwake Strand, coast + landing), then
    the rest?

## Suggested first concept round (if the owner agrees)

Five panels on real Rime boards, each beside TODAY, A / B / C, stills and playing loops (inline in the page): the sea
and beach with a landing on Frostwake; the snow ground and road on Runestead; a river gorge and bridge on Glacierfoot;
the fishing hamlet as a place on Whalebone Bay; spruce, rocks and the icefall on a ground panel.
