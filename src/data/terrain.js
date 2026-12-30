// ============ TERRAIN & SCENERY DATA ============
// Pre-computed decoration positions: path chevrons, pebbles, ground patches,
// tufts, wildflowers, plus the realm's fixed decor and ponds. regenTerrain()
// rebuilds everything for the chosen realm. The random-based scatter uses a
// generator seeded per realm, and consumes it IN THIS EXACT ORDER — that is
// what keeps each map identical on every run, so do not reorder these blocks.

import { ironDrops, DROP_TYPES } from "./iron-places.js";
import { setCity, cityOf, hidesTower, underGate } from "./city.js";
import { W, H, PATH_HALF, WALL_W, MX, MXR, MY, tileX, tileY, mulberry32 } from "./constants.js";
// The scatter below is laid over the board as it was before the castle's
// border widened, so every realm keeps its trees, tufts and stones in place.
const SW = W - (MXR - MX);
import { TOTAL_LEN, posAt, angleAt, nearestOnPath, buildSmooth } from "../engine/path.js";

export let CHEVRONS = [];
export let PEBBLES = [];
export let GRASS_PATCHES = [];
export let TUFTS = [];
export let FLOWERS = [];
export let SPECKS = [];
export let DECOR = [];
export let PONDS = [];
export let RIVERS = [];   // [{ pts, w, segs }] — living water, in world px
// The first river as a ROUTE something can actually swim: cumulative lengths
// along its centerline, plus where it passes under the road. Swimmers enter at
// whichever bank-end lies nearest the spawn and climb out at the crossing.
export let RIVER_ROUTE = null;     // the first river's route: where swimmers cross
export let RIVER_ROUTES = [];      // one per river (null for a stub under 60 long)
export let BRIDGES = [];  // [{ x, y, a, d0, d1 }] — where the road spans it
// The wood the horde marches out of: a band of forest along the board edge
// nearest the spawn, with a wandering inner boundary. Null where the enemy
// comes out of a cave or a barrow instead.
export let FOREST = null;  // { edge: "left" | "top", seed }
const forestBound = (t, seed) => {
  // a realm's own wood may be shallower (map.wood.depth: 1 = the Greenwood's)
  const k = FOREST?.depth ?? 1;
  const b = (FOREST && FOREST.edge === "top" ? MY : MX) + k * (58 + 20 * Math.sin(t * 0.019 + seed) + 12 * Math.sin(t * 0.047 + seed * 1.7) + 7 * Math.sin(t * 0.11 + seed * 0.3));
  // where the sea shares the forest's edge, the wood keeps to the gate's end
  // of it and gives way to the beach past the coast's first headland
  if (!COAST || COAST.edge !== FOREST?.edge) return b;
  const r = Math.min(1, Math.max(0, (t - (COAST.from ?? -1e9) + 40) / 90));
  const e = r * r * (3 - 2 * r);
  return b * (1 - e) - 60 * e;
};
// How far inside the forest (x, y) stands; negative means open ground.
export const forestDepthAt = (x, y) =>
  !FOREST ? -999 : FOREST.edge === "left" ? forestBound(y, FOREST.seed) - x : forestBound(x, FOREST.seed) - y;

// ---- the coast ----
// A realm may run down to the sea along one board edge (map.coast: { edge:
// "top" | "bottom" | "left" | "right", from, to, depth, sand, seed }). The
// waterline wanders `depth` px in from the edge between `from` and `to`
// (px along that edge), easing out into headlands past either end over
// `ease` px (default 110: steep sides on a cove; 200+ for a softer bay), and
// a band of `sand` px of beach lies between the water and the grass.
export let COAST = null;
const coastUV = (x, y) =>
  COAST.edge === "top" ? [x, y] : COAST.edge === "bottom" ? [x, H - y] : COAST.edge === "left" ? [y, x] : [y, W - x];
