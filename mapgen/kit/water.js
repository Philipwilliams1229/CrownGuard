// ============ THE WORLD MAP KIT: water (kit artist A, the paint run, 2026-12-13) ============
// Replaces world.js's default `water` and `banks` layers. The look: the Crownlands patch (concept/worldmap/style-crown-fix.js:
// the Aldwater's shelving bands, the eyot, the gravel bar, the shoal at the fork, the far bank's reflection) and the
// Greenwood patch (style-greenwood-fix.js: point bars, the mere's dark north / west bank line, the mouth's sand lobes,
// short flow dashes, reed strokes). Flat stepped tones, a 1-px ordered seam between two tones, the house ink.
//
// What it draws
//   rivers    an edge line, pale shallows, shallows, channel, a deep thread on wide water; the channel swings to the
//             outside of every bend (shallows widen on the inside); point bars of sand / shingle inside sharp bends;
//             the north bank's earth face and its reflection; short static flow dashes along the flow (px >= 3)
//   isles     eyots and bars IN rivers (gravel, reed, wooded, snowy gravel): a flow-shaped outline (blunt head upstream,
//             a long tail, lumps, a bend), a shallows ring and a submerged tail spit, a wet edge, lit and shaded sides;
//             the river bulges round them. Placed on straight wide reaches of every river; areas add their own (addIsle)
//   channels  extra water the layout lacks: the delta's distributaries (rank 2) and creeks (rank 3), the fen's creeks,
//             oxbow lakes beside lowland bends. All built ONCE in build() from world fields, so every window agrees
//   lakes     a pale shallows ring, darker middle, deep heart on big lakes; a 1-px dark bank line on the north and west,
//             a pale edge elsewhere; reed in arcs where wet (standing in the water and on the shore), a beach in arcs
//             where dry; a river mouth opens without a line (world.js's mouthK 4)
//   the sea   world.js's coast kinds kept (flats with creeks, the mouth fan, surf, cliff / fjord shelves); five flat
//             bands with wavy edges and a 1-px ordered seam (no speckle); sand lobes and shoals off every river mouth
//   banks     the one-pixel tinted line on land along every water's edge (lighter on soft shores, bars and reed isles),
//             and a 1-px dark wet edge inside it on the banks that face away from the sun
//   scales    px >= 3 everything; px 2 no dashes, no face, plain isle tops, creeks hidden; px < 2 the default calm look
//             (rank-2 channels only, as threads)
//
// Seam safety: every decision reads world coordinates and world lists (W._water, built once); neighbour reads are the
// one-sample apron only (k - 1, k - gw: already processed in this pass). See mapgen/kit/README.md.
import { clamp, lerp, sstep, tint, mix, bay, h2, vn, fbm, SegIndex, segsOf, smooth, R, INK } from "./core.js";
import { COAST, COAST_BY_K } from "./relief.js";

let MM = null;            // world.js (the module), set by install
let WK = { LAND: 0, SEA: 1, LAKE: 2, RIVER: 3 };
const RAMPS = [];         // per region index: the derived ramps (see rampsOf)

// ------------------------------------------------------------------ install / build
export function install(M) {
  MM = M; WK = M.WK || WK;
  M.register("water", waterLayer);
  M.register("banks", bankLayer);
  M.register("falls", fallLayer, "banks");
}

// build(W, M): river geometry, the default isles, the delta, creeks and oxbows; wraps W.waterAt / W.noTrees so the
// planters after it (roads, sites, settle, the woods) see the new water. Areas add theirs with addIsle / addChannel
// in THEIR build (regions and places build before the kit's water; their adds are queued and kept).
export function build(W, M) {
  if (M) { MM = M; WK = M.WK || WK; }
  const X = ensure(W);
  if (X.built) return X;
  genIsles(W, X);
  genDelta(W, X);
  genCreeks(W, X);
  genOxbows(W, X);
  genLakeLinks(W, X);
  genFalls(W, X);
  X.built = true; index(X);
  const wa0 = W.waterAt, nt0 = W.noTrees;
  W.waterAt = (x, y) => {
    const r = wa0(x, y);
    if (r === "river" && isleIn(X, x, y) > 0) return null;
    if (r) return r;
    const c = chanAt(X, x, y);
    if (c) return c.kind === "oxbow" ? "lake" : "river";
    return null;
  };
  W.noTrees = (x, y) => nt0(x, y) || chanAt(X, x, y, 0.8) !== null || isleIn(X, x, y) > -0.6;
  return X;
}

// the water kit's world state (created on first use, so an area's addIsle / addChannel may run before build)
function ensure(W) {
  if (W._water) return W._water;
  const X = { isles: [], chans: [], built: false, dirty: true, ibk: new Map(), chIx: null, rv: [], G: W.grid, mask: null };
  W._water = X;
  (W.rivers || []).forEach((r, ri) => { X.rv[ri] = riverGeom(r); });
  return X;
}

// ------------------------------------------------------------------ ramps
// wooded isles' crowns (a region may set `isleWood`: one or more ramps, dark to lit): summer greens, autumn russet
const WOOD_SUMMER = [R("#1c341c", "#284a24", "#36602c", "#4c7a36", "#689442")];
const WOOD_AUTUMN = [R("#22301c", "#2e4224", "#3e562c", "#547034", "#6c8a40"), R("#3a2416", "#58341a", "#7a4a20", "#9c682a", "#bc8a3a"), R("#3e3018", "#5e4a1e", "#806626", "#a68832", "#c4a844")];
const DEF_FACE = R("#3e3024", "#54422e", "#6c573a", "#846c48");          // a bank's earth face
const PEAT_FACE = R("#221e18", "#2e2820", "#3a3228", "#4a4032");
function rampsOf(r) {
  if (RAMPS[r]) return RAMPS[r];
  const G = MM.REGIONS[r], g = G.ground || {};
  const rv = G.river, lk = G.lake;
  const river5 = G.river5 || [rv[0], mix(rv[0], rv[1], 0.5), rv[1], rv[2], mix(rv[2], G.ink || INK, 0.2)];
  const lake5 = G.lake5 || [lk[0], mix(lk[0], lk[1], 0.5), lk[1], mix(lk[1], lk[2], 0.5), lk[2]];
  let bar = G.bar || g.shore || R("#8a8070", "#a0968a", "#b8ae9c", "#ccc4b0");
  if (bar.length < 4) bar = [bar[0], ...bar];
  const id = G.id;
  const face = G.face || (id === "rime" ? G.rock.slice(1, 5) : id === "hollow" ? PEAT_FACE : id === "ash" ? G.rock.slice(0, 4) : DEF_FACE);
  const wetc = G.wetEdge || tint(bar[0], 0.3, G.ink || INK);
  const reed = g.reed || R("#435a2f", "#566f36", "#6c8340", "#86954c", "#a3a65c");
  const alt = g.alt || g.base, base = g.base;
  RAMPS[r] = {
    river5, lake5, bar, face, wetc, reed, alt, base, wetG: g.wet || base, snow: G.snow || null, ink: G.ink || INK, id,
    reedOK: id !== "rime" && id !== "ash", isleKind: G.isleKind || null,
    wood: G.isleWood || (G.season === "autumn" ? WOOD_AUTUMN : WOOD_SUMMER),
  };
  return RAMPS[r];
}
// a water ramp's colour, blended between the sample's two regions in flat quarter steps (world.js's waterCol rule)
let CUR_W = null;          // the world of the window being painted (wcol's crossfade at the Rimewater)
function wcol(S, k, key, idx, ax, ay) {
  if (CUR_W && (S.region[k] === 1 || S.r2[k] === 1)) {
    // (phase 3, Fable) the Rimewater's water crossfades into the warm country's by the cold field (~30 units), not
    // the 8-unit soft band, so a river never changes colour on the region's line
    let warm = S.region[k] !== 1 ? S.region[k] : S.r2[k] !== 1 ? S.r2[k] : -1;
    if (warm < 0) {
      const i = k % S.gw, x = S.xs(i), y = S.ys((k - i) / S.gw); let b = -1;
      for (const q of [0, 2, 3]) { const v = bil(CUR_W, CUR_W.regW[q], x, y); if (v > b) { b = v; warm = q; } }
    }
    const a = rampsOf(warm)[key], ca = a[Math.min(idx, a.length - 1)], b = rampsOf(1)[key], cb = b[Math.min(idx, b.length - 1)];
    const q = qs(sstep(0.35, 0.65, S.cold[k]), ax, ay);
    return [ca[0] + (cb[0] - ca[0]) * q, ca[1] + (cb[1] - ca[1]) * q, ca[2] + (cb[2] - ca[2]) * q];
  }
  const a = rampsOf(S.region[k])[key], ca = a[Math.min(idx, a.length - 1)], w = S.w2[k];
  if (!(w > 0.02) || S.r2[k] === S.region[k]) return ca;
  const b = rampsOf(S.r2[k])[key], cb = b[Math.min(idx, b.length - 1)], q = qs(w, ax, ay);
  return [ca[0] + (cb[0] - ca[0]) * q, ca[1] + (cb[1] - ca[1]) * q, ca[2] + (cb[2] - ca[2]) * q];
}
const qs = (w, x, y) => { const f = clamp(w) * 4, fl = Math.floor(f), r = f - fl; return Math.min(4, fl + (r < 0.4 ? 0 : r > 0.6 ? 1 : bay(x, y) < (r - 0.4) / 0.2 ? 1 : 0)) / 4; };
// the band of v against thresholds ths (ascending), with a 1-px ordered seam of half-width w at each
function bandOfV(v, ths, w, ax, ay) {
  let b = 0;
  for (let n = 0; n < ths.length; n++) {
    const t = ths[n];
    if (v > t + w) b++;
    else if (v > t - w) { if (bay(ax, ay) < (v - t + w) / (2 * w)) b++; else break; }
    else break;
  }
  return b;
}
// bandOf(kind, depth, hw, px): the PLAIN band (0 edge .. 4 deep) of a water sample: "river" | "lake" | "sea" (no
// bends, no seam): for an area that paints its own water (a harbour, a moat) in the kit's steps
export function bandOf(kind, depth, hw, px = 4) {
  const eps = Math.max(0.3, 1.05 / px);
  if (depth < eps) return 0;
  if (kind === "sea") return depth < 2.6 ? 1 : depth < 7 ? 2 : depth < 17 ? 3 : 4;
  if (kind === "lake") { const sw = clamp(0.18 * hw, 0.9, 2.6); return depth < sw ? 1 : depth < sw + 0.3 * hw ? 2 : depth < sw + 0.6 * hw || hw < 7 ? 3 : 4; }
  const f = depth / hw; return f < 0.22 ? 1 : f < 0.5 ? 2 : f < 0.82 || hw < 2.5 ? 3 : 4;
}
// waterRamp(r, key): a region's derived ramp: river5 | lake5 | bar | face | wetc | reed (r = M.RID index)
export const waterRamp = (r, key) => rampsOf(r)[key];

