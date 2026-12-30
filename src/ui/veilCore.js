// ============ THE CAMPAIGN MAP'S UNDISCOVERED LAND: THE SUMS ============
// Whose patch every spot is, how far it is from discovered land, the chart's tiles and a won patch's painting: pure sums on
// arrays, no page. mapVeil.js (which knows the campaign and draws) asks for them through veilWorker.js, on a thread of their
// own, so the map never stands still for them (2026-12-26: a tile took 20-80 ms of the main thread each time one came into view,
// and opening the map after a win froze it for most of a second); without workers the same code runs on the page, a piece at a time.
//   init(lands, stops)          lands: lands.png's first channel (760 x 715), stops: [{ id, pos, chapter }] in the march's order
//   rose(px)                    the compass rose in paint
//   tile(spec, px, c, r)        one 512-px tile at `px` art px a unit: its pixels (Uint32Array), or null where all is discovered
//   *soak(spec0, spec1, n, px)  the picture of patch n being painted in, in slices; returns { none } or the job mapVeil.js plays
// A `spec` says what is discovered: { key, won: [bool a stop], ahead: [bool a stop] }.
import { ROAD_LINES } from "./mapRoads.js";
import painter from "./mapChart.js";

export const W = 760, H = 715, U = 2, MW = 1520, MH = 1430, TS = 512;   // the grid: 1 cell = 2 map units; the tiles' size
export const PAINT_MS = 2800, DRY = 1000, BLOCK = 64;
// The Citadel stands clear from the first day (owner, 2026-12-21: "that is where the game will start in the story"): an oval
// round the King's city [x, y, rx, ry].
const CLEAR = [755, 706, 122, 104];
// The volcano isle and its skerries stay on the old chart whatever is won (owner, 2026-12-21: "leave volcano undiscovered for
// now"): the sheet's upper left corner, for the zone still to come.
const UNKNOWN = (x, y) => { const X = Math.max(0, x - 400) / 92, Y = Math.max(0, y - 228) / 88; return X * X + Y * Y < 1; };
const AHEAD = 46, ROAD = 15;   // the clearing round the next stop, and half the width opened along the road to it
const wob = (x, y) => [x + 11 * Math.sin(y / 23 + 1) + 6 * Math.sin((x + y) / 13), y + 10 * Math.sin(x / 27) + 6 * Math.sin((x - y) / 15 + 2)];
const CHAPS = ["iron", "rime", "hollow", "greenwood"];
const NOBODY = 255;
let STOPS = [], IDX = new Map(), LANDS = null, land = null;
export function init(lands, stops) { LANDS = lands; STOPS = stops; IDX = new Map(stops.map((l, i) => [l.id, i])); land = landOf(lands); OWN = null; FIELDS.clear(); }
let OWN = null;   // { own: whose patch each cell is, coast }
function patches() {
  if (OWN) return OWN;
  const px = LANDS;
  const seeds = [];
  STOPS.forEach((lv, i) => seeds.push([lv.pos[0], lv.pos[1], i]));
  for (const r of ROAD_LINES) {   // half of each road belongs to the stop at its end
    const a = IDX.get(r.from), b = IDX.get(r.to), n = r.pts.length;
    if (r.boat || a == null || b == null) continue;
    r.pts.forEach(([x, y], k) => seeds.push([x, y, k < n * 0.35 ? a : b]));
  }
  // the nearest seed to each cell, its own chapter's before any other's. Only the seeds that can win are measured: in a block of
  // 12 cells, then of 4, a seed further from the middle than its chapter's nearest there by twice the furthest any cell of the
  // block can lie from that middle (once bent by `wob`, which stretches a step at most 2.4 times) can't be the nearest anywhere in it
  const n = seeds.length, SX = Float64Array.from(seeds, (q) => q[0]), SY = Float64Array.from(seeds, (q) => q[1]), SI = Uint8Array.from(seeds, (q) => q[2]), SC = Uint8Array.from(seeds, (q) => CHAPS.indexOf(STOPS[q[2]].chapter));
  const own = new Uint8Array(W * H), dist = new Float64Array(n), best = new Float64Array(4), all = Uint16Array.from(SX, (_, k) => k), big = new Uint16Array(n), small = new Uint16Array(n);
  const sift = (from, m, to, bx, by, size) => {   // the seeds of `from` that can win in the block, in the order they came
    const half = ((size - 1) * U) / 2, [cx, cy] = wob(bx * U + half, by * U + half), slack = 2 * 2.4 * Math.SQRT2 * half + 1; let c = 0;
    best.fill(1e9);
    for (let k = 0; k < m; k++) { const s = from[k], v = dist[k] = Math.hypot(SX[s] - cx, SY[s] - cy); if (v < best[SC[s]]) best[SC[s]] = v; }
    for (let k = 0; k < m; k++) if (dist[k] < best[SC[from[k]]] + slack) to[c++] = from[k];
    return c;
  };
  for (let by = 0; by < H; by += 12) for (let bx = 0; bx < W; bx += 12) {
    const m = sift(all, n, big, bx, by, 12);
    for (let sy = by; sy < Math.min(H, by + 12); sy += 4) for (let sx = bx; sx < Math.min(W, bx + 12); sx += 4) {
      const l = sift(big, m, small, sx, sy, 4);
      for (let y = sy; y < Math.min(H, sy + 4); y++) for (let x = sx; x < Math.min(W, sx + 4); x++) {
        const c = px[y * W + x] - 2, [X, Y] = wob(x * U, y * U), home = c >= 0 && c < 4;
        let o = 0, d = 1e12;
        for (let k = 0; k < l; k++) { const s = small[k]; let v = (SX[s] - X) ** 2 + (SY[s] - Y) ** 2; if (home && SC[s] !== c) v += 1e8; if (v < d) { d = v; o = SI[s]; } }
        own[y * W + x] = UNKNOWN(X, Y) && c !== 1 && c !== 3 ? NOBODY : o;
      }
    }
  }
  // the coast: + inland, - out at sea (units)
  return (OWN = { own, coast: signed(px, (v) => v === 0) });
}
// a two-pass distance to every 0 in `a`, 2 units a step
function spread(a) {
  const D = 2, G = 2.83;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let v = a[i]; if (x && a[i - 1] + D < v) v = a[i - 1] + D; if (y) { if (a[i - W] + D < v) v = a[i - W] + D; if (x && a[i - W - 1] + G < v) v = a[i - W - 1] + G; if (x < W - 1 && a[i - W + 1] + G < v) v = a[i - W + 1] + G; } a[i] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let v = a[i]; if (x < W - 1 && a[i + 1] + D < v) v = a[i + 1] + D; if (y < H - 1) { if (a[i + W] + D < v) v = a[i + W] + D; if (x && a[i + W - 1] + G < v) v = a[i + W - 1] + G; if (x < W - 1 && a[i + W + 1] + G < v) v = a[i + W + 1] + G; } a[i] = v; }
  return a;
}
// the signed distance to the edge of the cells `out` picks: + outside them, - inside (0 = the edge)
function signed(cells, out) {
  const p = new Float32Array(W * H), q = new Float32Array(W * H);
  for (let i = 0; i < p.length; i++) { if (out(cells[i])) q[i] = 1e6; else p[i] = 1e6; }
  spread(p); spread(q);
  for (let i = 0; i < p.length; i++) p[i] = p[i] ? p[i] - 1 : 1 - q[i];
  return p;   // + on the cells `out` does not pick
}
const sampler = (a) => (x, y) => {
  const X = Math.max(0, Math.min(W - 1.001, x / U)), Y = Math.max(0, Math.min(H - 1.001, y / U)), i = X | 0, j = Y | 0, u = X - i, v = Y - j, k = j * W + i;
  return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + W] * (1 - u) + a[k + W + 1] * u) * v;
};