// how far in from the edge the waterline stands at u along the edge
export const coastLine = (u) => coastLineOf(COAST, u);
// the same for any realm's coast (the menus draw realms that aren't loaded)
export const coastSeed = (map) => (map.seed % 89) * 0.41;
export const coastLineOf = (c, u) => {
  const { from = -1e9, to = 1e9, depth, seed = 0, ease = 110 } = c;
  const r = Math.min(1, Math.max(0, (u - from) / ease), Math.max(0, (to - u) / ease));
  const e = r * r * (3 - 2 * r);
  const wander = 13 * Math.sin(u * 0.019 + seed) + 8 * Math.sin(u * 0.047 + seed * 2.3) + 4 * Math.sin(u * 0.12 + seed * 0.7);
  return (depth + wander) * e - (1 - e) * 40;
};
// the sea as a closed outline in board px, for a realm's thumbnail
export const coastOutline = (map, step = 16) => {
  if (!map.coast) return null;
  const c = { seed: coastSeed(map), ...map.coast }, e = c.edge, along = e === "top" || e === "bottom", span = along ? W : H;
  const pts = [];
  for (let u = 0; u <= span; u += step) {
    const v = Math.max(0, coastLineOf(c, u));
    pts.push(e === "top" ? [u, v] : e === "bottom" ? [u, H - v] : e === "left" ? [v, u] : [W - v, u]);
  }
  const ends = e === "top" ? [[W, 0], [0, 0]] : e === "bottom" ? [[W, H], [0, H]] : e === "left" ? [[0, H], [0, 0]] : [[W, H], [W, 0]];
  return [...pts, ...ends];
};
// how far out to sea (x, y) lies: positive in the water, negative ashore
export const seaDepthAt = (x, y) => { if (!COAST) return -999; const [u, v] = coastUV(x, y); return coastLine(u) - v; };
// in the sea, or within m px of the waterline
export const inSea = (x, y, m = 0) => seaDepthAt(x, y) > -m;
// The River Watch's skiffs patrol the coast: a line SEA_OFF px out from the
// waterline, along every stretch where the sea runs deep enough to row, as a
// route like the river's ({ total, at(q) }). Cached per coast.
const SEA_OFF = 16;
let SEA_ROUTE = null, SEA_ROUTE_OF = null;
// The route of the river nearest (x, y) — the one a River Watch moored there
// rows. Null on a board with no river long enough to row.
export const riverRouteAt = (x, y) => {
  let best = null, bd = Infinity;
  RIVER_ROUTES.forEach((rt, i) => {
    if (!rt) return;
    const d = distToSegs(RIVERS[i].segs, x, y);
    if (d < bd) { bd = d; best = rt; }
  });
  return best;
};
export const seaRoute = () => {
  if (!COAST) return null;
  if (SEA_ROUTE_OF === COAST) return SEA_ROUTE;
  const along = COAST.edge === "top" || COAST.edge === "bottom", span = along ? W : H;
  const toXY = (u, v) => (COAST.edge === "top" ? [u, v] : COAST.edge === "bottom" ? [u, H - v] : COAST.edge === "left" ? [v, u] : [W - v, u]);
  const pts = [];
  for (let u = 8; u <= span - 8; u += 8) {
    const line = coastLine(u);
    if (line < SEA_OFF + 8) { if (pts.length) break; continue; }   // the first stretch of open water
    pts.push(toXY(u, Math.max(10, line - SEA_OFF)));
  }
  if (pts.length < 2) { SEA_ROUTE = null; SEA_ROUTE_OF = COAST; return null; }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1];
  const at = (q) => {
    q = Math.max(0, Math.min(total, q));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < q) i++;
    const f = (q - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
  };
  SEA_ROUTE = { total, at }; SEA_ROUTE_OF = COAST;
  return SEA_ROUTE;
};
// on the beach: ashore, but on the sand between the water and the grass
export const onSand = (x, y) => { const d = seaDepthAt(x, y); return d <= 0 && d > -(COAST?.sand || 0); };

// Keep scatter out of the water: true if (x,y) falls inside a pond (plus a
// small shoreline margin), or in the sea or on its beach.
const inPond = (ponds, x, y) =>
  ponds.some((p) => Math.abs(x - p.x) < p.w / 2 + 6 && Math.abs(y - p.y) < p.h / 2 + 6)
  || (COAST && inSea(x, y, COAST.sand + 6));

// Perpendicular distance from (x,y) to a river's centerline.
// (asked some 100,000 times as a board opens: the squares pass over a segment that is plainly further off, and Math.hypot,
// slow, still decides anything close, so the answer is the old one to the last bit; path.js nearestOnPath the same)
const distToSegs = (segs, x, y) => {
  let best = Infinity, lim = Infinity;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i], vx = s.x2 - s.x1, vy = s.y2 - s.y1;
    const t = Math.max(0, Math.min(1, ((x - s.x1) * vx + (y - s.y1) * vy) / (s.len * s.len)));
    const ex = x - (s.x1 + vx * t), ey = y - (s.y1 + vy * t);
    if (ex * ex + ey * ey > lim) continue;
    const d = Math.hypot(ex, ey);
    if (d < best) { best = d; lim = d * d * (1 + 1e-9); }
  }
  return best;
};

