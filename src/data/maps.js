// ============ REALMS ============
// Complete per-realm definitions: ground & road palette, the road's waypoint
// grid, the scenery seed + scatter recipe, fixed decor, ponds, and ambient
// weather. selectRealm() rebuilds the live path and terrain in place, and
// because module exports are live bindings, the engine and renderer pick up
// the new realm automatically.
//
// Path waypoints are [col, row] on the 15x10 tile grid (fractions allowed at
// the edges). A new road (`road:` "narrow"/"standard"/"wide") must pass scripts/check-roads.mjs; on an
// old three-lane one keep parallel stretches at least 2 rows/cols apart or they
// visually merge — the road is ~52px wide.

import { setRoad } from "./constants.js";
import { buildPath } from "../engine/path.js";
import { regenTerrain } from "./terrain.js";

import moreIronRealms from "./realms-iron.js";
import { IRON_OVH, ironBlocks } from "./iron-places.js";
import moreHollowRealms from "./realms-hollow.js";
import moreGreenwoodRealms from "./realms-greenwood.js";
import moreRimeRealms from "./realms-rime.js";   // zone IV test boards (Free Play previews, sims)
import { makeRimeVariant } from "./rime-ground.js";
import rimeBoardsA from "./realms-rime-a.js";      // zone IV's fifteen campaign boards, five a file
import rimeBoardsB from "./realms-rime-b.js";
import rimeBoardsC from "./realms-rime-c.js";

