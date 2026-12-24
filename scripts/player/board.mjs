// What a player sees when they look at a board: which spots are clear ground, and how much road each one
// watches. Read live from the engine's own path and placing rules (see play.mjs).
import { posAt, airPos, airStart, TOTAL_LEN, nearestOnPath } from "../../src/engine/path.js";
import { buildableAt } from "../../src/engine/actions.js";
import { W, H } from "../../src/data/constants.js";

export const STEP = 8;             // road samples, world units apart
let ROAD = [], AIR = [], SPOTS = {}, COVER = new Map();
export const road = () => ROAD;
export const survey = () => { ROAD = []; SPOTS = {}; COVER = new Map(); for (let d = 0; d < TOTAL_LEN; d += STEP) ROAD.push(posAt(d)); AIR = []; for (let d = airStart(); d < TOTAL_LEN; d += STEP) AIR.push(airPos(d)); };
// how much of the straight line from the wood to the gate (enemies.js `airline`) a spot watches at reach r, units
export const watchedAir = (sp, r) => { let n = 0; for (const [x, y] of AIR) if (Math.hypot(x - sp.x, y - sp.y) <= r) n++; return n * STEP; };
// every clear spot for a kind on the empty board, on a 10-unit grid, with its distance from the road
export const spotsOf = (kind) => (SPOTS[kind] ||= (() => {
  const out = [], bare = { towers: [] };
  for (let y = 24; y < H - 10; y += 10) for (let x = 20; x < W - 90; x += 10) if (buildableAt(bare, x, y, kind)) out.push({ x, y, d: nearestOnPath(x, y).d, i: out.length });
  return out;
})());
// the road samples a spot watches: an array of indexes into road()
export const watched = (kind, sp, r, min = 0) => {
  const k = `${kind}:${sp.i}:${Math.round(r)}`;
  let w = COVER.get(k);
  if (!w) { w = []; for (let i = 0; i < ROAD.length; i++) { const d = Math.hypot(ROAD[i][0] - sp.x, ROAD[i][1] - sp.y); if (d <= r && d >= min) w.push(i); } COVER.set(k, w); }
  return w;
};
// the bearing down which a rolled log meets the most road, near the hall first
export const rollAim = (t) => {
  if (!ROAD.length) survey();
  let best = 0, bs = -1;
  for (let k = 0; k < 72; k++) {
    const a = k * Math.PI / 36, c = Math.cos(a), s = Math.sin(a); let v = 0;
    for (const [x, y] of ROAD) { const dx = x - t.x, dy = y - t.y, along = dx * c + dy * s; if (along > 0 && Math.abs(dx * s - dy * c) < 16) v += 1 / (1 + along / 300); }
    if (v > bs) { bs = v; best = a; }
  }
  return best;
};
