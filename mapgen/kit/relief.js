// ============ THE WORLD MAP: relief, coasts and the volcano (art/briefs/worldmap-paint-y.md, job B) ============
// The shapes the world model builds its height and its coasts from. Pure JS (Chromium bake and Node). ONE owner.
//
//   volcanoOf(L)          the layout's `volcano` (or a default read from the old `ranges` mark on Ashcrown):
//                         { x, y, r, peak, crater: { x, y, r }, flows: [{ line, w, len }] }
//   volcanoH(V, x, y)     the cone's height (a stratovolcano: gentle foot, steep top, a crater, lava lobes standing proud)
//   volcanoMat(V, x, y)   what the ground is: CONE (ash and scoria), FLOW (basalt), GLOW (live lava), CRATER, or 0
//   massif(...)           a range's height at a point: a broad foothill skirt with spurs, a crest of summits and cols,
//                         tapering at the ends; passes are carved as saddles by the caller (passK)
//   COAST                 coast kinds and their numbers (shelf width, tidal flats, surf, cliff height)
//   coastKinds(...)       every coast segment's kind: the layout's `coast` stretches, else a per-region default
//   fieldAt(x, y)         the Crownlands' field patchwork (a warped jittered grid): { id, edge }
//   glaciersOf(L)         the layout's `glaciers` (or the Ald's own glacier by default)
import { clamp, sstep, h2, vn, fbm, ridged, smooth } from "./core.js";

