# Rimewater overhaul, round 1, panel 3: WATER (rivers, bridges, ponds)

Painter `concept/ovr1-water.js`, lab `ovr1-water.html`:
`?scene=today&ovh=0&realm=<id>&sun=<id>` for TODAY, `?scene=A|B|C&ovh=1&ovhset=rime_water&realm=&sun=` for an option;
`&x=&y=&w=&h=&zoom=` crops, `&frames=&dt=&cols=` makes a loop, `&save=1&name=` writes `.shots/ovr1_water_<name>.png`,
`&bk=stone|timber|mixed` puts another bridge kind under any option, `&towers=` the halls. The real engine and `draw()` run
on the real Rime board with the Rime army; the option fills the overhaul's `bakeWater`, `waterLive`, `openWater`,
`bridgesBack`, `bridgeFronts`, `deckLift`, `drawnSpans`, `apronRiver` slots. NOTE: `ovhSet()` reads only `[a-z]+` from
`?ovhset=`, so `rime_water` arrives as set "rime"; the painters register for whatever set the page reports, so this is
harmless in a lab page (each page has its own registry) but a build needs a real set name.

The Greenwood's approved pipeline is used as it stands: the distance field (`field.js`), its shelving depth, the live
water (`waterlive.js`, loaded as a blob copy with its palette swapped for the Rime's, a mask hook so no flow dash or
ring is drawn on ice, and its foam feet off). What changes is the ICE, the EDGES, the STONE and the water's COLOUR.

## The three ideas

- **A "the rock-and-ice gorge"** (river 1.2x wider): dark jointed basalt walls under a rounded snow cornice, icicles off
  the lip of a wall that faces us, a shelf of fast ice (snow-dusted, a lit edge, a dark wet line under its lip) along both
  feet, cold dark water between (the approved ramp in navy-teal). Ice-glazed boulders fallen to the shelf. Bridges: SNOWY
  GRANITE HUMPBACKS (one solid, battered, strips both flanks up-screen; snow on the copings and drifted along the deck's
  edges, packed snow in the flags' hollows, icicles hanging from the arch soffits). Meres: dark bowls ringed with fast ice.
- **B "the frozen river"** (river 1.3x wider): the river is iced over bank to bank: calm blue-grey ice, large drifts of
  snow lying on it with a blue lee, a long crack now and then; ONE open lead of deep black water winds down it (its line
  wanders across the channel), pans of ice afloat in it, a lit edge on the ice beyond and a wet black line round it.
  The current runs slower (flow 0.55). Bridges: RIME TIMBER TRESTLES on stone abutment ramps: plank deck, raked outer
  piles, X-braces in each flank, a rail, and a tall painted post at each bridge head (dark red / ochre bands) whose
  beast-head curls out over the road's end. Meres: frozen over, an open air-hole of black water in the deepest part.
- **C "glacial meltwater"** (river 1.1x wider): milky turquoise water straight off the glacier (a new seven-step ramp,
  same depth language, silt swirls), slumped snowbanks with a wet-shaded foot, snow-capped erratic boulders in clusters
  at the banks and now and then mid-stream, foam at their feet; the current runs faster (flow 1.25). Bridges: STONE PIERS
  AND ARCHES CARRYING A PLANK DECK with a timber rail (lower hump, 8.5). Meres: milky turquoise bowls.

All three: snow shade is blue-violet at every hour (`SNOW` ramp; the golden hour only warms a lit top, never the shade);
the bridge's thrown shadow is a blue-violet, not grey-brown.

## Stills (each 1680 x 1120 or a crop of it)

- Glacier Foot (two rivers, the confluence, two across spans), afternoon: `.shots/ovr1_water_glacier_{today,A,B,C}.png`
- Ice-Fjord (the up-screen crossing), golden hour: `.shots/ovr1_water_icefjord_golden_{today,A,B,C}.png`
- Frostmere (the meres), late: `.shots/ovr1_water_frostmere_{today,A,B,C}.png`

## Loops

(see the report at the end of this file)

## Cost (what a build would need)

- Water bake: ~200-350 ms in this headless lab (the Greenwood's field + one colour pass at 1 art px), once per sun. Live:
  the approved `drawLive` (blits), a frame measured 1.9-2.9 ms here against 2.3-2.7 for today on the same boards.
  Memory: the field (~a few MB while baking, dropped after), the live lanes.
- Bridges: ray-cast at bake, ~200-500 ms a span per sun in this lab (both layers), a few hundred KB each. A build bakes
  them lazily, one span a frame, as the Greenwood's do.
- Engine: (1) river WIDTHS: A 1.2x, B 1.3x, C 1.1x are drawn on the art only; to match, the realm's rivers widen (wider
  only, as the owner allows), which eats buildable ground at the banks and must be re-simmed. (2) Bridge SPANS: the
  humpbacks and trestles run onto land past the engine's `d0` / `d1` (their ramps), as the Greenwood's trestles do;
  `deckLift` returns their profile. (3) B: the River Watch's skiffs row the whole channel today; on a frozen river they
  should keep to the lead (their route, `patrolOf`, is the river's centre line, which the lead wanders off by up to
  ~0.35 of the half-width), or the lead must follow the centre line: say which. Landings / serpents do not use these
  rivers. (4) Today's mere ice (scenery-rime.js `iceBake`, drawn with the gate) must be off on these boards: the lab sets
  `REALM.rimeIce.mere = false`; a build sets it in the realm data. (5) Frostmere's meres are three engine ellipses
  each; the concept paints them as ONE bowl (depth from the union's shore), no engine change.
