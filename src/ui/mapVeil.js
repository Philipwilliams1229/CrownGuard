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
// (owner, 2026-12-21: "make the discovering animation after each level be like watercolor strokes kinda that fill in")
// Broad brush strokes, back and forth, each a little further along the march from the won flag to the next stop; bristles run
// ahead and lag behind, dry streaks fill a moment later, the outer edge bleeds out last. Each spot goes on as wet pigment, then
// a thin wash with the chart's ink still showing, then full colour. One picture of the patch, anchored to the land: STROKE[o] =
// the moment (ms) the brush reaches pixel o; a frame only touches the 64-px blocks where something is changing.
export const PAINT_MS = 2500;
const DRY = 640, BRUSH = 32, BLOCK = 64;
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
  // the strokes lie across the march; `s` runs along it, `w` along a stroke
  const A = STOPS[n].pos, B = STOPS[n + 1]?.pos || [A[0], A[1] + 1], len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ax = (B[0] - A[0]) / len, ay = (B[1] - A[1]) / len;
  const S = (x, y) => (x - A[0]) * ax + (y - A[1]) * ay, Q = (x, y) => -(x - A[0]) * ay + (y - A[1]) * ax;
  const bend = (s, w) => s + 9 * Math.sin(w / 41 + n) + 5 * noise(w / 26, n);
  let s0 = 1e9, s1 = -1e9;
  const cells = []; for (let y = by0; y <= by1; y += 2) for (let x = bx0; x <= bx1; x += 2) if (diff(y * W + x) && fn.a[y * W + x] < 6) { const w = Q(x * U, y * U), s = bend(S(x * U, y * U), w); cells.push([s, w]); if (s < s0) s0 = s; if (s > s1) s1 = s; }
  const nb = Math.max(3, Math.min(8, Math.round((s1 - s0) / BRUSH))), bw = (s1 - s0) / nb + 0.01, ends = Array.from({ length: nb }, () => [1e9, -1e9]);
  for (const [s, w] of cells) { const e = ends[Math.max(0, Math.min(nb - 1, Math.floor((s - s0) / bw)))]; if (w < e[0]) e[0] = w; if (w > e[1]) e[1] = w; }
  let at = 0; const strokes = ends.map(([a, b]) => { const L = Math.max(20, b - a), o = { a, b, L, at }; at += (L + 26) * 0.6; return o; });
  const reach = Math.max(...strokes.map((o) => o.at + o.L + 34)), ms = (PAINT_MS - DRY - 330) / reach;   // units of brush travel -> ms
  const STROKE = new Uint16Array(RW * RH), wet = new Uint8Array(RW * RH), g = px === 4 ? 2 : 1, F1 = sampler(fn.a);
  for (let y = 0; y < RH; y += g) { if (y % 32 === 0) yield; for (let x = 0; x < RW; x += g) {
    const o = y * RW + x; if (old[o] === now[o] && (g === 1 || old[o + RW + 1] === now[o + RW + 1])) continue;
    const X = ux0 + (x + g / 2) / px, Y = uy0 + (y + g / 2) / px, w = Q(X, Y), s = bend(S(X, Y), w) + 2.6 * noise(w / 7 + 40, s0 + X / 5);
    const b = Math.max(0, Math.min(nb - 1, Math.floor((s - s0) / bw))), k = strokes[b], q = Math.max(0, Math.min(1, (s - s0) / bw - b));
    const hair = 0.7 * noise((q * bw) / 4.6 + b * 37, w / 70 + 9) + 0.3 * noise((q * bw) / 1.9 + b * 53, w / 44), dry = noise((q * bw) / 2.2 + b * 91 + 7, w / 30);   // bristles
    let d = k.at + (b & 1 ? k.b - w : w - k.a) + 13 * (2 * q - 1) ** 2 + 9 * hair + 9, t = Math.max(0, d) * ms;
    if (dry > 0.5) t += 40 + 220 * dry;
    const f = F1(X, Y); if (f > -9) t += Math.min(330, (f + 9) * 13);   // the edge bleeds out last
    const v = Math.max(1, Math.min(PAINT_MS - DRY, t)), sea = coast(X, Y) < 0 ? 1 : 0;
    for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) { STROKE[o + j * RW + i] = v; wet[o + j * RW + i] = sea; }
  } }
  yield;
  const blocks = [];
  for (let y = 0; y < RH; y += BLOCK) for (let x = 0; x < RW; x += BLOCK) { let lo = 1e9, hi = -1; for (let j = y; j < Math.min(RH, y + BLOCK); j++) for (let i = x; i < Math.min(RW, x + BLOCK); i++) { const v = STROKE[j * RW + i]; if (v) { if (v < lo) lo = v; if (v > hi) hi = v; } } if (hi > 0) blocks.push([x, y, lo, hi]); }
  const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH;
  const c = cv.getContext("2d"), im = c.createImageData(RW, RH), out = new Uint32Array(im.data.buffer);
  for (let i = 0; i < out.length; i++) out[i] = STROKE[i] ? old[i] : now[i];
  c.putImageData(im, 0, 0);
  return (JOB = { id, px, x0: ux0, y0: uy0, uw, uh, RW, RH, old, now, STROKE, wet, blocks, cv, c, im, out, was: 0 });
}
const RGBA = (r, g, b, a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0, WETSEA = RGBA(126, 178, 196, 0) & 0xffffff, WETINK = [RGBA(36, 66, 58, 138), RGBA(30, 74, 104, 138)];
const JIT = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v * 5 - 38);
function brushTo(J, ms) {
  const { RW, RH, old, now, STROKE, wet, out } = J, back = ms < J.was;
  for (const [bx, by, lo, hi] of J.blocks) {
    if (!back && (ms < lo || J.was > hi + DRY + 40)) continue;
    const x1 = Math.min(RW, bx + BLOCK), y1 = Math.min(RH, by + BLOCK);
    for (let y = by; y < y1; y++) for (let x = bx, o = y * RW + bx; x < x1; x++, o++) {
      const t = STROKE[o]; if (!t) continue;
      const age = ms - t;
      if (age < 0) { out[o] = old[o]; continue; }
      const n = now[o], a = age + JIT[((y & 3) << 2) | (x & 3)];
      if (n >>> 24 === 255 || a > DRY) { out[o] = n; continue; }                 // paper still (a blot's gap), or dry
      if (age < 46) { out[o] = WETINK[wet[o]]; continue; }                       // the loaded brush's edge
      if (n && a > 190) { out[o] = n; continue; }
      const c = (wet[o] ? WETSEA : old[o] & 0xffffff) | 0;
      out[o] = (c | ((a < 190 ? 170 : a < 330 ? 116 : a < 480 ? 66 : 30) << 24)) >>> 0;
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
    brushTo(J, opening.ms);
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