export const REALMS = {
  greenwood: {
    id: "greenwood",
    name: "Greenwood Vale",
    tag: "BALANCED",
    tagColor: "#a8d88c",
    blurb: "Rolling meadows and a long, winding country road. The realm as you know it.",
    ambient: "leaves",
    clouds: true,
    // late-afternoon sun: a touch of gold, corners falling into shade
    light: { tint: "255,236,200", amount: 0.08, vignette: 0.2 },
    spawn: "grove",     // the horde shoulders out of the thicket
    // ground & road palette — a warm summer meadow, lit from the upper left
    GRASS: "#82b256",
    GRASS_DK: "#628f3d",
    GRASS_LT: "#a4d06c",
    TUFT: "#5b8a3a",
    PATH_MAIN: "#c9a46c",
    PATH_DK: "#9e7d4e",
    PATH_EDGE: "#74593a",
    PEBBLE: "#e6cf9c",
    CHEVRON: "84,62,36",
    // the road, as [col, row] waypoints on the tile grid
    path: [
      // (2026-12-22, owner: no two stretches touch, clear of the phone's buttons; scripts/check-roads.mjs)
      [0.9, 2], [3, 2], [3, 4.5], [6.6, 4.5], [6.6, 1.2], [11.2, 1.2], [11.2, 4.4], [8.9, 4.4], [8.9, 6.05], [3, 6.05], [3, 7.7], [13, 7.7], [13, 4], [13.7, 4],
    ],
    road: "standard",
    // scenery: seeded scatter recipe + fixed decor
    seed: 20260710,
    scatter: {
      patches: 58,
      tufts: 88,
      flowers: 34,
      flowerCols: ["#d88aa0", "#e0c070", "#e8e4d8", "#b08ad8"],
    },
    // A proper wood, not a few specimens — stands cluster and overlap.
    decor: [
      { x: 24, y: 30, t: "pine", s: 1.1 }, { x: 48, y: 62, t: "pine", s: 0.85 },
      { x: 70, y: 420, t: "pine", s: 1 }, { x: 44, y: 392, t: "tree", s: 0.9 },
      { x: 690, y: 26, t: "pine", s: 1.2 }, { x: 660, y: 58, t: "pine", s: 0.9 },
      { x: 606, y: 116, t: "pine", s: 0.9 }, { x: 636, y: 146, t: "tree", s: 0.85 },
      { x: 60, y: 250, t: "tree", s: 1 }, { x: 32, y: 214, t: "pine", s: 0.95 },
      { x: 452, y: 410, t: "tree", s: 1.05 }, { x: 500, y: 410, t: "pine", s: 0.9 },
      { x: 700, y: 330, t: "pine", s: 1 }, { x: 704, y: 300, t: "tree", s: 0.95 },
      { x: 250, y: 22, t: "rock", s: 1 }, { x: 282, y: 40, t: "rock", s: 0.7 },
      { x: 460, y: 170, t: "rock", s: 1.2 }, { x: 430, y: 190, t: "rock", s: 0.75 },
      { x: 26, y: 460, t: "rock", s: 0.9 }, { x: 210, y: 465, t: "pine", s: 0.85 },
      { x: 178, y: 438, t: "tree", s: 0.9 }, { x: 604, y: 316, t: "tree", s: 1 },
      { x: 700, y: 158, t: "pine", s: 0.8 }, { x: 108, y: 200, t: "tree", s: 0.95 },
    ],
    ponds: [],
    // the overhaul's look (render/overhaul/index.js ovhOn); `blocks`: no hall on the place by the gate
    // (overhaul/decor-layout.js); `layout` goes up whenever `blocks` change (data/checkpoint.js).
    // greenwoodVariant drops all four, so no other board inherits them.
    look: "overhaul", season: "summer",
    blocks: [{ x: 676, y: 58, rx: 48, ry: 28 }], layout: 2,
  },

  frostfang: {
    id: "frostfang",
    name: "Frostfang Pass",
    tag: "SWITCHBACKS",
    tagColor: "#9fd4e8",
    blurb: "A frozen mountain pass. The road doubles back on itself — towers between the lanes cover two stretches at once.",
    ambient: "snow",
    clouds: true,
    // flat overcast bouncing off the snow — cold, bright, low contrast
    light: { tint: "212,230,250", amount: 0.13, vignette: 0.3 },
    GRASS: "#c9d6de",
    GRASS_DK: "#b2c2cd",
    GRASS_LT: "#e2ecf2",
    TUFT: "#8fa392",
    PATH_MAIN: "#a8c0cc",
    PATH_DK: "#88a2b0",
    PATH_EDGE: "#5c7484",
    PEBBLE: "#d4e4ea",
    CHEVRON: "38,58,78",
    path: [
      [1, 0.8], [1, 3], [6, 3], [6, 1], [10, 1], [10, 5], [3, 5], [3, 8], [13, 8], [13, 5], [13.8, 5],
    ],
    seed: 20260711,
    scatter: {
      patches: 44,
      tufts: 26,
      flowers: 10,
      flowerCols: ["#a8d8e8", "#e8f4f8", "#c8b8e8"],
    },
    decor: [
      { x: 560, y: 62, t: "snowpine", s: 1.15 }, { x: 648, y: 150, t: "snowpine", s: 0.95 },
      { x: 604, y: 96, t: "snowpine", s: 0.8 }, { x: 100, y: 434, t: "snowpine", s: 1.05 },
      { x: 56, y: 224, t: "snowpine", s: 0.9 }, { x: 240, y: 112, t: "snowpine", s: 0.9 },
      { x: 620, y: 222, t: "icerock", s: 1 }, { x: 40, y: 322, t: "icerock", s: 0.9 },
      { x: 448, y: 214, t: "icerock", s: 0.7 }, { x: 688, y: 46, t: "crystal", s: 1.1 },
      { x: 46, y: 392, t: "crystal", s: 0.9 }, { x: 686, y: 452, t: "crystal", s: 1 },
    ],
    ponds: [{ x: 300, y: 336, w: 64, h: 36, t: "ice" }],
  },

  mistmoor: {
    id: "mistmoor",
    name: "Mistmoor",
    tag: "HAUNTED",
    tagColor: "#c8a8e8",
    blurb: "A drowned marsh where fireflies drift through the fog. Ponds squeeze the buildable ground — plan your footing.",
    ambient: "fireflies",
    // dusk under a canopy: sickly green, and very dark at the edges
    light: { tint: "150,192,152", amount: 0.2, vignette: 0.46 },
    GRASS: "#4e5c3c",
    GRASS_DK: "#424f32",
    GRASS_LT: "#5c6c47",
    TUFT: "#3a4a2e",
    PATH_MAIN: "#7a6648",
    PATH_DK: "#64523a",
    PATH_EDGE: "#423624",
    PEBBLE: "#94805e",
    CHEVRON: "34,28,16",
    path: [
      [0.9, 1], [5, 1], [5, 4], [2, 4], [2, 7], [7, 7], [7, 3], [10, 3], [10, 9], [13, 9], [13, 5], [13.7, 5],
    ],
    seed: 20260712,
    scatter: {
      patches: 52,
      tufts: 72,
      flowers: 20,
      flowerCols: ["#7cc85c", "#a8d88c", "#c8a8e8"],
    },
    decor: [
      { x: 600, y: 72, t: "willow", s: 1.1 }, { x: 200, y: 142, t: "willow", s: 0.95 },
      { x: 250, y: 434, t: "willow", s: 1 }, { x: 58, y: 414, t: "willow", s: 0.9 },
      { x: 560, y: 120, t: "mushroom", s: 1 }, { x: 40, y: 182, t: "mushroom", s: 1.1 },
      { x: 330, y: 436, t: "mushroom", s: 0.9 }, { x: 616, y: 198, t: "mushroom", s: 0.8 },
      { x: 104, y: 444, t: "reeds", s: 1 }, { x: 424, y: 442, t: "reeds", s: 1.1 },
      { x: 540, y: 58, t: "reeds", s: 0.9 }, { x: 700, y: 118, t: "reeds", s: 1 },
      { x: 160, y: 428, t: "reeds", s: 0.85 },
    ],
    ponds: [
      { x: 310, y: 265, w: 52, h: 30, t: "swamp" },
      { x: 600, y: 150, w: 64, h: 36, t: "swamp" },
      { x: 60, y: 300, w: 48, h: 28, t: "swamp" },
    ],
  },

  ember: {
    id: "ember",
    name: "Ember Wastes",
    tag: "BRUTAL",
    tagColor: "#e07a72",
    blurb: "Scorched badlands and a short, straight warpath. Half the road means half the time — every shot must count.",
    ambient: "embers",
    // lit from the ground up: hot orange wash rising off the scorched rock
    light: { tint: "255,196,140", amount: 0.16, vignette: 0.46, glow: "196,92,40", glowAmount: 0.1 },
    GRASS: "#4a3e3a",
    GRASS_DK: "#3c322e",
    GRASS_LT: "#584a44",
    TUFT: "#32292a",
    PATH_MAIN: "#6e6662",
    PATH_DK: "#58504c",
    PATH_EDGE: "#2e2826",
    PEBBLE: "#847c78",
    CHEVRON: "240,160,80",
    path: [
      [0.9, 5], [4, 5], [4, 2], [8, 2], [8, 8], [12, 8], [12, 5], [13.7, 5],
    ],
    seed: 20260713,
    scatter: {
      patches: 44,
      tufts: 16,
      flowers: 0,
      flowerCols: [],
    },
    decor: [
      { x: 90, y: 74, t: "deadtree", s: 1.1 }, { x: 160, y: 182, t: "deadtree", s: 0.9 },
      { x: 556, y: 62, t: "deadtree", s: 1 }, { x: 300, y: 62, t: "deadtree", s: 0.85 },
      { x: 40, y: 202, t: "obsidian", s: 1 }, { x: 660, y: 120, t: "obsidian", s: 1.2 },
      { x: 240, y: 442, t: "obsidian", s: 0.9 }, { x: 60, y: 444, t: "obsidian", s: 0.8 },
      { x: 300, y: 332, t: "vent", s: 1 }, { x: 140, y: 330, t: "vent", s: 0.9 },
      { x: 500, y: 202, t: "vent", s: 1 }, { x: 646, y: 202, t: "vent", s: 0.85 },
    ],
    ponds: [
      { x: 100, y: 384, w: 64, h: 34, t: "lava" },
      { x: 676, y: 452, w: 52, h: 26, t: "lava" },
    ],
  },
};