// ------------------------------------------------------------------ river geometry
// per river: cumulative length per vertex and the signed curvature per unit of length (+ turning toward the right
// normal (-fy, fx), the side `lat` > 0), smoothed over +-6 units
function riverGeom(r) {
  const P = r.line, n = P.length, cum = new Float64Array(n), head = new Float64Array(Math.max(1, n - 1));
  for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  let prev = 0;
  for (let i = 0; i + 1 < n; i++) {
    let a = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
    if (i) { while (a - prev > Math.PI) a -= 2 * Math.PI; while (a - prev < -Math.PI) a += 2 * Math.PI; }
    head[i] = a; prev = a;
  }
  const tot = cum[n - 1] || 1, N = Math.ceil(tot) + 1, th = new Float32Array(N), curv = new Float32Array(N);
  let s = 0;
  for (let u = 0; u < N; u++) { while (s + 1 < n - 1 && cum[s + 1] < u) s++; th[u] = head[Math.min(s, head.length - 1)]; }
  for (let u = 0; u < N; u++) { const a = Math.max(0, u - 6), b = Math.min(N - 1, u + 6); curv[u] = b > a ? (th[b] - th[a]) / (b - a) : 0; }
  const at = (a) => {
    a = clamp(a, 0, tot); let i = 0; while (i + 1 < n - 1 && cum[i + 1] < a) i++;
    const l = cum[i + 1] - cum[i] || 1, t = (a - cum[i]) / l, p = P[i], q = P[i + 1];
    return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, fx: (q[0] - p[0]) / l, fy: (q[1] - p[1]) / l, hw: (r.w / 2) * (r.even ? 1 : 0.45 + 0.55 * a / tot) };
  };
  return { tot, cum, curv, at, w: r.w, even: !!r.even, mouth: r.mouth, name: r.name };
}
const curvAt = (X, ri, a) => { const g = X.rv[ri]; if (!g) return 0; const u = clamp(Math.round(a), 0, g.curv.length - 1); return g.curv[u]; };

// the deepest layout river at a point, as paintWindow picks it (funnel at mouths and lake sources included):
// { s, d, t, hv, mf, a, lat } or null. lat: signed distance from the centre line (+ on the right of the flow)
const RB = { s: null, d: 0, t: 0, hv: 0, mf: 0, a: 0, lat: 0 };
function rivBest(W, x, y, px) {
  let best = -1e9, bs = null, bd = 0, bt = 0, bhv = 0, bmf = 0, ba = 0;
  W.rivIx.each(x, y, (s, d, t) => {
    let hw = s.hw, mf = 0;
    const a = s.along + t * Math.hypot(s.bx - s.ax, s.by - s.ay);
    if (s.mouth) { mf = sstep(12, 0, s.tot - a); hw *= 1 + (s.mouth === 3 ? 0.35 : 1.3) * mf; if (s.mouth === 3) mf = 0; }
    if (s.src) { const sf = sstep(10, 0, a); hw *= 1 + 1.1 * sf; if (sf > mf) mf = sf; }
    const hv = hw * (px < 3 ? 1.25 : 1) + (px < 2 ? 0.25 : 0);
    if (hv - d > best) { best = hv - d; bs = s; bd = d; bt = t; bhv = hv; bmf = mf; ba = a; }
  });
  if (!bs) return null;
  const cx = bs.ax + (bs.bx - bs.ax) * bt, cy = bs.ay + (bs.by - bs.ay) * bt;
  RB.s = bs; RB.d = bd; RB.t = bt; RB.hv = bhv; RB.mf = bmf; RB.a = ba; RB.lat = (x - cx) * -bs.fy + (y - cy) * bs.fx;
  return RB;
}

// riverAt(W, x, y): the water of a river or channel at a point, for planters (roads, sites, areas):
// null | { name, rank (1 a layout river, 2 a delta channel, 3 a creek), kind ("river" | "channel" | "creek" | "oxbow"),
//          hw (half-width, units), d (from the centre line), depth (0 edge .. 1 centre), lat (signed, + right of the flow),
//          along, tot, fx, fy (the flow), curv (per unit, + turning right) }. An isle's ground answers null.
export function riverAt(W, x, y) {
  const X = ensure(W); if (X.dirty) index(X);
  if (isleIn(X, x, y) > 0) return null;
  const q = rivBest(W, x, y, 4);
  if (q && q.hv - q.d > 0) {
    const s = q.s, g = X.rv[s.ri];
    return { name: s.name, rank: 1, kind: "river", hw: q.hv, d: q.d, depth: 1 - q.d / q.hv, lat: q.lat, along: q.a, tot: s.tot, fx: s.fx, fy: s.fy, curv: g ? curvAt(X, s.ri, q.a) : 0 };
  }
  const c = chanAt(X, x, y);
  if (c) return { name: c.name, rank: c.rank, kind: c.kind, hw: c.hv, d: c.d, depth: 1 - c.d / c.hv, lat: c.lat, along: c.a, tot: c.tot, fx: c.fx, fy: c.fy, curv: 0 };
  return null;
}

// ------------------------------------------------------------------ channels (delta, creeks, oxbows, an area's own)
// addChannel(W, { pts, hw, hw1, rank, kind, name, smooth, join, sea }): extra water along a polyline (units). hw at the
// start, hw1 at the end (default hw); kind "channel" (rank 2) | "creek" (rank 3, tapers to a point at its end) |
// "oxbow" (still water, lake tones, tapers at both horns) | "stream". join: true when it leaves another water (its
// start opens into it); sea: true when its end meets the sea (opens in a funnel). Returns its index. Build hooks only.
export function addChannel(W, o) {
  const X = ensure(W);
  if (!o || !o.pts || o.pts.length < 2) return -1;
  const pts = o.smooth === false ? o.pts : smooth(o.pts, false);
  const kind = o.kind || (o.rank === 3 ? "creek" : "channel");
  X.chans.push({ pts, hw: o.hw ?? 1, hw1: o.hw1 ?? o.hw ?? 1, rank: o.rank || (kind === "creek" ? 3 : 2), kind, name: o.name || kind, join: !!o.join, sea: !!o.sea });
  X.dirty = true; return X.chans.length - 1;
}
// an oxbow: a horseshoe of still water of radius r (units) centred at (x, y), its horns opening toward bearing `ang`
export function addOxbow(W, { x, y, r = 5, ang = 0, hw = 0.8, open = 0.75 }) {
  const pts = [];
  for (let n = 0; n <= 14; n++) {
    const a = ang + open + (n / 14) * (2 * Math.PI - 2 * open);
    pts.push([x + Math.cos(a) * r * (1 + 0.12 * Math.sin(n * 1.7)), y + Math.sin(a) * r * (0.85 + 0.1 * Math.cos(n * 1.3))]);
  }
  return addChannel(W, { pts, hw, hw1: hw, kind: "oxbow", rank: 3, name: "oxbow", smooth: false });
}
export const channels = (W) => ensure(W).chans;

// the channel's half-width at along a (tapers and funnels)
function chanHw(c, a, tot) {
  let hw = lerp(c.hw, c.hw1, tot ? a / tot : 0);
  if (c.kind === "oxbow") return hw * Math.sqrt(sstep(0, 3, a) * sstep(tot, tot - 3, a));
  if (c.kind === "creek") hw *= 0.25 + 0.75 * sstep(tot, tot * 0.45, a);
  if (c.join) hw *= 1 + 0.9 * sstep(5, 0, a);
  if (c.sea) hw *= 1 + 1.1 * sstep(9, 0, tot - a);
  if (c.lake) hw *= 1 + 1.3 * sstep(6, 0, tot - a);          // a lake link opens into its lake like a river mouth
  return hw;
}
const CB = { c: null, d: 0, hv: 0, a: 0, tot: 0, lat: 0, fx: 0, fy: 0, rank: 0, kind: "", name: "" };
// the deepest channel at a point (hv - d > -pad), or null
const maskAt = (X, x, y) => { const G = X.G, i = Math.floor(x - G.x0), j = Math.floor(y - G.y0); return i < 0 || j < 0 || i >= G.w || j >= G.h ? 0 : X.mask[j * G.w + i]; };
function chanAt(X, x, y, pad = 0) {
  if (X.dirty) index(X);
  if (!X.chIx || (pad < 2 && !(maskAt(X, x, y) & 1))) return null;
  let best = -pad, out = null;
  X.chIx.each(x, y, (s, d, t) => {
    const c = X.chans[s.ci], a = s.along + t * s.len, hv = chanHw(c, a, s.tot);
    if (hv - d > best) {
      best = hv - d; out = CB;
      const cx = s.ax + (s.bx - s.ax) * t, cy = s.ay + (s.by - s.ay) * t;
      CB.c = c; CB.d = d; CB.hv = hv; CB.a = a; CB.tot = s.tot; CB.lat = (x - cx) * -s.fy + (y - cy) * s.fx; CB.fx = s.fx; CB.fy = s.fy;
      CB.rank = c.rank; CB.kind = c.kind; CB.name = c.name; CB.ci = s.ci;
    }
  });
  return out;
}

// ------------------------------------------------------------------ isles (eyots, bars) in rivers
// addIsle(W, { x, y, len, wid, kind, fx, fy, bulge, seed }): an isle in a river at (x, y). len / wid: half-length along
// the flow and half-width (units; default from the river's width there); kind "gravel" | "sand" | "reed" | "wood" |
// "snow" | "bar" (a low bar: shingle, no rise); fx, fy: the flow (default the river's); bulge: how much the river widens
// round it (0..1, default 0.55). Returns its index, or -1 when (x, y) is not in a river. Build hooks only.
export function addIsle(W, o) {
  const X = ensure(W);
  let fx = o.fx, fy = o.fy, hw = o.hw;
  if (fx === undefined || hw === undefined) {
    const q = rivBest(W, o.x, o.y, 4); if (!q || q.hv - q.d < 0) return -1;
    if (fx === undefined) { fx = q.s.fx; fy = q.s.fy; }
    if (hw === undefined) hw = q.s.hw;
  }
  const seed = o.seed ?? Math.floor(h2(Math.round(o.x * 7), Math.round(o.y * 7), 651) * 1000);
  X.isles.push({
    x: o.x, y: o.y, fx, fy, hw, L: o.len ?? hw * (1.8 + 1.2 * h2(seed, 1, 652)), W: o.wid ?? hw * (0.42 + 0.12 * h2(seed, 2, 653)),
    kind: o.kind || "gravel", bulge: o.bulge ?? 0.55, seed, bend: 0.25 + 0.3 * h2(seed, 3, 654), ph: h2(seed, 4, 655) * 6.28,
  });
  X.dirty = true; return X.isles.length - 1;
}
export const isles = (W) => ensure(W).isles;