// A river may carry a width per corner point (map.rivers[i].ws, one per
// pts entry), so it can widen smoothly into an estuary or narrow to a
// brook. Each segment then holds the half-widths at its ends (hw1, hw2;
// equal on a river of one width) and these ask the width where they stand.
// How far (x, y) stands past one segment's (unwobbled) edge: the distance to
// its line less the half-width at the nearest point, squared up to the
// tapered side's own normal (ck) so a flaring bank keeps its true distance.
const segPast = (s, x, y) => {
  const vx = s.x2 - s.x1, vy = s.y2 - s.y1;
  const t = Math.max(0, Math.min(1, ((x - s.x1) * vx + (y - s.y1) * vy) / (s.len * s.len)));
  const f = Math.hypot(x - (s.x1 + vx * t), y - (s.y1 + vy * t)) - (s.hw1 + (s.hw2 - s.hw1) * t);
  return t > 0 && t < 1 ? f * s.ck : f;
};
// past a river's edge (< 0 in the water), over all its segments; NEAR keeps
// the winning segment's distance to the line and its half-width there
// (on a river of changing width, the width at the NEAREST point of its line,
// as water.js paints it: a wide stretch's round end never bulges back over
// a narrow one)
const NEAR = { d: 0, hw: 0 };
export const riverPast = (rv, x, y) => {
  if (!rv.ws) { const d = distToSegs(rv.segs, x, y); NEAR.d = d; NEAR.hw = rv.w / 2; return d - rv.w / 2; }
  let bd = Infinity, best = Infinity;
  for (const s of rv.segs) {
    const vx = s.x2 - s.x1, vy = s.y2 - s.y1;
    const t = Math.max(0, Math.min(1, ((x - s.x1) * vx + (y - s.y1) * vy) / (s.len * s.len)));
    const d = Math.hypot(x - (s.x1 + vx * t), y - (s.y1 + vy * t));
    if (d < bd) { bd = d; best = segPast(s, x, y); NEAR.d = d; NEAR.hw = s.hw1 + (s.hw2 - s.hw1) * t; }
  }
  return best;
};
// A river's corner widths carried onto buildSmooth's points (path.js; its
// fillet radius R is 34): each corner's fillet blends them with the curve's
// own weights, so the width runs as smoothly as the line.
const SMOOTH_R = 34;
const smoothWidths = (RAW, ws) => {
  const n = RAW.length, w = (i) => ws[Math.min(i, ws.length - 1)] ?? 32, out = [w(0)];
  for (let i = 1; i < n - 1; i++) {
    const d1 = Math.hypot(RAW[i][0] - RAW[i - 1][0], RAW[i][1] - RAW[i - 1][1]);
    const d2 = Math.hypot(RAW[i + 1][0] - RAW[i][0], RAW[i + 1][1] - RAW[i][1]);
    const r1 = Math.min(SMOOTH_R, d1 * 0.45), r2 = Math.min(SMOOTH_R, d2 * 0.45);
    const wa = w(i) + (w(i - 1) - w(i)) * (r1 / d1), wb = w(i) + (w(i + 1) - w(i)) * (r2 / d2);
    out.push(wa);
    for (let s = 1; s <= 7; s++) { const u = s / 7; out.push((1 - u) * (1 - u) * wa + 2 * (1 - u) * u * w(i) + u * u * wb); }
  }
  out.push(w(n - 1));
  return out;
};

// True when (x,y) stands in running water (plus a bank margin). The build
// check and the scatter both ask this — nothing grows in the river, and
// nothing gets built in it.
export const inRiver = (x, y, margin = 0) => {
  for (let i = 0; i < RIVERS.length; i++) { const rv = RIVERS[i]; if (rv.ws ? riverPast(rv, x, y) < margin : distToSegs(rv.segs, x, y) < rv.w / 2 + margin) return true; }
  return false;
};

// ---- the River Watch's dock and its patrol ----
// The watch is a DOCK (owner, 2026-09-30): it can only be moored at the water's
// EDGE — within DOCK_EDGE px of a bank, not out in mid-stream or the middle of a
// mere — and its skiffs patrol only about a third of the board's width of
// water (PATROL_LEN: a river running right across the board is rowed a sixth
// of the way either side of the dock). Ponds are small enough that a boat
// still rows their whole ring.
export const DOCK_EDGE = 8;
export const PATROL_LEN = W / 3;
// true when (x, y), already known to be in water a hall may moor in, lies at
// the edge: a river bank within DOCK_EDGE, a pond's shore (its rowable
// ellipse is inset 8 x 6 from the pond's box: the same DOCK_EDGE inside that),
// or a coast within a hall's length of the beach
export const atWaterEdge = (x, y) => {
  if (RIVERS.some((rv) => {
    if (rv.ws) { riverPast(rv, x, y); return NEAR.d < NEAR.hw + 8 && NEAR.hw - NEAR.d <= DOCK_EDGE; }
    const d = distToSegs(rv.segs, x, y); return d < rv.w / 2 + 8 && rv.w / 2 - d <= DOCK_EDGE;
  })) return true;
  // (a pond's rowable ellipse: f <= 1 inside it, `depth` how far in)
  const rowable = (p) => {
    if (p.t === "lava" || p.t === "ice" || p.w < 50) return null;
    const a = p.w / 2 - 8, b = p.h / 2 - 6;
    const f = Math.sqrt(((x - p.x) / a) ** 2 + ((y - p.y) / b) ** 2);
    return f <= 1 ? (1 - f) * Math.min(a, b) : null;
  };
  for (const p of PONDS) {
    const depth = rowable(p);
    // (where ponds overlap, the shore of one out in the other's open water
    // is no shore at all)
    if (depth !== null && depth <= DOCK_EDGE && !PONDS.some((q) => { if (q === p) return false; const dq = rowable(q); return dq !== null && dq > DOCK_EDGE; })) return true;
  }
  return COAST ? seaDepthAt(x, y) <= 6 + DOCK_EDGE + 8 : false;
};
// The stretch of a river or coast route a dock at (x, y) patrols: PATROL_LEN
// long, centred on the dock's nearest point on the water and slid back inside
// the route's ends (so a dock near an end rows the whole length on one side).
// Same { total, at(q) } shape as a route; cached per route and dock. A ring (a
// pond's) is returned as it is.
const PATROLS = new WeakMap();
export const patrolOf = (rt, x, y) => {
  if (!rt || rt.ring || rt.total <= PATROL_LEN + 1) return rt;
  let m = PATROLS.get(rt);
  if (!m) PATROLS.set(rt, (m = new Map()));
  const key = `${Math.round(x)},${Math.round(y)}`;
  let p = m.get(key);
  if (p) return p;
  let bq = 0, bd = Infinity;
  for (let q = 0; q <= rt.total; q += 4) {
    const [px, py] = rt.at(q);
    const d = (px - x) * (px - x) + (py - y) * (py - y);
    if (d < bd) { bd = d; bq = q; }
  }
  const off = Math.max(0, Math.min(rt.total - PATROL_LEN, bq - PATROL_LEN / 2));
  p = { total: PATROL_LEN, off, base: rt, at: (q) => rt.at(off + Math.max(0, Math.min(PATROL_LEN, q))) };
  m.set(key, p);
  return p;
};