// ============ CAMPAIGN REALMS ============
// The maps the campaign marches through. They share a biome's palette and
// scatter recipe and differ only in the road, the seed, and the landmarks —
// so a chapter feels like one country seen from five different valleys.
// Landmarks come from `decorRecipe` (see terrain.js): the generator scatters
// them itself and keeps them off the road, so no hand-placing is needed.

// Everything green: the same meadow as Greenwood Vale, a different road.
// The Vale Road's own overhaul fields (look, season, blocks, layout, road) are left out: each board sets its own.
const { look: _look, season: _season, blocks: _blocks, layout: _layout, road: _road, ...GREENWOOD_BASE } = REALMS.greenwood;
const greenwoodVariant = (id, name, tag, blurb, seed, path, extra = {}) => ({
  ...GREENWOOD_BASE, id, name, tag, blurb, seed, path,
  spawn: "grove",
  water: { deep: "#3a6a7c", edge: "#4a8094", shine: "#8cc4d8" },
  decor: undefined,
  decorRecipe: { count: 22, types: ["pine", "tree", "pine", "tree", "rock"] },
  ponds: [],
  ...extra,
});

// The Iron Kingdom's country: cropped highland turf and a paved military road.
// Heather, bracken and bare stone in the turf; a wood of Scots pine, spruce
// and crags along the edge the Kingdom marches out of, from a palisaded camp;
// its oxblood banners, towers, tents and gibbets by the road. The pieces and
// the ground art live in src/render/scenery-iron.js (groundArt "iron").
const IRON_GROUND = {
  tag: "IRON MARCHES",
  tagColor: "#9ab6d8",
  ambient: "dust",
  clouds: true,
  // a steel overcast with no sun in it — colder and flatter than the Vale
  light: { tint: "214,224,240", amount: 0.1, vignette: 0.3 },
  spawn: "ironcamp",     // the Kingdom's forward camp, palisaded, in the pines
  groundArt: "iron",
  wood: { types: [["irspruce", 4], ["irpine", 3], ["ircrag", 1]], hem: false },
  // cool moorland turf: sage and olive, never the Vale's summer green
  GRASS: "#6f7f59",
  GRASS_DK: "#57654a",
  GRASS_LT: "#8b976a",
  TUFT: "#4c5a40",
  // the military road: dressed gritstone flags, buff-grey, kerbed
  PATH_MAIN: "#a69c86",
  PATH_DK: "#847a66",
  PATH_EDGE: "#4e463a",
  PEBBLE: "#c8c0aa",
  CHEVRON: "52,40,36",
  scatter: {
    patches: 40,
    tufts: 34,
    flowers: 12,
    // ling, tormentil, harebell, eyebright
    flowerCols: ["#b87ab0", "#e8cc5a", "#8e9ad8", "#eeeadc"],
  },
};
// The camp's gatehouse (scenery-iron.js, "the gate the Iron army comes out of")
// is two sorted pieces so the column passes through its arch: the far tower,
// sorted north of the road (at the tower), and the wall with the near tower
// (v 9), sorted south of it. Their x, y only sort them and block halls; the
// art stands where the road really leaves the edge.
const ironGate = (path) => {
  if (path[0][0] >= 2) return undefined;
  const sx = -18, sy = path[0][1] * 48 + 24, nx = path[1][0] * 48 + 24, ny = path[1][1] * 48 + 24;
  const l = Math.hypot(nx - sx, ny - sy) || 1, ux = (nx - sx) / l, uy = (ny - sy) / l;
  // (scenery-iron.js plan(): the wall 34 along the road, its face turned at
  // least 0.87 rad south of east, the far tower hw + 8 along it)
  const phi = Math.atan2(uy, ux), psi = Math.max(phi, 0.87);
  const e = 32 / Math.max(0.4, Math.cos(psi - phi)) + 11;
  return [
    { x: Math.round(sx + ux * 34 + Math.sin(psi) * e), y: Math.round(sy + uy * 34 - Math.cos(psi) * e), t: "irgate", s: 1 },
    { x: Math.round(sx + ux * 36 - uy * 40), y: Math.round(sy + uy * 36 + ux * 40), t: "irgate", s: 1, v: 9 },
  ];
};
const ironVariant = (id, name, blurb, seed, path, extra = {}) => ({
  ...IRON_GROUND, id, name, blurb, seed, path,
  water: { deep: "#33505e", edge: "#43647a", shine: "#7aa4bc" },
  bridge: { kind: "stone", stone: "#a19884", cope: "#bab09a", moss: "#62704a", lamp: "#ffcf78" },
  decor: ironGate(path),
  decorRecipe: { count: 10, types: ["ircrag", "irpine", "irwall", "irspruce", "irheather"] },
  ponds: [],
  ...extra,
});