// what is discovered
const FIELDS = new Map();
function fieldFor({ key, won, ahead }) {
  const held = FIELDS.get(key); if (held) return held;
  const { own } = patches(), seen = new Uint8Array(W * H);
  for (let i = 0; i < seen.length; i++) seen[i] = own[i] !== NOBODY && won[own[i]] ? 1 : 0;
  const disc = (cx, cy, rx, ry, ragged = 1) => {
    for (let y = Math.max(0, ((cy - ry - 18) / U) | 0); y < Math.min(H, (cy + ry + 18) / U); y++) for (let x = Math.max(0, ((cx - rx - 18) / U) | 0); x < Math.min(W, (cx + rx + 18) / U); x++) {
      const [X, Y] = ragged ? wob(x * U, y * U) : [x * U, y * U], [ox, oy] = ragged ? wob(cx, cy) : [cx, cy];
      if (((X - ox) / rx) ** 2 + ((Y - oy) / ry) ** 2 < 1) seen[y * W + x] = 1;
    }
  };
  disc(...CLEAR, 0);
  STOPS.forEach((l, i) => {
    if (!ahead[i]) return;
    disc(l.pos[0], l.pos[1], AHEAD, AHEAD * 0.86);
    const leg = ROAD_LINES.find((r) => r.to === l.id);
    if (leg && won[IDX.get(leg.from)]) leg.pts.forEach(([x, y]) => disc(x, y, ROAD, ROAD, 0));
  });
  while (FIELDS.size > 1) FIELDS.delete(FIELDS.keys().next().value);
  const f = { key, a: signed(seen, (v) => v === 1) };
  FIELDS.set(key, f);
  return f;
}