// ---------- the volcano ----------
export const VM = { NONE: 0, CONE: 1, FLOW: 2, GLOW: 3, CRATER: 4, RIM: 5 };
export function volcanoOf(L, landPolys = []) {
  let v = L.volcano;
  if (!v) {
    // the sketch's mark: a short `ranges` entry on Ashcrown (220-240, 200)
    const m = (L.ranges || []).find((r) => r.pts.every(([x, y]) => x > 120 && x < 330 && y > 100 && y < 300));
    if (!m) return null;
    const cx = m.pts.reduce((s, p) => s + p[0], 0) / m.pts.length, cy = m.pts.reduce((s, p) => s + p[1], 0) / m.pts.length;
    v = { x: cx, y: cy };
  }
  // foot radius: from the island's own outline if not given (the mean distance to its shore, a little in)
  let r = v.r;
  if (!r) {
    let best = null, bd = 1e9;
    for (const p of landPolys) {
      const mx = p.reduce((s, q) => s + q[0], 0) / p.length, my = p.reduce((s, q) => s + q[1], 0) / p.length;
      const d = Math.hypot(mx - v.x, my - v.y); if (d < bd && p.length > 6) { bd = d; best = p; }
    }
    r = best && bd < 60 ? 0.86 * best.reduce((s, q) => s + Math.hypot(q[0] - v.x, q[1] - v.y), 0) / best.length : 70;
  }
  const crater = v.crater ? { ...v.crater } : { x: v.x + 4, y: v.y - 3, r: r * 0.15 };
  if (!crater.r) crater.r = r * 0.15;
  // the flows: resampled every 4 units and wound (a perpendicular wander pinned at the crater and the toe), 1-2
  // branches each, and three old DEAD flows at the other bearings (grown over, the cone's own colour)
  let flows = v.flows;
  if (!flows || !flows.length) {
    flows = [[0.75, 1.05], [2.45, 0.95], [-1.25, 0.9]].map(([a, k]) => ({
      w: r * 0.17,
      pts: [[crater.x, crater.y], [crater.x + Math.cos(a) * r * 0.45, crater.y + Math.sin(a) * r * 0.45],
        [crater.x + Math.cos(a + 0.12) * r * k, crater.y + Math.sin(a + 0.12) * r * k]],
    }));
  }
  const F = [];
  flows.forEach((f, id) => {
    const m = windFlow(f.pts, f.w || r * 0.16, id, 0, 1, false); F.push(m);
    const nb = 1 + (h2(id, 3, 611) < 0.5 ? 1 : 0);
    [0.45, 0.7].slice(0, nb).forEach((fb, bi) => {
      const p = pointAt(m, fb), q = pointAt(m, Math.min(1, fb + 0.04));
      const tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.hypot(tx, ty) || 1, sg = h2(id, bi, 613) < 0.5 ? -1 : 1;
      const ca = Math.cos(sg * 0.52), sa = Math.sin(sg * 0.52), dx = (tx * ca - ty * sa) / tl, dy = (tx * sa + ty * ca) / tl, L3 = m.len * 0.3;
      F.push(windFlow([p, [p[0] + dx * L3 * 0.5, p[1] + dy * L3 * 0.5], [p[0] + dx * L3, p[1] + dy * L3]], (f.w || r * 0.16) * 0.6, id * 10 + bi + 50, fb, 0.3, false));
    });
  });
  // the dead flows: in the widest gaps between the live ones' bearings
  const bear = flows.map((f) => { const e = f.pts[f.pts.length - 1]; return Math.atan2(e[1] - crater.y, e[0] - crater.x); }).sort((a, b) => a - b);
  const gaps = bear.map((b, i) => { const nx = i + 1 < bear.length ? bear[i + 1] : bear[0] + Math.PI * 2; return [nx - b, b]; }).sort((a, b) => b[0] - a[0]);
  const wAvg = flows.reduce((s, f) => s + (f.w || r * 0.16), 0) / flows.length;
  for (let n = 0; n < 3; n++) {
    const g = gaps[n % gaps.length], a = g[1] + g[0] * (n < gaps.length ? 0.5 : 0.3), L = r * (0.95 + 0.15 * h2(n, 1, 615));
    F.push(windFlow([[crater.x + Math.cos(a) * crater.r, crater.y + Math.sin(a) * crater.r],
      [crater.x + Math.cos(a + 0.1) * L * 0.5, crater.y + Math.sin(a + 0.1) * L * 0.5], [crater.x + Math.cos(a - 0.05) * L, crater.y + Math.sin(a - 0.05) * L]],
      wAvg * 0.8, 90 + n, 0, 1, true));
  }
  // the island's reach: its outline (the polygon holding the cone) and a margin of sea, never less than r + 30
  let reach = r + 30;
  for (const p of landPolys) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > v.y) !== (yj > v.y) && v.x < ((xj - xi) * (v.y - yi)) / (yj - yi) + xi) c = !c;
    }
    if (c) for (const q of p) reach = Math.max(reach, Math.hypot(q[0] - v.x, q[1] - v.y) + 16);
  }
  return { x: v.x, y: v.y, r, peak: v.peak || Math.min(36, r * 0.5), crater, flows: F, reach };
}
// one flow: the drawn line smoothed, resampled every 4 units, wound by a perpendicular wander pinned at both ends.
// f0 / fk: where a branch leaves its parent (its f along the whole flow = f0 + fk * its own fraction)
function windFlow(pts, w, id, f0, fk, dead) {
  const base = smooth(pts, false), res = [base[0]];
  let carry = 0;
  for (let i = 0; i + 1 < base.length; i++) {
    const [ax, ay] = base[i], [bx, by] = base[i + 1], l = Math.hypot(bx - ax, by - ay);
    let s = 4 - carry;
    while (s <= l) { res.push([ax + (bx - ax) * s / l, ay + (by - ay) * s / l]); s += 4; }
    carry = l - (s - 4);
  }
  const last = base[base.length - 1]; if (Math.hypot(last[0] - res[res.length - 1][0], last[1] - res[res.length - 1][1]) > 0.5) res.push(last);
  let tot = 0; const a0 = [0];
  for (let i = 0; i + 1 < res.length; i++) { tot += Math.hypot(res[i + 1][0] - res[i][0], res[i + 1][1] - res[i][1]); a0.push(tot); }
  const line = res.map((p, i) => {
    const pr = res[Math.max(0, i - 1)], nx = res[Math.min(res.length - 1, i + 1)], tx = nx[0] - pr[0], ty = nx[1] - pr[1], tl = Math.hypot(tx, ty) || 1;
    const f = a0[i] / (tot || 1), off = (fbm(a0[i] / 14, id * 3.7, 601, 2) - 0.5) * 14 * Math.pow(Math.sin(Math.PI * f), 0.6);
    return [p[0] - (ty / tl) * off, p[1] + (tx / tl) * off];
  });
  let len = 0; const acc = [0];
  for (let i = 0; i + 1 < line.length; i++) { len += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); acc.push(len); }
  const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]), m = w + 4;
  return { line, acc, len, w, f0, fk, dead, id, bb: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m] };
}
function pointAt(F, f) {
  const a = f * F.len;
  for (let i = 0; i + 1 < F.line.length; i++) if (F.acc[i + 1] >= a) {
    const t = (a - F.acc[i]) / ((F.acc[i + 1] - F.acc[i]) || 1), p = F.line[i], q = F.line[i + 1];
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  }
  return F.line[F.line.length - 1].slice();
}
// nearest point of any flow: { d, f (along the whole flow), fl (along this line), hw, dead, along (units) }
// A channel narrow off the crater (w x (0.12 + 0.2 f)), a fan to 0.8 w at the toe with a lobed edge.
function flowNear(V, x, y) {
  let best = null, bs = 1e9;
  for (const F of V.flows) {
    if (x < F.bb[0] || y < F.bb[1] || x > F.bb[2] || y > F.bb[3]) continue;
    const L = F.line;
    for (let i = 0; i + 1 < L.length; i++) {
      const [ax, ay] = L[i], [bx, by] = L[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2), d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
      const along = F.acc[i] + t * Math.sqrt(l2), fl = along / (F.len || 1), f = F.f0 + F.fk * fl;
      const ch = F.w * (0.12 + 0.2 * Math.min(f, 0.8));
      const hw = fl < 0.8 ? ch : (ch + (F.w * 0.8 - ch) * sstep(0.8, 1, fl)) * (0.75 + 0.5 * vn(x / 5, y / 5, 501));
      const s = d / hw;                                                           // the nearest by its own width
      if (s < bs) { bs = s; best = { d, f, fl, hw, dead: F.dead, along }; }
    }
  }
  return best;
}
export function volcanoH(V, x, y) {
  const dx = x - V.x, dy = y - V.y, d = Math.hypot(dx, dy);
  if (d > V.reach) return 0;
  const foot = V.r * (0.9 + 0.2 * vn(x / 22, y / 22, 503));
  const p = clamp(1 - d / foot);
  // gentle foot, steep upper cone; ridged gullies down the flanks
  const a = Math.atan2(dy, dx), gul = 1 - 0.12 * ridged(a * 6 + 3, d / 14, 505, 2) * sstep(0.15, 0.7, p);
  let h = V.peak * (0.5 * p + 0.5 * Math.pow(p, 2.6)) * gul;
  // the crater: a rim, a floor, a breach toward the first lobe
  const C = V.crater, dc = Math.hypot(x - C.x, y - C.y) / C.r;
  if (dc < 1.6) {
    const rimH = V.peak * 0.9, floor = rimH - 4.5;
    const br = V.flows[0] ? V.flows[0].line[Math.min(2, V.flows[0].line.length - 1)] : [C.x + 1, C.y + 1];
    const ba = Math.atan2(br[1] - C.y, br[0] - C.x), ca = Math.atan2(y - C.y, x - C.x);
    const breach = Math.max(0, Math.cos(ca - ba)) ** 6;              // the rim falls away on the lobe's side
    if (dc < 1) h = floor + (rimH - floor) * dc * dc * (1 - 0.55 * breach);
    else h = Math.max(h, (rimH - (dc - 1) * 6) * (1 - 0.3 * breach));
  }
  // the lobes stand a little proud of the cone
  const q = flowNear(V, x, y);
  if (q && q.d < q.hw * 1.15) {
    const s = q.d / q.hw;
    if (q.dead) h += 0.8 * (1 - Math.min(1, s));                                  // an old flow: a low smooth ridge
    else h += (s > 0.7 ? 1.2 * sstep(0.7, 0.85, s) * (1 - sstep(1, 1.15, s)) : -0.4) * sstep(0, 0.15, q.f);   // levees, a channel
  }
  return h;
}
export function volcanoMat(V, x, y, h) {
  const C = V.crater, dc = Math.hypot(x - C.x, y - C.y) / C.r;
  if (dc < 0.72) return { m: VM.GLOW, v: 1 - dc / 0.72 };
  if (dc < 1.05) return { m: VM.CRATER, v: dc };
  const q = flowNear(V, x, y);
  if (q && q.d < q.hw) {
    const s = q.d / q.hw;
    // live lava only near the crater, in broken dashes down the channel; the rest cooled basalt
    if (!q.dead && q.f < 0.25 && s < 0.55 && vn(q.along / 3, 0.5, 507) > 0.45 - (0.25 - q.f) * 1.2) return { m: VM.GLOW, v: (1 - s / 0.55) * (1 - q.f * 3) };
    return { m: VM.FLOW, v: s, f: q.f, dead: q.dead, levee: s > 0.7 };
  }
  if (dc < 1.45) return { m: VM.RIM, v: dc };
  if (h > V.peak * (0.17 + 0.1 * (vn(x / 6, y / 6, 509) - 0.5))) return { m: VM.CONE, v: h / V.peak };
  return { m: VM.NONE, v: 0 };
}