Object.assign(REALMS, {
  // ---- The Proving Field ----
  // A workshop, not a battlefield. The road folds back on itself five times
  // across open meadow, so a single tower in the gaps covers two lanes at
  // once and everything you raise gets three times the shooting it would get
  // anywhere else. No water, no tight corners, no tricks — and a fat purse to
  // start. This is where you go to find out what a build actually does.
  proving: greenwoodVariant(
    "proving", "The Proving Field", "SANDBOX",
    "A testing ground: one long serpentine road through open meadow, and 2,500 gold to burn. Every tower between the lanes covers two stretches at once — build whatever you like and watch it work.",
    20260814,
    [[0.9, 1], [13, 1], [13, 2.9], [1.6, 2.9], [1.6, 4.8], [13, 4.8], [13, 6.7], [1.6, 6.7], [1.6, 8.5], [13.7, 8.5]],
    { startGold: 2500, decorRecipe: { count: 9, types: ["tree", "pine", "rock"] } },
  ),
  // ---- Chapter I: Greenwood Vale ----
  foxmere: greenwoodVariant(
    "foxmere", "Foxmere", "THE LAKE",
    "One deep mere and a road that owes it a full circle. Everything you raise on the inner shore watches two lanes at once.",
    20260809,
    [[0.9, 3], [4, 3], [4, 1], [11, 1], [11, 5], [7, 5], [7, 8], [13.7, 8]],
    { ponds: [{ x: 345, y: 160, w: 190, h: 80 }], look: "overhaul", season: "summer",
      blocks: [{ x: 196, y: 44, rx: 30, ry: 18 }, { x: 152, y: 62, rx: 16, ry: 5 }], layout: 1 },
  ),
  wolfrun: greenwoodVariant(
    "wolfrun", "Wolfrun Ford", "FOUR FORDS",
    "The Wolfrun crosses the road four times — or the road crosses it, nobody in the vale agrees. Hold the bridges; the water holds everything else.",
    20260810,
    [[1, 0.8], [1, 3.5], [4, 3.5], [4, 8], [7, 8], [7, 2], [10, 2], [10, 8], [13, 8], [13, 3], [13.7, 3]],
    { rivers: [{ pts: [[-0.5, 5.5], [5, 5.4], [10, 5.6], [15.5, 5.5]], w: 28 }], look: "overhaul", season: "summer",
      // a toll hut by every bridge (overhaul/bridges.js bridgeBlocks)
      blocks: [{ x: 296.5, y: 360.8, rx: 9, ry: 7 }, { x: 359.5, y: 289.9, rx: 9, ry: 7 },
        { x: 584.5, y: 368.5, rx: 9, ry: 7 }, { x: 647.5, y: 293.7, rx: 9, ry: 7 }], layout: 2 },
  ),
  thornbrook: greenwoodVariant(
    "thornbrook", "Thornbrook Ford", "THE BROOK",
    "Wide meadows cut in half by a living brook. One timber bridge carries the road over — and the brook itself will carry a River Watch, if you moor one.",
    20260714,
    [[0.9, 8], [3, 8], [3, 3], [6, 3], [6, 8], [9, 8], [9, 2], [12, 2], [12, 6], [13.7, 6]],
    { rivers: [{ pts: [[7.5, -0.5], [7.2, 3.5], [7.7, 6.5], [7.4, 10.5]], w: 28 }], look: "overhaul", season: "summer" },
  ),
  oakmere: greenwoodVariant(
    "oakmere", "Oakmere Hollow", "TIGHT TURNS",
    "A sunken hollow ringed with old oaks. The road folds back on itself twice — one good tower covers both lanes.",
    20260715,
    [[2, 0.8], [2, 4], [6, 4], [6, 1], [10, 1], [10, 6], [4, 6], [4, 8], [13, 8], [13.7, 8]],
    { ponds: [{ x: 110, y: 338, w: 84, h: 46 }], look: "overhaul", season: "summer" },
  ),
  barrowfields: greenwoodVariant(
    "barrowfields", "The Barrowfields", "HAUNTED GROUND",
    "Burial mounds under long grass. The goblins have been digging here, and something is answering.",
    20260716,
    [[0.9, 1], [6, 1], [6, 4], [2, 4], [2, 7], [8, 7], [8, 4], [11, 4], [11, 9], [13.7, 9]],
    {
      // the owner's new water (2026-11-23): a stream out of the wood in the south-west corner, off the board's foot
      rivers: [{ pts: [[0, 8.1], [0.46, 8.88], [1.58, 9.04], [2.75, 8.96], [3.79, 9.21], [4.75, 9.58], [5.75, 9.75], [6.9, 10.5]], w: 28, minor: true }],
      look: "overhaul", season: "summer",
      // `layout` goes up whenever the buildable ground changes (data/checkpoint.js drops a kept battle)
      layout: 1,
    },
  ),
  bramblewick: greenwoodVariant(
    "bramblewick", "Bramblewick", "THE MILLPOND",
    "Hedged fields around an old millpond. The road wanders every lane of the farm, and a tower on the pond's bank watches three of them.",
    20260925,
    [[0.9, 8], [4, 8], [4, 4], [1.5, 4], [1.5, 1], [8, 1], [8, 6], [11, 6], [11, 2], [13.7, 2]],
    {
      ponds: [{ x: 245, y: 150, w: 100, h: 62 }],
      decorRecipe: { count: 24, types: ["tree", "tree", "pine", "tree", "rock"] },
      look: "overhaul", season: "summer",
      blocks: [{ x: 636, y: 478, rx: 48, ry: 26 }, { x: 704, y: 526, rx: 30, ry: 14 }], layout: 1,
    },
  ),
  ravenscar: greenwoodVariant(
    "ravenscar", "Ravenscar", "THE RIDGE",
    "High ground above the northern sea, strewn with boulders, and a road that climbs it in long switchbacks. Every bend is in bowshot of the next.",
    20260926,
    [[2, 0.8], [2, 7], [5, 7], [5, 3], [9, 3], [9, 8], [12, 8], [12, 4.5], [13.7, 4.5]],
    {
      // the vale's north shore: the sea along the top edge, past the gate
      // the horde comes out of, then a beach, then the ridge's turf
      coast: { edge: "top", from: 230, depth: 104, sand: 26 },
      decorRecipe: { count: 22, types: ["rock", "rock", "pine", "rock", "pine"] },
      look: "overhaul", season: "summer",
    },
  ),
  blackbriar: greenwoodVariant(
    "blackbriar", "Blackbriar", "THE DEEP WOOD",
    "The wood the horde came out of. Dark pines crowd every verge, and the road coils back on itself four times between them.",
    20260927,
    [[0.9, 1], [5, 1], [5, 5], [2, 5], [2, 9], [7, 9], [7, 3], [10, 3], [10, 7], [13, 7], [13, 2], [13.7, 2]],
    {
      light: { tint: "200,230,190", amount: 0.12, vignette: 0.36 },
      GRASS: "#6e9a4c", GRASS_DK: "#557d3a", GRASS_LT: "#88b45c", TUFT: "#4a7432",
      decorRecipe: { count: 34, types: ["pine", "pine", "tree", "pine", "mushroom"] },
      look: "overhaul", season: "summer",
    },
  ),
  cinderholt: greenwoodVariant(
    "cinderholt", "Cinderholt", "THE BURNING",
    "The horde fired this wood to smoke the vale out. Nothing stands but black trunks: three long lanes in plain sight, and the horde on all of them.",
    20260928,
    [[0.9, 1.5], [12, 1.5], [12, 4.5], [3, 4.5], [3, 8.5], [10, 8.5], [10, 6.5], [13.7, 6.5]],
    {
      ambient: "embers",
      light: { tint: "255,206,160", amount: 0.12, vignette: 0.3 },
      GRASS: "#7c8a52", GRASS_DK: "#5e6a3e", GRASS_LT: "#96a262", TUFT: "#525c38",
      scatter: { patches: 58, tufts: 60, flowers: 10, flowerCols: ["#e0a060", "#c8b898"] },
      decorRecipe: { count: 20, types: ["deadtree", "deadtree", "rock", "deadtree", "pine"] },
      // the owner's new water (2026-11-23): a small reed fen in the last loop
      ponds: [{ x: 592, y: 456, w: 116, h: 60, minor: true }],
      look: "overhaul", season: "summer",
      layout: 1,
    },
  ),
  warrens: greenwoodVariant(
    "warrens", "The Goblin Warrens", "THE LAIR",
    "The mouth of the horde's home burrow. The road coils like a gut — and the dragon that guards it is awake.",
    20260717,
    [[0.9, 1.2], [4.8, 1.2], [4.8, 3.3], [1.4, 3.3], [1.4, 7.5], [4.6, 7.5], [4.6, 5.4], [7.4, 5.4], [7.4, 1.3], [12.4, 1.3], [12.4, 3.4], [9.6, 3.4], [9.6, 7.5], [12.6, 7.5], [12.6, 5.5], [13.7, 5.5]],
    { road: "wide", layout: 1, decorRecipe: { count: 26, types: ["pine", "pine", "tree", "rock"] }, look: "overhaul", season: "summer" },
  ),

  // ---- Chapter II: The Iron Marches ----
  kingsroad: ironVariant(
    "kingsroad", "The King's Road",
    "The border highway, paved and straight. The first Iron column is already on it — and it marches in step.",
    20260721,
    [[0.9, 5], [5, 5], [5, 2], [9, 2], [9, 7], [13, 7], [13, 4], [13.7, 4]],
    { decorRecipe: { count: 14, types: ["irbanner", "irpine", "irwall", "irmile", "ircrag", "irtower"] } },
  ),
  stonewatch: ironVariant(
    "stonewatch", "Stonewatch",
    "A ruined border fort on bare rock. Three long lanes, no cover, and crossbows that shoot back at your knights.",
    20260722,
    [[0.9, 2], [3, 2], [3, 7], [7, 7], [7, 2], [11, 2], [11, 7], [13.7, 7]],
    { decorRecipe: { count: 13, types: ["irruin", "ircrag", "ircrag", "irtower", "irwall", "irruin", "ircrag"] } },
  ),
  muster: ironVariant(
    "muster", "The Muster",
    "The Kingdom drills its cavalry on this field: three long straights made for a charge, and precious little in the way. Look up — the first gryphons wheel here.",
    20260811,
    [[0.9, 1], [12, 1], [12, 4], [2, 4], [2, 7], [13.7, 7]],
    {
      ponds: [
        { x: 500, y: 270, w: 60, h: 34 },
        { x: 180, y: 130, w: 56, h: 30 },
      ],
      decorRecipe: { count: 16, types: ["irtent", "irtent", "irwagon", "irbanner", "irpikes", "irtent"] },
    },
  ),
  undercliff: ironVariant(
    "undercliff", "Undercliff",
    "A shelf of road folded twice under the mountain. One well-set tower watches three lanes — and the Kingdom sends everything it has up all of them at once.",
    20260812,
    [[0.9, 8], [5, 8], [5, 5], [1, 5], [1, 2], [8, 2], [8, 6], [11, 6], [11, 3], [13.7, 3]],
    {
      ponds: [{ x: 640, y: 430, w: 70, h: 40 }],
      decorRecipe: { count: 16, types: ["ircrag", "ircrag", "irtower", "irspruce", "irbeacon"] },
    },
  ),
  ironford: ironVariant(
    "ironford", "Ironford",
    "A real river this time, crossed twice. The water eats your buildable ground, and the siege rams take the bridges like they own them.",
    20260723,
    [[0.9, 8], [4, 8], [4, 4], [8, 4], [8, 8], [11, 8], [11, 3], [13.7, 3]],
    {
      rivers: [{ pts: [[6.3, -0.5], [6.4, 4.8], [9.5, 6.8], [9.6, 10.5]], w: 34 }],
      ponds: [{ x: 132, y: 300, w: 54, h: 30 }],
      decorRecipe: { count: 11, types: ["ircrag", "irpine", "irtower", "irwall", "irbanner"] },
      // the Iron overhaul (art/briefs/overhaul-build-ironford.md): its painters are the "iron" set
      // (render/overhaul/iron/); `blocks`: the beacon on the moor (iron/places.js BEACON_BLOCKS), no hall on it;
      // `layout` goes up whenever `blocks` change (data/checkpoint.js)
      look: "overhaul", ovhSet: "iron", season: "lateautumn",
      blocks: [{ x: 530, y: 90, rx: 126, ry: 40 }], layout: 1,
    },
  ),
  greyhelm: ironVariant(
    "greyhelm", "Greyhelm Pass",
    "The climb into the Iron heartland. Switchbacks all the way up — and the whole army is coming down.",
    20260724,
    [[1, 0.8], [1, 4], [6, 4], [6, 1], [10, 1], [10, 6], [4, 6], [4, 9], [13, 9], [13, 5], [13.7, 5]],
    { decorRecipe: { count: 13, types: ["ircrag", "ircrag", "irtower", "irspruce", "irbeacon", "irpine"] } },
  ),
  citadel: ironVariant(
    "citadel", "The Citadel Gate",
    "The last mile before the Iron throne. A gauntlet of a road, and the Lord Marshal himself at the end of it.",
    20260725,
    [[0.9, 1], [5, 1], [5, 4], [1, 4], [1, 7], [5, 7], [5, 9], [9, 9], [9, 6], [7, 6], [7, 3], [11, 3], [11, 6], [13, 6], [13, 2], [13.7, 2]],
    { decorRecipe: { count: 14, types: ["irbanner", "irtower", "irpikes", "irbanner", "irtent", "irbeacon"] } },
  ),
});

