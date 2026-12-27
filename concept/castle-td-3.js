// ============ THE CASTLE FROM ABOVE, VARIATION 3: A SMALL GATE FORT (concept, 2026-12-27; 0 PixelLab generations) ============
// Only where the road ends stands a fort: the gate, two great towers, a short arm of wall with a roofed corner tower, a wall turning east off the board; behind the gate a hall under a blue roof between
// two turrets, a yard each side. The rest of the right edge is the map's own wood (the approved tree pictures, stamped 1 art px to 1, never scaled) with a clearing under the south wall.
// Built with the shared kit (castle-td-kit.js: heights, seen from above) and makeCastle (castle-td-live.js: crews, flags, the game's exports). Everything is placed from the gate's gy:
//   an arm that has no room (the board's edge, a river in the band) is SHORT: the wall turns east straight from the gate tower, and the other arm grows and takes every crew.
import { makeCastle } from "/concept/castle-td-live.js";
import { scene, stamp, ART, KEY, PAL, P, TOPS, LX, rnd, lump } from "/concept/castle-td-kit.js";
import { H } from "/src/data/constants.js";
import { PTS, nearestOnPath } from "/src/engine/path.js";
import { DAY } from "/src/data/sun.js";
import { REALM } from "/src/data/maps.js";
import { DECOR, COAST, inRiver, inSea } from "/src/data/terrain.js";
import { sunRim } from "/src/render/sceneryday.js";

// ---- my own surfaces ----
TOPS.td3yard = (o, x, y) => {                                              // beaten earth, grass creeping in from the walls, a flat stone here and there
  const e = Math.min(x - o.x0 * 2, y - o.y0 * 2, o.y1 * 2 - y), g = lump(x, y, 13) * 13 + rnd(x >> 1, y >> 1, 4) * 3;
  if (e < g - 3) return [P.grass, e < g - 6 ? (rnd(x >> 1, y >> 1, 6) < 0.16 ? 5 : 4) : 3];
  return [P.cobble, lump(x + 90, y, 17) > 0.62 ? 5 : rnd(x >> 1, y, 9) < 0.03 ? 3 : 4];
};
TOPS.td3dark = (o, x, y) => [P.dark, rnd(x >> 2, y >> 2, 3) < 0.2 ? 3 : 2];
TOPS.td3water = (o, x, y) => [P.roof, rnd(x >> 1, y >> 1, 3) < 0.18 ? 4 : 2];
TOPS.td3bed = (o, x, y) => { const v = y % 6; return v < 2 ? [P.wood, 2] : rnd(x >> 2, (y / 6) | 0, 5) < 0.7 ? [P.moss, v < 3 ? 6 : 4] : [P.wood, 3]; };
TOPS.td3barrel = (o, x, y) => { const r = Math.hypot(x - o.cx, y - o.cy); return r > o.r - 1.6 ? [P.iron, 4] : [P.wood, x % 3 ? 5 : 3]; };

// ivy hanging from a lip, drawn on the finished castle: strands of leaves of uneven length. x, y = the lip's left end, w wide, up to `len` long; lip(a) = how far the lip curves down at a (0..1)
const ivy = (c, x, y, w, len, seed, lip = () => 0) => { for (let i = 0; i < w * 2; i++) { const a = i / (w * 2), n = Math.round(len * 2 * (0.25 + 0.75 * lump(i * 3, seed * 40, 11)) * Math.min(1, 5 * a, 5 * (1 - a))), y0 = Math.round((y + lip(a)) * 2) + (i % 3 === 0 ? 1 : 0) - 2; for (let j = 0; j < n; j++) { if (j > n - 4 && rnd(i, j, seed) < 0.35) continue; const q = rnd(i >> 1, (j + (i >> 1 & 1)) >> 1, seed + 9), t = j >= n - 2 ? 2 : q < 0.25 ? 2 : q > 0.82 ? 5 : q > 0.45 ? 4 : 3; c.fillStyle = `rgb(${PAL.moss[t]})`; c.fillRect(x + i / 2, (y0 + j) / 2, 0.5, 0.5); } } };

