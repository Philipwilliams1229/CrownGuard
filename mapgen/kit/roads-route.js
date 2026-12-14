// ============ THE WORLD MAP: the road router (kit artist B, the paint run, 2026-12-13) ============
// A land-following router on a COARSE world grid (CELL units a cell), shared by the march (roads.js build) and by
// anyone who lays a lane (settle, the areas: roads.js `route`). Deterministic: the same call gives the same line.
//
//   costGrid(W)           once per world (cached on W._rc): the cost of a unit of road through each cell, from height
//                         (slope), water (rivers dear, lakes / sea / glaciers / the volcano barred), the shore and the
//                         banks (a road keeps a little off them), a gentle world noise (so a line bends with the land)
//   findPath(W, a, b, o)  cell path a -> b (A*, 16 neighbours, inside a box round a and b, widened if no way is found)
//   shape(W, cells, o)    the cell path as a smooth line: simplified, relaxed (gentle bends), Catmull-Rom'd, its ends
//                         pinned exactly to a and b
//   crossings(W, line)    walk a line and list where it is in a river: [{ s0, s1, x, y, ... }] (arc positions)
import { clamp, sstep, fbm, smooth, h2 } from "./core.js";

export const CELL = 2;                       // units a cell
const MAPW = 1520, MAPH = 1430;
export const GW = Math.ceil(MAPW / CELL) + 1, GH = Math.ceil(MAPH / CELL) + 1;
const INF = 1e9;

// what a cell is (kind grid): 0 land, 1 river, 2 lake, 3 sea, 4 barred land (glacier, the volcano's cone)
export const CK = { LAND: 0, RIVER: 1, LAKE: 2, SEA: 3, BAR: 4 };

// the named places' ground (their claims' boxes + 24 units): their streets, gates and walls are laid on the march as it
// runs today, so the step rule below leaves the road alone there
function placeBoxes(W) {
  const out = [];
  for (const c of W.claims || []) {
    if (!String(c.owner || "").startsWith("place:")) continue;
    let b = c.rect ? c.rect.slice() : c.pts ? [Infinity, Infinity, -Infinity, -Infinity] : c.r ? [c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r] : null;
    if (c.pts) for (const [x, y] of c.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    if (b) out.push([b[0] - 24, b[1] - 24, b[2] + 24, b[3] + 24]);
  }
  return out;
}
export function costGrid(W) {
  if (W._rc) return W._rc;
  const n = GW * GH, cost = new Float32Array(n), kind = new Uint8Array(n), riv = new Int16Array(n).fill(-1);
  const g = W.grid, gw = g.w;
  const PB = placeBoxes(W);
  const cellOf = (x, y) => Math.max(0, Math.min(g.h - 1, Math.floor(y - g.y0))) * gw + Math.max(0, Math.min(gw - 1, Math.floor(x - g.x0)));
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * CELL, y = j * CELL, k = j * GW + i, kk = cellOf(x, y);
    if (!W.landM[kk]) { kind[k] = CK.SEA; cost[k] = INF; continue; }
    let c = 1;
    // water
    const dw = W.dRiv[kk];
    if (dw < 3) {
      const wt = W.waterAt(x, y);
      if (wt === "lake") { kind[k] = CK.LAKE; cost[k] = INF; continue; }
      if (wt === "river") { kind[k] = CK.RIVER; const q = W.rivIx.near(x, y); if (q) riv[k] = q.s.ri; c += 14; }
      else c += 2.2 * sstep(3, 0.6, dw);       // the banks: a road keeps a little off them (never along a river bed)
    }
    // glaciers and the volcano: barred
    if (kind[k] === CK.LAND) {
      const gq = W.glacIx.near(x, y); if (gq && gq.d < gq.s.hw + 1) { kind[k] = CK.BAR; cost[k] = INF; continue; }
      if (W.V && Math.hypot(x - W.V.x, y - W.V.y) < W.V.r * 0.8) { kind[k] = CK.BAR; cost[k] = INF; continue; }
    }
    // slope: dH per unit; gentle ground is cheap, a scarp or a mountainside dear, a cliff nearly barred
    const nx = W.NX[kk], ny = W.NY[kk], nz = Math.sqrt(Math.max(0.0025, 1 - nx * nx - ny * ny)), s = Math.hypot(nx, ny) / nz;
    c += 5 * s * s + 120 * sstep(0.8, 1.5, s);
    // (owner note 8, 2026-12-14) the plateau's steps: a road keeps ~8 units back from a step's face (top lip and foot
    // alike), so it never runs along the edge; crossing the band to climb a step costs only its short width
    // (not on a named place's ground: placeBoxes)
    if (W.RV && W.RH) { const rv = Math.abs(W.RV[kk]), rh = W.RH[kk]; if (rv < rh + 9 && !PB.some((q) => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3])) c += 3.2 * sstep(rh + 9, rh + 2, rv); }
    // the shore: keep a few units in from the sea
    const sh = W.shore[kk]; if (sh < 4) c += 2.5 * sstep(4, 0.5, sh);
    // a little height (the low road round, not over, when it costs little more) and a gentle world noise
    c += 0.012 * W.heightAt(x, y) + 1.4 * sstep(0.35, 0.8, W.wet[kk]);   // the fen: the drier ground
    c *= 0.62 + 0.5 * fbm(x / 70, y / 70, 917, 2) + 0.25 * fbm(x / 23, y / 23, 919, 2);
    cost[k] = c;
  }
  // the passes: cheap ground near them, so a march across a range takes its gap
  for (const p of W.passes || []) {
    const r = 22, i0 = Math.floor((p.x - r) / CELL), i1 = Math.ceil((p.x + r) / CELL), j0 = Math.floor((p.y - r) / CELL), j1 = Math.ceil((p.y + r) / CELL);
    for (let j = Math.max(0, j0); j <= Math.min(GH - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(GW - 1, i1); i++) {
      const k = j * GW + i, d = Math.hypot(i * CELL - p.x, j * CELL - p.y); if (cost[k] < INF && kind[k] === CK.LAND) cost[k] *= 1 - 0.45 * sstep(r, 4, d);
    }
  }
  return (W._rc = { cost, kind, riv });
}

