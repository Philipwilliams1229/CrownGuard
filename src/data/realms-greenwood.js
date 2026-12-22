// ============ MORE GREENWOOD REALMS ============
// Battlefields added to the vale when the chapter grew from eleven levels to
// fifteen (2026-10-03). maps.js calls this with its greenwoodVariant(...)
// helper (the vale's meadow, palette, water and light) and merges what it
// returns into REALMS, so this file never imports maps.js (no import cycle).
//
// Four boards that each ask something the first eleven don't:
//   gullwick     THE STRAND    the longest straight in the vale walks the beach:
//                              towers can stand on one side of it only, and the
//                              sea behind will float a River Watch
//   millrace     THE MILL      the road walks the mill island between the race
//                              and the Foxwater: water on both hands, and the
//                              footings are thin strips along the banks
//   thistlecrag  THE CRAGS     vertical switchbacks with a ridge of crags
//                              between every pair of lanes: the spots that
//                              would watch two lanes are mostly solid rock
//   kingstones   THE RING      the road loops round the stone ring and crosses
//                              its own track; the ring's heart watches the
//                              whole loop, and the stones leave room for little
// Each keeps the water the campaign map promises for it (a coast, a river,
// none, none) — scripts/check-map-water.mjs holds the two to each other.
//
// Hand-placed `decor` is in grid px (x = 48·col + 24, y = 48·row + 24, before
// the border); a decorRecipe's count INCLUDES the hand-placed pieces.

import { addFootprints } from "./terrain.js";

// The vale's own pieces (src/render/scenery-vale.js) block building as wide
// as they stand.
addFootprints({
  menhir: 8, stonefall: 12, trilithon: 16, watermill: 14, cottage: 15, boat: 13,
  netrack: 13, creels: 8, marram: 6, thistle: 6, skeps: 10, haywain: 17,
});

// a hand-placed piece at a grid position (v: which look, where a piece has several)
const at = (c, r, t, s = 1, dx = 0, dy = 0, v) => ({ x: Math.round(48 * c + 24 + dx), y: Math.round(48 * r + 24 + dy), t, s, ...(v != null ? { v } : {}) });

// a ridge of crag down column c: crags and boulders zigzagging either side
// of the line, bigger mid-ridge and smaller at its ends, with heather in the
// clefts beside them, so it reads as one broken spine, never a stacked row
const RIDGE = ["ircrag", "rock", "ircrag", "ircrag", "rock", "ircrag", "rock", "ircrag"];
const ridge = (c, rows) => rows.flatMap((r, i) => {
  const t = RIDGE[(i * 3 + Math.round(c * 2)) % RIDGE.length];
  const k = Math.sin(c * 7.1 + r * 3.3), side = i % 2 ? 1 : -1;
  const end = Math.min(i, rows.length - 1 - i);   // 0 at the ridge's two ends
  const sz = (t === "rock" ? 1.2 : 1.0) + Math.min(end, 2) * 0.1 + 0.12 * Math.abs(k);
  const out = [at(c, r, t, sz, side * (5 + 4 * Math.abs(k)), 6 * k)];
  // heather in the clefts, and here and there a thistle instead
  if (i % 3 === 1) out.push(at(c, r, i % 2 ? "thistle" : "irheather", 0.9 + 0.2 * Math.abs(k), -side * 16, 4));
  return out;
});
// a drystone field wall along row r from column a to b, end to end
const wall = (a, b, r) => {
  const out = [];
  for (let c = a; c <= b + 1e-6; c += 0.56) out.push(at(c, r, "irwall", 1, 0, Math.sin(c * 2.3) * 2));
  return out;
};
// the Kingstones' ring, stone by stone round from the east: [type, size, look]
const RING = [
  ["menhir", 1.05, 0], ["menhir", 1.0, 3], ["menhir", 1.1, 2], ["stonefall", 1.0, 0], ["menhir", 1.0, 1],
  ["menhir", 1.1, 0], ["trilithon", 0.9, 0], ["menhir", 1.05, 3], ["menhir", 0.95, 1],
];
// rows from a to b every `step`, leaving out the saddles (rows near `gaps`)
const span = (a, b, step, gaps = []) => {
  const out = [];
  for (let r = a; r <= b + 1e-6; r += step) if (!gaps.some((g) => Math.abs(r - g) < step * 0.9)) out.push(+r.toFixed(2));
  return out;
};

