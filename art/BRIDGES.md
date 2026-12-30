# Bridges: how a Crownguard bridge is built (2026-11-30, owner request)

The owner, after sending bridges back round after round: they "don't connect all the way across",
there is "land in the water", rivers "flooding the corners", bridges sitting "on embankments" instead
of on the path, and in general they "don't follow physics". This page is the law for every bridge,
in every chapter, in every future graphics pass. Read it before drawing, planning or reviewing one.
It sits ABOVE any concept, brief or option sheet: a design that breaks a rule here is rejected
however good it looks.

Its companions:
- `art/briefs/bridges-upscreen-rule.md`: how to DRAW a span that runs up the screen (Fable's
  answer). This page says what must be true; that one says how the camera shows it.
- `art/STYLE-GUIDE.md`, "Bridges and boats": today's painters and labs.

**Who draws which bridges** (a new bridge goes through one of these, never a fourth painter unasked):

| Chapter | Painter | Kinds |
|---|---|---|
| Greenwood | `src/render/overhaul/bridges.js` + `bridge-bake.js` (`KINDS` per realm) | toll / mill / farm trestle, `flat` / `flatlamp` (today's bridge updated) |
| Iron Marches | `src/render/overhaul/iron/bridges.js` (`planSpans`) | humpback (1 arch, or 3 at 40 / 30 / 30 %); (fort and ruin are drawings in `concept/ovi5-water.js`, not in the game); an up-screen skew span is today's bridge |
| Hollowfen, Rimewater | `src/render/bridge.js` (`REALM.bridge.kind`) | fen timber, stone |

All three read the same span from `BRIDGES` (data/terrain.js), which is centred on its water, so every
painter lays its arches and supports mirrored about the span's middle (u = 0).

**The decisions so far (owner, 2026-11-30), in one place:**
1. Supports mirrored about the span's middle; the middle opening is the boats' and the widest.
2. If the water cannot take three EQUAL arches each wide enough for a boat: ONE long span, no support in
   the water at all.
3. The span is centred over the water across the road's full width (terrain.js), so a bridge never looks
   shoved to one side of its river.
4. No stray footings at the corners of a stone span across the screen.
5. On a deck narrower than the road, the walkers' feet are kept on it (`deckPose`).

Order of work: **skeleton first, skin last.** Get the plan (where every piece stands) right and
checked against the numbers below before any plank, stone, moss or lamp is drawn. A pretty bridge
with a wrong skeleton is sent back whole.

---

## 1. The ground truth the engine gives you (never change these from art)

| What | Where | Value | What it means for you |
|---|---|---|---|
| Where a bridge is | `BRIDGES` (`src/data/terrain.js`) | `{ x, y, a, d0, d1 }` per span | `(x, y)` the middle of the span, `a` the road's heading there, `d0..d1` the stretch of road it covers. Found wherever the road's centre line is wet, then CENTRED on all the water the road crosses across its full width (64), plus 8 each side (owner, 2026-11-30: "make the bridge centered over the water"). Arches and supports are mirrored about this middle. You never move or resize a span from art. |
| The road | `PATH_HALF` (`data/constants.js`) | 32 (road 64 wide) | The whole road is 64 wide; it must stay dry and continuous right up to the deck. |
| The lanes | `LANE_OFF` | 21 (spawn jitter +-3) | Walkers' feet reach 24 off the centre line. Their bodies need ~5 more. |
| The deck's walk band | `BRIDGE_HALF` | 35 | Anyone within 35 of the centre line, along the span, is lifted onto the deck. |
| The walk surface | `archAt` / `bridgeLift` (today), `deckLift` (overhaul slot) | rise 8 at mid-span (today), plateau 10 with 20-unit ramps (overhaul trestles) | Feet are drawn at THIS height. The deck you draw and this function must be the same curve. |
| Where water is | `inRiver(x, y, margin)`, `riverPast` | rivers 22-48 wide on most boards | The only truth about wet and dry. Sample it; never eyeball the river picture. |
| Where a walker's FEET are | `e.y + e.size * 0.55` (foes), `u.y + 9` (soldiers) | a goblin's feet ~8 south of its (x, y) | The lane numbers above are the BODY's. On a span across the screen the feet land ~8 further south: the near lane's feet reach +32. A deck narrower than that needs the overhaul's `deckPose` (feet eased into the walkway, room for the body's width) or it must be wider. |
| Where boats go | `RIVER_ROUTES` (the river's centre line), `underBridge`, `routeSpans` | skiff hull ~15 long, ~8 wide, a gunner standing in it | A River Watch skiff rows down the MIDDLE of the river and under every span on its stretch. |
| Water level | the banks' height field (style guide, "Where the river meets a span") | water 2 below the bank | Everything in the river stands in water 2 below road level. |

If a design seems to need any of these changed (a wider river, a longer span), STOP and ask the
lead: it touches barricades, floods, puddles, skiffs, the campaign map's water checks and the sims.
The owner allows rivers to get WIDER, never narrower.

---

## 2. The skeleton: every load reaches the ground

A bridge is a load path. Trace it from a walker's feet to the riverbed or the bank and every link
must be DRAWN:

**walker -> deck (planks / setts) -> what the deck lies on (stringers / vault) -> what holds those
up (caps, bents, piers, arches) -> what holds THOSE up (piles, pier footings, abutments) -> ground
(riverbed under water, or solid bank).**

Rules:
1. **Nothing floats.** Every member touches the member that carries it. A cap with no pile under
   it, a stringer that ends in air, a rail post that stops short of the deck: rejected.
2. **Nothing hangs off the edge unsupported.** The deck may overhang its outermost stringer by at
   most 2 units. Lamps, banners and huts stand on something drawn (a post, the bridgehead, the bank).
3. **Supports stand IN the water or ON the bank, never on grass beside the bridge.** A pile on dry
   land that is not part of an abutment is a fence post, not a bridge.
4. **Supports go straight down.** Piles and piers are vertical in the world (they show as vertical
   lines on screen too: the camera looks north, it does not lean them). Raked piles lean OUT from
   the deck, symmetrically, never in, never one side only.
5. **Spans between supports fit the material:**

   | Kind | Clear span between supports | Depth under the deck | Notes |
   |---|---|---|---|
   | Timber beam / trestle | 6-9 units between bents (`SPEC.step` 6-7), except ONE navigation bay | stringers 1-2 units | Bents in rows ACROSS the river, each bent = cap + 2-4 piles + X brace. Mirrored about the river's middle (bay first, then evenly out to each bank). No brace ever crosses the bay. Water too narrow for the bay plus a bent each side: no pile in the water at all, one clear span on its abutments. |
   | Navigation bay (any kind) | 18-20 units clear (`NAV_BAY` 19), centred on the river's centre line; a stone bridge with several arches makes it the WIDEST arch (`NAV_WIDE` 26) | | No pile, pier or brace inside it. See section 5. |
   | Stone arch | ONE arch unless the water under the deck's middle fits three EQUAL arches each at least `NAV_BAY` clear (about 66 wide: only Ironmouth today) | arch ring 2-3 units at the crown | Then the middle (boats') arch is the widest and the side arches are MIRRORED about it, about `SIDE_SPAN` 18 apart, the same count on both faces. A cutwater nose upstream on each pier. Arches round or segmental, never pointed, never flat. (Owner, 2026-11-30: "symmetrical"; "if there isnt space to do two evenly, and still have space for a boat ... just one long one". bridge.js `piersOf`, `mirrored`.) |
   | Fen / broken timber | as timber | | Broken planks are allowed; a broken STRUCTURE (a missing pile under a cap) is not. Decay is in the skin. |

