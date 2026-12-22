// ============ CORE CONSTANTS ============
// Board dimensions, gameplay tuning numbers, the color palette, and the
// seeded random generator. These are shared everywhere, so they live here.

export const TILE = 48;
export const COLS = 15;
export const ROWS = 10;
// A border of open ground around the map grid, so no road ever runs along a
// screen edge and the floating HUD has ground to sit on. The grid's [col, row]
// lands at (MX + col*TILE, MY + row*TILE); the forest and the castle wall
// live in the border.
export const MX = 40;
export const MY = 40;
// The right-hand border is wider: the castle lives in it, and needs the room
// for its towers, gatehouse and keep. W/H comes out at exactly 3:2.
export const MXR = 80;
export const W = COLS * TILE + MX + MXR;
export const H = ROWS * TILE + MY * 2;
export const tileX = (c) => MX + c * TILE + TILE / 2;
export const tileY = (r) => MY + r * TILE + TILE / 2;
// The road is three lanes wide now: 64px, with a marching lane down the
// middle and one either side. PATH_HALF is half that width; LANE_OFF is how
// far the outer lanes sit from the centreline.
//
// ROAD WIDTHS (2026-12-22, owner, EXPERIMENTAL): a realm may name its own road,
// `road: "narrow" | "standard" | "wide"` (data/maps.js selectRealm -> setRoad). Such a
// road has NO lanes: each foe draws a place of its own across it and drifts a little as
// it walks (`ROAD_MIX`, engine/update.js), and LANE_OFF is only how far off the centre
// line a walker may stand. A realm that names none keeps the old three lanes, 64 wide.
// These are LIVE bindings: never copy them into a module-level const.
export let PATH_HALF = 32;
export let LANE_OFF = 21;
export let ROAD_MIX = false;
export const ROADS = { narrow: 17, standard: 22, wide: 32 };   // half-widths
export const setRoad = (kind) => {
  ROAD_MIX = !!ROADS[kind];
  PATH_HALF = ROADS[kind] || 32;
  LANE_OFF = ROAD_MIX ? PATH_HALF - 10 : 21;
};
// how many lanes' worth of stake frames a barricade right across a mixed road is worth
export const spikeFrames = () => (ROAD_MIX ? (3 * PATH_HALF) / 32 : 1);
// Two stretches of a mixed road keep at least this much ground between their edges
// (owner: "space for a blade spinner tower thing"): scripts/check-roads.mjs.
export const ROAD_GAP = 26;
// How close to the road's centreline a hall may stand. 48 = the road's
// half-width (32) plus 16 of footing, which is exactly the midline between two
// stretches of road two rows apart — those spots must stay buildable.
export const BLOCK_DIST = 48;
// The crown's curtain wall runs the whole right edge of every board; nothing
// is built inside this many pixels of it. (Its outer face stands at about
// x = W - WALL_W, just past the grid's last column.)
export const WALL_W = 102;
// Pick a lane for something stepping onto the road: bosses take the crown of
// the road, everyone else draws one of the three and wanders a step in it.
// (On a mixed road: anywhere across it, the likelier of two places to be clear of the last one out.)
let lastPlace = 0;
const pickPlace = () => {
  const a = (Math.random() * 2 - 1) * LANE_OFF, b = (Math.random() * 2 - 1) * LANE_OFF;
  return (lastPlace = Math.abs(a - lastPlace) > Math.abs(b - lastPlace) ? a : b);
};
export const pickLane = (boss = false) =>
  boss ? 0 : ROAD_MIX ? pickPlace() : (Math.floor(Math.random() * 3) - 1) * LANE_OFF + (Math.random() - 0.5) * 6;
// How many buffer pixels one world pixel gets. Pixel art is drawn at two art
// pixels per world unit (paint.js PX), so RES matches it: one art pixel is
// exactly one buffer pixel, and zoom scales them whole.
export const RES = 2;
export const CASTLE_HP = 20;
export const RALLY_RANGE = 90;
// the Covert's flag keeps the old reach (the Knight Halls' grew by a quarter, 2026-10-02)
export const ASSASSIN_RALLY_RANGE = 72;
export const BUILD_TIME = 30;
// global pacing: <1 slows the whole simulation (enemies, shots, cooldowns)
// without touching balance — the 1x/2x/4x button multiplies on top
export const BASE_SPEED = 0.8;
export const RESPAWN_MS = 7000;
export const CELL = 2;

// ---- Palette ----
// Ground & road colors now live per-realm in data/maps.js. Only the shared
// outline ink stays here.
export const INK = "#2b2a33";

// Snap a coordinate to the pixel grid (used all over the renderer).
export const S = (v) => Math.round(v / CELL) * CELL;

// Deterministic pseudo-random generator. Each realm seeds its own instance
// (see data/terrain.js) so every map's scenery is laid out identically on
// every run.
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