const landOf = (px) => (x, y) => ["iron", "rime", "hollow", "greenwood"][px[Math.max(0, Math.min(H - 1, y >> 1)) * W + Math.max(0, Math.min(W - 1, x >> 1))] - 2] || "";
export const reach = painter.reach;
// the slow sums that never change, done ahead
export function warm() { patches(); painter.warm?.(sampler(OWN.coast), land); }
export function drop() { while (FIELDS.size > 1) FIELDS.delete(FIELDS.keys().next().value); painter.drop?.(); }   // (the newest field stays: 2 MB, and the map opens again at once)
export const rose = (px) => painter.rose(px);   // the compass rose in paint, which stands on the finished map

// ---- a tile ----
export function tile(spec, px, c, r) {
  const f = fieldFor(spec), side = TS / px, x0 = c * side, y0 = r * side;
  let any = false;
  for (let y = Math.max(0, y0 / U | 0); !any && y <= Math.min(H - 1, (y0 + side) / U); y++) for (let x = Math.max(0, x0 / U | 0); x <= Math.min(W - 1, (x0 + side) / U); x++) if (f.a[y * W + x] > -(painter.reach || 0) - 2) { any = true; break; }
  if (!any) return null;
  return new Uint32Array(painter.picture({ x0, y0, px, S: TS, F: sampler(f.a), coast: sampler(OWN.coast), land }).data.buffer);
}