// ============ CHAPTER III: THE HOLLOWFEN ============
// The drowned country. Black-green turf, a road of pale bone-dust, standing
// water everywhere, and a moon that never quite rises. The dead walk out of
// barrows instead of woods, and the water is the map's real opponent: rivers
// and meres eat the buildable ground on every one of these boards.

const HOLLOW_GROUND = {
  tag: "THE FEN",
  tagColor: "#b08ad8",
  ambient: "wisps",
  // a drowned moon: cold blue-grey light, edges falling away into the dark
  light: { tint: "168,186,224", amount: 0.2, vignette: 0.5 },
  spawn: "barrowgate",   // the dead come up out of a great barrow (scenery-hollow.js)
  groundArt: "fen",      // moss, pools, sedge and bog-cotton; a causeway of sunken flags
  // the spawn edge is a drowned wood: pale dead trees, fen willows, reedbeds
  wood: { types: [["fendead", 5], ["fenwillow", 2.6], ["reedbed", 1.4], ["fensnag", 1]], hem: false },
  // sodden black-green turf, a touch of teal in it so the halls still stand clear
  GRASS: "#414c3c",
  GRASS_DK: "#323b30",
  GRASS_LT: "#56634a",
  TUFT: "#2c332a",
  // bone-dust road: pale enough to read at night
  PATH_MAIN: "#948b76",
  PATH_DK: "#776f5c",
  PATH_EDGE: "#46402f",
  PEBBLE: "#b0a88e",
  CHEVRON: "26,22,20",
  water: { deep: "#22302c", edge: "#2f423c", shine: "#4a6a58" },
  bridge: { kind: "fen", beam: "#3c3428", plank: "#6e6656", plankDk: "#565040", rail: "#4a4438", moss: "#5c6c40", lamp: "#7ce0b8" },
  scatter: {
    patches: 50,
    tufts: 64,
    flowers: 14,
    // marsh violets, bog-cotton white, pale sedge-seed (same count: the seeded scatter stays put)
    flowerCols: ["#9a8ec4", "#e4e0d4", "#b8b088"],
  },
};
// the fen's landmarks, for a board that names none of its own
const FEN_DECOR = ["fengrave", "fendead", "fencairn", "fengrave", "fenbones", "reedbed", "fencandle", "fenwillow"];
const hollowVariant = (id, name, tag, blurb, seed, path, extra = {}) => ({
  ...HOLLOW_GROUND, id, name, tag, blurb, seed, path,
  decorRecipe: { count: 16, types: FEN_DECOR },
  ponds: [],
  ...extra,
});