export default function moreGreenwoodRealms(greenwoodVariant) {
  return {
    // ---- Gullwick Sands ----
    // The road comes down out of the wood through the dunes, then walks the
    // strand for nine tiles with the sea at its back before it climbs inland
    // past the hamlet to the gate. Nothing stands on the sea side of the
    // strand but a sliver of beach; the dunes and the hamlet take the rest.
    gullwick: greenwoodVariant(
      "gullwick", "Gullwick Sands", "THE STRAND",
      "The vale's south shore. The road walks the strand for half a mile with the sea at its back — every tower faces it from the dunes, and the River Watch can row along behind it.",
      20261011,
      [[0.9, 1.2], [5.5, 1.2], [5.5, 3.8], [2.4, 3.8], [2.4, 6.6], [11.6, 6.6], [11.6, 3.2], [8.6, 3.2], [8.6, 1.2], [13.7, 1.2]],
      {
        coast: { edge: "bottom", from: 130, depth: 112, sand: 28 },
        // a bright sea-light, the shade gone out of the corners
        light: { tint: "250,240,214", amount: 0.09, vignette: 0.16 },
        // salt-bitten turf, a shade yellower than the vale's, thick with bent
        // grass, thrift and sea campion
        GRASS: "#8db35c", GRASS_DK: "#6d9343", GRASS_LT: "#acce74", TUFT: "#678a3d",
        scatter: { patches: 50, tufts: 150, flowers: 30, flowerCols: ["#e8a0b8", "#f0ece0", "#e0c070"] },
        decor: [
          // the hamlet on the last dune before the gate: a fisher's cottage
          // and its lobster pots, the lookout, nets drying on their rack, and
          // the boats drawn up where the grass gives way to the sand
          at(13.05, 2.8, "cottage", 1.25, 0, 0, 0), at(13.6, 3.62, "creels", 1.1, 0, 0, 1),
          at(12.95, 4.6, "watchtower", 1.05),
          at(12.95, 5.6, "netrack", 1.2, 0, 0, 0),
          at(12.75, 7.2, "boat", 1.1, 0, 0, 0), at(13.55, 6.75, "boat", 0.95, 0, 0, 1),
          // marram on the dunes, a few stones and wind-bent pines inside the loop
          at(6.9, 5.0, "rock", 1.1), at(7.4, 5.25, "marram", 1, 0, 0, 2),
          at(4.2, 4.95, "pine", 0.95), at(4.7, 5.3, "marram", 1, 0, 0, 1), at(9.8, 4.85, "pine", 0.9), at(10.3, 5.2, "marram", 1, 0, 0, 0),
          at(5.6, 5.45, "marram", 0.9, 0, 0, 0), at(8.6, 5.4, "marram", 1, 0, 0, 2), at(13.55, 6.45, "marram", 0.9, 0, 0, 1),
        ],
        decorRecipe: { count: 30, types: ["pine", "marram", "pine", "tree", "rock", "marram"] },
        // the overhaul's look (render/overhaul/index.js ovhOn); `blocks`: the hamlet's yard (overhaul/decor-layout.js),
        // no hall on it; `layout` goes up whenever `blocks` change (data/checkpoint.js)
        look: "overhaul", season: "summer",
        blocks: [{ x: 700, y: 222, rx: 33, ry: 16 }, { x: 709, y: 262, rx: 16, ry: 5 }], layout: 1,
      },
    ),

    // ---- Millrace ----
    // The Foxwater runs down the middle of the board; the mill's race is cut
    // off it upstream (off the top of the board) and falls back in across
    // the island's foot. The road crosses the race onto the mill island,
    // walks it with water on both hands, crosses the race again, follows
    // the river's west bank down, crosses the river itself and climbs the
    // east bank to the gate.
    millrace: greenwoodVariant(
      "millrace", "Millrace", "THE ISLAND",
      "The Foxwater below the mere, and the mill's race beside it. The road walks the island between them with water on both hands — every footing is a riverbank.",
      20261012,
      [[0.9, 7.6], [3.0, 7.6], [3.0, 1.6], [7.2, 1.6], [7.2, 9.0], [11.6, 9.0], [11.6, 2.0], [13.7, 2.0]],
      {
        rivers: [
          // the Foxwater, listed first: the reach swimmers use
          { pts: [[9.6, -0.5], [9.0, 2.2], [9.6, 4.6], [9.1, 7.0], [9.5, 8.8], [9.2, 10.5]], w: 30 },
          // the race: in from upstream, turning the wheel, and falling back
          // into the river across the island's foot
          { pts: [[5.0, -0.5], [5.2, 2.4], [4.9, 4.4], [6.0, 5.7], [7.9, 6.4], [9.3, 7.3]], w: 18 },
        ],
        decor: [
          // the mill on the island's bank, its footing down in the race and
          // its wheel turning against its west wall (the hub stands ~21.5
          // west and ~11 south of the mill's feet, on the race's centre line)
          at(5.63, 4.42, "watermill", 1, 0, 0, 0),
          // the miller's bees and a loaded wain on the far bank
          at(4.05, 3.0, "skeps", 0.95, 0, 0, 1), at(10.6, 6.2, "haywain", 0.9, 0, 0, 0),
          at(10.4, 3.3, "willow", 1), at(4.0, 5.6, "willow", 0.95), at(8.2, 0.6, "willow", 0.9), at(8.3, 7.6, "willow", 0.9),
        ],
        decorRecipe: { count: 20, types: ["tree", "willow", "tree", "pine", "rock", "tree"] },
        // the overhaul's look (art/briefs/overhaul-build-millrace.md; render/overhaul/index.js ovhOn):
        // art only, no engine or data module reads these two
        look: "overhaul", season: "summer",
        // the farm on the Foxwater's east bank (src/render/overhaul/decor-layout.js FARM_BLOCKS): no hall stands on it.
        // `layout` goes up whenever `blocks` change, so a kept battle is dropped (data/checkpoint.js)
        blocks: [{ x: 582, y: 70, rx: 45, ry: 44 }, { x: 650, y: 42, rx: 19, ry: 18 }, { x: 700, y: 249, rx: 28, ry: 9 },
          // the toll hut by the Foxwater bridge and the sluice on the race (overhaul/bridges.js bridgeBlocks)
          { x: 554, y: 455.5, rx: 9, ry: 7 }, { x: 311, y: 90, rx: 13, ry: 6 }], layout: 2,
      },
    ),

    // ---- Thistlecrag ----
    // Up the headland in four long switchbacks, a ridge of grey crag and
    // heather standing between each pair of lanes. Where the ridges break
    // there is a footing that watches two lanes; everywhere else a tower
    // watches one.
    thistlecrag: greenwoodVariant(
      "thistlecrag", "Thistlecrag", "THE CRAGS",
      "Grey crags on the vale's north-west headland. A goat track, barely two abreast, winds up and down and back on itself through the rocks: the longest road in the vale.",
      20261013,
      // down the west side, up through a ladder of short turns, over the top and down and up again
      [[0.9, 1.7], [1.5, 1.7], [1.5, 7.8], [6.8, 7.8], [6.8, 6.1], [3.2, 6.1], [3.2, 4.4], [6.8, 4.4], [6.8, 2.7], [3.2, 2.7], [3.2, 1.0], [8.6, 1.0], [8.6, 7.8], [10.6, 7.8], [10.6, 1.1], [12.6, 1.1], [12.6, 3.8], [13.7, 3.8]],
      {
        road: "narrow", layout: 1,
        light: { tint: "226,232,236", amount: 0.1, vignette: 0.28 },
        GRASS: "#7aa456", GRASS_DK: "#5c8740", GRASS_LT: "#98bf68", TUFT: "#557d3a",
        // the wood the horde comes out of is thin pine and broken crag up here
        wood: { types: [["pine", 4], ["tree", 1.6], ["ircrag", 1.2]], depth: 0.8 },
        // the ridges: a crag every ~0.6 row, one saddle (a gap) in each
        decor: [
          ...ridge(2.3, span(1.6, 3.6, 0.62)),
          ...ridge(9.6, span(2.4, 4.4, 0.62)),
          ...ridge(12.3, span(5.6, 7.6, 0.62)),
        ],
        decorRecipe: { count: 44, types: ["ircrag", "rock", "irheather", "pine", "thistle", "ircrag", "tree"] },
        look: "overhaul", season: "summer",
      },
    ),

    // ---- The Kingstones ----
    // The road comes in across the down, loops south round the stone ring,
    // runs back north through its own crossroads and away along the top to
    // the gate. The ring's heart watches the whole loop; the stones take
    // nearly all the room in it.
    kingstones: greenwoodVariant(
      "kingstones", "The Kingstones", "THE RING",
      "A ring of standing stones on the high down. The road loops all the way round it and crosses its own track — the ring's heart watches the whole loop, if you can find room among the stones.",
      20261014,
      [[0.9, 4.6], [9.8, 4.6], [9.8, 8.2], [3.2, 8.2], [3.2, 1.6], [13.7, 1.6]],
      {
        // the high down: short sheep-bitten turf, a wide pale sky
        light: { tint: "244,240,220", amount: 0.08, vignette: 0.18 },
        GRASS: "#8ab65a", GRASS_DK: "#6a9442", GRASS_LT: "#a8d070", TUFT: "#5f8c3c",
        decor: [
          // the ring: nine stones round an ellipse at (6.5, 6.4)
          // (spaced by arc length, not angle, so the ends don't crowd): the
          // great trilithon at its back (north), one stone fallen in the
          // south-west, the rest standing — tall slabs, a squat one, needles,
          // two leaning
          ...Array.from({ length: 9 }, (_, i) => {
            const t = (i / 9) * Math.PI * 2 + 0.35, a = t + 0.15 * Math.sin(2 * t);
            const [type, sz, v] = RING[i];
            return at(6.5, 6.4, type, sz, Math.cos(a) * 74, Math.sin(a) * 40, v);
          }),
          // field walls across the down, broken where the sheep go through
          ...wall(4.4, 6.0, 3.05), ...wall(7.0, 8.6, 3.0),
          ...wall(10.9, 13.3, 3.45), ...wall(10.9, 11.8, 7.25),
          // the long barrow of whoever raised the stones, and cairns by it
          at(12.0, 5.2, "fenbarrow", 1.05), at(11.0, 5.0, "cairn", 0.9), at(12.9, 8.6, "cairn", 0.85),
          // a hawthorn or two the wind has bent
          at(11.4, 9.0, "tree", 0.9), at(0.9, 6.9, "tree", 0.85),
        ],
        decorRecipe: { count: 52, types: ["irheather", "menhir", "irheather", "tree", "cairn", "thistle", "pine"] },
        // the owner's new water (2026-11-23): a spring-fed mere east of the ring and its beck running south off the
        // board (the field wall at row 7.25 ends short of it)
        ponds: [{ x: 624, y: 336, w: 100, h: 64, minor: true }],
        rivers: [{ pts: [[12.38, 6.67], [12.4, 7.3], [12.1, 7.96], [12.04, 8.54], [12.33, 9.08], [12.42, 9.63], [12.2, 10.3]], w: 28, minor: true }],
        layout: 1,
        look: "overhaul", season: "summer",
      },
    ),
  };
}