// the isle field: e (units) > 0 inside (distance in from its outline), the isle in IH.I, local coords in IH
const IH = { I: null, e: -99, tu: 0, v: 0, nx: 0, ny: 0, lens: 0 };
function isleEval(I, x, y) {
  const dx = x - I.x, dy = y - I.y, u = dx * I.fx + dy * I.fy, v0 = -dx * I.fy + dy * I.fx;
  const tu = u / I.L;
  const v = v0 - I.bend * I.W * Math.sin(tu * 1.4 + I.ph);
  const lump = 1 + 0.55 * (vn(u / (0.8 + I.L * 0.12) + I.seed, v0 > 0 ? 3 : 9, 613) - 0.5) + 0.25 * (vn(u / 0.5 + I.seed, v0 > 0 ? 5 : 11, 614) - 0.5);
  let e;
  if (tu > -1 && tu < 1) {
    // a blunt head upstream, the widest a third of the way down, a long thin tail
    const prof = Math.sqrt(Math.max(0, 1 - tu * tu)) * (1 - 0.32 * Math.max(0, tu)) * (1 + 0.18 * Math.max(0, -tu) * (1 + tu) * 2);
    e = I.W * prof * lump - Math.abs(v);
  } else e = -Math.hypot(v, tu > 0 ? u - I.L : u + I.L);
  IH.tu = tu; IH.v = v; IH.e = e;
  // outward normal (local), turned to world: along the flow at the ends, across in the middle
  const nu = clamp(tu, -1.2, 1.2) * 0.8, nv = v >= 0 ? 1 : -1, l = Math.hypot(nu, nv);
  IH.nx = (nu * I.fx - nv * I.fy) / l; IH.ny = (nu * I.fy + nv * I.fx) / l;
  IH.lens = Math.abs(tu) < 1.45 ? Math.cos((tu / 1.45) * Math.PI / 2) ** 2 : 0;
  return e;
}
// the isle nearest to holding (x, y): fills IH, returns e (or -99)
function isleIn(X, x, y) {
  if (X.dirty) index(X);
  const a = !(maskAt(X, x, y) & 2) ? null : X.ibk.get(bkey(x, y)); if (!a) { IH.I = null; IH.e = -99; return -99; }
  let best = -99, bI = null, bt = 0, bv = 0, bnx = 0, bny = 0, bl = 0;
  for (const I of a) {
    const e = isleEval(I, x, y);
    if (e > best) { best = e; bI = I; bt = IH.tu; bv = IH.v; bnx = IH.nx; bny = IH.ny; bl = IH.lens; }
    else if (IH.lens > bl && bI && best < -2) bl = IH.lens;
  }
  IH.I = bI; IH.e = best; IH.tu = bt; IH.v = bv; IH.nx = bnx; IH.ny = bny; IH.lens = bl;
  return best;
}
// isleAt(W, x, y): the isle at a point (inside its outline) or null: for planters (a bridge pier, a hermit's cell)
export function isleAt(W, x, y) { const X = ensure(W); return isleIn(X, x, y) > 0 ? IH.I : null; }

const BK = 16, bkey = (x, y) => Math.floor(y / BK) * 65536 + Math.floor(x / BK);
function index(X) {
  X.ibk = new Map();
  for (const I of X.isles) {
    const r = I.L * 1.6 + I.W + I.hw * 1.6 + 3;
    for (let j = Math.floor((I.y - r) / BK); j <= Math.floor((I.y + r) / BK); j++)
      for (let i = Math.floor((I.x - r) / BK); i <= Math.floor((I.x + r) / BK); i++) {
        const k = j * 65536 + i; let a = X.ibk.get(k); if (!a) X.ibk.set(k, (a = [])); a.push(I);
      }
  }
  const segs = [];
  X.chans.forEach((c, ci) => segs.push(...segsOf(c.pts, (i, a, tot) => {
    const p = c.pts[i], q = c.pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return { ci, along: a, tot, len: l, fx: (q[0] - p[0]) / l, fy: (q[1] - p[1]) / l };
  })));
  X.chIx = segs.length ? new SegIndex(segs, 7, 8) : null;
  // a coarse mask on the world grid (1 unit): bit 1 near a channel, bit 2 near an isle (a cheap gate per sample)
  const G = X.G, mask = X.mask || (X.mask = new Uint8Array(G.w * G.h));
  mask.fill(0);
  const mark = (x0, y0, x1, y1, bit, test) => {
    for (let j = Math.max(0, Math.floor(y0 - G.y0)); j <= Math.min(G.h - 1, Math.floor(y1 - G.y0)); j++)
      for (let i = Math.max(0, Math.floor(x0 - G.x0)); i <= Math.min(G.w - 1, Math.floor(x1 - G.x0)); i++)
        if (!test || test(G.x0 + i + 0.5, G.y0 + j + 0.5)) mask[j * G.w + i] |= bit;
  };
  for (const sg of segs) {
    const c = X.chans[sg.ci], r = Math.max(c.hw, c.hw1) * 2.15 + 1.2;
    mark(Math.min(sg.ax, sg.bx) - r, Math.min(sg.ay, sg.by) - r, Math.max(sg.ax, sg.bx) + r, Math.max(sg.ay, sg.by) + r, 1,
      (x, y) => { const dx = sg.bx - sg.ax, dy = sg.by - sg.ay, l = dx * dx + dy * dy || 1, t = clamp(((x - sg.ax) * dx + (y - sg.ay) * dy) / l); return Math.hypot(x - sg.ax - t * dx, y - sg.ay - t * dy) < r; });
  }
  for (const I of X.isles) { const r = I.L * 1.6 + I.W + I.hw * 1.6 + 3; mark(I.x - r, I.y - r, I.x + r, I.y + r, 2, null); }
  X.dirty = false;
}

// ------------------------------------------------------------------ the default planters (build)
const wetAt = (W, x, y) => bil(W, W.wet, x, y);
function bil(W, A, x, y) {
  const G = W.grid, fx = x - G.x0 - 0.5, fy = y - G.y0 - 0.5;
  let i = Math.floor(fx), j = Math.floor(fy); const tx = fx - i, ty = fy - j;
  if (i < 0) i = 0; if (j < 0) j = 0; if (i > G.w - 2) i = G.w - 2; if (j > G.h - 2) j = G.h - 2;
  const k = j * G.w + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + G.w] * (1 - tx) + A[k + G.w + 1] * tx) * ty;
}
const nearRoad = (W, x, y, r) => { const q = W.roadIx.near(x, y, r + 1); return !!(q && q.d < r); };
const nearStop = (W, x, y, r) => W.stops.some((s) => Math.hypot(s.x - x, s.y - y) < r);

// eyots on straight, wide reaches of every river (and a reed or sand isle in every big sea mouth)
function genIsles(W, X) {
  (W.rivers || []).forEach((r, ri) => {
    const g = X.rv[ri]; if (!g) return;
    let last = -99;
    for (let a = 18; a < g.tot - 14; a += 9) {
      const P = g.at(a); if (P.hw < 1.9) continue;
      if (h2(ri, Math.round(a / 9), 671) < 0.62 || a - last < 60) continue;
      const L = P.hw * (1.8 + 1.1 * h2(ri, Math.round(a), 672));
      let straight = true; for (let u = -L * 1.3; u <= L * 1.3; u += 2) if (Math.abs(curvAt(X, ri, a + u)) > 0.035) straight = false;
      if (!straight) continue;
      if (nearRoad(W, P.x, P.y, L * 1.6 + P.hw + 5) || nearStop(W, P.x, P.y, L + 9) || !W.landAt(P.x + P.fx * L * 1.5, P.y + P.fy * L * 1.5)) continue;
      // no confluence inside it: another river's centre within reach
      let other = false; W.rivIx.each(P.x, P.y, (s, d) => { if (s.ri !== ri && d < P.hw * 3 + L) other = true; }); if (other) continue;
      const reg = W.regionAt(P.x, P.y), wet = wetAt(W, P.x, P.y), hh = h2(ri, Math.round(a), 673);
      const kind = reg === MM.RID.rime ? "snow" : reg === MM.RID.hollow ? (hh < 0.7 ? "reed" : "gravel") : reg === MM.RID.ash ? "gravel"
        : wet > 0.6 ? (hh < 0.55 ? "reed" : "wood") : hh < 0.55 ? "wood" : hh < 0.8 ? "gravel" : "sand";
      const off = (h2(ri, Math.round(a), 674) - 0.5) * 0.5 * P.hw;
      addIsle(W, { x: P.x - P.fy * off, y: P.y + P.fx * off, fx: P.fx, fy: P.fy, hw: P.hw, len: L, kind, seed: ri * 1000 + Math.round(a) });
      last = a;
    }
  });
  // a sand or reed isle sitting in each big river's sea funnel
  for (const m of W.mouths || []) {
    if (m.hw < 2.5) continue;
    const x = m.x - m.fx * (m.hw * 1.2 + 2), y = m.y - m.fy * (m.hw * 1.2 + 2);
    if (!W.landAt(x, y)) continue;
    const reg = W.regionAt(x, y);
    addIsle(W, { x, y, fx: m.fx, fy: m.fy, hw: m.hw * 2, len: m.hw * 1.5, wid: m.hw * 0.7, kind: reg === MM.RID.rime ? "gravel" : wetAt(W, x, y) > 0.5 ? "reed" : "sand", bulge: 0.2, seed: Math.round(m.x * 3 + m.y) });
  }
}