// ---------- mountains ----------
// One range segment's height at distance d, t along the segment (s: { w, H, along, tot, id, ax..by }). wv: the
// width's wobble. A range is a MASSIF: a crest of summits and cols, spurs running down off it (ridged noise across
// the chain, so valleys cut between them), a broad foothill skirt three times the crest's reach, tapering at the ends.
export function massif(s, d, t, wv, rough) {
  // s.hh [h0, h1] (round 4, plateau c): the height lerped along the range instead of the end taper, a narrower skirt
  // and deeper cols (separate tops), for spurs stepping down to the sea
  const ps = 1 - d / (s.w * (s.hh ? 2 : 3) * wv); if (ps <= 0) return 0;          // cheap out: past the skirt
  const a = s.along + t * Math.hypot(s.bx - s.ax, s.by - s.ay), f = clamp(a / (s.tot || 1));
  const endK = s.hh ? s.hh[0] + (s.hh[1] - s.hh[0]) * f : 0.3 + 0.7 * sstep(0, 0.2, f) * sstep(1, 0.8, f);
  const pv = s.hh ? 0.35 + 0.9 * vn(a / 14 + s.id * 7.3, 0.5, 6) : 0.6 + 0.65 * vn(a / 21 + s.id * 7.3, 0.5, 6);   // summits and cols along the crest
  const spur = ridged(a / 8 + s.id * 5.1, d / 22 + s.id, 8, 3);                 // spurs down off the crest
  let v = Math.pow(ps, 1.7) * (0.16 + 0.34 * spur) * (0.7 + 0.3 * pv);
  const p = 1 - d / (s.w * 1.4 * wv);
  if (p > 0) { const c = Math.pow(p, 1.2) * pv * rough * (0.5 + 0.5 * spur); if (c > v) v = c; }
  return s.H * endK * v;
}
// the crest's roughness at a point (computed once a cell, shared by every segment in reach)
export const roughAt = (x, y) => 0.78 + 0.3 * ridged(x / 8, y / 8, 5, 2);
// a pass: the range drops to a saddle round the place (dPass units off)
export const passK = (dPass) => 1 - 0.8 * sstep(34, 6, dPass);

