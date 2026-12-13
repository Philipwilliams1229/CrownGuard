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
  let flows = v.flows;
  if (!flows || !flows.length) {
    // three lobes and the breach to the south-east (toward the strait)
    flows = [[0.75, 1.05], [2.45, 0.95], [-1.25, 0.9]].map(([a, k]) => ({
      w: r * 0.17,
      pts: [[crater.x, crater.y], [crater.x + Math.cos(a) * r * 0.45 + Math.sin(a) * 6, crater.y + Math.sin(a) * r * 0.45],
        [crater.x + Math.cos(a + 0.12) * r * k, crater.y + Math.sin(a + 0.12) * r * k]],
    }));
  }
  const F = flows.map((f) => {
    const line = smooth(f.pts, false);
    let len = 0; const acc = [0];
    for (let i = 0; i + 1 < line.length; i++) { len += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); acc.push(len); }
    return { line, acc, len, w: f.w || r * 0.16 };
  });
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
// nearest point of a flow: { d (units), f (0 at the crater .. 1 at its end), hw (the lobe's half-width there) }
function flowNear(V, x, y) {
  let best = null;
  for (const F of V.flows) {
    const L = F.line;
    for (let i = 0; i + 1 < L.length; i++) {
      const [ax, ay] = L[i], [bx, by] = L[i + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
      const t = clamp(((x - ax) * dx + (y - ay) * dy) / l2), d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
      if (!best || d < best.d) {
        const f = (F.acc[i] + t * Math.sqrt(l2)) / (F.len || 1);
        // a lobe: narrow off the crater, broadening down the slope, a round toe at the end
        const hw = F.w * 0.5 * (0.5 + 0.8 * f) * (0.72 + 0.56 * vn(x / 4, y / 4, 501));   // w: the lobe's full width
        best = { d, f, hw };
      }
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
  if (q && q.d < q.hw) h += 1.6 * (1 - q.d / q.hw) * sstep(0, 0.25, q.f);
  return h;
}
export function volcanoMat(V, x, y, h) {
  const C = V.crater, dc = Math.hypot(x - C.x, y - C.y) / C.r;
  if (dc < 0.72) return { m: VM.GLOW, v: 1 - dc / 0.72 };
  if (dc < 1.05) return { m: VM.CRATER, v: dc };
  const q = flowNear(V, x, y);
  if (q && q.d < q.hw) {
    // a live seam down the lobe's middle near the crater; cooled black basalt beyond
    const core = 1 - q.d / q.hw, hot = core * (1 - sstep(0.04, 0.32, q.f + (vn(x / 3, y / 3, 507) - 0.5) * 0.2));
    return { m: hot > 0.45 ? VM.GLOW : VM.FLOW, v: hot, f: q.f };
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
  const ps = 1 - d / (s.w * 3 * wv); if (ps <= 0) return 0;                       // cheap out: past the skirt
  const a = s.along + t * Math.hypot(s.bx - s.ax, s.by - s.ay), f = clamp(a / (s.tot || 1));
  const endK = 0.3 + 0.7 * sstep(0, 0.2, f) * sstep(1, 0.8, f);
  const pv = 0.6 + 0.65 * vn(a / 21 + s.id * 7.3, 0.5, 6);                     // summits and cols along the crest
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
  const n = vn(x / 46, y / 46, 521);
  switch (regionId) {
    case "greenwood": return n > 0.72 ? "cliff" : "beach";
    case "rime": return n > 0.6 ? "rock" : "fjord";
    case "hollow": return n < 0.32 ? "marsh" : "flats";
    case "crown": return n > 0.66 ? "rock" : "beach";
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
// A jittered grid (cells ~30 x 22 units), warped so no hedge runs ruled; returns the field's id (a hash) and the
// distance to its edge (half the gap between the nearest and second-nearest field centres).
const FCX = 30, FCY = 22;
export function fieldAt(x, y) {
  const wx = x + (fbm(x / 40, y / 40, 531, 2) - 0.5) * 18, wy = y + (fbm(x / 40, y / 40, 532, 2) - 0.5) * 14;
  const ci = Math.floor(wx / FCX), cj = Math.floor(wy / FCY);
  let d1 = 1e9, d2 = 1e9, id = 0;
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
    const fx = (i + 0.15 + 0.7 * h2(i, j, 533)) * FCX, fy = (j + 0.15 + 0.7 * h2(i, j, 534)) * FCY;
    const d = Math.hypot((wx - fx) / FCX, (wy - fy) / FCY) * 24;
    if (d < d1) { d2 = d1; d1 = d; id = h2(i, j, 535); } else if (d < d2) d2 = d;
  }
  return { id, edge: (d2 - d1) / 2 };
}

// ---------- glaciers ----------
export function glaciersOf(L) {
  const g = L.glaciers && L.glaciers.length ? L.glaciers
    : [{ pts: [[1222, 318], [1208, 334], [1192, 348], [1176, 360]], w: 11 }];      // the Ald's glacier, to the river's head
  return g.map((e) => ({ line: smooth(e.pts, false), w: e.w || 10 }));
}
