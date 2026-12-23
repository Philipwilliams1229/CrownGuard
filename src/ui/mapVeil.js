// ============ THE CAMPAIGN MAP'S UNDISCOVERED LAND ============
// Every level owns a patch of the continent (the country nearest its stop and its road, inside its own chapter's land; the
// sea goes with the nearest coast). Winning the level clears its patch; the next stop on the march gets a small clearing of
// its own with the road to it, so there is always somewhere to go (owner, 2026-12-21: "the first mission would clear that
// area, and then as the player advances to the next level, the clouds ( or whatever) clear from the map").
// This file knows WHAT is hidden: `F(x, y)` = how far a spot is from discovered land in map units (+ hidden, - discovered).
// HOW it looks is a painter ({ name, reach, blank, warm, drop, paint(ctx, env) }: mapChart.js), painted once into 512-px tiles (header of `env` below).
import { LEVELS as ALL_LEVELS, isUnlocked } from "../data/campaign.js";
import { ROAD_LINES } from "./mapRoads.js";
import { release } from "../render/release.js";

const W = 760, H = 715, U = 2, MW = 1520, MH = 1430;   // the grid: 1 cell = 2 map units
const STOPS = ALL_LEVELS.filter((l) => l.pos), IDX = new Map(STOPS.map((l, i) => [l.id, i]));
// The Citadel stands clear from the first day (owner, 2026-12-21: "that is where the game will start in the story"): an oval
// round the King's city [x, y, rx, ry], and its stop always shown.
export const CITADEL = "ir5";
const CLEAR = [755, 706, 122, 104];
// The volcano isle and its skerries stay on the old chart whatever is won (owner, 2026-12-21: "leave volcano undiscovered for
// now"): the sheet's upper left corner, for the zone still to come.
const UNKNOWN = (x, y) => { const X = Math.max(0, x - 400) / 92, Y = Math.max(0, y - 228) / 88; return X * X + Y * Y < 1; };
const AHEAD = 46, ROAD = 15;   // the clearing round the next stop, and half the width opened along the road to it
// a stop shows once the march has reached it (won, or next to fight); the Citadel always
export const inSight = (lv, progress) => lv.id === CITADEL || isUnlocked(lv.id, progress);