// ---------- coasts ----------
// k: its number. shelf: x the sea's band widths; flat: tidal sand / mud width (units); surf: the foam line (0..1);
// cliff: the coast's rise (units); face: land within this of the water is a rock face; sand: land within this is beach
export const COAST = {
  beach: { k: 1, shelf: 1.0, flat: 0, surf: 1, cliff: 0, face: 0, sand: 2.4 },
  cliff: { k: 2, shelf: 0.32, flat: 0, surf: 0.8, cliff: 4.5, face: 2.2, sand: 0 },
  fjord: { k: 3, shelf: 0.16, flat: 0, surf: 0.15, cliff: 6, face: 2.6, sand: 0 },
  flats: { k: 4, shelf: 1.8, flat: 6.5, surf: 0.2, cliff: -1, face: 0, sand: 1.2 },
  marsh: { k: 5, shelf: 1.35, flat: 3.4, surf: 0, cliff: -0.8, face: 0, sand: 0 },
  rock: { k: 6, shelf: 0.5, flat: 0, surf: 0.65, cliff: 2.2, face: 1.4, sand: 0.6 },
};
export const COAST_BY_K = [null, ...Object.values(COAST)];
export const COAST_NAME = ["", ...Object.keys(COAST)];
// the region's default coast, varied along the shore by a slow noise (a head of cliff on the beach coast, creeks of
// marsh on the flats), so no coast runs one kind all round
export function defaultCoast(regionId, x, y) {
  const n = vn(x / 25, y / 25, 521), m = vn(x / 25, y / 25, 523);
  switch (regionId) {
    case "greenwood": return n > 0.7 ? "cliff" : m > 0.68 ? "flats" : "beach";      // beaches, cliffed heads, estuary sand
    case "rime": return n > 0.62 ? "rock" : m > 0.7 ? "beach" : "fjord";           // fjord walls, rock, gravel strands
    case "hollow": return n < 0.32 ? "marsh" : m > 0.72 ? "beach" : "flats";      // flats, marsh, a shell bank
    case "crown": return n > 0.64 ? "rock" : m > 0.7 ? "flats" : "beach";
    case "ash": return n < 0.4 ? "beach" : n > 0.75 ? "cliff" : "rock";
    default: return "beach";
  }
}
// kinds for every segment of every (smoothed) land outline: polys[pi] -> Uint8Array of kind numbers per segment.
// stretches: the layout's `coast` [{ from, to, kind }], walked forward (clockwise) along the outline that holds both.
export function coastKinds(polys, stretches, regionOf) {
  const out = polys.map((p) => {
    const a = new Uint8Array(p.length);
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length], mx = (p[i][0] + q[0]) / 2, my = (p[i][1] + q[1]) / 2;
      a[i] = COAST[defaultCoast(regionOf(mx, my), mx, my)].k;
    }
    return a;
  });
  for (const s of stretches || []) {
    if (!s || !s.from || !s.to || !COAST[s.kind]) continue;
    let best = null;
    polys.forEach((p, pi) => {
      let ia = -1, da = 1e9, ib = -1, db = 1e9;
      for (let i = 0; i < p.length; i++) {
        const d1 = Math.hypot(p[i][0] - s.from[0], p[i][1] - s.from[1]), d2 = Math.hypot(p[i][0] - s.to[0], p[i][1] - s.to[1]);
        if (d1 < da) { da = d1; ia = i; } if (d2 < db) { db = d2; ib = i; }
      }
      if (da < 30 && db < 30 && (!best || da + db < best.d)) best = { pi, ia, ib, d: da + db };
    });
    if (!best) continue;
    const a = out[best.pi], n = a.length, k = COAST[s.kind].k;
    for (let i = best.ia, c = 0; c <= n; i = (i + 1) % n, c++) { a[i] = k; if (i === best.ib) break; }
  }
  return out;
}