Object.assign(REALMS, {
  graveroad: hollowVariant(
    "graveroad", "The Grave Road", "FIRST CROSSING",
    "The old causeway into the fen, crossing the Weepwater twice. The dead walk it in floods — hold both bridges and bleed them the whole way.",
    20260801,
    [[0.9, 2], [4, 2], [4, 5], [8, 5], [8, 2], [12, 2], [12, 7], [6, 7], [6, 9], [13.7, 9]],
    {
      rivers: [{ pts: [[9.5, -0.5], [9.6, 3.5], [10.4, 6.2], [10.4, 10.5]], w: 30 }],
      decorRecipe: { count: 20, types: ["fengrave", "fendead", "fenwillow", "fendead", "fencandle", "fenbones", "reedbed", "fenshrine", "lichfence", "bogpool", "fenwillow"] },
    },
  ),
  sunkencauseway: hollowVariant(
    "sunkencauseway", "The Sunken Causeway", "DROWNED GROUND",
    "Three black meres and a dead-straight moat, and between them barely enough dry ground to raise a tower. Every footing here has to earn its keep.",
    20260802,
    [[0.9, 8], [3, 8], [3, 4], [6, 4], [6, 1], [10, 1], [10, 6], [13, 6], [13, 3], [13.7, 3]],
    {
      ponds: [
        { x: 410, y: 200, w: 120, h: 64, t: "swamp" },
        { x: 120, y: 120, w: 90, h: 56, t: "swamp" },
        { x: 600, y: 430, w: 120, h: 56, t: "swamp" },
      ],
      rivers: [{ pts: [[-0.5, 9.15], [7, 9.0], [15.5, 9.15]], w: 22 }],
      decorRecipe: { count: 18, types: ["reedbed", "bogpool", "fenstatue", "fendead", "fenwillow", "fencandle", "fengrave", "reedbed", "fendead"] },
    },
  ),
  bellmarsh: hollowVariant(
    "bellmarsh", "Bellmarsh", "THE BELLS",
    "Every standing stone in this marsh rings when struck, and the court has struck them all. The fen's whole household walks here, one after another.",
    20260813,
    [[0.9, 5], [3.5, 5], [3.5, 2], [8, 2], [8, 7], [12, 7], [12, 4], [13.7, 4]],
    {
      rivers: [{ pts: [[5.9, -0.5], [5.7, 4], [5.9, 10.5]], w: 26 }],
      ponds: [{ x: 250, y: 390, w: 96, h: 54, t: "swamp" }],
      decorRecipe: { count: 22, types: ["bellstone", "fengrave", "fenwillow", "bellstone", "fendead", "reedbed", "fencandle", "bogpool", "fendead", "bellstone"] },
    },
  ),
  wightwood: hollowVariant(
    "wightwood", "Wightwood", "TIGHT TURNS",
    "A drowned forest of white, dead trees. The road coils through them like something lost — one well-set tower here watches four lanes at once.",
    20260803,
    [[1, 0.8], [1, 4], [4, 4], [4, 1], [7, 1], [7, 6], [2, 6], [2, 9], [9, 9], [9, 4], [12, 4], [12, 7], [13.7, 7]],
    {
      ponds: [
        { x: 560, y: 90, w: 74, h: 42, t: "swamp" },
        { x: 320, y: 350, w: 56, h: 32, t: "swamp" },
      ],
      decorRecipe: { count: 26, types: ["fendead", "fendead", "fendead", "fengrave", "fendead", "reedbed", "fencandle", "fensnag", "fencairn", "fendead"] },
    },
  ),
  cairnfields: hollowVariant(
    "cairnfields", "The Cairnfields", "THREE BRIDGES",
    "A river straight through the burial fields, and the road forced over it three times. Every cairn is a door, and the bells know your name.",
    20260804,
    [[0.9, 1], [4, 1], [4, 7], [8, 7], [8, 3], [12, 3], [12, 9], [13.7, 9]],
    {
      rivers: [{ pts: [[-0.5, 5.4], [5, 5.6], [10, 5.3], [15.5, 5.5]], w: 28 }],
      decorRecipe: { count: 24, types: ["fencairn", "fencairn", "fenbarrow", "fengrave", "fenbones", "fendead", "bellstone", "fencandle", "fenwillow", "fendead", "fenbarrow"] },
    },
  ),
  thronedust: hollowVariant(
    "thronedust", "The Throne of Dust", "THE COURT",
    "The drowned throne itself, ringed by the Weepwater. The longest road in the fen — and the Hollow King walking it home.",
    20260805,
    [[0.9, 8], [4, 8], [4, 5], [1, 5], [1, 2], [6, 2], [6, 6], [9, 6], [9, 1], [12, 1], [12, 6], [13.7, 6]],
    {
      rivers: [{ pts: [[-0.5, 6.2], [2.4, 6.8], [3.2, 8.9], [6.5, 9.5], [15.5, 9.3]], w: 26 }],
      ponds: [{ x: 660, y: 130, w: 70, h: 44, t: "swamp" }],
      // the drowned throne itself, inside the last loop of the road
      decor: [{ x: 528, y: 150, t: "fenthrone", s: 1.15 }],
      decorRecipe: { count: 20, types: ["fenstatue", "fengrave", "bellstone", "fenshrine", "fenbones", "fendead", "fencandle", "lichfence", "fenwillow"] },
    },
  ),
});

