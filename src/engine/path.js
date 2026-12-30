// ============ PATH MATH ============
// The enemy road: a handful of corner points, smoothed into a curve, then
// measured so we can ask "where am I at distance N along the road?".
// Each realm supplies its own corner points (see data/maps.js); buildPath()
// rebuilds everything in place, and because ES module exports are live
// bindings, every importer sees the new road immediately.

import { W, WALL_W, tileX, tileY, LANE_OFF } from "../data/constants.js";

// how far off the centre line a hero may post: the outer lanes
const ROAD_POST = LANE_OFF;

export let PTS = [];
export let SEGS = [];
export let TOTAL_LEN = 0;

// Also used by terrain.js to bend rivers the same way roads bend.
export function buildSmooth(RAW) {
  const out = [RAW[0]];
  const R = 34;
  for (let i = 1; i < RAW.length - 1; i++) {
    const [px, py] = RAW[i - 1];
    const [cx, cy] = RAW[i];
    const [nx, ny] = RAW[i + 1];
    const d1 = Math.hypot(cx - px, cy - py);
    const d2 = Math.hypot(nx - cx, ny - cy);
    const r1 = Math.min(R, d1 * 0.45), r2 = Math.min(R, d2 * 0.45);
    const ax = cx - ((cx - px) / d1) * r1, ay = cy - ((cy - py) / d1) * r1;
    const bx = cx + ((nx - cx) / d2) * r2, by = cy + ((ny - cy) / d2) * r2;
    out.push([ax, ay]);
    for (let s = 1; s <= 7; s++) {
      const u = s / 7;
      out.push([
        (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * cx + u * u * bx,
        (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * cy + u * u * by,
      ]);
    }
  }
  out.push(RAW[RAW.length - 1]);
  return out;
}

// rawGrid: waypoints in [col, row] grid units (fractions allowed at the edges).
export function buildPath(rawGrid) {
  const RAW = rawGrid.map(([c, r]) => [tileX(c), tileY(r)]);
  // the road begins deep in the border — inside the wood or the cave mouth —
  // and ends at the castle wall, whatever the grid says
  const [sx, sy] = RAW[0];
  if (sx < tileX(2)) RAW[0] = [22, sy]; else if (sy < 120) RAW[0] = [sx, 22];
  // (the road's end sits a fixed step in through the gate, from the wall's face)
  RAW[RAW.length - 1] = [W - WALL_W + 18, RAW[RAW.length - 1][1]];
  PTS = buildSmooth(RAW);
  SEGS = [];
  TOTAL_LEN = 0;
  for (let i = 0; i < PTS.length - 1; i++) {
    const [x1, y1] = PTS[i];
    const [x2, y2] = PTS[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 0.001) continue;
    SEGS.push({ x1, y1, x2, y2, len, start: TOTAL_LEN });
    TOTAL_LEN += len;
  }
}

// the segment holding `dist` (binary search: every foe asks several times a tick)
function segAt(dist) {
  let lo = 0, hi = SEGS.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (dist <= SEGS[mid].start + SEGS[mid].len) hi = mid; else lo = mid + 1;
  }
  return SEGS[lo];
}

export function posAt(dist) {
  if (dist <= 0) { const s = SEGS[0]; return [s.x1, s.y1]; }
  if (dist >= TOTAL_LEN) { const l = SEGS[SEGS.length - 1]; return [l.x2, l.y2]; }
  const s = segAt(dist);
  const t = (dist - s.start) / s.len;
  return [s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t];
}

export function angleAt(dist) {
  const s = dist >= TOTAL_LEN ? SEGS[SEGS.length - 1] : segAt(Math.max(0, dist));
  return Math.atan2(s.y2 - s.y1, s.x2 - s.x1);
}

// Where a foe in lane `lane` stands at road distance `dist`, and the road's
// smoothed heading there — the tangent across a short stretch, so a lane
// offset doesn't jitter through a corner's short segments.
export function lanePos(dist, lane) {
  // the three points lie within 12 steps of each other: one search, then a step or two either way (segAt's own rule)
  const n = SEGS.length - 1, end = SEGS[n];
  let i = n;
  if (dist < TOTAL_LEN) { let lo = 0, hi = n; while (lo < hi) { const mid = (lo + hi) >> 1; if (dist <= SEGS[mid].start + SEGS[mid].len) hi = mid; else lo = mid + 1; } i = lo; }
  let s = SEGS[i], t, px, py, ax, ay, bx, by, k;
  if (dist <= 0) { px = SEGS[0].x1; py = SEGS[0].y1; } else if (dist >= TOTAL_LEN) { px = end.x2; py = end.y2; }
  else { t = (dist - s.start) / s.len; px = s.x1 + (s.x2 - s.x1) * t; py = s.y1 + (s.y2 - s.y1) * t; }
  const da = Math.max(0, dist - 6), db = Math.min(TOTAL_LEN, dist + 6);
  if (da <= 0) { ax = SEGS[0].x1; ay = SEGS[0].y1; } else if (da >= TOTAL_LEN) { ax = end.x2; ay = end.y2; }
  else { k = i; while (k > 0 && da <= SEGS[k - 1].start + SEGS[k - 1].len) k--; s = SEGS[k]; t = (da - s.start) / s.len; ax = s.x1 + (s.x2 - s.x1) * t; ay = s.y1 + (s.y2 - s.y1) * t; }
  if (db <= 0) { bx = SEGS[0].x1; by = SEGS[0].y1; } else if (db >= TOTAL_LEN) { bx = end.x2; by = end.y2; }
  else { k = i; while (k < n && db > SEGS[k].start + SEGS[k].len) k++; s = SEGS[k]; t = (db - s.start) / s.len; bx = s.x1 + (s.x2 - s.x1) * t; by = s.y1 + (s.y2 - s.y1) * t; }
  const a = Math.hypot(bx - ax, by - ay) > 0.01 ? Math.atan2(by - ay, bx - ax) : angleAt(dist);
  return [px + Math.cos(a + Math.PI / 2) * lane, py + Math.sin(a + Math.PI / 2) * lane, a];
}

// The straight way in (enemies.js `airline`, the Frost Owl; owner, 2026-12-23: "fly straight from their entrance to the
// gates of the castle, instead of following the path"): one line from the road's first point to its last. A foe on it
// still carries a road distance, counted so that what is LEFT to fly is what is left of the road (dist = TOTAL_LEN -
// left), so "first" orders, the wall's steps and the leak at the gate read it like anyone's. `airStart` is where it begins.
const airEnds = () => { const a = PTS[0], b = PTS[PTS.length - 1]; return [a[0], a[1], b[0] - a[0], b[1] - a[1], Math.hypot(b[0] - a[0], b[1] - a[1]) || 1]; };
export const airStart = () => TOTAL_LEN - airEnds()[4];
export function airPos(dist, lane = 0) {
  const [x, y, dx, dy, L] = airEnds(), t = Math.max(0, Math.min(1, 1 - (TOTAL_LEN - dist) / L));
  const off = lane * (1.6 - 0.6 * t);       // a loose flight, closing up at the gate
  return [x + dx * t - (dy / L) * off, y + dy * t + (dx / L) * off, Math.atan2(dy, dx)];
}
// where a foe stands or flies at road distance `dist`
export const foePos = (e, dist, lane = 0) => (e.airline ? airPos(dist, lane) : lanePos(dist, lane));

export function nearestOnPath(x, y) {
  // (a level's ground bake asks this tens of thousands of times: the squares pass over a segment that is plainly further
  // off, and Math.hypot still decides anything close, so the answer is the old one to the last bit)
  let d = Infinity, bx = 0, by = 0, dist, lim = Infinity;
  for (let i = 0; i < SEGS.length; i++) {
    const s = SEGS[i], vx = s.x2 - s.x1, vy = s.y2 - s.y1;
    let t = ((x - s.x1) * vx + (y - s.y1) * vy) / (s.len * s.len);
    t = t > 0 ? (t < 1 ? t : 1) : 0;
    const px = s.x1 + vx * t, py = s.y1 + vy * t, ex = x - px, ey = y - py;
    if (ex * ex + ey * ey > lim) continue;
    const h = Math.hypot(ex, ey);
    if (h < d) { d = h; bx = px; by = py; dist = s.start + t * s.len; lim = h * h * (1 + 1e-9); }
  }
  return dist === undefined ? { d, x: 0, y: 0 } : { d, x: bx, y: by, dist };
}

// The hero's post is always ON the road (owner, 2026-11-07: a ranged hero
// standing in the grass "never goes down"): the nearest spot of it to (x, y),
// no further from the centre line than the outer marching lanes, so the
// column walks into whoever stands there. A tap already on the road keeps
// its spot. (No road: the point as given.)
export function onRoad(x, y) {
  const r = nearestOnPath(x, y);
  if (!Number.isFinite(r.d)) return { x, y };
  const k = r.d > ROAD_POST ? ROAD_POST / r.d : 1;
  return { x: r.x + (x - r.x) * k, y: r.y + (y - r.y) * k };
}

// The same, for soldiers posted from a hall (owner, 2026-11-20: a Knight Hall's
// rally flag goes on the road like the hero): the spot on the road (within the
// outer marching lanes) nearest to (x, y) that is also within `reach` of the
// hall at (cx, cy). Null when no stretch of road lies in reach.
export function onRoadNear(x, y, cx, cy, reach) {
  const p = onRoad(x, y);
  if (Math.hypot(p.x - cx, p.y - cy) <= reach) return p;
  let best = null, bd = Infinity;
  for (let d = 0; d <= TOTAL_LEN; d += 3) {
    const [mx, my] = posAt(d);
    if (Math.hypot(mx - cx, my - cy) > reach + ROAD_POST) continue;
    for (let lane = -ROAD_POST; lane <= ROAD_POST; lane += 3) {
      const [qx, qy] = lanePos(d, lane);
      if (Math.hypot(qx - cx, qy - cy) > reach) continue;
      const dd = Math.hypot(qx - x, qy - y);
      if (dd < bd) { bd = dd; best = { x: qx, y: qy }; }
    }
  }
  return best;
}