// ---- how much room each arm has ---- E: how far from the gate's middle the end wall stands (0 = short)
const HALLH = 20, TUR = 21, GT = 19, WALK = 9;
const armsAt = (gy) => {
  const wet = (a, b) => { for (let y = a; y <= b; y += 3) if (inRiver(790, y, 4) || inRiver(752, y, 4)) return true; return false; };
  const n = gy >= 147 && !wet(gy - 157, gy - 80), s = H - gy >= 136 && !wet(gy + 80, gy + 150);
  return n && s ? { n: 144, s: 126 } : n ? { n: 164, s: 0 } : s ? { n: 0, s: 150 } : { n: 144, s: 0 };
};
const edges = (gy) => { const a = armsAt(gy); return [gy - (a.n ? a.n + 8 : 78), gy + (a.s ? a.s + 8 : 78)]; };   // the end walls' outer faces

const plan = (S, { gy, tier, ya, yb }) => {
  const A = armsAt(gy), miss = [0, 0.28, 0.5, 0.7][tier], torches = [], flags = [], perches = [], windows = [];
  const bx = (s, x0, v0, x1, v1, h, o) => S.box(x0, Math.min(gy + s * v0, gy + s * v1), x1, Math.max(gy + s * v0, gy + s * v1), h, o);
  const mer = (s, x0, v0, x1, v1, h, o) => S.merlons(x0, Math.min(gy + s * v0, gy + s * v1), x1, Math.max(gy + s * v0, gy + s * v1), h, { miss, ...o });
  const barrel = (x, y, r, z, h = 5) => S.disc(x, y, r, z + h, { top: "td3barrel", face: "wood" });
  const crate = (x, y, w, z, h = 5) => S.box(x, y, x + w, y + w, z + h, { top: "planks", face: "wood", along: rnd(x, y) < 0.5 ? "x" : "y" });
  for (const s of [-1, 1]) {
    const E = s < 0 ? A.n : A.s;
    if (E) {
      const y0 = Math.min(gy + s * 36, gy + s * (E - 7)), y1 = Math.max(gy + s * 36, gy + s * (E - 7));
      S.box(772, y0, 850, y1, 0.5, { top: "td3yard", x0: 772, y0, y1 });
      bx(s, 749, 66, 774, E + 4, WALK); mer(s, 749, 78, 754, E - 14, WALK);                                     // the arm
      bx(s, 760, E - 8, 850, E + 8, WALK); mer(s, 779, E + 3, 850, E + 8, WALK);                                // the wall turning east
      S.moss(755, Math.min(gy + s * 80, gy + s * E), 774, Math.max(gy + s * 80, gy + s * E), 0.12);
      for (let i = 0; i < 4; i++) bx(s, 774 + i * 3.5, 82, 777.5 + i * 3.5, 91, 7.2 - i * 2, { top: "slab" });        // the stair down to the yard
      const cy = gy + s * (E - 1); S.disc(765, cy, 17, 14, { band: 6 });                                               // the roofed corner tower
      if (tier < 2 || (tier < 3 && s < 0)) S.cone(765, cy, 18.5, 14, 9, { trim: "gold" }); else { S.ring(765, cy, 17, 11, { miss: 0.5 }); S.disc(765, cy, 12, 12, { top: "td3dark", set: true }); for (const k of [-6, 0, 6]) S.box(754, cy + k, 776, cy + k + 1.6, 15, { top: "planks", face: "wood" }); }
      perches.push(S.at(800, gy + s * (E + 5), 14), S.at(826, gy + s * (E + 5), 14));
    } else { S.box(772, Math.min(gy + s * 36, gy + s * 64), 850, Math.max(gy + s * 36, gy + s * 64), 0.5, { top: "td3yard", x0: 772, y0: gy - 64, y1: gy + 64 }); bx(s, 772, 62, 850, 78, WALK); mer(s, 790, 73, 850, 78, WALK); perches.push(S.at(812, gy + s * 75, 14)); }
  }
  // the gate, its great towers, the hall between two turrets
  S.gate({ gy, east: 850, cloth: tier < 3 });
  for (const s of [-1, 1]) { const y = gy + s * 32; S.box(736, y - 6, 747, y + 6, tier > 1 && s > 0 ? 13 : 19, { top: "slab" }); if (tier < 2 || s < 0) S.disc(741.5, y, 3.6, 21, { top: "td3dark", face: "iron" }); }   // the two great posts the road runs in between, a fire basket on each
  for (const s of [-1, 1]) {
    S.disc(766, gy + s * 58, 22, GT, { band: 7 }); S.ring(766, gy + s * 58, 22, GT, { miss });
    S.disc(817, gy + s * 47, 15, TUR, { band: 6 }); S.ring(817, gy + s * 47, 15, TUR, { th: 3.5, miss: miss * 0.7 });
    if (tier < 2 || s < 0) torches.push(S.at(741.5, gy + s * 32 + 0.5, 21));
  }
  S.box(801, gy - 20, 850, gy + 20, HALLH); S.gable(801, gy - 22, 850, gy + 22, HALLH, 12, "x", { trim: "gold" });
  S.box(801, gy - 13, 850, gy + 13, HALLH + 8); S.gable(801, gy - 15, 850, gy + 15, HALLH + 8, 9, "x", { trim: "gold" });   // a second, higher roof stands on the first, with a band of wall between: two lips, two shadows, so the slope has depth
  S.box(822, gy - 9, 828, gy - 3, HALLH + 21, { top: "slab" }); S.dig(823.5, gy - 7.5, 826.5, gy - 4.5, HALLH + 19, { top: "td3dark" });
  for (const [w, z] of [[23, 5], [16, 12], [8, 19]]) S.box(797, gy - w, 802, gy + w, HALLH + z, { top: "slab" });                  // the stepped gable that closes its west end, just above the slates
  const well = A.s ? [1, A.s] : [-1, A.n], garden = A.s && A.n ? [-1, A.n] : null;
  { const [s, E] = well, y = s > 0 ? gy + 66 : gy - E + 12; if (tier < 3) { barrel(780, s > 0 ? gy + E - 12 : gy - E + 14, 3.2, 0.5); barrel(787, s > 0 ? gy + E - 11.5 : gy - E + 12, 3.2, 0.5); crate(793, s > 0 ? gy + E - 16 : gy - E + 9, 7, 0.5); } }
  if (garden) { const y = gy - A.n + 9; S.box(786, y, 804, y + 11, 2, { top: "td3bed", face: "wood" }); S.disc(824, y + 7, 7, 4.5, { face: "courses" }); S.disc(824, y + 7, 4.6, 1.5, { top: "td3water", set: true }); }
  // damage
  const burn = [];
  const scorch = [], L = A.s ? 1 : -1;
  if (tier >= 1) { S.crater(A.s ? 812 : 826, gy + (A.s ? A.s + 5 : 75), 9, 2, 9); S.crater(782, gy + 72, 7, 9, 5); S.crater(748, gy - 50, 7, 9, 3); S.crater(755, gy + 18, 5, 9, 31); }
  if (tier >= 2) {
    S.crater(752, gy + (A.s ? 94 : 40), 13, 1, 12); S.crater(754, gy - 22, 8, 6, 14); S.crater(826, gy + 58, 9, 9, 23);
S.poly([[812, gy + 5], [820, gy + 2], [831, gy + 4], [834, gy + 12], [828, gy + 18], [816, gy + 17], [810, gy + 11]], 16, { set: true, top: "td3dark" }); for (const x of [815, 822, 829]) S.box(x, gy + 2, x + 1.8, gy + 19, 22, { top: "planks", face: "wood", along: "y" });
    burn.push(S.at(822, gy + 14, 18)); scorch.push([778, 4, 15, 10], [766, 58, GT, 9]);
  }
  if (tier >= 3) {
    S.crater(750, gy - 40, 11, 4, 21); S.crater(784, gy - 8, 9, 9, 27); S.crater(748, gy + 66, 12, 5, 33); S.crater(790, gy + L * (A.s || A.n), 14, 1, 37); S.poly([[838, gy + 8], [846, gy + 6], [850, gy + 14], [842, gy + 18]], 16, { set: true, top: "td3dark" }); S.crater(799, gy - 12, 6, 21, 41);
    burn.push(A.n ? S.at(812, gy - A.n + 15, 1) : S.at(786, gy + 100, 1)); scorch.push([770, -58, GT, 12], [812, L * 90, 0.5, 14]);
  }
  if (tier < 3) flags.push([...S.at(799.5, gy + 1, 39), "standard"]);
    return { flags, torches, windows, burn, perches, smoke: tier < 2 ? S.at(825, gy - 6, 41) : null, stamps: (c) => {
    const at = (x, y, z, a) => { const q = S.at(x, y, z); stamp(c, q[0], q[1], a, KEY); };
    ivy(c, 747, gy + 58 + 1, 13, 15, 3, (a) => 8 * (1 - (1 - a * 0.55) ** 2) ** 0.5); if (A.s) { ivy(c, 787, gy + A.s + 8 - WALK - 4, 26, 11, 5); } else ivy(c, 806, gy + 78 - WALK - 4, 26, 11, 5); if (A.n) ivy(c, 751, gy - A.n + 1 - 1, 10, 9, 7, (a) => 6 * a);
    for (const [x, v, z, q] of scorch) { const [a, b] = S.at(x, gy + v, z); c.fillStyle = "rgba(24,16,14,0.42)"; for (let j = -q * 2; j < q * 2; j++) for (let i = -q * 2; i < q * 2; i++) { const e = Math.hypot(i, j * 1.25) / (q * 2) + (lump(i + 200, j + 200, 5) - 0.5) * 0.5; if (e < 0.55 || (e < 0.85 && (i + j) % 2 === 0)) c.fillRect(Math.round(a * 2 + i) / 2, Math.round(b * 2 + j) / 2, 0.5, 0.5); } }
  } };
};