// ---------- the Crownlands' fields ----------
// Near-RECTANGLES, as the approved close-ups lay them (style-crown-r2.js, style-crown-wealdstow.js; owner,
// 2026-12-13: "more square ... a lot less roundedness"): the country is cut into PARISHES (~96 units, rows offset like
// brickwork); each parish turns its lattice to one bearing (angOf: the road's or stream's through it, else a few
// degrees off true), and inside it BLOCKS ~42 x 30 units with straight edges and square corners are split into 2-4
// parallel strips on one hashed axis. Only a light wobble (about a unit). Neighbouring parishes turn a little against
// each other, the odd block is cut by a lane or joined to its neighbour (an L or a long field).
// Returns: key (the block's), cx / cy (its centre in world units: the caller decides at the CENTRE whether the block
// is farmed, so a field is wholly in or out), sid (the strip's hash), lane (units to the block's lane or the parish
// edge), hedge (units to the strip's hedge).
const SC = 96, BX = 42, BY = 30;
export function fieldAt(x, y, angOf) {
  const pj = Math.floor(y / SC), pox = h2(0, pj, 541) * SC, pi = Math.floor((x - pox) / SC);
  const pcx = pox + (pi + 0.5) * SC, pcy = (pj + 0.5) * SC;
  const edgeP = Math.min(x - pox - pi * SC, (pi + 1) * SC - (x - pox), y - pj * SC, (pj + 1) * SC - y);
  const ang = angOf ? angOf(pi, pj, pcx, pcy) : (h2(pi, pj, 543) - 0.5) * 0.4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const wob = (vn(x / 24, y / 24, 545) - 0.5) * 1.6, wob2 = (vn(x / 24, y / 24, 546) - 0.5) * 1.6;
  const u = (x - pcx) * ca + (y - pcy) * sa + wob + 500, v = -(x - pcx) * sa + (y - pcy) * ca + wob2 + 500;
  const bj = Math.floor(v / BY), ox = h2(pi * 31 + bj, pj, 536) * BX, bi = Math.floor((u - ox) / BX);
  let lx = u - ox - bi * BX; const ly = v - bj * BY;
  const hb = h2(pi * 977 + bi, pj * 131 + bj, 535);
  let lane = Math.min(lx, BX - lx, ly, BY - ly);
  // joined to the east neighbour (no lane between: a long field), or cut by a lane across its middle
  if (hb < 0.14 && BX - lx < 2) lane = Math.min(lx, ly, BY - ly, 99);
  if (hb > 0.86) lane = Math.min(lane, Math.abs(lx - BX * (0.35 + 0.3 * h2(bi, bj, 547))));
  lane = Math.min(lane, edgeP);
  const along = h2(bi, bj + pi * 7, 537) < 0.5, n = 2 + Math.floor(h2(bi, bj + pj * 5, 538) * 3);
  const uu = along ? lx / BX : ly / BY, st = Math.min(n - 1, Math.floor(uu * n)), su = uu * n - st;
  const hedge = Math.min(su, 1 - su) * (along ? BX : BY) / n;
  const bu = ox + (bi + 0.5) * BX - 500, bv = (bj + 0.5) * BY - 500;
  return {
    key: ((pi * 4099 + pj) * 8191 + bi) * 1031 + bj, cx: pcx + bu * ca - bv * sa, cy: pcy + bu * sa + bv * ca,
    sid: h2(pi * 977 + bi * 7 + st, pj * 131 + bj, 539), lane, hedge, pi, pj,
  };
}