// A bridge's deck arches over the water: level with the road at each bank,
// BRIDGE_RISE above it at the middle of the span. The painter and everything
// that walks the deck share one curve, so feet stay on the planks.
export const BRIDGE_RISE = 8;
export const BRIDGE_HALF = 35;   // half the deck's width, rail to rail
export const archAt = (b, d) => {
  const half = (b.d1 - b.d0) / 2, f = (d - (b.d0 + half)) / half;
  return Math.abs(f) >= 1 ? 0 : BRIDGE_RISE * Math.cos(f * Math.PI / 2);
};
// the bridge a point stands on or near, in the span's own frame: `u` along
// the road from the middle of the span, `v` across it
const spanFrame = (b, x, y) => {
  const dx = x - b.x, dy = y - b.y, c = Math.cos(b.a), s = Math.sin(b.a);
  return { u: dx * c + dy * s, v: -dx * s + dy * c, half: (b.d1 - b.d0) / 2 };
};
// how far to lift something standing at (x, y) so it walks ON the deck
export const bridgeLift = (x, y) => {
  for (const b of BRIDGES) {
    const { u, v, half } = spanFrame(b, x, y);
    if (Math.abs(u) < half && Math.abs(v) < BRIDGE_HALF + 3) return archAt(b, (b.d0 + b.d1) / 2 + u);
  }
  return 0;
};
// true when a boat at (x, y), `reach` long either way, is in under a span
export const underBridge = (x, y, reach = 18) => BRIDGES.some((b) => {
  const { u, v, half } = spanFrame(b, x, y);
  return Math.abs(u) < half + 4 && Math.abs(v) < BRIDGE_HALF + reach;
});

// A River Watch skiff rows UNDER a bridge but never stops there: it works from
// the water either side of the span. Each stretch of a route that runs beneath
// a deck is kept once per route as [q0, q1], a little wider than the drawn hull
// so the boat stands clear of the timbers. (The engine and the reach display
// both place stations with these, so the preview shows where a boat will be.)
export const routeSpans = (rt) => {
  if (rt._spans === undefined) {
    rt._spans = [];
    let open = null;
    for (let q = 0; q <= rt.total; q += 4) {
      const [px, py] = rt.at(q);
      if (underBridge(px, py, 24)) { if (open === null) open = q; }
      else if (open !== null) { rt._spans.push([Math.max(0, open - 4), q]); open = null; }
    }
    if (open !== null) rt._spans.push([Math.max(0, open - 4), rt.total]);
  }
  return rt._spans;
};
// a station that falls under a span moves out to the near side of it — the
// side the skiff is already on (`from`), so it never crosses just to wait
export const clearOfSpans = (rt, q, from) => {
  for (const [a, b] of routeSpans(rt)) {
    if (q <= a || q >= b) continue;
    const side = from <= (a + b) / 2 ? a : b;
    // a span at the very end of the water leaves only the other side
    return side <= 0 || side >= rt.total ? (side <= 0 ? b : a) : side;
  }
  return q;
};
// where the i-th of n skiffs holds station on her route when the water is quiet
export const stationQ = (rt, i, n) => {
  const home = (rt.total * (i + 1)) / (n + 1);
  return clearOfSpans(rt, home, home);
};