// the delta: distributaries (rank 2) leave a big river's last ~110 units toward its wetter side and wander to the sea
function genDelta(W, X) {
  (W.rivers || []).forEach((r, ri) => {
    const g = X.rv[ri]; if (!g || r.mouth !== 1 || r.w < 4) return;
    // the last stretch on land: where the river crosses the shore
    let aEnd = g.tot; while (aEnd > 10 && !W.landAt(g.at(aEnd).x, g.at(aEnd).y)) aEnd -= 2;
    const span = r.w >= 6 ? 70 : 40;
    for (let a = aEnd - span, n = 0; a < aEnd - 8; a += r.w >= 6 ? 9 : 12, n++) {
      if (a < 10 || h2(ri, Math.round(a), 701) < 0.3) continue;
      const P = g.at(a), nx = -P.fy, ny = P.fx, o = P.hw + 6;
      const wl = wetAt(W, P.x + nx * o, P.y + ny * o), wr = wetAt(W, P.x - nx * o, P.y - ny * o);
      // alternate sides down the fan, the wetter side when only one is wet
      let side = n % 2 ? 1 : -1; if ((side > 0 ? wl : wr) < 0.45) side = -side;
      if ((side > 0 ? wl : wr) < 0.45 || wetAt(W, P.x, P.y) < 0.5) continue;
      const hw = Math.max(0.7, P.hw * (0.4 + 0.12 * h2(ri, Math.round(a), 702)));
      walk(W, X, { x: P.x + side * nx * P.hw * 0.5, y: P.y + side * ny * P.hw * 0.5, fx: P.fx, fy: P.fy, turn: side * 0.55, hw, rank: 2, ri, px: side * nx, py: side * ny, seed: ri * 97 + Math.round(a), max: 90, name: r.name + " (delta)" });
    }
  });
}
// (owner note 5, 2026-12-14) a river whose end lies just OUTSIDE a lake (the layout's point a unit or two off the
// ellipse, the painted shore pulled further in by its lobes and reed rim) stopped short of the water: "a pond whose
// stream starts beside it". Every river end within LINK_FAR of a lake gets a channel of the river's own width from a
// little way back up the river, along the river's own heading bent toward the lake's middle, until it is well inside
// the water (lakeNear < -1.5 and the world says lake). Built once from the layout: seam-safe.
const LINK_FAR = 12;
function genLakeLinks(W, X) {
  (W.rivers || []).forEach((r, ri) => {
    const L = r.line || r.pts; if (!L || L.length < 2) return;
    for (const end of [0, 1]) {
      const E = end ? L[L.length - 1] : L[0], P = end ? L[L.length - 2] : L[1];
      const d0 = lakeNear(W, E[0], E[1], LINK_FAR), m = LK.m;
      if (!m || d0 < -1.5) continue;
      let dl = Math.hypot(E[0] - P[0], E[1] - P[1]) || 1, hx = (E[0] - P[0]) / dl, hy = (E[1] - P[1]) / dl;
      const pts = [[E[0] - hx * 8, E[1] - hy * 8], [E[0] - hx * 4, E[1] - hy * 4], [E[0], E[1]]];
      let x = E[0], y = E[1], ok = false;
      for (let n = 0; n < 60; n++) {
        const cx = m.x - x, cy = m.y - y, cl = Math.hypot(cx, cy) || 1, t = Math.min(1, 0.25 + n * 0.08);
        hx = hx * (1 - t) + (cx / cl) * t; hy = hy * (1 - t) + (cy / cl) * t; const hl = Math.hypot(hx, hy) || 1; hx /= hl; hy /= hl;
        x += hx * 0.8; y += hy * 0.8;
        if (n % 2 === 1) pts.push([x, y]);
        // well inside: the painted lake (its lobed shore) can lie a few units in from the layout's ellipse
        if (lakeNear(W, x, y, LINK_FAR) < -1.6 && W.waterAt(x, y) === "lake") { pts.push([x, y], [x + hx * 2.5, y + hy * 2.5], [x + hx * 4.5, y + hy * 4.5]); ok = true; break; }
      }
      if (!ok) continue;
      // a shade wider than the river, from well back up it, so its painted tip (and the tip's edge band) lies inside the link
      const qe = W.rivIx.near(E[0], E[1], 6), hw = Math.max(0.6, qe ? qe.s.hw * 1.15 : (r.w || 2) / 2 * 0.8);
      const ci = addChannel(W, { pts, hw, hw1: hw, rank: 2, kind: "channel", name: (r.name || "river") + " (to the lake)", join: false, smooth: false });
      if (ci >= 0) { X.chans[ci].link = true; X.chans[ci].lake = true; }
    }
  });
}
// fen creeks: short blind creeks off the delta's channels and off every river through wet ground (rank 3)
function genCreeks(W, X) {
  const parents = [];
  X.chans.forEach((c) => { if (c.rank === 2) parents.push({ pts: c.pts, hw: c.hw, id: parents.length }); });
  (W.rivers || []).forEach((r, ri) => parents.push({ pts: r.line, hw: r.w / 2 * 0.8, id: 100 + ri, river: ri }));
  for (const p of parents) {
    let al = 0, next = 8;
    for (let i = 1; i < p.pts.length; i++) {
      const A = p.pts[i - 1], B = p.pts[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; al += l;
      if (al < next) continue;
      next = al + 14 + 10 * h2(p.id, i, 710);
      if (h2(p.id, i, 711) > 0.4) continue;
      const fx = (B[0] - A[0]) / l, fy = (B[1] - A[1]) / l, nx = -fy, ny = fx;
      const wl = wetAt(W, B[0] + nx * 6, B[1] + ny * 6), wr = wetAt(W, B[0] - nx * 6, B[1] - ny * 6), side = h2(p.id, i, 712) < (wl + 0.01) / (wl + wr + 0.02) ? 1 : -1;
      const w = side > 0 ? wl : wr; if (w < 0.62) continue;
      const reg = W.regionAt(B[0], B[1]); if (reg === MM.RID.rime || reg === MM.RID.ash) continue;
      if (p.river !== undefined && reg !== MM.RID.hollow) continue;
      walk(W, X, { x: B[0] + side * nx * p.hw * 0.6, y: B[1] + side * ny * p.hw * 0.6, fx: -fx * 0.3 + side * nx, fy: -fy * 0.3 + side * ny, turn: 0, hw: 0.62, rank: 3, ri: p.river ?? -1, px: 0, py: 0, seed: p.id * 131 + i, max: 6 + Math.floor(h2(p.id, i, 713) * 8), name: "creek", blind: true });
    }
  }
}
// a walker: steps 1.6 units, steering toward the sea (down the shore field) and the wet, meandering; ends at the sea, at
// another water, on dry ground or at the march's road (the roads kit bridges what it must; creeks keep clear)
function walk(W, X, o) {
  let x = o.x, y = o.y, c = Math.cos(o.turn), s = Math.sin(o.turn), dx = o.fx * c - o.fy * s, dy = o.fx * s + o.fy * c;
  const pts = [[x, y]], ph = h2(o.seed, 1, 721) * 6.28, mk = 0.35 + 0.25 * h2(o.seed, 2, 722);
  let end = "blind", joinOk = false;
  if (X.dirty) index(X);
  for (let n = 0; n < o.max; n++) {
    const e = 1.5, gx = bil(W, W.shore, x + e, y) - bil(W, W.shore, x - e, y), gy = bil(W, W.shore, x, y + e) - bil(W, W.shore, x, y - e);
    const gl = Math.hypot(gx, gy) || 1, wx = wetAt(W, x + 3, y) - wetAt(W, x - 3, y), wy = wetAt(W, x, y + 3) - wetAt(W, x, y - 3);
    const m = mk * Math.sin(n * 0.42 + ph);
    // a distributary is pulled toward the sea and pushed off its parent for its first steps; a creek seeks the wet
    let nx, ny;
    if (o.rank === 2) { const rp = n < 8 ? 0.35 * (1 - n / 8) : 0; nx = dx * 0.8 - 0.3 * gx / gl + o.px * rp; ny = dy * 0.8 - 0.3 * gy / gl + o.py * rp; }
    else { nx = dx * 0.78 + wx * 0.8; ny = dy * 0.78 + wy * 0.8; }
    const cm = Math.cos(m * 0.5), sm = Math.sin(m * 0.5); [nx, ny] = [nx * cm - ny * sm, nx * sm + ny * cm];
    const l = Math.hypot(nx, ny) || 1; dx = nx / l; dy = ny / l;
    x += dx * 1.6; y += dy * 1.6;
    if (!W.landAt(x, y)) { pts.push([x, y], [x + dx * 2.5, y + dy * 2.5]); end = "sea"; break; }
    const q = W.rivIx.near(x, y, 9);
    const inRiver = q && q.d < q.s.hw + 0.5;
    if (!inRiver) joinOk = true;
    if (joinOk && n > 3 && q && q.d < q.s.hw + o.hw * 0.6 && (q.s.ri !== o.ri || n > 18)) {
      if (o.rank === 2 && n < 10) { end = "blind"; break; }
      pts.push([x + dx, y + dy]); end = "join"; break;
    }
    if (joinOk && n > 3 && lakeNear(W, x, y) < 0.3) { pts.push([x + dx, y + dy]); end = "join"; break; }
    if (n > 2 && chanAt(X, x, y, o.hw + 1.2)) { if (o.rank === 2 && n < 10) { end = "blind"; break; } end = "join"; pts.push([x + dx * 0.8, y + dy * 0.8]); break; }
    if (nearRoad(W, x, y, 3 + o.hw) || nearStop(W, x, y, 6)) { end = "blind"; break; }
    if (wetAt(W, x, y) < (o.rank === 2 ? 0.32 : 0.45)) { end = "blind"; break; }
    pts.push([x, y]);
  }
  if (pts.length < (o.rank === 2 ? 8 : 5)) return -1;
  if (o.rank === 2 && end === "blind") return -1;            // a distributary reaches the sea or another water
  return addChannel(W, { pts, hw: o.hw, hw1: end === "sea" ? o.hw * 1.15 : o.hw, rank: o.rank, kind: o.rank === 3 ? "creek" : "channel", join: true, sea: end === "sea", name: o.name });
}
// oxbows beside the sharp bends of lowland rivers (outside the bend, horns toward the river)
function genOxbows(W, X) {
  (W.rivers || []).forEach((r, ri) => {
    const g = X.rv[ri]; if (!g) return;
    let last = -99;
    for (let a = 20; a < g.tot - 20; a += 2) {
      const c = curvAt(X, ri, a);
      if (Math.abs(c) < 0.05 || Math.abs(c) < Math.abs(curvAt(X, ri, a - 2)) || Math.abs(c) < Math.abs(curvAt(X, ri, a + 2))) continue;
      if (a - last < 40 || h2(ri, Math.round(a), 731) < 0.4) continue;
      const P = g.at(a), out = c > 0 ? -1 : 1, nx = -P.fy * out, ny = P.fx * out;
      const rr = 3.5 + 2.5 * h2(ri, Math.round(a), 732), dd = P.hw + rr + 2.2, cx = P.x + nx * dd, cy = P.y + ny * dd;
      const reg = W.regionAt(cx, cy); if (reg === MM.RID.rime || reg === MM.RID.ash) continue;
      if (wetAt(W, cx, cy) < 0.45 || W.heightAt(cx, cy) > 14) continue;
      let ok = true;
      for (let n = 0; n < 16 && ok; n++) {
        const t = (n / 16) * 6.28, px = cx + Math.cos(t) * (rr + 1.5), py = cy + Math.sin(t) * (rr + 1.5);
        if (!W.landAt(px, py) || W.waterAt(px, py) || nearRoad(W, px, py, 3.5) || nearStop(W, px, py, 7)) ok = false;
        const q = W.rivIx.near(px, py, 9); if (q && q.d < q.s.hw + 0.8) ok = false;
        if (chanAt(X, px, py, 1.2)) ok = false;
      }
      if (!ok) continue;
      addOxbow(W, { x: cx, y: cy, r: rr, ang: Math.atan2(-ny, -nx), hw: 0.75 + 0.25 * h2(ri, Math.round(a), 733) });
      last = a;
    }
  });
}

// ------------------------------------------------------------------ lakes (a copy of world.js's lakeDist: same shore)
const LK = { m: null, d: 99 };
let LKB = null, LKW = null;
function lakeNear(W, x, y, far = 6) {
  let best = far; LK.m = null;
  if (LKW !== W) {                       // the lakes bucketed by 32-unit cells (each within 12 + its radius)
    LKW = W; LKB = new Map();
    for (const m of W.lakes) for (let j = Math.floor((m.y - m.ry * 1.4 - 12) / 32); j <= Math.floor((m.y + m.ry * 1.4 + 12) / 32); j++)
      for (let i = Math.floor((m.x - m.rx * 1.4 - 12) / 32); i <= Math.floor((m.x + m.rx * 1.4 + 12) / 32); i++) { const kk = j * 65536 + i; let a = LKB.get(kk); if (!a) LKB.set(kk, (a = [])); a.push(m); }
  }
  const cand = far <= 12 ? LKB.get(Math.floor(y / 32) * 65536 + Math.floor(x / 32)) || [] : W.lakes;
  for (const m of cand) {
    if (Math.abs(x - m.x) > m.rx + far || Math.abs(y - m.y) > m.ry + far) continue;
    const ux = (x - m.x) / m.rx, uy = (y - m.y) / m.ry, kr = Math.hypot(ux, uy) || 1e-6;
    const lobe = 1 + 0.3 * (2 * vn(ux / kr * 1.3 + m.x * 0.01, uy / kr * 1.3 + m.y * 0.01, 79) - 1);
    const d = (kr / lobe - 1) * m.rmin + (vn(x / 3, y / 3, 77) - 0.5) * m.rmin * 0.16;
    if (d < best) { best = d; LK.m = m; }
  }
  LK.d = best; return best;
}
// a lake's shore by bearing: "reed" | "beach" | "" (wet lakes reedy, dry ones beached, in arcs, never all round)
function shoreKind(W, m, x, y, rr) {
  const b = Math.atan2((y - m.y) / m.ry, (x - m.x) / m.rx), arc = vn(Math.cos(b) * 1.7 + m.x * 0.013, Math.sin(b) * 1.7 + m.y * 0.013, 641);
  const wet = wetAt(W, m.x, m.y);
  if (rr.reedOK && arc < 0.3 + 0.45 * clamp((wet - 0.25) / 0.5) + (rr.id === "hollow" ? 0.15 : 0)) return "reed";
  if (arc > 0.6 && wet < 0.55 && rr.id !== "hollow") return "beach";
  return "";
}
// reed: short vertical strokes with pale heads (the Greenwood patch's recipe), in global art px
function reedCol(rr, ax, ay, lit) {
  const yo = ay + ((h2(ax >> 1, 1, 74) * 4) | 0), stroke = h2(ax >> 1, yo >> 2, 75), head = (yo & 3) === 0 && h2(ax >> 1, yo >> 2, 76) > 0.7;
  const R5 = rr.reed, n = R5.length;
  if (head) return R5[n - 1];
  const v = clamp(0.42 + lit * 0.25 + (stroke - 0.5) * 0.35); return R5[Math.min(n - 2, Math.floor(v * (n - 1) + 0.5))];
}

// ------------------------------------------------------------------ the water layer
const put = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const get = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
function seaCol(W, x, y, band, ax, ay, rk) {
  let c0 = 0, c1 = 0, c2 = 0, tot = 0;
  for (let r = 0; r < W.seaW.length; r++) {
    const wr = qs(clamp(bil(W, W.seaW[r], x, y)), ax, ay); if (!wr) continue;
    const cr = MM.REGIONS[r].sea[band]; c0 += cr[0] * wr; c1 += cr[1] * wr; c2 += cr[2] * wr; tot += wr;
  }
  if (!tot) return MM.REGIONS[rk].sea[band];
  return [c0 / tot, c1 / tot, c2 / tot];
}
// tags left for the banks layer: 1 a bar / isle top of soft ground (light line), 2 a wooded isle, 3 sea bar,
// 4 converted channel water, 5 lake reed (water)
function waterLayer(S, W) {
  CUR_W = W;
  const X = ensure(W); if (!X.built) build(W, MM); if (X.dirty) index(X);
  const { gw, gh, px, sun } = S, eps = Math.max(0.3, 1.05 / px), n = gw * gh;
  const tag = new Uint8Array(n); S.wtag = tag;
  const Lx = sun.dir[0], Ly = sun.dir[1];
  const fine = px >= 3, mid = px >= 2;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i, x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    let kind = S.kind[k];
    // ---- land: a channel, an oxbow, or the bulge of a river round an isle?
    // a river's end inside a lake link is the link's water (no end cap left inside the channel)
    let linkC = null;
    if (kind === WK.RIVER && X.chIx && S.wtag) { const c = chanAt(X, x, y); if (c && c.c.link && c.hv - c.d > 0) linkC = c; }
    if (kind === WK.LAND || linkC) {
      if (!S.land[k] && !linkC) continue;
      let done = false;
      if (X.chIx) {
        const c = linkC || chanAt(X, x, y);
        if (c && (c.rank === 2 || (c.kind === "oxbow" ? mid : fine))) {
          const hv = c.hv * (px < 3 ? 1.25 : 1) + (px < 2 ? 0.2 : 0);
          if (hv - c.d > 0) {
            const lake = c.kind === "oxbow";
            S.kind[k] = lake ? WK.LAKE : WK.RIVER; S.depth[k] = hv - c.d; S.wid[k] = hv; S.flowX[k] = c.fx; S.flowY[k] = c.fy; S.noTree[k] = 1;
            tag[k] = 4; kind = S.kind[k]; done = true;
            paintChannel(S, W, X, k, i, j, x, y, ax, ay, c, hv, lake);
            continue;
          }
        }
      }
      if (!done && S.dw[k] < 6 && X.isles.length) {
        const e = isleIn(X, x, y);
        if (IH.I && IH.lens > 0 && e < 0) {
          const q = rivBest(W, x, y, px);
          if (q && q.s.ri !== undefined) {
            const hwE = q.hv * (1 + IH.I.bulge * IH.lens);
            if (hwE - q.d > 0) {
              S.kind[k] = WK.RIVER; S.depth[k] = hwE - q.d; S.wid[k] = hwE; S.flowX[k] = q.s.fx; S.flowY[k] = q.s.fy; S.noTree[k] = 1;
              kind = WK.RIVER;
            }
          }
        }
      }
      if (kind === WK.LAND) continue;
    }
    if (kind === WK.SEA) { paintSea(S, W, X, k, i, j, x, y, ax, ay, eps, mid); continue; }
    if (kind === WK.LAKE) {
      if (tag[k] === 4) continue;
      let d = S.depth[k]; const hw = S.wid[k];
      d = unionDepth(X, x, y, d, 99);
      let c;
      if (d < eps && mid && S.mouthK[k] !== 4) {
        const landNW = (j > 0 && S.kind[k - gw] === WK.LAND) || (i > 0 && S.kind[k - 1] === WK.LAND);
        c = landNW ? tint(wcol(S, k, "lake5", 4, ax, ay), 0.35, rampsOf(S.region[k]).ink) : wcol(S, k, "lake5", 0, ax, ay);
      } else {
        const sw = clamp(0.18 * hw, 0.9, 2.6), sc = Math.max(3, hw * 0.8);
        const v = d + (vn(x / 5, y / 5, 621) - 0.5) * 0.7 + (d > sw ? (fbm(x / sc, y / sc, 622, 2) - 0.5) * 0.9 * hw : 0);
        const b = 1 + bandOfV(v, hw >= 9 ? [sw, sw + 0.3 * hw, sw + 0.62 * hw] : [sw, sw + 0.32 * hw], 0.55 / px, ax, ay);
        c = wcol(S, k, "lake5", mid ? b : Math.min(3, b + 1), ax, ay);
        // reed standing in the shallows, in the reedy arcs
        if (mid && d < 1.1 + (vn(x / 2, y / 2, 623) - 0.4) * 0.8 && lakeNear(W, x, y, 1) < 0 && LK.m) {
          const rr = rampsOf(S.region[k]);
          if (shoreKind(W, LK.m, x, y, rr) === "reed") { c = fine ? reedCol(rr, ax, ay, 0) : rr.reed[1]; tag[k] = 5; }
        }
      }
      // a link (or creek) running into the lake carries its own water in: the channel's tones dither into the lake's over
      // the first few units, so no shallows ring is drawn across the mouth
      if (X.chIx) {
        const cc = chanAt(X, x, y);
        if (cc && cc.hv - cc.d > 0 && bay(ax, ay) >= sstep(0.4, 3.2, S.depth[k])) { c = wcol(S, k, "river5", (cc.hv - cc.d) / cc.hv > 0.45 ? 3 : 2, ax, ay); tag[k] = 0; }
      }
      put(S, k, c); continue;
    }
    // ---- a river (or the bulge round an isle)
    const d0 = S.depth[k], hw0 = S.wid[k], mf = S.mouthF[k];
    const q = rivBest(W, x, y, px);
    let d = d0, hw = hw0, lat = 0, a = 0, cv = 0, ri = -1;
    if (q) { lat = q.lat; a = q.a; ri = q.s.ri; cv = curvAt(X, ri, a); }
    // an isle here?
    if (mid && X.isles.length && S.dw[k] < 6) {
      const e = isleIn(X, x, y);
      if (IH.I) {
        const I = IH.I;
        if (IH.lens > 0 && q) { const hwE = q.hv * (1 + I.bulge * IH.lens); if (hwE - q.d > d) { d = hwE - q.d; hw = hwE; S.depth[k] = d; S.wid[k] = hw; } }
        if (e > 0) { paintIsle(S, k, ax, ay, e, I, Lx, Ly, px, fine); tag[k] = I.kind === "wood" ? 2 : 1; continue; }
        const ring = ((1.2 + 1.4 * vn(x / 1.5, y / 1.5, 615)) / px + 0.08 * I.W) * (IH.tu < 0 ? 0.75 : 1 + 0.4 * Math.min(1, IH.tu));
        if (e > -ring) { put(S, k, wcol(S, k, "river5", fine ? 1 : 2, ax, ay)); continue; }
        if (IH.tu > 1 && e > -ring * 1.6 && Math.abs(IH.v) < I.W * 0.5 * (1.9 - IH.tu)) { put(S, k, wcol(S, k, "river5", 2, ax, ay)); continue; }
      }
    }
    d = unionDepth(X, x, y, d, hw * 0.95);
    paintRiverPx(S, W, X, k, i, j, x, y, ax, ay, d, hw, mf, lat, a, cv, ri, eps, fine, mid, tag, Lx, Ly);
  }
}
// (owner, painted r2 note 2: "No lines running across the stream!") every water body is ONE body: a river or lake sample
// that a channel (a creek, a branch, a lake link) also covers takes the deeper of the two depths, so the edge line and the
// shallows bands exist only where water meets LAND, never across a join. cap: the most the river's own bands may read.
function unionDepth(X, x, y, d, cap) {
  if (!X.chIx) return d;
  const c = chanAt(X, x, y);
  if (!c) return d;
  const cd = c.hv - c.d;
  return cd > d ? Math.min(cap, Math.max(d, cd + 0.35)) : d;
}