const wob = (x, y) => [x + 11 * Math.sin(y / 23 + 1) + 6 * Math.sin((x + y) / 13), y + 10 * Math.sin(x / 27) + 6 * Math.sin((x - y) / 15 + 2)];
const CHAPS = ["iron", "rime", "hollow", "greenwood"];
const NOBODY = 255;
let OWN = null;   // { own: whose patch each cell is, coast }
function patches(px) {
  if (OWN) return OWN;
  const seeds = [];
  STOPS.forEach((lv, i) => seeds.push([lv.pos[0], lv.pos[1], i]));
  for (const r of ROAD_LINES) {   // half of each road belongs to the stop at its end
    const a = IDX.get(r.from), b = IDX.get(r.to), n = r.pts.length;
    if (r.boat || a == null || b == null) continue;
    r.pts.forEach(([x, y], k) => seeds.push([x, y, k < n * 0.35 ? a : b]));
  }
  const chap = (i) => CHAPS.indexOf(STOPS[i].chapter.id);
  const own = new Uint8Array(W * H), B = 12;
  for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) {
    // the seeds that can matter in this block, chapter by chapter
    const cx = (bx + B / 2) * U, cy = (by + B / 2) * U, best = [1e9, 1e9, 1e9, 1e9], d = seeds.map(([x, y, i]) => { const v = Math.hypot(x - cx, y - cy), c = chap(i); if (v < best[c]) best[c] = v; return v; });
    const near = seeds.filter(([, , i], k) => d[k] < best[chap(i)] + 80);
    for (let y = by; y < Math.min(H, by + B); y++) for (let x = bx; x < Math.min(W, bx + B); x++) {
      const c = px[y * W + x] - 2, [X, Y] = wob(x * U, y * U);
      let m = 1e12, o = 0;
      for (const [sx, sy, i] of near) { let v = (sx - X) ** 2 + (sy - Y) ** 2; if (c >= 0 && c < 4 && chap(i) !== c) v += 1e8; if (v < m) { m = v; o = i; } }
      own[y * W + x] = UNKNOWN(X, Y) && c !== 1 && c !== 3 ? NOBODY : o;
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

// what is discovered. `before` = a level's index: the map as it was just before that level was won
const FIELDS = new Map();
function fieldFor(px, progress, before = -1) {
  const won = STOPS.map((l, i) => i !== before && !!progress.cleared[l.id]), ahead = STOPS.map((l, i) => i === before || (!won[i] && (before < 0 || i !== before + 1) && isUnlocked(l.id, progress)));
  const key = won.map((w, i) => (w ? 1 : ahead[i] ? 2 : 0)).join("");
  const held = FIELDS.get(key); if (held) return held;
  const { own } = patches(px), seen = new Uint8Array(W * H);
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

// ---- a won patch, painted in ----
// (owner, 2026-12-22: "more like droplets that spread out you know rather than brush strokes. I don't want to actually see
// droplets"): colour soaks outward through the paper, as on a wet sheet. It wells up at the won flag, then at a few places
// further along the march, each spreading fast and slowing as it goes, with a soft lobed front; they run together before any
// reads as a blot of its own. A spot is first damp with the chapter's pigment, then the chart fades off it slowly. One picture
// of the patch, anchored to the land: SOAK[o] = the moment (ms) the wet reaches pixel o; a frame only touches the 64-px
// blocks where something is changing.
export const PAINT_MS = 2800;
const DRY = 1000, BLOCK = 64;
let JOB = null;
const LATT = new Float32Array(4096); for (let i = 0; i < 4096; i++) { let h = Math.imul(i + 11, 0x5bd1e995); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d); LATT[i] = ((h ^ (h >>> 13)) >>> 0) / 2147483648 - 1; }
const noise = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y); let u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const p = (i, j) => LATT[((j & 63) << 6) | (i & 63)], a = p(ix, iy), b = p(ix + 1, iy), c = p(ix, iy + 1), d = p(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
// It takes a few hundred ms to work out, so it is made in slices ahead of time, while the victory card is up (readyPatch);
// the map finishes whatever is left when it opens.
let MAKING = null;   // { id, it }
function jobFor(id, grid, progress, painter, want) {
  if (JOB?.id === id) return JOB;
  if (MAKING?.id !== id) MAKING = { id, it: makeJob(id, grid, progress, painter, want) };
  while (!MAKING.it.next().done);
  MAKING = null;
  return JOB;
}
let READY = 0;
const dropJob = () => { clearTimeout(READY); MAKING = null; if (JOB?.cv) release(JOB.cv); JOB = null; };
export function readyPatch(id, grid, progress, painter, px) {
  dropJob();
  const mine = MAKING = { id, it: makeJob(id, grid, progress, painter, px) };
  const slice = () => {
    if (MAKING !== mine) return;   // the map opened first and finished it
    const t0 = performance.now(); let done = false;
    while (!done && performance.now() - t0 < 6) done = mine.it.next().done;
    if (done) MAKING = null;
    READY = done ? setTimeout(() => { dropJob(); FIELDS.clear(); painter.drop?.(); }, 90000) : setTimeout(slice, 20);   // (nobody came: the memory goes back)
  };
  READY = setTimeout(slice, 900);   // (after the stars have begun to land)
}
function* makeJob(id, grid, progress, painter, want) {
  const n = IDX.get(id); patches(grid); yield; const fo = fieldFor(grid, progress, n); yield; const fn = fieldFor(grid, progress); yield;
  const coast = sampler(OWN.coast), land = landOf(grid);
  // where the two maps differ
  let bx0 = W, by0 = H, bx1 = 0, by1 = 0;
  const diff = (i) => fo.a[i] - fn.a[i] > 0.5 && fn.a[i] < 34 && fo.a[i] > -28;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (diff(y * W + x)) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  if (bx1 <= bx0) return (JOB = { id, none: true });
  const ux0 = Math.floor((bx0 * U) / 4) * 4 - 4, uy0 = Math.floor((by0 * U) / 4) * 4 - 4, uw = Math.ceil((bx1 * U - ux0) / 4) * 4 + 8, uh = Math.ceil((by1 * U - uy0) / 4) * 4 + 8;
  const px = want === 4 && uw * uh * 16 > 1.9e6 ? 2 : want, RW = uw * px, RH = uh * px, side = TS / px;
  const shot = function* (f) {   // the painter's picture of this field over the whole patch
    const out = new Uint32Array(RW * RH), F = sampler(f.a);
    for (let r = Math.max(0, Math.floor(uy0 / side)); r * side < Math.min(MH, uy0 + uh); r++) for (let c = Math.max(0, Math.floor(ux0 / side)); c * side < Math.min(MW, ux0 + uw); c++) {
      const src = new Uint32Array(painter.picture({ x0: c * side, y0: r * side, px, S: TS, F, coast, land }).data.buffer), dx = (c * side - ux0) * px, dy = (r * side - uy0) * px;
      for (let y = Math.max(0, -dy); y < Math.min(TS, RH - dy); y++) { const x0 = Math.max(0, -dx), x1 = Math.min(TS, RW - dx); if (x1 > x0) out.set(src.subarray(y * TS + x0, y * TS + x1), (y + dy) * RW + x0 + dx); }
      yield;
    }
    return out;
  };
  const old = yield* shot(fo), now = yield* shot(fn);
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
  const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH;
  const c = cv.getContext("2d"), im = c.createImageData(RW, RH), out = new Uint32Array(im.data.buffer);
  for (let i = 0; i < out.length; i++) out[i] = SOAK[i] ? old[i] : now[i];
  c.putImageData(im, 0, 0);
  return (JOB = { id, px, x0: ux0, y0: uy0, uw, uh, RW, RH, old, now, SOAK, wet, damp: DAMP[STOPS[n].chapter.id] || DAMP.greenwood, blocks, cv, c, im, out, was: 0 });
}
// a spot's life by its age: how far the chart has gone (0..256), and how much pigment sits in the wet (0..256)
const DAMP = { greenwood: [104, 136, 78], rime: [134, 164, 190], hollow: [112, 108, 122], iron: [140, 124, 88] }, DAMPSEA = [92, 152, 178];
const GONE = new Uint16Array(DRY + 1), TINT = new Uint16Array(DRY + 1);
for (let i = 0; i <= DRY; i++) { const k = i / DRY, e = k * k * (3 - 2 * k); GONE[i] = Math.round(e * 16) * 16; TINT[i] = Math.round(Math.min(1, k / 0.14) * (1 - 0.75 * k) * 10) * 13; }
const JIT = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v * 5 - 38);   // (the steps are dithered into each other)
function soakTo(J, ms) {
  const { RW, RH, old, now, SOAK, wet, out, damp } = J, back = ms < J.was;
  for (const [bx, by, lo, hi] of J.blocks) {
    if (!back && (ms < lo || J.was > hi + DRY + 40)) continue;
    const x1 = Math.min(RW, bx + BLOCK), y1 = Math.min(RH, by + BLOCK);
    for (let y = by; y < y1; y++) for (let x = bx, o = y * RW + bx; x < x1; x++, o++) {
      const t = SOAK[o]; if (!t) continue;
      const age = ms - t;
      if (age < 0) { out[o] = old[o]; continue; }
      const a = age + JIT[((y & 3) << 2) | (x & 3)], n = now[o];
      if (a >= DRY) { out[o] = n; continue; }
      const i = a > 0 ? a | 0 : 0, k = GONE[i], q = TINT[i], c = old[o], d = wet[o] ? DAMPSEA : damp, na = n >>> 24, m = na ? k : 0;
      // the chart's colour, damp with pigment, going over to what will stand here (nothing, or the patch's own soaked edge)
      let r = c & 255, G = (c >> 8) & 255, b = (c >> 16) & 255;
      r += ((d[0] - r) * q) >> 8; G += ((d[1] - G) * q) >> 8; b += ((d[2] - b) * q) >> 8;
      if (m) { r += (((n & 255) - r) * m) >> 8; G += ((((n >> 8) & 255) - G) * m) >> 8; b += ((((n >> 16) & 255) - b) * m) >> 8; }
      const ca = c >>> 24;
      out[o] = (((ca + (((na - ca) * k) >> 8)) << 24) | (b << 16) | (G << 8) | r) >>> 0;
    }
    J.c.putImageData(J.im, 0, 0, bx, by, x1 - bx, y1 - by);
  }
  J.was = ms;
}

// ---- the tiles ----
// A painter's paint(ctx, env) covers one tile (ctx: S x S px, already clear; leave discovered land transparent). env:
//   x0, y0  the tile's corner in map units;  px  art px a unit (1, 2 or 4);  S  512
//   F(x, y)      + hidden / - discovered, units from the edge (map units in, smooth)
//   coast(x, y)  + inland / - out at sea, units from the coastline
//   land(x, y)   "greenwood" | "rime" | "iron" | "hollow" | "" (sea, the border hills, the far isle)
//   stops        [{ id, x, y, won, open, chapter, boss }] every level;  roads  the march's legs { from, to, pts, boat }
//   W, H         the map's size
// `reach` = how far (units) the painter draws INTO discovered land (an edge's shadow, a glow).
const TS = 512, KEEP = 24;
const TILES = new Map(); let TKEY = null;
const landOf = (px) => (x, y) => ["iron", "rime", "hollow", "greenwood"][px[Math.max(0, Math.min(H - 1, y >> 1)) * W + Math.max(0, Math.min(W - 1, x >> 1))] - 2] || "";
// the slow sums, done ahead (the title screen, once lands.png is in)
export function warmVeil(px, painter) { patches(px); painter.warm?.(sampler(OWN.coast), landOf(px)); }
// the map is shut: its pictures go back (a battle needs the memory)
export function dropVeil(painter) { for (const t of TILES.values()) if (t.cv) release(t.cv); TILES.clear(); TKEY = null; dropJob(); FIELDS.clear(); painter.drop?.(); }
// true when everything in view is drawn; false = a hidden tile or two still to come (call again next frame)
export function drawVeil(g, { z, ox, oy, cw, ch, best }, { px, progress, opening, painter }) {
  const f = fieldFor(px, progress);
  if (f.key !== TKEY) { for (const t of TILES.values()) if (t.cv) release(t.cv); TILES.clear(); TKEY = f.key; }
  // a patch being painted in has a picture of its own; the tiles keep out of it
  const J = opening ? jobFor(opening.id, px, progress, painter, best) : null;
  if (!opening && (JOB || MAKING)) dropJob();
  let hole = null;
  if (J && !J.none) {
    soakTo(J, opening.ms);
    const x = Math.round(ox + J.x0 * z), y = Math.round(oy + J.y0 * z);
    hole = [x, y, Math.round(ox + (J.x0 + J.uw) * z) - x, Math.round(oy + (J.y0 + J.uh) * z) - y];
    g.imageSmoothingEnabled = z < J.px * 1.05;
    g.drawImage(J.cv, ...hole);
    g.save(); g.beginPath(); g.rect(0, 0, cw, ch); g.rect(...hole); g.clip("evenodd");
  }
  const F = sampler(f.a), coast = sampler(OWN.coast), side = TS / best, seen = new Set();
  const land = landOf(px), t0 = performance.now();
  let done = true;
  const stops = STOPS.map((l) => ({ id: l.id, x: l.pos[0], y: l.pos[1], won: !!progress.cleared[l.id], open: isUnlocked(l.id, progress), chapter: l.chapter.id, boss: l.index === l.chapter.levels.length - 1 }));
  g.imageSmoothingEnabled = z < best * 1.05;
  for (let r = Math.max(0, Math.floor(-oy / z / side)); r * side < MH && oy + r * side * z < ch; r++) for (let c = Math.max(0, Math.floor(-ox / z / side)); c * side < MW && ox + c * side * z < cw; c++) {
    const k = `${best}|${c}|${r}`, x0 = c * side, y0 = r * side;
    seen.add(k);
    let t = TILES.get(k);
    if (!t) {
      t = { px: best, x0, y0, cv: null };
      let any = false, edge = false;   // edge: discovered land in it too
      for (let y = Math.max(0, y0 / U | 0); y <= Math.min(H - 1, (y0 + side) / U); y++) for (let x = Math.max(0, x0 / U | 0); x <= Math.min(W - 1, (x0 + side) / U); x++) if (f.a[y * W + x] > -(painter.reach || 0) - 2) any = true; else edge = true;
      if (any && !edge && performance.now() - t0 > 24 && painter.blank) {   // enough for one frame: plain paper here till the next
        const x = Math.round(ox + x0 * z), y = Math.round(oy + y0 * z);
        g.fillStyle = painter.blank; g.fillRect(x, y, Math.round(ox + Math.min(MW, x0 + side) * z) - x, Math.round(oy + Math.min(MH, y0 + side) * z) - y);
        done = false; continue;
      }
      let whole = true;
      if (any) {
        t.cv = document.createElement("canvas"); t.cv.width = t.cv.height = TS;
        const cx = t.cv.getContext("2d");
        whole = painter.paint(cx, { x0, y0, px: best, S: TS, F, coast, land, stops, roads: ROAD_LINES, W: MW, H: MH }) !== false;
      }
      if (whole) TILES.set(k, t);
    }
    if (!t.cv) continue;
    const x = Math.round(ox + x0 * z), y = Math.round(oy + y0 * z);
    g.drawImage(t.cv, x, y, Math.round(ox + (x0 + side) * z) - x, Math.round(oy + (y0 + side) * z) - y);
  }
  for (const [k, t] of TILES) { if (TILES.size <= KEEP) break; if (!seen.has(k)) { if (t.cv) release(t.cv); TILES.delete(k); } }
  if (hole) g.restore();
  return done;
}