export function regenTerrain(map) {
  const rng = mulberry32(map.seed);
  const sc = map.scatter;
  // hand-placed pieces are written in grid pixels; the border shifts them
  DECOR = map.decor ? map.decor.map((d) => ({ ...d, x: d.x + MX, y: d.y + MY })) : [];
  PONDS = (map.ponds || []).map((p) => ({ ...p, x: p.x + MX, y: p.y + MY }));
  COAST = map.coast ? { sand: 22, seed: coastSeed(map), ...map.coast } : null;

  // ---- rivers & their bridges ----
  // A river is corner points on the same grid as the road, smoothed the same
  // way, carrying a width. Built FIRST (and with no randomness) so the
  // scatter below can keep its feet dry without its rng stream shifting.
  RIVERS = (map.rivers || []).map((rv) => {
    // a river that leaves the grid leaves the board too, border and all (a
    // river with a width per point runs out by its half-width more, so its
    // round end lies off the board however wide it has grown)
    const out = (k) => (Array.isArray(rv.ws) && rv.ws.length ? (rv.ws[Math.min(k, rv.ws.length - 1)] ?? 32) / 2 : 0);
    const pts = buildSmooth(rv.pts.map(([c, r], k) => [
      c < 0.2 ? -12 - out(k) : c > 14.8 ? SW + 12 : tileX(c),   // (under the castle's stone from there on)
      r < 0.2 ? -12 - out(k) : r > 9.8 ? H + 12 + out(k) : tileY(r),
    ]));
    // (a width per corner: carried onto the smoothed points; the river's `w`
    // is then its widest, for anything that only wants a safe margin)
    const ws = Array.isArray(rv.ws) && rv.ws.length ? smoothWidths(rv.pts.map(([c, r], k) => [
      c < 0.2 ? -12 - out(k) : c > 14.8 ? SW + 12 : tileX(c), r < 0.2 ? -12 - out(k) : r > 9.8 ? H + 12 + out(k) : tileY(r),
    ]), rv.ws) : null;
    const w = ws ? Math.max(...ws) : rv.w || 32;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len > 0.001) {
        const hw1 = ws ? ws[i] / 2 : w / 2, hw2 = ws ? ws[i + 1] / 2 : w / 2, k = (hw2 - hw1) / len;
        segs.push({ x1, y1, x2, y2, len, hw1, hw2, ck: 1 / Math.sqrt(1 + k * k) });
      }
    }
    return ws ? { pts, w, ws, segs } : { pts, w, segs };
  });
  // A river you can travel: measure its centerline, then find where the road
  // crosses it. That crossing is the only place a swimmer can climb out.
  // Every river gets a route (a River Watch rows the one it is moored in);
  // the swimmers keep to the first.
  RIVER_ROUTES = RIVERS.map((rv, ri) => {
    const cum = [0];
    for (const sg of rv.segs) cum.push(cum[cum.length - 1] + sg.len);
    let total = cum[cum.length - 1];
    // (a river with a width per point runs on past the board by its
    // half-width: its route keeps to the board, 12 px past the edge at most,
    // as any other river's ends lie)
    let q0 = 0;
    if (rv.ws) {
      const on = (q) => {
        let i = 0;
        while (i < rv.segs.length - 1 && cum[i + 1] < q) i++;
        const sg = rv.segs[i], t = sg.len > 0 ? Math.max(0, Math.min(1, (q - cum[i]) / sg.len)) : 0;
        const x = sg.x1 + (sg.x2 - sg.x1) * t, y = sg.y1 + (sg.y2 - sg.y1) * t;
        return x >= -12.5 && y >= -12.5 && y <= H + 12.5 && x <= W + 12.5;
      };
      let q1 = total;
      while (q0 < total && !on(q0)) q0 += 1;
      while (q1 > q0 && !on(q1)) q1 -= 1;
      total = q1 - q0;
    }
    if (total > 60) {
      let crossD = 0, crossBest = Infinity;
      for (let d = 0; d <= TOTAL_LEN; d += 4) {
        const [x, y] = posAt(d);
        const dd = distToSegs(rv.segs, x, y);
        if (dd < crossBest) { crossBest = dd; crossD = d; }
      }
      // where along the water that crossing sits
      const [cx, cy] = posAt(crossD);
      let swimAt = 0, swimBest = Infinity;
      for (let i = 0; i < rv.segs.length; i++) {
        const sg = rv.segs[i];
        for (let t = 0; t <= 1; t += 0.1) {
          const px = sg.x1 + (sg.x2 - sg.x1) * t, py = sg.y1 + (sg.y2 - sg.y1) * t;
          const dd = Math.hypot(px - cx, py - cy);
          if (dd < swimBest) { swimBest = dd; swimAt = cum[i] + sg.len * t - q0; }
        }
      }
      const at = (d) => {
        const q = q0 + Math.max(0, Math.min(total, d));
        let i = 0;
        while (i < rv.segs.length - 1 && cum[i + 1] < q) i++;
        const sg = rv.segs[i];
        const t = sg.len > 0 ? (q - cum[i]) / sg.len : 0;
        return [sg.x1 + (sg.x2 - sg.x1) * t, sg.y1 + (sg.y2 - sg.y1) * t];
      };
      // enter from the bank-end nearest the horde's own gate
      const [sx, sy] = posAt(0);
      const [ax, ay] = at(0), [bx, by] = at(total);
      const fromStart = Math.hypot(ax - sx, ay - sy) <= Math.hypot(bx - sx, by - sy);
      return { ri, total, at, entry: fromStart ? 0 : total, exitSwim: swimAt, exitRoad: Math.min(TOTAL_LEN - 8, crossD + 10), dir: fromStart ? 1 : -1 };
    }
    return null;
  });
  RIVER_ROUTE = RIVER_ROUTES[0] || null;

  // Wherever the road wades in, a bridge carries it: walk the road in small
  // steps, find each stretch inside a river band, and span it with a small
  // margin. The margin stays tight — a diagonal crossing already runs long,
  // and an over-long bridge reads as a boardwalk instead of a crossing.
  // Each span is then CENTRED on all the water its road crosses, across the road's whole width (art/
  // BRIDGES.md; owner, 2026-11-30: "make the bridge centered over the water"): on a slanted or bending
  // river the centre line alone put the water's middle up to ~8 off the span's, so the arch sat to one
  // side of the bridge. The span keeps 8 of margin past the water's ends.
  BRIDGES = [];
  for (const rv of RIVERS) {
    const far = Math.max(rv.w || 0, ...(rv.ws || [])) / 2 + 8;   // further than this from its line nothing is wet
    const wetAt = (x, y) => (rv.ws ? riverPast(rv, x, y) < 3 : distToSegs(rv.segs, x, y) < rv.w / 2 + 3);
    let inside = false, d0 = 0;
    for (let d = 0; d <= TOTAL_LEN; d += 4) {
      const [x, y] = posAt(d);
      const wet = wetAt(x, y);
      if (wet && !inside) { inside = true; d0 = d; }
      if (inside && (!wet || d + 4 > TOTAL_LEN)) {
        inside = false;
        // the stretch's water over the road's full width, in fine steps, along the road's heading there
        const m0 = (d0 + d) / 2, a = angleAt(m0), [mx, my] = posAt(m0), c = Math.cos(a), s = Math.sin(a);
        let lo = Infinity, hi = -Infinity;
        for (let v = -PATH_HALF; v <= PATH_HALF; v += 2) for (let u = -(d - d0) - 40; u <= (d - d0) + 40; u += 0.5) {
          // (on dry ground stride straight to where the water could first begin: a step brings its line at most that much nearer)
          const past = riverPast(rv, mx + u * c - v * s, my + u * s + v * c), off = NEAR.d - far;
          if (off > 0) { u += Math.floor(off * 2) / 2; continue; }
          if (past < 3) { if (u < lo) lo = u; if (u > hi) hi = u; }
        }
        if (lo === Infinity) { lo = d0 - m0; hi = d - m0; }
        const mid = m0 + (lo + hi) / 2;
        const span = (hi - lo) + 16;
        const [bx, by] = posAt(mid);
        BRIDGES.push({ x: bx, y: by, a: angleAt(mid), d0: mid - span / 2, d1: mid + span / 2 });
      }
    }
  }

  CHEVRONS = [];
  for (let d = 40; d < TOTAL_LEN - 30; d += 52) {
    const [x, y] = posAt(d);
    CHEVRONS.push({ x, y, a: angleAt(d), d });
  }

  PEBBLES = [];
  for (let d = 8; d < TOTAL_LEN; d += 15) {
    const [x, y] = posAt(d);
    const a = angleAt(d) + Math.PI / 2;
    const off = (rng() - 0.5) * PATH_HALF * 1.5;
    PEBBLES.push({ x: x + Math.cos(a) * off, y: y + Math.sin(a) * off, r: 2 + rng() * 2, s: rng() });
  }

  GRASS_PATCHES = [];
  for (let i = 0; i < sc.patches; i++) {
    const x = rng() * SW, y = rng() * H;
    if (nearestOnPath(x, y).d < PATH_HALF + 6) continue;
    if (inPond(PONDS, x, y) || inRiver(x, y, 4)) continue;
    GRASS_PATCHES.push({ x, y, r: 14 + rng() * 26, s: rng() });
  }

  TUFTS = [];
  for (let i = 0; i < sc.tufts; i++) {
    const x = rng() * SW, y = rng() * H;
    if (nearestOnPath(x, y).d < PATH_HALF + 8) continue;
    if (inPond(PONDS, x, y) || inRiver(x, y, 4)) continue;
    TUFTS.push({ x, y, s: 0.7 + rng() * 0.7, p: rng() * 6 });
  }

  // Ground specks: little stones, twigs and dry clumps scattered over the
  // turf. Cheap, static, and they stop big fields of grass reading as felt.
  SPECKS = [];
  const nSpeck = sc.specks ?? Math.round(sc.patches * 2.2);
  for (let i = 0; i < nSpeck; i++) {
    const x = rng() * SW, y = rng() * H;
    if (nearestOnPath(x, y).d < PATH_HALF + 4) continue;
    if (inPond(PONDS, x, y) || inRiver(x, y, 2)) continue;
    SPECKS.push({ x, y, k: rng(), w: 1 + Math.round(rng() * 2), h: 1 + Math.round(rng()) });
  }

  FLOWERS = [];
  for (let i = 0; i < sc.flowers; i++) {
    const x = 14 + rng() * (SW - 28), y = 14 + rng() * (H - 28);
    if (nearestOnPath(x, y).d < PATH_HALF + 10) continue;
    if (inPond(PONDS, x, y) || inRiver(x, y, 6)) continue;
    FLOWERS.push({ x, y, c: sc.flowerCols[Math.floor(rng() * sc.flowerCols.length)], p: rng() * 6 });
  }

  // Scattered landmarks (trees, boulders...) for realms that describe their
  // decor as a recipe instead of hand-placing every item. Runs LAST so adding
  // a recipe to a map never shifts the scatter above it.
  const rec = map.decorRecipe;
  if (rec) {
    for (let tries = 0; tries < rec.count * 30 && DECOR.length < rec.count; tries++) {
      const x = 20 + rng() * (SW - 40), y = 24 + rng() * (H - 44);
      if (nearestOnPath(x, y).d < PATH_HALF + 20) continue;
      if (inPond(PONDS, x, y) || inRiver(x, y, 14)) continue;
      if (DECOR.some((d) => Math.hypot(d.x - x, d.y - y) < 42)) continue;
      DECOR.push({ x, y, t: rec.types[Math.floor(rng() * rec.types.length)], s: 0.82 + rng() * 0.42 });
    }
  }

  // ---- the grounding pass ----
  // Nothing floats. Every tree, rock and tent — recipe-scattered OR hand-
  // placed — must stand with its whole footprint on honest ground: clear of
  // the road, the water, and both gates. Offenders get walked away from the
  // road a few steps; whatever can't find footing is cleared away entirely.
  const [gx0, gy0] = posAt(0);
  const [gx1, gy1] = posAt(TOTAL_LEN);
  DECOR = DECOR.filter((d) => {
    const rad = decorFootprint(d);
    for (let step = 0; step < 8; step++) {
      const near = nearestOnPath(d.x, d.y);
      const clearRoad = near.d >= PATH_HALF + rad;
      const wet = inPond(PONDS, d.x, d.y) || inRiver(d.x, d.y, rad);
      const gate = Math.hypot(d.x - gx0, d.y - gy0) < 46 + rad || Math.hypot(d.x - gx1, d.y - gy1) < 40 + rad;
      const wall = d.x > W - WALL_W - rad;
      if (clearRoad && !wet && !gate && !wall) return true;
      const dd = Math.max(1, Math.hypot(d.x - near.x, d.y - near.y));
      d.x = Math.min(W - WALL_W - rad, Math.max(16, d.x + ((d.x - near.x) / dd) * 10 - (wall ? 10 : 0)));
      d.y = Math.min(H - 20, Math.max(20, d.y + ((d.y - near.y) / dd) * 10));
    }
    return false;
  });

  // pieces that stand ON the beach or a bank (a realm's `strand` list: the
  // Rimewater's drawn-up longships, whale bones, racks, seal rocks) skip the
  // grounding pass: placed as written (grid px), sorted with the actors like
  // any decor and blocking halls by their footprint. Keep them off the road.
  for (const d of map.strand || []) DECOR.push({ ...d, x: d.x + MX, y: d.y + MY, strand: true });

  // ---- the forest ----
  // Where the horde comes out of the trees, the trees are real: a wood that
  // fills the board edge behind the spawn and runs its whole length, dense
  // at the edge and thinning toward a wandering treeline. The road is the
  // only way through it. Placed after grounding on purpose — these are
  // meant to crowd the gate.
  // A realm that isn't a greenwood can still have a wood of its own along
  // the spawn edge: map.wood = { types: [[type, weight], ...], hem } (hem:
  // false drops the green bushes and leaf litter at its treeline).
  FOREST = null;
  if (map.spawn === "grove" || map.wood) {
    const edge = gx0 < 100 ? "left" : gy0 < 100 ? "top" : null;
    if (edge) {
      FOREST = { edge, seed: (map.seed % 97) * 0.37, depth: map.wood?.depth ?? 1 };
      const frng = mulberry32((map.seed ^ 0xf03e57) >>> 0);
      // the pieces already standing (the realm's own and the recipe's): a
      // tree of the wood never grows over one — it steps aside, or gives way
      const ground = DECOR.filter((d) => !d.forest);
      const woodTypes = new Set(map.wood ? map.wood.types.map(([tt]) => tt) : ["tree", "pine"]);
      const span = edge === "left" ? H : W;
      for (let u = -12; u < span + 12; u += 25) {
        const bound = forestBound(u, FOREST.seed);
        for (let dpt = -16; dpt < bound + 4; dpt += 25) {
          const ju = (frng() - 0.5) * 10, jd = (frng() - 0.5) * 10;
          const x = edge === "left" ? dpt + jd : u + ju;
          const y = edge === "left" ? u + ju : dpt + jd;
          if (nearestOnPath(x, y).d < PATH_HALF + 12) continue;
          if (inPond(PONDS, x, y) || inRiver(x, y, 6)) continue;
          if (x > W - WALL_W - 6) continue;
          const deep = 1 - Math.max(0, dpt) / Math.max(1, bound);
          const s = 0.95 + frng() * 0.35 + deep * 0.3;
          const t = map.wood ? pickWood(map.wood.types, frng()) : frng() < 0.68 ? "tree" : "pine";
          const tree = { x, y, t, s: s * (frng() < 0.2 ? 1.2 : 1), forest: true };
          // (every draw above is made first, so a tree given way below never
          // shifts the rest of the wood)
          if (clearOfPieces(tree, ground, woodTypes)) DECOR.push(tree);
        }
      }
    }
  }

  // ---- a city's gate ----
  // (likewise last: nothing grows where its arch and north tower stand, data/city.js)
  setCity(map.id);
  if (cityOf()) DECOR = DECOR.filter((d) => !underGate(d.x, d.y - gy1) && !hidesTower(d, d.y - gy1));

  // ---- the Iron overhaul's places ----
  // a decor piece a place replaces is gone from the board's ground, not merely undrawn (data/iron-places.js); last,
  // so every draw above, the wood's included, is made as before
  if (map.look === "overhaul" && map.ovhSet === "iron") {
    const drops = ironDrops(map.id);
    DECOR = DECOR.filter((d) => !DROP_TYPES.has(d.t) && !drops.has(`${d.t}|${Math.round(d.x)}|${Math.round(d.y)}`));
  }
}