// ---------- a small binary heap (keys float, values int) ----------
class Heap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(key, val) {
    const K = this.k, V = this.v; let i = K.length; K.push(key); V.push(val);
    while (i > 0) { const p = (i - 1) >> 1; if (K[p] <= key) break; K[i] = K[p]; V[i] = V[p]; i = p; }
    K[i] = key; V[i] = val;
  }
  pop() {
    const K = this.k, V = this.v, top = V[0], lk = K.pop(), lv = V.pop(), n = K.length;
    if (n) {
      let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= lk) break; K[i] = K[c]; V[i] = V[c]; i = c; }
      K[i] = lk; V[i] = lv;
    }
    return top;
  }
}

// 16 neighbours: the 8 and the knight's moves (smoother headings); each with the cells it passes through
const NB = [];
for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
  if (!di && !dj) continue;
  const a = Math.abs(di), b = Math.abs(dj);
  if (a === 2 && b === 2 || a === 2 && b === 0 || a === 0 && b === 2) continue;
  const via = a + b === 3 ? (a === 2 ? [[Math.sign(di), 0], [Math.sign(di), dj]] : [[0, Math.sign(dj)], [di, Math.sign(dj)]]) : [];
  NB.push({ di, dj, len: Math.hypot(di, dj) * CELL, via });
}