// one river sample: bands, the bend's thalweg, point bars, the north bank face, flow dashes
const EDGE_WPX = 12;        // art px of half-width from which a river or channel draws its pale edge band
function paintRiverPx(S, W, X, k, i, j, x, y, ax, ay, d, hw, mf, lat, a, cv, ri, eps, fine, mid, tag, Lx, Ly) {
  const { gw, px } = S, wpx = hw * px;
  const f = d / hw, inner = cv * lat > 0, kb = clamp((Math.abs(cv) - 0.015) / 0.05);
  // a point bar: sand or shingle inside a sharp bend, flow-shaped (thickest at the apex, thin at its ends)
  if (mid && inner && kb > 0 && wpx >= 4 && mf < 0.2) {
    const bw = 0.55 * kb * (0.65 + 0.7 * vn(a / 7, ri * 3.1, 661));
    const qq = Math.abs(lat) / hw;
    if (qq > 1 - bw) {
      const rr = rampsOf(S.region[k]), e = (qq - (1 - bw)) * hw;     // units in from the bar's water edge
      // the bar's top lit toward the sun, its water edge wet
      const nb = Math.sign(lat), bx = -S.flowY[k] * nb, by = S.flowX[k] * nb, lit = -(bx * Lx + by * Ly);
      let c = e * px < 1 ? rr.wetc : pick4(rr.bar, 0.55 + lit * 0.35, ax, ay);
      put(S, k, c); S.kind[k] = WK.LAND; S.noTree[k] = 1; tag[k] = 1; return;
    }
    if (qq > 1 - bw - (1.6 / px) / hw) { put(S, k, wcol(S, k, "river5", 1, ax, ay)); return; }
  }
  // a narrow stream has no pale edge band of its own (it read as an outlined tube): its bank line is enough
  const edge = mid && wpx >= EDGE_WPX && d < eps && mf < 0.3;
  let b;
  if (edge) b = 0;
  else {
    // shallows widen on the inside of a bend, the channel hugs the outside
    let t1 = 0.22, t2 = 0.5, t3 = 0.82;
    if (wpx < 6) { t1 = 0.34; t2 = 0.72; t3 = 9; }
    if (hw < 2.5) t3 = 9;
    const sh = inner ? 1 : -0.6;
    t1 += 0.22 * kb * sh; t2 += 0.25 * kb * sh;
    const v = f + (vn(x / 4, y / 4, 611) - 0.5) * 0.14;
    b = 1 + bandOfV(v, [t1, t2, t3], 0.7 / Math.max(1, wpx), ax, ay);
    if (!mid) b = Math.max(2, b);
  }
  let c = wcol(S, k, "river5", b, ax, ay);
  // the north bank's face seen across the water, and its reflection under it
  if (fine && wpx >= 6 && mf < 0.3 && j > 1) {
    const nb = Math.sign(lat), bny = S.flowX[k] * nb;
    if (bny < -0.5 && S.kind[k - gw] === WK.LAND && S.land[k - gw]) {
      if (d * px < 1.05) c = pick4(rampsOf(S.region[k]).face, 0.75, ax, ay);
    } else if (bny < -0.5 && d * px < 2.6 && d * px >= 1.05 && S.kind[k - 2 * gw] === WK.LAND) c = mix(c, wcol(S, k, "river5", 4, ax, ay), 0.4);
  }
  // the funnel: the river's colour crossfades by dither into the water that receives it
  if (mf > 0 && bay(ax, ay) < mf * 0.85) {
    if (S.mouthK[k] === 1) c = seaCol(W, x, y, 1, ax, ay, S.region[k]);
    else if (S.mouthK[k] === 2) c = wcol(S, k, "lake5", 2, ax, ay);
  }
  // short static flow dashes, along the flow, in lanes 3 px apart (sparse, world-placed)
  if (fine && wpx >= 5 && f > 0.32 && b >= 2 && ri >= 0 && dashAt(a, lat + hw, px, ri)) c = wcol(S, k, "river5", b - 1, ax, ay);
  if (S.px < 2 && S.region[k] === MM.RID.hollow) { const gb = MM.REGIONS[MM.RID.hollow].ground.base[2]; c = mix(c, gb, 0.6); }
  put(S, k, c);
}
// a flow dash: short (2-4 px) strokes along the flow, staggered in lanes 4 px apart, one period of 14 px in four
// holding one (world-placed: along and across are world values)
function dashAt(a, across, px, id) {
  const ap = a * px, P = 14, per = Math.floor(ap / P), lp = across * px, slot = Math.floor(lp / 4);
  if (h2(per, slot * 7 + id, 911) < 0.74) return false;
  if (Math.floor(lp - slot * 4) !== Math.floor(h2(per, slot + id, 912) * 4)) return false;
  const pos = ap - per * P - h2(per, slot, 913) * (P - 5), len = 2 + Math.floor(h2(per, slot, 914) * 3);
  return pos >= 0 && pos < len;
}
const pick4 = (ramp, v, ax, ay) => { const n = ramp.length, f = clamp(v) * (n - 1), fl = Math.floor(f), r = f - fl; const ii = r < 0.4 ? fl : r > 0.6 ? fl + 1 : fl + (bay(ax, ay) < (r - 0.4) / 0.2 ? 1 : 0); return ramp[clamp(ii, 0, n - 1)]; };