// ---- a won patch, painted in ----
// (owner, 2026-12-22: "more like droplets that spread out you know rather than brush strokes. I don't want to actually see
// droplets"): colour soaks outward through the paper, as on a wet sheet. It wells up at the won flag, then at a few places
// further along the march, each spreading fast and slowing as it goes, with a soft lobed front; they run together before any
// reads as a blot of its own. A spot is first damp with the chapter's pigment, then the chart fades off it slowly. One picture
// of the patch, anchored to the land: SOAK[o] = the moment (ms) the wet reaches pixel o; a frame only touches the 64-px
// blocks where something is changing.
const LATT = new Float32Array(4096); for (let i = 0; i < 4096; i++) { let h = Math.imul(i + 11, 0x5bd1e995); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d); LATT[i] = ((h ^ (h >>> 13)) >>> 0) / 2147483648 - 1; }
const noise = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y); let u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const p = (i, j) => LATT[((j & 63) << 6) | (i & 63)], a = p(ix, iy), b = p(ix + 1, iy), c = p(ix, iy + 1), d = p(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export function* soak(spec0, spec1, n, want) {
  patches(); yield; const fo = fieldFor(spec0); yield; const fn = fieldFor(spec1); yield;
  const coast = sampler(OWN.coast);
  // where the two maps differ
  let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
  const diff = (i) => fo.a[i] - fn.a[i] > 0.5 && fn.a[i] < 34 && fo.a[i] > -28;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (diff(y * W + x)) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  if (bx1 <= bx0) return { none: true };
  const ux0 = Math.floor((bx0 * U) / 4) * 4 - 4, uy0 = Math.floor((by0 * U) / 4) * 4 - 4, uw = Math.ceil((bx1 * U - ux0) / 4) * 4 + 8, uh = Math.ceil((by1 * U - uy0) / 4) * 4 + 8;
  const px = want === 4 && uw * uh * 16 > 1.9e6 ? 2 : want, RW = uw * px, RH = uh * px, side = TS / px;
  // the painter's picture of the whole patch, before and after: tile by tile, both at once (a tile's chart is most of the work,
  // and a big patch has more tiles than the painter keeps)
  const old = new Uint32Array(RW * RH), now = new Uint32Array(RW * RH), shots = [[old, sampler(fo.a)], [now, sampler(fn.a)]];
  {
    for (let r = Math.max(0, Math.floor(uy0 / side)); r * side < Math.min(MH, uy0 + uh); r++) for (let c = Math.max(0, Math.floor(ux0 / side)); c * side < Math.min(MW, ux0 + uw); c++) {
      const dx = (c * side - ux0) * px, dy = (r * side - uy0) * px;
      for (const [out, F] of shots) {
        const src = new Uint32Array(painter.picture({ x0: c * side, y0: r * side, px, S: TS, F, coast, land }).data.buffer);
        for (let y = Math.max(0, -dy); y < Math.min(TS, RH - dy); y++) { const x0 = Math.max(0, -dx), x1 = Math.min(TS, RW - dx); if (x1 > x0) out.set(src.subarray(y * TS + x0, y * TS + x1), (y + dy) * RW + x0 + dx); }
        yield;
      }
    }
  }
  // where it wells up: the won flag, the next stop, then whatever is furthest from those, well inside the patch
  const A = STOPS[n].pos, B = STOPS[n + 1]?.pos, F1 = sampler(fn.a), cells = [];
  for (let y = by0; y <= by1; y += 3) for (let x = bx0; x <= bx1; x += 3) { const i = y * W + x; if (diff(i) && fn.a[i] < 4) cells.push([x * U, y * U, fn.a[i]]); }
  const wells = [[A[0], A[1]]], far = (x, y) => Math.min(...wells.map((q) => Math.hypot(q[0] - x, q[1] - y)));
  if (B && B[0] > ux0 && B[0] < ux0 + uw && B[1] > uy0 && B[1] < uy0 + uh) wells.push([B[0], B[1]]);
  while (wells.length < 9) { let m = 46, at = null; for (const [x, y, d] of cells) { if (d > -9) continue; const v = far(x, y); if (v > m) { m = v; at = [x, y]; } } if (!at) break; wells.push(at); }
  yield;
  // when it gets there, on the 2-unit grid: each front slows as it widens and is bent by the paper's grain; the fronts melt together
  const span = Math.max(60, ...wells.map((q) => Math.hypot(q[0] - A[0], q[1] - A[1])));
  wells.forEach((q, k) => { q[2] = k ? 0.12 + 0.62 * (Math.hypot(q[0] - A[0], q[1] - A[1]) / span) + 0.05 * noise(k * 7.3 + n, 3.1) : 0; });
  const gw = (uw >> 1) + 2, gh = (uh >> 1) + 2, T = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) { if (y % 24 === 0) yield; for (let x = 0; x < gw; x++) {
    const X = ux0 + x * 2, Y = uy0 + y * 2, wx = X + 15 * noise(X / 31, Y / 31 + 5) + 6 * noise(X / 12 + 20, Y / 12), wy = Y + 15 * noise(X / 31 + 40, Y / 31) + 6 * noise(X / 12, Y / 12 + 33);
    let sum = 0; for (const q of wells) { const d = Math.hypot(wx - q[0], wy - q[1]) / 74; sum += Math.exp(-(q[2] + Math.pow(d, 1.35)) * 11); }
    T[y * gw + x] = -Math.log(sum + 1e-30) / 11;
  } }
  const when = (X, Y) => { const x = (X - ux0) / 2, y = (Y - uy0) / 2, i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * gw + i; return (T[k] * (1 - u) + T[k + 1] * u) * (1 - v) + (T[k + gw] * (1 - u) + T[k + gw + 1] * u) * v; };
  // paced by how much paper is wet: it starts moving at once and never rushes or stalls (mostly the share of the patch
  // reached before this spot, a little the plain distance)
  const all = cells.map(([x, y]) => when(x, y)).sort((p, q) => p - q), lo = all[0] || 0, hi = Math.max(lo + 0.1, all[all.length - 1] || 0), PACE = new Float32Array(66);
  for (let i = 0, k = 0; i < 66; i++) { const v = lo + ((hi - lo) * i) / 64; while (k < all.length && all[k] <= v) k++; PACE[i] = 0.68 * (k / (all.length || 1)) + (0.32 * Math.min(64, i)) / 64; }
  const pace = (v) => { const q = Math.max(0, Math.min(64, ((v - lo) / (hi - lo)) * 64)), i = q | 0; return PACE[i] + (PACE[i + 1] - PACE[i]) * (q - i); };
  const ms = PAINT_MS - DRY - 200, SOAK = new Uint16Array(RW * RH), wet = new Uint8Array(RW * RH), g = px === 4 ? 2 : 1;
  for (let y = 0; y < RH; y += g) { if (y % 32 === 0) yield; for (let x = 0; x < RW; x += g) {
    const o = y * RW + x; if (old[o] === now[o] && (g === 1 || old[o + RW + 1] === now[o + RW + 1])) continue;
    const X = ux0 + (x + g / 2) / px, Y = uy0 + (y + g / 2) / px;
    let t = pace(when(X, Y)) * ms + 70 * noise(X / 5.5, Y / 5.5 + 60) + 34 * noise(X / 2.3 + 9, Y / 2.3);   // the fibres
    const f = F1(X, Y); if (f > -9) t += Math.min(200, (f + 9) * 9);   // the patch's own edge last
    const v = Math.max(1, Math.min(PAINT_MS - DRY, t)), sea = coast(X, Y) < 0 ? 1 : 0;
    for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { SOAK[o + j * RW + i] = v; wet[o + j * RW + i] = sea; }
  } }
  yield;
  const blocks = [];
  for (let y = 0; y < RH; y += BLOCK) for (let x = 0; x < RW; x += BLOCK) { let lo = 1e9, hi = -1; for (let j = y; j < Math.min(RH, y + BLOCK); j++) for (let i = x; i < Math.min(RW, x + BLOCK); i++) { const v = SOAK[j * RW + i]; if (v) { if (v < lo) lo = v; if (v > hi) hi = v; } } if (hi > 0) blocks.push([x, y, lo, hi]); }
  return { px, x0: ux0, y0: uy0, uw, uh, RW, RH, old, now, SOAK, wet, blocks };
}