// where everyone stands (feet, as drawn)
const spots = (gy) => {
  const A = armsAt(gy), at = (x, v, z) => [x + LX * z, gy + v - z], two = A.n && A.s, L = A.s ? 1 : -1, E = A.s || A.n;
  const arm = two ? [at(765, -96, WALK), at(765, 91, WALK)] : L > 0 ? [at(765, 92, WALK), at(765, 119, WALK)] : [at(765, -96, WALK), at(765, -119, WALK)];
  const m = L > 0 ? (two ? [80, 103] : [84, 116]) : [-122, -97], b = L > 0 ? (two ? [68, 102] : [70, 126]) : [-134, -98];
  return { bow: [at(768, -13, 15), at(768, 24, 15), ...arm], ballista: [at(767, -54, GT), at(767, 62, GT)], wizard: [at(815, -43, TUR), at(815, 51, TUR)],
    mason: m.map((v, i) => [791 + i * 3, gy + v, 1]), sentry: [827, gy + b[0], gy + b[1]] };
};

// ============ THE WOOD ============ the approved pictures (art/maps/greenwood/round1/tone7/tries), loaded as concept/pixellab-map.js does
const T7 = "/art/maps/greenwood/round1/tone7/tries/", NM = "/art/maps/greenwood/round1/normals/";
const load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const NEED = { oakA: [0, 1, 2, 3], oakB: [0, 1, 3], pine: [0, 1, 2, 3], rocks: [0, 1, 4, 9], small: [0, 1, 2, 3, 4, 5, 6, 7, 12] }, IMG = {};
await Promise.all(Object.entries(NEED).flatMap(([k, l]) => l.map(async (i) => { (IMG[k] = IMG[k] || {})[i] = await Promise.all([load(`${T7}${k}/${i}.png`), load(`${NM}${k}/${i}.png`)]); })));
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((n) => n / l); }, PAINTED = unit([-0.6, 0.62, 0.5]);
const relight = (cv, nm, flip, W) => {                                        // (pixellab-map.js `relight`: the level's sun turns the painted shading, in hard steps)
  const x = cv.getContext("2d", { willReadFrequently: true }), I = x.getImageData(0, 0, cv.width, cv.height), d = I.data, m = document.createElement("canvas"); m.width = cv.width; m.height = cv.height; const mx = m.getContext("2d", { willReadFrequently: true }); mx.drawImage(nm, 0, 0); const n = mx.getImageData(0, 0, cv.width, cv.height).data;
  const S = unit([DAY.L[0] * (flip ? -1 : 1), -DAY.L[1], DAY.L[2]]), col = [1, 3, 5].map((i) => parseInt(DAY.col.slice(i, i + 2), 16)), edge = (DAY.rim || 0) * W, sx = Math.sign(S[0]) || 1;
  for (let k = 0; k < d.length; k += 4) { if (!d[k + 3] || !n[k + 3]) continue; const v = unit([n[k] / 127.5 - 1, n[k + 1] / 127.5 - 1, n[k + 2] / 127.5 - 1]), dot = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2];
    const f = Math.round(Math.max(0.4, Math.min(1.45, 1 + 1.1 * (dot(S) - dot(PAINTED)))) * 10) / 10, hx = v[0] * sx, w = hx > 0.3 ? Math.round(Math.min(1, (hx - 0.3) / 0.4) * 3) / 3 * edge : 0;
    for (let c = 0; c < 3; c++) { const q = d[k + c] * f; d[k + c] = q + (col[c] * (0.35 + 0.65 * d[k + 1] / 255) * (0.55 + 0.45 * f) - q) * w; } }
  x.putImageData(I, 0, 0);
};
const cut = ([im, nm], leafy) => {
  if (!im) return null; const flip = DAY.on && DAY.side > 0, src = document.createElement("canvas"); src.width = im.width; src.height = im.height; src.getContext("2d").drawImage(im, 0, 0); if (DAY.on && nm) relight(src, nm, flip, leafy ? 0.3 : 0.8);
  const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d", { willReadFrequently: true }); if (flip) { x.translate(im.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let a = 1e9, b = -1, t = 1e9, l = -1, sx = 0, n = 0; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 100) { a = Math.min(a, i); b = Math.max(b, i); t = Math.min(t, j); l = Math.max(l, j); }
  for (let j = l - 14; j <= l; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 100) { sx += i; n++; }
  if (DAY.on) sunRim(c, DAY.side < 0); return { cv: c, l: a, r: b, t, b: l, fx: Math.round(sx / n) };
};
let SPR = null; const sprites = () => { if (SPR?.id !== DAY.id) { SPR = { id: DAY.id }; for (const k in IMG) { SPR[k] = {}; for (const i in IMG[k]) SPR[k][i] = cut(IMG[k][i], k !== "rocks"); } } return SPR; };