// A tree of the edge wood stands clear of every piece already on the ground
// (a grave, bones, a bog pool, a rock), its canopy included: the trunk keeps
// its footprint off the piece, and the crown, which stands up the screen of
// the trunk, must not hide one behind it. Trees of the wood's own kinds may
// crowd each other as a wood does. A tree that overlaps steps away from the
// piece, up to 18 px, onto dry ground clear of the road; else it is dropped.
const covers = (tree, d) => {
  const ft = decorFootprint(tree), fp = decorFootprint(d);
  const ax = (d.x - tree.x) / (ft + fp * 0.8), ay = (d.y - (tree.y - ft * 0.9)) / (ft * 1.9 + fp * 0.8);
  return ax * ax + ay * ay < 1;
};
const clearOfPieces = (tree, ground, woodTypes) => {
  const block = ground.filter((d) => !woodTypes.has(d.t) && Math.abs(d.x - tree.x) < 80 && Math.abs(d.y - tree.y) < 90);
  if (!block.length) return true;
  for (let step = 0; step <= 3; step++) {
    const hit = block.find((d) => covers(tree, d));
    if (!hit) {
      if (step === 0) return true;
      // (where it stepped to must still be honest ground)
      return nearestOnPath(tree.x, tree.y).d >= PATH_HALF + 12 && !inPond(PONDS, tree.x, tree.y) && !inRiver(tree.x, tree.y, 6) && tree.x <= W - WALL_W - 6;
    }
    if (step === 3) break;
    const dx = tree.x - hit.x, dy = tree.y - hit.y, l = Math.hypot(dx, dy) || 1;
    tree.x += (dx / l) * 6;
    tree.y += (dy / l) * 6;
  }
  return false;
};