// a channel / creek / oxbow sample (land turned to water)
function paintChannel(S, W, X, k, i, j, x, y, ax, ay, c, hv, lake) {
  const { gw, px } = S, d = hv - c.d, mid = px >= 2, fine = px >= 3, wpx = hv * px, eps = Math.max(0.3, 1.05 / px);
  let col;
  if (lake) {
    const landNW = (j > 0 && S.kind[k - gw] === WK.LAND) || (i > 0 && S.kind[k - 1] === WK.LAND);
    if (d < eps && mid) col = landNW ? tint(wcol(S, k, "lake5", 4, ax, ay), 0.35, rampsOf(S.region[k]).ink) : wcol(S, k, "lake5", 0, ax, ay);
    else col = wcol(S, k, "lake5", d / hv > 0.5 && wpx > 3 ? 3 : 2, ax, ay);
    // half the rim in reed
    if (mid && d < 0.55 && vn(x / 3, y / 3, 741) < 0.45) col = fine ? reedCol(rampsOf(S.region[k]), ax, ay, 0) : rampsOf(S.region[k]).reed[1];
  } else {
    // no edge where the channel meets other water (its mouth or its start inside a river, its end in a lake): only on land
    let edge = mid && wpx >= EDGE_WPX && d < eps;
    if (edge) { const qr = W.rivIx.near(x, y, 6); if ((qr && qr.d < qr.s.hw + 2 * eps) || lakeNear(W, x, y, 2) < 2 * eps) edge = false; }
    const b = edge ? 0 : wpx < 4 ? 2 : 1 + bandOfV(d / hv + (vn(x / 4, y / 4, 611) - 0.5) * 0.12, [0.34, 0.72], 0.7 / Math.max(1, wpx), ax, ay);
    col = wcol(S, k, "river5", b, ax, ay);
    if (c.c.sea && c.a > c.tot - 9 && bay(ax, ay) < sstep(9, 0, c.tot - c.a) * 0.8) col = seaCol(W, x, y, 1, ax, ay, S.region[k]);
    if (c.c.lake && c.a > c.tot - 7 && !edge && bay(ax, ay) < sstep(7, 0, c.tot - c.a) * 0.85) col = wcol(S, k, "lake5", Math.min(3, b + 1), ax, ay);
    if (fine && wpx >= 5 && b >= 2 && dashAt(c.a, c.lat + hv, px, 500 + c.ci)) col = wcol(S, k, "river5", b - 1, ax, ay);
    if (px < 2 && S.region[k] === MM.RID.hollow) { const gb = MM.REGIONS[MM.RID.hollow].ground.base[2]; col = mix(col, gb, 0.6); }
  }
  put(S, k, col);
}