// ---------- glaciers ----------
export function glaciersOf(L) {
  const g = L.glaciers && L.glaciers.length ? L.glaciers
    : [{ pts: [[1222, 318], [1208, 334], [1192, 348], [1176, 360]], w: 11 }];      // the Ald's glacier, to the river's head
  return g.map((e) => ({ line: smooth(e.pts, false), w: e.w || 10 }));
}

// ---------- wandering lines (fix round 1: the fen's rivers, the story's links) ----------
// pts: a smoothed polyline. Resampled every `step` units and offset across itself by two octaves of noise
// (a1 slow, a2 quick), pinned (offset 0) at both ends and near every point in `pins` (confluences).
export function wander(pts, step, seed, a1, a2, pins = [], pinR = 25) {
  const res = [pts[0]]; let carry = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1e-9;
    let s = step - carry;
    while (s <= l) { res.push([ax + (bx - ax) * s / l, ay + (by - ay) * s / l]); s += step; }
    carry = l - (s - step);
  }
  const last = pts[pts.length - 1];
  if (Math.hypot(last[0] - res[res.length - 1][0], last[1] - res[res.length - 1][1]) > step * 0.3) res.push(last); else res[res.length - 1] = last;
  let tot = 0; const acc = [0];
  for (let i = 0; i + 1 < res.length; i++) { tot += Math.hypot(res[i + 1][0] - res[i][0], res[i + 1][1] - res[i][1]); acc.push(tot); }
  return res.map((p, i) => {
    const a = acc[i]; let wgt = sstep(0, 25, a) * sstep(0, 25, tot - a);
    for (const q of pins) wgt *= sstep(2, pinR, Math.hypot(p[0] - q[0], p[1] - q[1]));
    if (wgt <= 0) return p;
    const pr = res[Math.max(0, i - 1)], nx = res[Math.min(res.length - 1, i + 1)], tx = nx[0] - pr[0], ty = nx[1] - pr[1], tl = Math.hypot(tx, ty) || 1;
    const off = ((fbm(a / 40, seed, 621, 2) - 0.5) * 2 * a1 + (fbm(a / 12, seed, 623, 2) - 0.5) * 2 * a2) * wgt;
    return [p[0] - (ty / tl) * off, p[1] + (tx / tl) * off];
  });
}