// opts: { margin (units, default 50), avoidWater (no river cells at all), reuse: SegIndex (cheap along it), costK (fn(x, y) -> extra multiplier) }
export function findPath(W, a, b, o = {}) {
  const { cost } = costGrid(W);
  const ci = (x) => Math.max(0, Math.min(GW - 1, Math.round(x / CELL))), cj = (y) => Math.max(0, Math.min(GH - 1, Math.round(y / CELL)));
  const sa = cj(a[1]) * GW + ci(a[0]), sb = cj(b[1]) * GW + ci(b[0]);
  let margin = o.margin ?? Math.max(40, 0.45 * Math.hypot(b[0] - a[0], b[1] - a[1]));
  for (let tries = 0; tries < 4; tries++, margin *= 2.2) {
    const i0 = Math.max(0, ci(Math.min(a[0], b[0]) - margin)), i1 = Math.min(GW - 1, ci(Math.max(a[0], b[0]) + margin));
    const j0 = Math.max(0, cj(Math.min(a[1], b[1]) - margin)), j1 = Math.min(GH - 1, cj(Math.max(a[1], b[1]) + margin));
    const bw = i1 - i0 + 1, bh = j1 - j0 + 1, nb = bw * bh;
    const g = new Float32Array(nb).fill(INF), from = new Int32Array(nb).fill(-1), done = new Uint8Array(nb);
    const loc = (k) => ((k / GW | 0) - j0) * bw + (k % GW - i0);
    // the ends' own cells are always passable (a stop on a shore or a bank)
    const cAt = (k) => {
      const c = cost[k];
      if (c >= INF) { const di = Math.min(Math.abs(k % GW - sa % GW) + Math.abs((k / GW | 0) - (sa / GW | 0)), Math.abs(k % GW - sb % GW) + Math.abs((k / GW | 0) - (sb / GW | 0))); return di <= 2 ? 6 : INF; }
      let m = c;
      if (o.costK) m *= o.costK((k % GW) * CELL, (k / GW | 0) * CELL);
      if (o.reuse) { const q = o.reuse.near((k % GW) * CELL, (k / GW | 0) * CELL, 3); if (q && q.d < 1.5) m *= 0.4; }
      return m;
    };
    const bx = sb % GW, by = sb / GW | 0, H = new Heap();
    const hOf = (k) => Math.hypot(k % GW - bx, (k / GW | 0) - by) * CELL * 0.82;
    g[loc(sa)] = 0; H.push(hOf(sa), sa);
    let found = false;
    while (H.size) {
      const k = H.pop(), lk = loc(k); if (done[lk]) continue; done[lk] = 1;
      if (k === sb) { found = true; break; }
      const i = k % GW, j = k / GW | 0, ck = cAt(k), gk = g[lk];
      for (const nbh of NB) {
        const ii = i + nbh.di, jj = j + nbh.dj; if (ii < i0 || ii > i1 || jj < j0 || jj > j1) continue;
        const kn = jj * GW + ii, ln = loc(kn); if (done[ln]) continue;
        const cn = cAt(kn); if (cn >= INF) continue;
        let sum = ck + cn, cnt = 2, bad = false;
        for (const [vi, vj] of nbh.via) { const cv = cAt((j + vj) * GW + i + vi); if (cv >= INF) { bad = true; break; } sum += cv; cnt++; }
        if (bad) continue;
        const ng = gk + nbh.len * sum / cnt;
        if (ng < g[ln]) { g[ln] = ng; from[ln] = k; H.push(ng + hOf(kn), kn); }
      }
    }
    if (!found) continue;
    const path = []; let k = sb;
    while (k !== -1) { path.push([(k % GW) * CELL, (k / GW | 0) * CELL]); k = k === sa ? -1 : from[loc(k)]; }
    path.reverse(); path[0] = a.slice(); path[path.length - 1] = b.slice();
    return { cells: path, cost: g[loc(sb)] };
  }
  return null;
}

// the cost of a straight line (sampled every half cell), INF where it meets barred ground
export function lineCost(W, p, q) {
  const { cost } = costGrid(W), l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(l / (CELL * 0.5)));
  let s = 0;
  for (let t = 0; t <= n; t++) {
    const x = p[0] + (q[0] - p[0]) * t / n, y = p[1] + (q[1] - p[1]) * t / n;
    const c = cost[Math.max(0, Math.min(GH - 1, Math.round(y / CELL))) * GW + Math.max(0, Math.min(GW - 1, Math.round(x / CELL)))];
    if (c >= INF) return INF; s += c;
  }
  return s / (n + 1) * l;
}
export function kindAt(W, x, y) {
  const { kind } = costGrid(W);
  return kind[Math.max(0, Math.min(GH - 1, Math.round(y / CELL))) * GW + Math.max(0, Math.min(GW - 1, Math.round(x / CELL)))];
}