// an isle's top (e > 0 units in from its outline)
function paintIsle(S, k, ax, ay, e, I, Lx, Ly, px, fine) {
  const rr = rampsOf(S.region[k]), lit = IH.nx * Lx + IH.ny * Ly, ep = e * px;
  S.kind[k] = WK.LAND; S.noTree[k] = 1;
  let c;
  const kind = I.kind;
  if (ep < 2 && kind !== "bar") c = ep < 1 ? rr.bar[1] : lit < -0.2 ? rr.wetc : rr.bar[1];
  else if (kind === "reed") c = fine ? reedCol(rr, ax, ay, lit) : rr.reed[2];
  else if (kind === "snow" && rr.snow && ep >= 2.5) c = pick4(rr.snow, 0.6 + lit * 0.35, ax, ay);
  else if (kind === "wood" && ep >= 2) {
    const WR = rr.wood, w0 = WR[0];
    c = pick4([w0[0], w0[1]], 0.4 + lit * 0.4, ax, ay);
    if (fine) {
      // crowns on a world lattice of 1.25 units: a lit upper-left, a shaded lower-right, dark ground between
      const x = (ax + 0.5) / px, y = (ay + 0.5) / px, cs = 1.25;
      for (let jj = -1; jj <= 1; jj++) for (let ii = -1; ii <= 1; ii++) {
        const ci = Math.floor(x / cs) + ii, cj = Math.floor(y / cs) + jj;
        const cx = (ci + 0.2 + 0.6 * h2(ci, cj, 681)) * cs, cy = (cj + 0.2 + 0.6 * h2(ci, cj, 682)) * cs, rc = 0.62 + 0.2 * h2(ci, cj, 683);
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy < rc * rc && isleEval(I, cx, cy) > 0.5) {
          const s = (dx * Lx + dy * Ly) / rc, wr = WR[Math.floor(h2(ci, cj, 684) * WR.length)];
          c = wr[s > 0.35 ? 4 : s > 0 ? 3 : s < -0.4 ? 1 : 2];
        }
      }
      isleEval(I, (ax + 0.5) / px, (ay + 0.5) / px);
    }
  } else c = pick4(rr.bar, 0.55 + lit * 0.4, ax, ay);
  put(S, k, c);
}

// the sea: world.js's shelf by coast kind, flats, the mouth fan, surf; clean wavy bands; sand lobes off river mouths
function paintSea(S, W, X, k, i, j, x, y, ax, ay, eps, mid) {
  const { px } = S;
  const d = S.depth[k], K = bil(W, W.shelfK, x, y), F = bil(W, W.flatW, x, y), U = bil(W, W.surfW, x, y);
  const lf = 0.65 + 0.7 * fbm(x / 70, y / 70, 45, 2), sk = Math.max(0.12, K * lf);
  const wav = ((vn(x / 9, y / 9, 41) - 0.5) * 3.2 + (fbm(x / 26, y / 26, 42, 2) - 0.5) * 9) * Math.min(1, K);
  const dd = (d + wav) / sk;
  if (F > 0.4 && d < F * (0.45 + 0.9 * vn(x / 9, y / 9, 47))) {
    const RR = MM.REGIONS[S.region[k]], nn = vn(x / 3.5, y / 3.5, 48) + d / F * 0.45, sr = RR.flats || RR.ground.shore;
    put(S, k, nn < 0.5 ? sr[Math.min(3, sr.length - 1)] : nn < 0.78 ? sr[Math.min(2, sr.length - 1)] : seaCol(W, x, y, 1, ax, ay, S.region[k]));
    return;
  }
  // a river's mouth: the fan of shallows, the river's colour carried out, sand lobes either side of the channel
  let fan = 0, lobe = -9, lobeM = null;
  const ck = COAST_BY_K[S.ck[k]], hard = ck && (ck.k === COAST.cliff.k || ck.k === COAST.fjord.k);
  for (const m of W.mouths) {
    const dx = x - m.x, dy = y - m.y; if (Math.abs(dx) > 34 || Math.abs(dy) > 34) continue;
    const fw = dx * m.fx + dy * m.fy, dm = Math.hypot(dx, dy), fr = (m.hw * 1.3 + 3 + Math.max(0, fw) * 0.35) * (0.7 + 0.6 * vn(x / 3, y / 3, 49));
    if (fw > -m.hw - 2 && dm < fr) { const v = 1 - dm / fr; if (v > fan) fan = v; }
    if (mid && !hard && m.hw >= 1.5) {
      const lt = -dx * m.fy + dy * m.fx;
      for (const s of [-1, 1]) {
        const f0 = m.hw * 0.6 + 1.5, l0 = s * (m.hw * 1.45 + 1.3), ra = m.hw * 1.1 + 2.6, rb = m.hw * 0.5 + 1.1;
        const uu = (fw - f0) / ra, vv = (lt - l0 - s * (fw - f0) * 0.3) / rb;
        const e = 1 - Math.hypot(uu, vv) + (vn(x / 2.2, y / 2.2, 631 + s) - 0.5) * 0.45;
        if (e > lobe) { lobe = e; lobeM = m; }
      }
    }
  }
  if (lobe > 0) {
    const rr = rampsOf(S.region[k]), ep = lobe * 3 * px;
    put(S, k, ep < 1 ? rr.wetc : pick4(rr.bar, 0.5 + (vn(x / 6, y / 6, 633) - 0.5) * 0.3, ax, ay)); S.kind[k] = WK.LAND; S.wtag[k] = 3; return;
  }
  if (lobe > -0.3) { put(S, k, seaCol(W, x, y, 1, ax, ay, S.region[k])); return; }
  if (fan > 0 && bay(ax, ay) < (fan - 0.45) * 1.4) { put(S, k, MM.REGIONS[S.region[k]].river[1]); return; }
  const foam = !fan && U > 0.3 && d < eps * 1.05 && vn(x / 2.2, y / 2.2, 49) < U * (mid ? 1.15 : 0.6);
  let band = foam ? 0 : 1 + bandOfV(dd, [2.6, 7, 17], 0.6 / px / sk, ax, ay);
  if (fan > 0) band = Math.max(1, Math.min(band, fan > 0.55 ? 1 : 2));
  put(S, k, seaCol(W, x, y, band, ax, ay, S.region[k]));
}

// ------------------------------------------------------------------ the banks layer
// the one-pixel tinted line on land along every water (lighter on soft shores, bars, reed isles), the lakes' reed and
// beach arcs on the shore, and a 1-px wet edge inside the line on the banks that face away from the sun
function bankLayer(S, W) {
  const X = ensure(W);
  const { gw, gh, px, sun } = S, n = gw * gh, tag = S.wtag || new Uint8Array(n), mark = new Uint8Array(n);
  const soft = (kk) => (S.kind[kk] === WK.SEA && (S.ck[kk] === COAST.flats.k || S.ck[kk] === COAST.marsh.k));
  const Lx = sun.dir[0], Ly = sun.dir[1], mid = px >= 2, fine = px >= 3;
  for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
    const k = j * gw + i; if (S.kind[k] !== WK.LAND) continue;
    const k1 = S.kind[k - 1], k2 = S.kind[k + 1], k3 = S.kind[k - gw], k4 = S.kind[k + gw];
    if (!(k1 | k2 | k3 | k4)) continue;
    let any = true, hard = false;
    if ((k1 && !soft(k - 1)) || (k2 && !soft(k + 1)) || (k3 && !soft(k - gw)) || (k4 && !soft(k + gw))) hard = true;
    const C = COAST_BY_K[S.ck[k]];
    if (any) mark[k] = hard && !(C && C.face > 0 && S.shore[k] < C.face + 1) && tag[k] !== 1 && tag[k] !== 3 ? 1 : 2;
  }
  // the inland shores: lakes' arcs, the wet edge on the shaded banks (world geometry, so seam-safe)
  if (mid) for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i; if (S.kind[k] !== WK.LAND || !S.land[k] || tag[k]) continue;
    const x = S.xs(i), y = S.ys(j);
    if (!(S.dw[k] < 3.2) && !(maskAt(X, x, y) & 1)) continue;
    const ax = S.AX + i - 1, ay = S.AY + j - 1, rr = rampsOf(S.region[k]);
    let e = 99, bx = 0, by = 0;
    const dl = S.dw[k] < 3.2 ? lakeNear(W, x, y, 3) : 99;
    if (LK.m && dl >= 0 && dl < 3) {
      const m = LK.m; e = dl; bx = (x - m.x) / m.rx; by = (y - m.y) / m.ry; const l = Math.hypot(bx, by) || 1; bx /= l; by /= l;
      if (dl < 1.25 + (vn(x / 2.5, y / 2.5, 645) - 0.5) * 0.7) {
        const sk = shoreKind(W, m, x, y, rr);
        if (sk === "reed") put(S, k, fine ? reedCol(rr, ax, ay, bx * Lx + by * Ly) : rr.reed[2]);
        else if (sk === "beach") put(S, k, pick4(rr.bar, 0.6 + (bx * Lx + by * Ly) * 0.3, ax, ay));
        else if (S.lshore[k]) put(S, k, pick4(rr.wetG, 0.45 + (bx * Lx + by * Ly) * 0.25, ax, ay));
      }
    }
    const q = S.dw[k] < 1.8 ? rivBest(W, x, y, px) : null;
    if (q && q.d - q.hv < e) { e = q.d - q.hv; const s = Math.sign(q.lat) || 1; bx = -q.s.fy * s; by = q.s.fx * s; }
    const c = chanAt(X, x, y, 1.2);
    if (c && c.d - c.hv < e) { e = c.d - c.hv; const s = Math.sign(c.lat) || 1; bx = -c.fy * s; by = c.fx * s; }
    // the wet edge: the second px from the water on a bank lying away from the sun (south and east at noon)
    if (e >= 0 && e * px < 2.15 && e * px >= 0.9 && bx * Lx + by * Ly < -0.25) put(S, k, mix(get(S, k), rr.wetc, 0.55));
  }
  for (let k = 0; k < n; k++) if (mark[k]) put(S, k, tint(get(S, k), mark[k] === 1 ? 0.42 : 0.25, rampsOf(S.region[k]).ink));
}
export { waterLayer, bankLayer };