6. **The deck's curve is the walk curve.** Draw the deck from the same profile function the engine
   lifts walkers with (`archAt` for today's bridge, the overhaul's `z(u)` from `planSpan`). If you
   change the profile, change the lift function in the same commit (overhaul: `deckLift`).
7. **Slope:** a ramp never climbs more than 1 in 2 (0.5). A trestle's 10 units of rise need 20 of
   ramp each end (the overhaul's `R` 20).
8. **Rails** run the whole length of the deck, both sides, continuous, at one height above the deck
   (they follow the curve). A post at every bent (or every 6-8 units on an arch). No gap in a rail
   except at the bridgehead where the road comes on.

---

## 3. Shore to shore: the bridge covers ALL the water the road crosses

This is the owner's most repeated note.

1. **The deck starts and ends on dry land across the road's WHOLE width.** On a slanted crossing
   the centre line leaves the water before the outer lanes do: the deck runs on until every point
   from -32 to +32 across the road is dry, then 3 more (`END_LAND`). Today's painters already do
   this (`endsOver`, `planSpan`'s `uN / uS` scan over the deck's full width): reuse them, never a
   fixed length.
2. **Abutments stand at the bank line.** Each end of the bridge sits on an abutment (a timber crib,
   a stone pier-head or earth held by wing walls) whose WATER face is exactly where the river's
   bank is. Not set back on the grass (a gap of water at the road's end), not pushed out into the
   river (land in the water).
3. **No water in the corners.** Look at the four corners where the deck's edges meet the bank. The
   ONLY things allowed there are: the bank itself (its earth face / coping), the abutment, and its
   wing walls running ALONG the bank on the land side. Water showing in a wedge between the road's
   edge and the deck's edge, or between the deck and the bank, is the "flooded corner": rejected.
   Fix it by extending the deck or the wing wall, never by painting grass over the water.
4. **No land in the water.** Between the two banks, under and beside the deck, the river is the
   river at its full width: no grass, earth, sand bar or bank face inside the river's band except
   pier and pile footings (each with a wet line and a wake). The river is NOT narrower under the
   bridge than either side of it.
5. **The bank stays the bank.** The river's own bank line (water.js) runs up to the abutment on
   both sides and meets it. Do not redraw the bank to suit the bridge.

---

## 4. On the path, not on an embankment

1. **The bridge's axis is the road's heading** at the span (`b.a`). The deck is centred on the
   road's centre line. Never offset sideways, never turned to a "nicer" angle.
2. **The road runs straight onto the deck.** The road's dirt / flags carry right up to the
   bridgehead and the deck takes over at the same width or a little narrower with a visible taper
   (the bridgehead posts). No step, no grass strip, no gap.
3. **Ramps are ON the road.** When a design rises higher than the engine's arch, its ramps run
   along the road onto land (the overhaul's 20-unit ramps), inside the road's width. The ground
   beside the road is NOT raised into an embankment to meet the bridge, and the bridge does not sit
   on a mound beside the road. Wing walls are low (bank height), along the bank, and short.
4. **Nothing of the bridge blocks the road.** Huts, lamps, banners and posts stand outside the
   road's 64 width (`PATH_HALF` + 1 at least), never in a lane.
5. **Clear walkway:** between the rails' inner faces at least 50 wide (+-25), so a walker in an
   outer lane never stands in a rail. The overhaul's `hw` 26 is the minimum.

---

## 5. Boats pass under

1. **The navigation bay** is 18-20 units wide, centred on the river's centre line at the crossing
   (the skiffs' line: `RIVER_ROUTES`), and has NOTHING in it: no pile, brace, pier, sluice or
   fallen timber. `planSpan` already plans one (`uc +- 9.5`): keep it.
2. **Headroom:** over the whole bay the underside of the structure is at least 8 units above the
   water (a skiff's gunner stands about that tall). Today's arch (8 above the road at mid-span, the
   water 2 below the road) and the overhaul trestles (10) both clear it; a lower design does not.
3. **The skiff is drawn UNDER the deck** while `underBridge()` says it is under, and the river must
   look like it continues under the bridge: the water, its current streaks and the gloom band run
   through, and the skiff vanishes under one edge and comes out at the other.
4. **Up-screen spans** (the road running up the screen, so the river runs across under it): the
   boats pass from side to side through the bay. The bay is a gap between two bents drawn at full
   height, not a missing chunk of deck.

---

## 6. The camera, height and light (summary; the detail is in the style guide)

- 3/4 top-down, looking north: we see TOPS and SOUTH faces. A point z high is drawn z up the screen.
  Bridges do NOT use the castle's `LEAN` slant.
- **Across spans** (road left to right, river running up the screen): show the south face (arches or
  bents in elevation), the deck's top, the near rail in front of walkers. The north face is hidden.
- **Up-screen spans** (road running up the screen): follow `art/briefs/bridges-upscreen-rule.md`
  exactly: battered flanks as narrow strips on BOTH sides, plank spacing that changes with slope,
  far wing walls in elevation, no rotated or sheared side view.
- **Diagonals:** the same solid in its own (u, v, z) frame; posts stay vertical on screen.
- **Height must read** from things the camera can see: south faces, flank strips, the gloom band and
  thrown shadow on the WATER (zero at the ramp feet, never a rectangle over land), skiffs vanishing
  under it, reflections of an across span's arches in the water below it.
- **Light** comes from the level's sun (`DAY.side`, upper left at noon): the sunward flank lit, the
  other shaded. Baked once per span and sun.
- **Draw order:** water -> gloom and shadow -> skiffs under -> piles, piers, strips, far wing walls ->
  deck and side rails -> walkers (lifted) -> front strips (near rail of an across span; bridgehead
  posts and lamps of an up-screen span) sorted with the actors.

---

## 7. Per chapter: material, not structure

The skeleton rules above are the same everywhere; only the skin changes.

| Chapter | Today's kind (`REALM.bridge.kind` / overhaul `KINDS`) | Skin |
|---|---|---|
| Greenwood | timber; overhaul: toll / mill / farm trestle, `flat` / `flatlamp` | warm oak, the road's dirt onto the deck |
| Iron Marches | stone | the road's flags carried over, parapets, voussoirs, starlings |
| Hollowfen | fen | grey wet timber, moss, broken planks, rope, a teal lamp |
| Rimewater | stone, snow-laden | snow on parapets and deck edges, ice at the pier feet |

The owner's picks for the overhaul: all three kinds (trestle, humpback, today's updated) with
variety by area; decks match the area's road. Variety between spans on one board is good;
four identical spans on one board needs the owner's say-so (Wolfrun's four toll trestles have it).

---

## 8. Before you report (an artist must answer every line, with a shot)

**The quick way:** `node scripts/bridge-sheet.mjs [only=realm,...] [stage=1]` shoots every span in the game
(or the realms named) into `.shots/bridges/`, and with `stage=1` a goblin on every lane of each deck too
(dev server running; Playwright, so a cloud container, not the owner's Mac). Look at every one.

Shoot EVERY span you touched (not one example), cropped to the span plus 30 units of bank each
side, at board size (zoom 1) AND zoomed (2-3x), at noon and at one eastern sun. Labs:
`ovh-millrace.html?realm=<id>&faction=<f>&sun=<s>&towers=&behind=0&frames=3&x=&y=&w=&h=&zoom=&tag=`
(overhaul boards) and `bridge-water-lab.html` (today's bridges). The list of every span on every
board, with coordinates, is printed by the snippet at the end of this page.

For each span, answer yes / no:
1. **Load path:** can you trace every walker's weight to the riverbed or the bank through drawn,
   touching members? Any floating cap, stringer, post or lamp?
2. **Shore to shore:** is every point of the road's full width dry where the deck ends, on both ends?
3. **Corners:** in all four corners, is there any water outside the deck between the road and the
   bank? (Must be none.)
4. **Land in the water:** any grass, earth or bank face inside the river's band other than footings?
   Is the river as wide under the bridge as beside it?
5. **On the path:** is the deck centred on the road and turned to the road's heading? Do the ramps
   lie on the road, with no raised ground beside it?
6. **Boats:** is the navigation bay 18-20 wide on the river's centre line, empty, with 8+ units of
   headroom? Shoot a skiff passing under (`riverwatch` in the lab's `towers=`).
7. **Walkers:** shoot foes crossing: are their feet on the deck all the way across (no sinking at
   the ends, no floating mid-span), and do they pass behind the near rail of an across span?
8. **Supports:** vertical (or raked symmetrically outward), standing in water or on the abutment,
   each with a wet foot line and a wake downstream in the water?
9. **Camera:** across = south face shown; up-screen = flank strips on BOTH sides, no rotated
   elevation; thrown shadow only on water, zero at the ramp feet, on the side away from the sun.

Any "no" is not reportable: fix it, or report it BLOCKED with the shot and what you need.

## 9. The rejects so far (so nobody repeats them)

- A deck that stops short of the bank on the outer lanes of a slanted crossing (water wedge at the
  road's corner). Fixed in today's bridge by `endsOver`.
- Grass or a bank face painted inside the river beside the deck ("land in the water").
- The bridge on a raised mound or embankment beside the road instead of ramps along the road.
- An up-screen span drawn as an across elevation sheared sideways: arches as lozenges, a truss lying
  flat on the grass like a fallen fence, a flank on one side only.
- Bents evenly spaced across the whole river with no navigation bay; piles in the boats' line.
- A thrown shadow drawn as a rectangle over the grass.
- The up-screen farm trestle reading as a plank way on the ground (no height cue); across trestles
  so bulky (splayed rails, wide ramps) they fill the crossing.
- A deck curve drawn differently from the lift curve, so walkers float over or sink into it.
- Walkers' legs hanging below the near rail of a trestle across the screen, and outer lanes straddling
  the side rails of one up the screen (2026-11-30, all Greenwood trestles): the deck was 52 wide but
  feet are drawn ~8 south of a figure's point and bodies are ~6 wide. Fixed by `deckPose`
  (overhaul/bridges.js). Test it staged, never on a random frame: `ovh-millrace.html?realm=&stage=K&pose=0|1&frames=1`
  puts a goblin on each lane of bridge K (pose=0 = the fix off).

---

### Listing every span (paste into a lab page's console, or a playwright `page.evaluate`)

```js
const M = await import("/src/data/maps.js"), T = await import("/src/data/terrain.js");
for (const id of Object.keys(M.REALMS)) {
  M.selectRealm(id);
  if (T.BRIDGES.length) console.log(id, T.BRIDGES.map((b) =>
    `${Math.round(b.x)},${Math.round(b.y)} a${Math.round(b.a * 180 / Math.PI)} len${Math.round(b.d1 - b.d0)}`).join(" | "));
}
```

As of 2026-11-30: 42 spans on 18 boards; across (a 0 / 180) and up-screen (a +-90), no diagonals.
Overhaul (Greenwood): Thornbrook 1, Millrace 3, Wolfrun 4 (all up-screen). Old style: Ironford 3,
Coldwater 4, Ironmouth 1 (116 long), Grave Road 3, Bellmarsh 1, Cairnfields 3, Throne of Dust 1,
Drownholm 6, Lantern Fen 1, Dead Weir 3, Ice-Fjord 1, Glacierfoot 2, Drakesfell 3, and the test
boards rimefjord / rimeriver.