const WX0 = 690, WX1 = 850, wob = (y, s = 0) => lump(y * 2 + s, 7 + s, 46);
const PATHW = 3.6, trod = (gy) => { const [, e] = edges(gy); return [[739, gy + 38], [738, gy + 74], [738, e - 16], [744, e + 7], [762, e + 13], [800, e + 12], [860, e + 15]]; };
const offPath = (pts, x, y) => { let m = 1e9; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)); m = Math.min(m, Math.hypot(x - a - t * (c - a), y - b - t * (d - b))); } return m; };
// every piece of the wood between two rows: [picture, foot x, foot y, tree?], in row order. By absolute rows, so a run past the board carries on where the board stops.
const pieces = (gy, ya, yb) => {
  const G = sprites(), [n, s] = edges(gy), out = [], pick = (o, r) => { const l = Object.values(o); return l[Math.floor(r * l.length) % l.length]; };
  const dry = (x, y, m) => !inRiver(x, y, m), cx = (p) => (p.r - p.l) / 4;
  const hidden = (x, y) => DECOR.some((d) => ["tree", "pine", "willow"].includes(d.t) && Math.abs(d.x - x) < 44 && d.y + 10 > y && d.y - y < 60);   // one of the map's own trees stands nearer than this: it must stay in front
  for (let j = Math.floor((ya - 80) / 15); j <= Math.ceil((yb + 80) / 15); j++) for (let i = 0; i < 6; i++) {
    const h = (k) => rnd(i, j, k + 300), x = 751 + i * 20 + (j & 1) * 10 + (h(1) - 0.5) * 9, y = j * 15 + (h(2) - 0.5) * 9, west = 739 + wob(y) * 24;
    const north = y < n - 2, south = y > s + 82 + (x < 795 ? 12 : 0) + wob(x, 90) * 10; if (!north && !south) continue;
    let p = x < 776 ? pick(G.pine, h(3)) : h(4) < 0.5 ? pick(G.oakA, h(3)) : h(4) < 0.75 ? pick(G.oakB, h(3)) : pick(G.pine, h(3));
    if (!p || x - cx(p) < west || !dry(x, y, 9) || nearestOnPath(x, y).d < 40 || h(5) < 0.12 || (x < 800 && hidden(x, y))) continue; out.push([p, x, y, 1]);
  }
  // the wood's hem: bushes, ferns and flowers along its western edge
  for (let j = Math.floor((ya - 40) / 13); j <= Math.ceil((yb + 40) / 13); j++) {
    const h = (k) => rnd(j, k, 411), y = j * 13 + h(1) * 6, x = 745 + wob(y) * 24 + h(2) * 8, sea = COAST && inSea(738, y, (COAST.sand || 0) + 4); if ((y > n - 6 && y < s + 64) || !dry(x, y, 3) || nearestOnPath(x, y).d < 44) continue;
    if (sea) { if (h(6) < 0.34) out.push([pick(G.rocks, h(4)), shore(y) + 5, y, 0]); else if (h(6) < 0.8) out.push([G.small[[0, 2, 3, 1][Math.floor(h(3) * 4)]], shore(y) + 15 + h(2) * 6, y, 0]); }
    else if (h(3) < 0.62) out.push([G.small[[0, 2, 1, 2, 3, 0][Math.floor(h(4) * 6)]], x, y, 0]);
  }
  // the clearing under the south wall, and what grows at the walls' feet: set by hand from the fort's own corners
  for (const [k, i, x, y] of [["small", 4, 772, s + 38], ["small", 12, 820, s + 33], ["small", 5, 792, s + 27], ["small", 2, 828, n - 1], ["small", 0, 752, s + 58]]) if (dry(x, y, 4) && nearestOnPath(x, y).d > 36) out.push([G[k][i], x, y, 0]);
  // a river in the band rises out of the wood: its blunt end is hidden under two crowns and a bush
  for (let y = Math.max(ya, s); y < yb; y++) if (inRiver(790, y, 0) && !inRiver(790, y + 1, 0)) out.push([G.oakA[1], 826, y + 15, 1], [G.pine[2], 797, y + 17, 1], [G.small[2], 781, y + 13, 0], [G.small[0], 838, y - 26, 0]);
  return out.filter((p) => p[0]).sort((a, b) => a[2] - b[2]);
};
// a coast board: the ground picture's sea stops at the band, so the wood stands on a low headland; its waterline, west of the picture's end
const shore = (y) => 737 + wob(y, 40) * 9;
const canvas = (ya, yb) => { const cv = document.createElement("canvas"); cv.width = (WX1 - WX0) * 2; cv.height = Math.round((yb - ya) * 2); return cv; };
const wood = (gy, ya, yb) => {
  const L = pieces(gy, ya, yb), [n, s] = edges(gy), floor = canvas(ya, yb), back = canvas(ya, yb), front = canvas(ya, yb), f = floor.getContext("2d"), w = floor.width, X = WX0 * 2, Y = Math.round(ya * 2);
  const trees = L.filter((p) => p[3]), im = f.createImageData(w, floor.height), d = im.data, pt = trod(gy);
  for (let j = 0; j < floor.height; j++) for (let i = 0; i < w; i++) {
    const x = (i + X) / 2, y = (j + Y) / 2, q = (j * w + i) * 4; if (x < 724) continue; const r = (rnd((i + X) >> 1, (j + Y) >> 1, 5) - 0.5) * 5;
    if (COAST && x > 734 && inSea(738, y, (COAST.sand || 0) + 6)) {                                                                                                // the headland: foam, a dark wet foot, a sandy lip, then the meadow's own green
      const u = x - shore(y) - (lump(i, j, 6) - 0.5) * 3; if (u > -1.5) { const c = u < 0 ? (inSea(738, y, 2) && rnd(i >> 1, j >> 1, 3) < 0.6 ? [206, 240, 232] : null) : u < 1.2 ? [58, 50, 34] : u < 3.4 ? [142, 108, 62] : u < 4.6 ? [58, 108, 34] : rnd(i >> 1, j >> 1, 5) < 0.05 ? [96, 156, 46] : [110, 176, 56]; if (c) { for (let k = 0; k < 3; k++) d[q + k] = c[k]; d[q + 3] = 255; } } }
    let m = 1e9; for (const t of trees) { const dy = (y - t[2] + 2) * 1.35; if (dy > 60 || dy < -60) continue; m = Math.min(m, Math.hypot(x - t[1], dy)); }
    if (m + r < 31 && !inRiver(x, y, 5)) { const al = m + r < 21 ? 118 : 62; if (d[q + 3] === 255) { const k = al / 255; d[q] += (14 - d[q]) * k; d[q + 1] += (74 - d[q + 1]) * k; d[q + 2] += (40 - d[q + 2]) * k; } else if (!(COAST && inSea(738, y, (COAST.sand || 0) + 6))) { d[q] = 14; d[q + 1] = 74; d[q + 2] = 40; d[q + 3] = al; } }     // the shade under the leaves, in two hard steps
    const o = offPath(pt, x, y) + (lump(i, j, 9) - 0.5) * 4.5 + (rnd(i >> 1, j >> 1, 8) - 0.5) * 1.6;                                      // the path trodden round the wall's foot
    if (o < PATHW && !inRiver(x, y, 3) && nearestOnPath(x, y).d > 33) { const e = o > PATHW - 1, c = e ? [150, 124, 66] : rnd(i >> 1, j >> 1, 12) < 0.05 ? [150, 116, 70] : lump(i, j, 15) > 0.6 ? [214, 170, 108] : [201, 156, 94], k = m + r < 31 ? 0.8 : 1; for (let h = 0; h < 3; h++) d[q + h] = c[h] * k; d[q + 3] = 255; }
  }
  f.putImageData(im, 0, 0);
  // the shadows: at noon a dithered pool at the foot, under a low sun each piece's own outline laid along the ground
  const sh = canvas(ya, yb), c2 = sh.getContext("2d"); c2.imageSmoothingEnabled = false;
  for (const [p, x, y] of L) {
    const px = Math.round(x * 2) - X, py = Math.round(y * 2) - Y;
    if (DAY.on) { const k = 0.34 + 0.42 * DAY.len, a = -DAY.fall[0] * k, b = -Math.max(0.16, DAY.fall[1] * k); c2.setTransform(1, 0, a, b, px - p.fx - a * p.b, py - b * p.b); c2.drawImage(p.cv, 0, 0); c2.setTransform(1, 0, 0, 1, 0, 0); }
    else { const ww = Math.max(10, (p.r - p.l) * 0.92), hh = ww * 0.36; for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) { const e = ((i - ww / 2) / (ww / 2)) ** 2 + ((j - hh / 2) / (hh / 2)) ** 2, ax = Math.round(px - ww / 2 + 5 + i), ay = Math.round(py - hh * 0.62 + j); if (e < 0.72 || (e < 1 && (ax + ay + X + Y) % 2)) c2.fillRect(ax, ay, 1, 1); } }
  }
  c2.globalCompositeOperation = "source-in"; c2.fillStyle = "rgb(14,70,34)"; c2.fillRect(0, 0, sh.width, sh.height);
  f.globalAlpha = 0.34; f.drawImage(sh, 0, 0); f.globalAlpha = 1;
  for (const [p, x, y] of L) (y < n + 2 ? back : front).getContext("2d").drawImage(p.cv, Math.round(x * 2 - p.fx) - X, Math.round(y * 2 - p.b) - Y);
  // grass growing up against the south walls' foot
  const g = front.getContext("2d"), G = PAL.grass; for (let x = 784; x < 850; x += 1.5) { if (rnd(x * 2, 5, 91) < 0.35) continue; const hh = 2 + Math.floor(rnd(x * 2, 6, 91) * 5); for (let j = 0; j < hh; j++) { const q = G[j < hh - 2 ? 3 : 5]; g.fillStyle = `rgb(${q})`; g.fillRect(x * 2 - X + (j > hh - 2 ? 1 : 0), Math.round(s * 2) - Y - j, 1, 1); } }
  return { floor, back, front, x: WX0, y: Y / 2, w: WX1 - WX0, h: floor.height / 2 };
};