// ------------------------------------------------------------------ falls and cascades (owner notes 3, r2; 2026-12-14)
// Read from the WORLD's bed, not invented: build() walks every river's painted centre line and finds each DROP (the bed
// falling >= FALL_MIN within FALL_SPAN units). world.js lays each drop as a ramp; this layer gathers that same drop into
// steps (no height is added: every step's top and foot are the bed's own heights at the drop's two ends, and the change
// fades out across the banks), so the projection draws a FACE the camera sees on any drop whose flow heads south:
//   the main fall (the biggest, the Kingsgate gap): a tall tier and a short ledge, a bowed lip, white water streaked down
//     the face with a rock rib (two strands), a compact plunge pool on the low side, wet rock at its foot, gorge cheeks in
//     the Rimewater's rock
//   a cascade (another south-facing drop): 3 low white steps the river's width
//   rapids (a drop heading across the screen, or a small river): foam dashes only, heights untouched
// The water above a fall stays calm; the rapids come after it. Seam-safe: everything from world values.
const FALL_MIN = 3, FALL_SPAN = 20;
function genFalls(W, X) {
  const out = [];
  (W.rivers || []).forEach((r, ri) => {
    const L = r.line || r.pts; if (!L || L.length < 2) return;
    const P = [];                                        // the line every 1 unit
    for (let i = 0; i + 1 < L.length; i++) {
      const [ax, ay] = L[i], [bx, by] = L[i + 1], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l));
      for (let t = 0; t < n; t++) P.push([ax + (bx - ax) * t / n, ay + (by - ay) * t / n]);
    }
    P.push(L[L.length - 1]);
    const H = P.map(([x, y]) => W.heightAt(x, y));
    for (let i = 0; i + 4 < P.length;) {
      let bj = -1, bd = 0;
      for (let j = i + 4; j <= Math.min(P.length - 1, i + FALL_SPAN); j++) if (H[i] - H[j] > bd) { bd = H[i] - H[j]; bj = j; }
      if (bd < FALL_MIN) { i++; continue; }
      // the first point that falls FALL_MIN is the drop's edge, not its top: take the start in reach with the biggest drop
      for (let a0 = i + 1; a0 <= Math.min(P.length - 5, i + FALL_SPAN); a0++)
        for (let j = a0 + 4; j <= Math.min(P.length - 1, a0 + FALL_SPAN); j++) if (H[a0] - H[j] > bd + 0.05) { bd = H[a0] - H[j]; bj = j; i = a0; }
      let a = i; while (a + 1 < bj && H[a + 1] > H[i] - 0.05 * bd) a++;            // where the fall really starts
      let b = bj; while (b - 1 > a && H[b - 1] < H[bj] + 0.04 * bd) b--;               // and ends (the whole drop)
      const [ux, uy] = P[a], [fx, fy] = P[b], l = Math.hypot(fx - ux, fy - uy) || 1, dx = (fx - ux) / l, dy = (fy - uy) / l;
      const q = W.rivIx.near((ux + fx) / 2, (uy + fy) / 2, 8), hw = q ? q.s.hw : (r.w || 2) / 2;
      out.push({ ri, x: (ux + fx) / 2, y: (uy + fy) / 2, ux, uy, fx, fy, dx, dy, len: l, hU: H[a], hF: H[b], drop: H[a] - H[b], hw,
        kind: dy > 0.3 && hw >= 1.2 ? "cascade" : "rapids" });
      i = bj + 4;
    }
  });
  // the main fall: the biggest south-facing drop on a river that comes off the Rimewater (the Kingsgate gap)
  let best = null; for (const f of out) if (f.kind === "cascade" && W.regionAt(f.ux, f.uy) === 1 && (!best || f.drop > best.drop)) best = f;
  if (!best) for (const f of out) if (f.kind === "cascade" && (!best || f.drop > best.drop)) best = f;
  if (best) best.kind = "fall";
  X.falls = out;
}
export const falls = (W) => ensure(W).falls || [];
function fallLayer(S, W) {
  const X = ensure(W); if (!X.falls) return;
  const { gw, gh, px, sun } = S, a1 = 1 / px, mid = px >= 2;
  const x0 = S.xs(0), x1 = S.xs(gw - 1), y0 = S.ys(0), y1 = S.ys(gh - 1);
  const WHITE = [236, 244, 246], FOAM = [206, 232, 236], PALE = [170, 214, 220];
  const rock = MM.REGIONS[1].rock || DEF_FACE, wetR = R("#1e2226", "#2a3034", "#384046");
  const put = (k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
  for (const F of X.falls) {
    const R0 = F.len / 2 + F.hw + 14;
    if (x1 < F.x - R0 || x0 > F.x + R0 || y1 < F.y - R0 || y0 > F.y + R0) continue;
    const main = F.kind === "fall", casc = F.kind === "cascade", nx = -F.dy, ny = F.dx, hw = F.hw;
    const half = F.len / 2, rv = rampsOf(MM.RID ? MM.RID.crown : 0).river5;
    // the steps along s (+ upstream, 0 at the drop's middle): [s of the lip, height above it, height below it]
    const D = F.drop, steps = main ? [[0.8, F.hU, F.hF + 0.3 * D], [-0.8, F.hF + 0.3 * D, F.hF]]
      : casc ? [[half * 0.45, F.hU, F.hU - D / 3], [0, F.hU - D / 3, F.hU - 2 * D / 3], [-half * 0.45, F.hU - 2 * D / 3, F.hF]] : [];
    const stepH = (s) => { let h = F.hU; for (const [ls, , lo] of steps) if (s < ls) h = lo; return h; };
    const lipW = main ? Math.max(3, hw * 1.05) : hw;                         // half the lip's width
    const fpx = F.x - F.dx * (0.8 + 0.4), fpy = F.y - F.dy * 0.0;            // (unused y kept for clarity)
    const footX = F.x + F.dx * 1.2, footY = F.y + F.dy * 1.2;                // the foot of the main fall (below the ledge)
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i, x = S.xs(i), y = S.ys(j), ddx = x - F.x, ddy = y - F.y;
      if (Math.abs(ddx) > R0 || Math.abs(ddy) > R0 || (!S.land[k] && S.kind[k] !== WK.RIVER)) continue;
      const s = -(ddx * F.dx + ddy * F.dy), l = ddx * nx + ddy * ny, al = Math.abs(l);
      if (Math.abs(s) > half + 9 || al > hw + 10) continue;
      const water = S.kind[k] === WK.RIVER, ax = S.AX + i - 1, ay = S.AY + j - 1;
      // ---- heights: the bed's ramp gathered into steps (the same top and foot), fading out across the banks
      if (steps.length && Math.abs(s) <= half) {
        const bed = F.hF + (F.hU - F.hF) * (s + half) / (2 * half), wl = sstep(hw + (main ? 8 : 4), hw + (main ? 3 : 1), al);
        S.h[k] += (stepH(s) - bed) * wl;
      }
      if (!mid) continue;
      // ---- the pool (main fall): a compact teardrop along the outflow, its round head at the foot
      if (main) {
        const pa = (x - footX) * F.dx + (y - footY) * F.dy, pb = -(x - footX) * F.dy + (y - footY) * F.dx;
        const prof = pa < -1.5 ? 0 : pa < 1.5 ? Math.sqrt(Math.max(0, 1 - ((pa - 1.5) / 3) ** 2)) : Math.max(0, 1 - (pa - 1.5) / 5.5);
        const inPool = s < -0.8 && Math.abs(pb) < (hw + 0.8) * prof, rf = Math.hypot(x - footX, y - footY);
        if (inPool) {
          const ang = Math.floor(Math.atan2(y - footY, x - footX) * 6), rcr = Math.hypot(x - F.x - F.dx * 0.6, y - F.y - F.dy * 0.6);   // the crescent hugs the face
          const arc = (r) => Math.abs(rf - r) < a1 * 0.6 && h2(ang, Math.round(r * 2), 937) < 0.6;
          put(k, rcr < 1.5 ? WHITE : arc(2.5) || arc(4) ? FOAM : rv[4]);
          S.kind[k] = WK.RIVER; S.noTree[k] = 1; S.h[k] = Math.min(S.h[k], F.hF); continue;
        }
        if (!water && s < 0 && rf < 4 && al < hw + 2.5) { put(k, wetR[(ddx * sun.dir[0] + ddy * sun.dir[1]) < 0 ? 2 : 1]); S.noTree[k] = 1; continue; }
      }
      // ---- the lips: the colour each column smears down its face
      let lipped = false;
      for (const [ls] of steps) {
        const bow = main && ls > 0 ? 1.6 * (1 - (Math.min(al, lipW) / lipW) ** 2) : 0;
        if (s >= ls && s < ls + (main ? 0.45 : 0.35) + bow && (water || al < lipW)) {
          if (!water && al > hw + 0.3) break;
          const n = h2(Math.floor(x * px / 3), Math.round(ls * 4), 911);
          put(k, main && Math.abs(l - 1) < a1 ? rock[2] : (water ? S.depth[k] < 2 * a1 : al > lipW - 2 * a1) ? PALE : n < 0.62 ? WHITE : FOAM);
          S.noTree[k] = 1; lipped = true; break;
        }
      }
      if (lipped) continue;
      // the main fall's ledge between its two tiers: churning white water, never the river's calm tone
      if (main && water && s >= steps[1][0] && s < steps[0][0]) {
        const n = h2(Math.floor(x * px / 3), 5, 911); put(k, S.depth[k] < 2 * a1 ? PALE : n < 0.5 ? WHITE : FOAM); S.noTree[k] = 1; continue;
      }
      // ---- the gorge cheeks (main fall): the Rimewater's rock either side of the drop, faces mid, tops lit, fading
      //      into the ground the world draws by an ordered dither
      if (main && !water && al >= hw && Math.abs(s) < 3.5) {
        // a ragged hard edge (no dither speckle): out to ~4-6 units past the water, narrowing away from the lip
        const reach = (4.5 + (vn(x / 2.2, y / 2.2, 943) - 0.5) * 3) * (1 - Math.abs(s) / 3.5);
        if (al - hw < reach) {
          const face = s >= 0 && s < 0.9 + 0.3 ? 1 : 0, b = vn(x / 1.7, y / 1.7, 941), crev = Math.abs(((al - hw) % 2.4) - 1.2) < a1 * 0.5;
          const fc = h2(Math.floor(x * px / 2), 3, 947);                     // the face in vertical 2-px ribs of three tones
          put(k, crev ? rock[0] : face ? rock[fc < 0.3 ? 1 : fc < 0.75 ? 2 : 3] : rock[b > 0.55 ? 4 : 3]); S.noTree[k] = 1;
        }
        continue;
      }
      // ---- rapids below a fall or cascade (and on a sideways drop): short 1-px foam dashes along the flow
      if (water && al < hw * 0.85 && s < (steps.length ? -0.8 : half) && s > -(half + (main ? 8 : 5))) {
        for (const ln of [-0.55, 0, 0.5]) {
          if (Math.abs(l / hw - ln) * hw >= a1 * 0.5) continue;
          const u = -s * px + ln * 9, seg = Math.floor(u / 9), len = 3 + Math.floor(h2(seg, Math.round(ln * 10) + F.ri * 7, 933) * 3);
          if (u - seg * 9 < len && h2(seg, Math.round(ln * 10) + F.ri * 7, 935) < 0.65) put(k, FOAM);
        }
      }
    }
  }
}