const pickWood = (types, r) => {
  const tot = types.reduce((a, [, w]) => a + w, 0);
  let acc = 0;
  for (const [t, w] of types) { acc += w / tot; if (r < acc) return t; }
  return types[types.length - 1][0];
};

// How wide a decor piece really stands, so blocking and grounding match the
// art instead of one loose circle for everything: boulders are stones, not
// oaks, and a banner pole is barely wider than its shadow.
const FOOTPRINT = {
  tree: 15, pine: 12, snowpine: 12, willow: 17, deadtree: 11,
  rock: 9, icerock: 9, obsidian: 10, crystal: 9, cairn: 9, gravestone: 7,
  mushroom: 8, reeds: 8, vent: 11, banner: 6, watchtower: 14, tent: 14,
};
// the chapters' realm files add the footprints of their own pieces
export const addFootprints = (o) => Object.assign(FOOTPRINT, o);
export const decorFootprint = (d) => Math.round((FOOTPRINT[d.t] ?? 13) * (d.s || 1));

// ---- a bridge's deck as DRAWN (moved from render/bridge.js, 2026-11-29, unchanged) ----
// A span over a slanting river runs on, flat, past its own ends until the road meets dry ground: the
// deck carries on over that wedge to END_LAND past the last wet spot. Read by bridge.js (the drawing),
// weatherfx.js and engine/puddles.js (no puddle on a deck).
const END_LAND = 3;          // solid ground past the water before the deck ends
const END_MAX = 34;          // never more than this
const CHEV_R = 5.5;         // half a road chevron's mark, along the road
// (a span's ends are asked for once by the storm's puddles and once a painter, some 15,000 looks at the river each time:
// worked out once a span; every board makes its spans anew)
const ENDS = new WeakMap();
export const endsOver = (b) => { let e = ENDS.get(b); if (!e) ENDS.set(b, (e = findEnds(b))); return e; };
// how far a point stands outside the nearest river's bank and its margin (under 0: wet). Nothing nearer than that is wet
// either, so a scan steps over it. (A river of changing width only says wet or not: its bank may lean in faster than that.)
const dryBy = (x, y, m) => { let far = 1e9; for (const rv of RIVERS) { const p = rv.ws ? (riverPast(rv, x, y) < m ? -1 : 0) : distToSegs(rv.segs, x, y) - (rv.w / 2 + m); if (p < far) far = p; } return far; };
const findEnds = (b) => {
  const c = Math.cos(b.a), s = Math.sin(b.a), half = (b.d1 - b.d0) / 2;
  const ext = [0, 0];
  [-1, 1].forEach((e, n) => {
    // (from the far end in: the first wet line met is the last one from the span)
    for (let k = END_MAX; k >= 0 && !ext[n]; k -= 0.5) {
      const u = e * (half + k);
      for (let v = -BRIDGE_HALF - 1; v <= BRIDGE_HALF + 1;) {
        const dry = dryBy(b.x + u * c - v * s, b.y + u * s + v * c, 2.5);
        if (dry < 0) { ext[n] = Math.min(END_MAX, k + END_LAND); break; }
        v += 1 + Math.max(0, Math.floor(dry - 0.001));
      }
    }
  });
  if (!ext[0] && !ext[1]) return b;
  // a road chevron the new end would cut in two goes under the deck whole
  // (road.js keeps them 8 clear of the span's own ends only)
  const ends = [b.d0 - ext[0], b.d1 + ext[1]];
  // (a chevron's mark reaches CHEV_R along the road from its centre)
  for (const ch of CHEVRONS) {
    if (ext[1] && Math.abs(ch.d - ends[1]) < CHEV_R) ext[1] = ch.d + CHEV_R - b.d1;
    if (ext[0] && Math.abs(ch.d - ends[0]) < CHEV_R) ext[0] = b.d0 - (ch.d - CHEV_R);
  }
  const sh = (ext[1] - ext[0]) / 2;
  return { ...b, x: b.x + sh * c, y: b.y + sh * s, d0: b.d0 - ext[0], d1: b.d1 + ext[1] };
};