// the active realm (live binding — reassigned by selectRealm)
// the chapters' later battlefields, kept in files of their own
Object.assign(REALMS, moreGreenwoodRealms(greenwoodVariant), moreIronRealms(ironVariant), moreHollowRealms(hollowVariant));

// The Iron overhaul on every Iron board (art/briefs/overhaul-iron-rollout.md; Ironford, the first, sets its own above):
// its painters are the "iron" set, late autumn, and each board's places take their ground (`blocks`) and the decor
// pieces they replace (data/iron-places.js, read by data/terrain.js). `layout` goes up whenever `blocks` change
// (data/checkpoint.js drops a battle kept on the old ground).
for (const id of IRON_OVH) {
  const r = REALMS[id];
  if (!r) continue;
  Object.assign(r, { look: "overhaul", ovhSet: "iron", season: "lateautumn", layout: 1 });
  const bl = ironBlocks(id);
  if (bl.length) r.blocks = [...(r.blocks || []), ...bl];
}
Object.assign(REALMS, moreRimeRealms(REALMS.frostfang));
{
  const rimeVariant = makeRimeVariant(REALMS.frostfang);
  Object.assign(REALMS, rimeBoardsA(rimeVariant), rimeBoardsB(rimeVariant), rimeBoardsC(rimeVariant));
}

export let REALM = REALMS.greenwood;

export function selectRealm(id) {
  REALM = REALMS[id] || REALMS.greenwood;
  setRoad(REALM.road);   // before the road is built: the width is read by everything after
  buildPath(REALM.path);
  regenTerrain(REALM);
  return REALM;
}

// build the default realm's road and scenery now, in dependency order
selectRealm("greenwood");