// the cell path as a smooth line: control points every ~STEP units along it (kept where the straight shortcut costs
// no more than SLACK x the path's own), relaxed a few times (each point toward its neighbours' middle, refused onto
// barred ground), then Catmull-Rom. The ends stay exactly a and b.
export function shape(W, cells, o = {}) {
  const STEP = o.step ?? 7, SLACK = o.slack ?? 1.06, pins = o.pins || new Set();
  if (cells.length < 2) return { ctrl: cells.slice(), line: cells.slice() };
  // resample the cell path every STEP units (pinned cells, e.g. the stops of a chained march, always kept)
  let pts = [{ p: cells[0], pin: true }], acc = 0;
  for (let i = 1; i < cells.length; i++) {
    acc += Math.hypot(cells[i][0] - cells[i - 1][0], cells[i][1] - cells[i - 1][1]);
    if (pins.has(i) && i < cells.length - 1) { pts.push({ p: cells[i], pin: true }); acc = 0; }
    else if (acc >= STEP && i < cells.length - 1) { pts.push({ p: cells[i] }); acc = 0; }
  }
  pts.push({ p: cells[cells.length - 1], pin: true });
  // greedy shortcut: drop a point when the line past it costs little more than the two legs
  for (let pass = 0; pass < 2; pass++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const p = out[out.length - 1].p, q = pts[i].p, r = pts[i + 1].p;
      if (pts[i].pin) { out.push(pts[i]); continue; }
      const direct = lineCost(W, p, r), legs = lineCost(W, p, q) + lineCost(W, q, r);
      if (!(direct <= legs * SLACK) || Math.hypot(r[0] - p[0], r[1] - p[1]) > STEP * 3.2) out.push(pts[i]);
    }
    out.push(pts[pts.length - 1]); pts = out;
  }
  // relax: gentle bends (three passes), never onto barred ground, never across water it did not cross before
  for (let it = 0; it < 3; it++) {
    for (let i = 1; i < pts.length - 1; i++) {
      if (pts[i].pin) continue;
      const p = pts[i - 1].p, q = pts[i].p, r = pts[i + 1].p;
      const m = [q[0] + ((p[0] + r[0]) / 2 - q[0]) * 0.45, q[1] + ((p[1] + r[1]) / 2 - q[1]) * 0.45];
      const before = lineCost(W, p, q) + lineCost(W, q, r), after = lineCost(W, p, m) + lineCost(W, m, r);
      if (after < INF && after <= before * 1.04 && kindAt(W, m[0], m[1]) === kindAt(W, q[0], q[1])) pts[i].p = m;
    }
  }
  const ctrl = pts.map((o) => o.p);
  return { ctrl, pinned: pts.map((o) => !!o.pin), line: smooth(ctrl, false, o.dense ?? 4) };
}

// walk a line every `ds` units: the runs where it is in a river (by W.rivIx at the layout's width), with the arc
// positions of their ends, the river's index and flow, the widest half-width met
export function crossings(W, line, ds = 0.25) {
  const out = []; let cur = null, s = 0;
  const inRiver = (x, y) => {
    if (W.waterAt(x, y) !== "river") return null;
    const q = W.rivIx.near(x, y); return q ? q.s : null;
  };
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / ds));
    for (let t = 0; t < n; t++) {
      const x = a[0] + (b[0] - a[0]) * t / n, y = a[1] + (b[1] - a[1]) * t / n, sp = s + l * t / n, r = inRiver(x, y);
      if (r) {
        if (cur && sp - cur.s1 < 2) { cur.s1 = sp; if (r.hw > cur.hw) { cur.hw = r.hw; cur.seg = r; } }
        else { cur = { s0: sp, s1: sp, hw: r.hw, seg: r }; out.push(cur); }
      }
    }
    s += l;
  }
  return out;
}
// the point and heading at arc position s along a line
export function atArc(line, s) {
  let acc = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + l >= s || i + 2 === line.length) { const t = l ? clamp((s - acc) / l) : 0; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, dx: (b[0] - a[0]) / (l || 1), dy: (b[1] - a[1]) / (l || 1), i }; }
    acc += l;
  }
  const e = line[line.length - 1]; return { x: e[0], y: e[1], dx: 1, dy: 0, i: line.length - 2 };
}
export const arcLen = (line) => { let s = 0; for (let i = 0; i + 1 < line.length; i++) s += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); return s; };
export { h2 };