const C = makeCastle({ plan, spots });
let WB = null; const gyNow = () => PTS[PTS.length - 1][1];
const wooded = () => { const gy = gyNow(), key = `${gy}|${REALM.id}|${DAY.id}`; if (WB?.key !== key) { const t = performance.now(); WB = { key, ...wood(gy, -14, H + 14) }; WB.ms = performance.now() - t; } return WB; };
const lay = (ctx, cv, B) => { const s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, B.x, B.y, B.w, B.h); ctx.imageSmoothingEnabled = s; };
export const drawCastleGround = (ctx, time, hp) => { if (!PTS.length) return; const B = wooded(); lay(ctx, B.floor, B); C.drawCastleGround(ctx, time, hp); };
export const drawCastle = (ctx, time, hp) => { if (!PTS.length) return; const B = wooded(); lay(ctx, B.back, B); C.drawCastle(ctx, time, hp); lay(ctx, B.front, B); };
export const bakeCastleRun = (ya, yb) => {
  const R = C.bakeCastleRun(ya, yb); if (!R) return R; const B = wood(gyNow(), ya, yb), cv = document.createElement("canvas"); cv.width = R.cv.width; cv.height = R.cv.height; const c = cv.getContext("2d");
  for (const k of [B.floor, B.back, R.cv, B.front]) c.drawImage(k, 0, 0); return { ...R, cv };
};
export const resetCastleBakes = () => { WB = null; C.resetCastleBakes(); };
export const { drawCastleWorks, resetWorksBakes, piece, blockEdges, finishStone } = C, bakeMs = () => (C.bakeMs() || 0) + (WB?.ms || 0);
