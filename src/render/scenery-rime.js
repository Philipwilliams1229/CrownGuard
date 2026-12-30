// ============ RENDER: SCENERY OF THE RIMEWATER ============
// Zone IV, the Rime Clans' frigid sea country (art/ZONES-4-5.md): the
// chapter's own snow ground, its gate and its pieces, plugged into the shared
// renderers through one registry object, the same shape as IRON_ART (read
// that header in scenery-iron.js). Nothing here runs at module load, so the
// import of the shared kit back from scenery.js is safe. Every Rimewater
// board gets all of it from rimeVariant (src/data/rime-ground.js); the
// footprints are registered there (data never imports render).
//
// The country: drifted snow under a low white sky, wind ripples and
// sastrugi all laid along ONE wind (from the west-north-west), black
// wind-scoured rock breaking through, frozen puddles, dead grass poking out
// of the drifts; dark spruce bowed under snow; the clans' sea-teal and
// ochre on their carving, shields and sails; frost-blue ice everywhere.
//
// Ground art key: "rime" (rimeTurf repaints the whole snow field itself —
// no square patches: its tones come from long wind-stretched drifts, never a
// thresholded lattice — and rimeRoad lays old flagstones showing through the
// packed snow of the track).
// Spawn kind: "rimegate" — a glacier wall along the spawn edge, the road
// coming out of a cleft cut through it, a carved clan gate (dragon-head
// posts, a lintel hung with shields) standing in the mouth. Works for left
// and top entries. Two decor pieces from rime-ground.js: "rmgate" v 9 (the
// near cleft wall and the gate's lintel, sorted SOUTH of the road so the
// column walks under it) and "rmice" (draws nothing: hall-blockers along
// the ice). The rest is the spawn layer, under the foes.
// Pieces IN the water (REALM.rimeFloes, drawn with the gate, like the fen's
// relics): floe, berg, seals, skerry. A board with water and no list gets a
// few floes sown in its sea or meres; `rimeFloes: false` turns that off.
//
// Pieces (decor types; a decor entry's `v` picks the look):
//   rmspruce     snow-laden spruce (the edge wood's tree too)
//   rmrock       black wind-scoured rock, snow in its lee (v0-3 shapes)
//   rmlonghouse  turf-roofed longhouse, carved gables, smoke (live);
//                v odd: the door and the woodpile on the other end
//   rmrunestone  a rune stone, a serpent band cut and painted teal/ochre
//   rmskaldstone a skald's tall picture stone (mushroom head, a ship cut on it)
//   rmwhale      v0 a whale's ribs arching out of the snow, v1 its skull+jaw
//   rmboat       a small boat upturned on stones (v odd: the other way)
//   rmlongship   a longship drawn up on rollers, prow east (v1: prow west);
//                the hull runs ~10 below its feet: feet on the sand line
//   rmrack       a fish-drying rack hung with stockfish
//   rmcairn      a cairn of black stones, snow-capped
//   rmicefall    v0 a frozen waterfall on a black crag, v1 an ice crag
//   rmsealrock   a seal colony hauled out on a shore rock
//   rmtussock    a tussock of dead grass in a drift (flat)

import { W, H, PATH_HALF, RES, MX, MY } from "../data/constants.js";
import { PTS, TOTAL_LEN, posAt, angleAt, nearestOnPath } from "../engine/path.js";
import { COAST, FOREST, PONDS, RIVERS, inSea, seaDepthAt, coastLine, inRiver, forestDepthAt, DECOR } from "../data/terrain.js";
import { REALM } from "../data/maps.js";
import {
  lighten, darken, mix, rgb, rgba, shadow, ball, glow, cylinder, hash, ellipse, lin, bakeSprite, inkOutline, PX,
} from "./paint.js";
import { turfTones, groundLayer } from "./world.js";
import { SEA_ICE } from "./coast.js";
import { Pix, mat, flat, toCanvas } from "./pix/pix.js";
import { decorSun, sunKey, longShade } from "./scenery-gwpix.js";
import { onBoard, DAY } from "../data/sun.js";
import { release, releaseDeep } from "./release.js";
import { cutPixels } from "./trim.js";
import { finish } from "./steps.js";

// ---- the Rimewater's colours -------------------------------------------------
const INK = "#241a26";
// look C (owner's pick, 2026-11-14): snow is bright where the sun reaches it and
// deep blue-violet where it does not; rock keeps a violet-black body with a lit facet
const SNOW = "#ecf5ff", SNOW_LT = "#ffffff", SNOW_SH = "#9aaee2", SNOW_DK = "#6f82c0";
const VIO = "rgba(44,50,128,";                      // cast-shadow ink (alpha appended)
const ROCK = ["#16152a", "#24223c", "#34325a", "#4a4878", "#6a68a0", "#8e8cc4"];
const ICE = ["#4e7690", "#6f96ae", "#93bacd", "#b8d8e6", "#dcf0f6"];
const STRAW = ["#5e5236", "#8a7646", "#b49a5c", "#d6c08a"];

const ap = (v) => Math.round(v * PX) / PX;
const poly = (c, pts) => { c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); };
const hexRGB = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// value noise, eased, on an integer lattice (x, y in lattice cells)
const vn = (x, y, seed) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
  const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = hash(xi + seed * 7, yi), b = hash(xi + 1 + seed * 7, yi), c = hash(xi + seed * 7, yi + 1), d = hash(xi + 1 + seed * 7, yi + 1);
  return (a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv;
};
const fbm = (x, y, seed) => vn(x, y, seed) * 0.55 + vn(x * 2.03 + 5.1, y * 2.03 + 1.7, seed + 3) * 0.3 + vn(x * 4.1 + 2.3, y * 4.1 + 8.9, seed + 7) * 0.15;

// THE wind: from the west-north-west, a little down the board as it goes east
const WA = 0.2, WC = Math.cos(WA), WS = Math.sin(WA);
const windU = (x, y) => x * WC + y * WS;           // along the wind
const windV = (x, y) => -x * WS + y * WC;          // across it

// ---- the snow field itself, a row of art pixels at a time ----
// rimeTurf's and the land beyond the board's (apron.js rimeTones): one field, so the two always meet.
//   snowField(seed, gx0, gy0, FW, FH, BX0, n) -> { row(BY) -> the row's wind-streak dither (0..1 a pixel), tones(out, skip) }
// Its slow fields lie on a grid of world units two apart, node (0, 0) at (gx0 * 2, gy0 * 2), FW x FH nodes; a row is
// the board's art pixels BX0 .. BX0 + n - 1 of line BY (2 a unit), and tones() then writes tone * 3 + temperature
// (0 cool, 1 plain, 2 warm) for each of them not skipped. An art pixel is a quarter of the grid's step, so its
// neighbours two units off, for the slope, are pixels of the same eased rows, and each row is eased along x once.
// (one lattice noise that remembers its last cell: the fields are far slower than their grid)
const noiseMemo = (seed) => {
  let X = NaN, Y = NaN, a = 0, b = 0, c = 0, d = 0;
  const s7 = seed * 7;
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
    if (xi !== X || yi !== Y) { X = xi; Y = yi; a = hash(xi + s7, yi); b = hash(xi + 1 + s7, yi); c = hash(xi + s7, yi + 1); d = hash(xi + 1 + s7, yi + 1); }
    const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv;
  };
};
const fbmMemo = (seed) => {
  const a = noiseMemo(seed), b = noiseMemo(seed + 3), c = noiseMemo(seed + 7);
  return (x, y) => a(x, y) * 0.55 + b(x * 2.03 + 5.1, y * 2.03 + 1.7) * 0.3 + c(x * 4.1 + 2.3, y * 4.1 + 8.9) * 0.15;
};
export function snowField(seed, gx0, gy0, FW, FH, BX0, n) {
  const N = FW * FH, drift = new Float32Array(N), rip = new Float32Array(N), wood = new Float32Array(N);
  // (upgrade 2026-11-22) wind-carved DUNES: a sawtooth along the wind, a long gentle windward back and a
  // short steep lee scarp under a lit cornice; `dmask` says where they stand, `dwob` bends their crests
  const dmask = new Float32Array(N), dwob = new Float32Array(N);
  const n1 = noiseMemo(seed + 1), n2 = noiseMemo(seed + 2), n21 = noiseMemo(seed + 21), n45 = noiseMemo(seed + 45);
  const f11 = fbmMemo(seed + 11), f31 = fbmMemo(seed + 31), f41 = fbmMemo(seed + 41);
  const left = FOREST && FOREST.edge === "left";
  const gridRow = (j) => {
    const y = (gy0 + j) * 2, edge = left ? forestDepthAt(0, y) : 0;
    for (let i = 0, k = j * FW; i < FW; i++, k++) {
      const x = (gx0 + i) * 2, u = windU(x, y), v = windV(x, y);
      const wx = (n1(x / 90, y / 90) - 0.5) * 40, wy = (n2(x / 90 + 7, y / 90) - 0.5) * 30;
      drift[k] = f11((u + wx) / 150, (v + wy) / 48);
      rip[k] = n21(u / 70, v / 34);
      wood[k] = left ? edge - x : forestDepthAt(x, y);
      dmask[k] = sstep(0.62, 0.8, f31(u / 170, v / 30));
      // crests scalloped into crescents, horns trailing downwind, every ~40 units across the wind
      const sv = v + (n45(u / 80, v / 60) - 0.5) * 40;
      dwob[k] = (f41(u / 140, v / 90) - 0.5) * 60 + 16 * (1 - Math.cos(sv * Math.PI * 2 / 40)) * 0.5;
    }
  };
  for (let j = 0; j < FH; j++) gridRow(j);
  // the grid's rows eased along x, four pixels to either side of the row's own: the last four asked for of each field
  const M = n + 8, ease = (F) => {
    const kept = [0, 1, 2, 3].map(() => ({ j: -9, a: new Float64Array(M) }));
    return (j) => {
      const R = kept[j & 3];
      if (R.j === j) return R.a;
      R.j = j;
      for (let q = 0; q < M; q++) {
        const fx = Math.max(0, (BX0 + q - 4) / 4 - gx0), xi = fx | 0, u = fx - xi, k = j * FW + xi;
        R.a[q] = F[k] * (1 - u) + F[k + 1] * u;
      }
      return R.a;
    };
  };
  const eD = ease(drift), eR = ease(rip), eW = ease(wood), eM = ease(dmask), eB = ease(dwob);
  // wind-streak dither: runs 3-7 px long along each row
  const S0 = new Float64Array(n), S1 = new Float64Array(n);
  const streaks = (out, px, py) => {
    const L = 3 + (hash(py, seed + 5) * 5 | 0), off = hash(py, seed + 6) * 9, salt = py * 31 + seed;
    let id = NaN, h = 0;
    for (let q = 0; q < n; q++) { const w = Math.floor((px + q + off) / L); if (w !== id) { id = w; h = hash(w, salt); } out[q] = h; }
  };
  const SX = -DAY.side, LOW = DAY.on ? 1 - DAY.elev : 0;           // the sun's side (1 = west, as at noon); how low it stands
  const G1 = 1 + 0.1 * LOW, G2 = 1 - 0.25 * LOW * (SX < 0 ? 1 : 0);
  const DP = 110, FC = 0.8;                                          // dune spacing along the wind; where the crest stands in it
  let py = 0;
  const row = (BY) => { py = BY; streaks(S0, BX0, BY); streaks(S1, BX0 + 37, BY + 3); return S0; };
  const tones = (out, skip = null) => {
    const y = py / 2, fy = y / 2 - gy0, j = fy | 0, v = fy - j, w = 1 - v;
    const d1 = eD(j), d2 = eD(j + 1), d3 = eD(j + 2), r1 = eR(j), r2 = eR(j + 1), w1 = eW(j), w2 = eW(j + 1), m1 = eM(j), m2 = eM(j + 1), b1 = eB(j), b2 = eB(j + 1);
    // (two units up: the grid's top row stands for all above it)
    const top = j === 0, d0 = top ? d1 : eD(j - 1), v0 = top ? 0 : v, w0 = top ? 1 : w;
    for (let q = 0; q < n; q++) {
      if (skip && skip[q]) continue;
      const px = BX0 + q, x = px / 2, i = q + 4;
      const D = d1[i] * w + d2[i] * v;
      // the dune it stands on: its slope along the wind (per unit) and its height 0..1
      const A = (m1[i] * w + m2[i] * v) * 0.5;
      let dU = 0, dH = 0, dA = 0, df = 0, di = 0;
      if (!(A < 0.004)) {
        const p = (windU(x, y) + (b1[i] * w + b2[i] * v)) / DP;
        di = Math.floor(p); df = p - di; dA = A;
        if (df < FC) { const t = df / FC; dU = A * 6 * t * (1 - t) / FC / DP; dH = A * t * t * (3 - 2 * t); }
        else { const t = (df - FC) / (1 - FC); dU = -A * 2 * (1 - t) / (1 - FC) / DP; dH = A * (1 - t) * (1 - t); }
      }
      // slope of the drifts and dunes, lit facing the level's sun (upper left at noon), blue where it turns away
      const gx = ((d1[i + 4] * w + d2[i + 4] * v) - (d1[i - 4] * w + d2[i - 4] * v)) / 4 + dU * WC;
      const gy = ((d2[i] * w + d3[i] * v) - (d0[i] * w0 + d1[i] * v0)) / 4 + dU * WS;
      const sun = Math.max(-1.4, Math.min(1, -(gx * 0.42 * SX + gy * 0.58) * 42 * G1 * G2));
      const dz = S0[q] - 0.5, dz2 = S1[q] - 0.5;
      const tt = 0.5 + (D - 0.5) * 0.7 + dH * 0.55 + sun * 0.5 + dz * 0.05;
      let tn = tt < 0.2 ? 1 : tt < 0.36 ? 2 : tt < 0.68 ? 3 : tt < 0.84 ? 4 : 5;
      let tp = sun + dz2 * 0.45 < -0.3 ? 0 : sun + dz2 * 0.4 > 0.35 ? 2 : 1;
      if (sun + dz2 * 0.4 < -0.95 && tn > 2) tn--;          // the deep lee, one step down and blue
      // the dune's cornice: a lit lip right on the crest, a dark seam of shadow under its overhang
      // a dune reads by its shade: a soft stepped blue wedge under the crest fading downwind (sun in the
      // west); only the strongest third of crests carry a short, broken lit lip, never a seam
      if (dA > 0.12) {
        const e = df - FC;
        if (e >= 0 && SX > 0) {
          const t = e / (1 - FC), reach = Math.min(1, dA * 1.6);
          if (t < reach && hash(px >> 1, py >> 1) < 1 - t / reach) { tn = Math.max(2, tn - 1); tp = 0; }
        } else if (e < 0 && e > -0.012 && dA > 0.3 && hash(di, seed + 77) < 0.33 && S0[q] < 0.7) { tn = Math.min(6, tn + 1); tp = 2; }
      }
      // wind ripples on the drifts' backs: fine lines across the wind
      const m = (r1[i] * w + r2[i] * v) * sstep(0.38, 0.62, D);
      if (m > 0.62) {
        const u = windU(x, y), V = windV(x, y);
        const ph = (V + 2.2 * Math.sin(u * 0.045 + D * 7)) / 4.5, c = Math.floor(ph), f = ph - c;
        const dash = hash(Math.floor((u + hash(c, seed) * 20) / (5 + (c & 3) * 2)), c + seed) < 0.45 + (m - 0.62) * 1.2;
        if (dash) {
          if (f < 0.11) { tn = Math.min(6, tn + 1); tp = 2; } else if (f < 0.22) { tn = Math.max(1, tn - 1); tp = 0; }
        }
      }
      // the wood's floor: the spruces' cold shade
      const wd = w1[i] * w + w2[i] * v;
      if (wd + dz * 8 > -4) { tn = Math.max(1, tn - (wd > 18 ? 2 : 1)); tp = 0; }
      out[q] = tn * 3 + tp;
    }
  };
  return { row, tones };
}

// ============ THE GROUND ============
// rimeTurf repaints every turf pixel of the layer (the sea, the beach and
// anything off the board's turf are left as world.js painted them), so the
// Frostfang tone map's grey hollows never show. One snow field:
//  - DRIFTS: fbm stretched ~3:1 along the wind, lit on their sunward
//    (upper-left) slopes, a cool blue lee on their downwind side;
//  - WIND RIPPLES: fine crest lines across the wind on the drifts' backs,
//    dashed, lit crest over a blue shadow pixel;
//  - SASTRUGI: sharp lens-shaped ridges in clusters, along the wind;
//  - SCOURED ROCK: a few black outcrops, snow packed on their windward side;
//  - FROZEN PUDDLES: sunk ice lenses, a shaded north rim, cracks, dusting;
//  - TUSSOCKS: dead grass poking out of little drifts;
//  - the edge wood's floor in the spruces' cold shade, needles on it.
// Tones come from the realm's own turf ramp (world.js turfTones), so the
// apron beyond the board (which paints that ramp) meets it at the seam.
const rimeTurf = function* (ctx, kit) {
  if (typeof document === "undefined") return;
  const R = REALM, seed = (R.seed | 0) % 100000;
  const cv = ctx.canvas, PW = cv.width, PHh = cv.height, K = PW / W;
  const img = ctx.getImageData(0, 0, PW, PHh), d = img.data;
  const T0 = turfTones(R).meadow;         // [r, g, b] at tone * 3 + temp
  yield;
  // look C on top of the realm's ramp: the lee (temp 0) sinks into blue-violet, the lit crests (temp 2) brighten
  const T = T0.map((c, k) => {
    const tp = k % 3, tn = (k / 3) | 0, m = (a, b, t) => [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * t));
    if (tp === 0) return m(c, [58, 70, 168], 0.26 + (6 - tn) * 0.03);
    if (tp === 2 && tn >= 3) return m(c, [255, 255, 255], 0.12 + tn * 0.03);
    return c;
  });
  const sand = COAST ? (COAST.sand ?? 22) : 0;
  yield;
  // a pixel is ours if it is board turf: not the sea, the beach or its fringe
  const own = new Uint8Array(PW * PHh);
  const tone = new Uint8Array(PW * PHh), temp = new Uint8Array(PW * PHh);
  const put = (i, c) => { const o = i << 2; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; };
  yield;
  // the waterline, once a column (or row): it runs along one edge (terrain.js seaDepthAt, the same numbers)
  const cEdge = COAST ? COAST.edge : "", cAlong = cEdge === "top" || cEdge === "bottom";
  const cLine = COAST ? new Float64Array(cAlong ? PW : PHh) : null;
  if (cLine) for (let q = 0; q < cLine.length; q++) cLine[q] = coastLine(q / K);
  const px32 = new Uint32Array(d.buffer), T32 = T.map((c) => (c[0] | (c[1] << 8) | (c[2] << 16) | (255 << 24)) >>> 0);
  const snow = snowField(seed, 0, 0, Math.ceil(W / 2) + 3, Math.ceil(H / 2) + 3, 0, PW), tt = new Uint8Array(PW), skip = COAST ? new Uint8Array(PW) : null;
  const snowRow = (py) => {
    const y = py / K, o = py * PW, dz = snow.row(py);
    if (COAST) for (let px = 0; px < PW; px++) {
      const x = px / K, sd = cAlong ? cLine[px] - (cEdge === "top" ? y : H - y) : cLine[py] - (cEdge === "left" ? x : W - x);
      // (the beach's own dithered edge is kept: a streaky hand-over band)
      skip[px] = sd > -sand - 2 || (sd > -sand - 6 && dz[px] < (sd + sand + 6) / 4) ? 1 : 0;
    }
    snow.tones(tt, skip);
    for (let px = 0, i = o; px < PW; px++, i++) {
      if (skip && skip[px]) continue;
      const v = tt[px];
      own[i] = 1; tone[i] = (v / 3) | 0; temp[i] = v % 3;
      px32[i] = T32[v];
    }
  };
  for (let py = 0; py < PHh; py++) { snowRow(py); if (!(py & 15)) yield; }
  const SX = -DAY.side, LOW = DAY.on ? 1 - DAY.elev : 0;           // the sun's side (1 = west, as at noon); how low it stands
  const P = (v) => Math.round(v * K);
  const shift = (px, py, dt, tp = -1) => {
    if (px < 0 || py < 0 || px >= PW || py >= PHh) return;
    const i = py * PW + px; if (!own[i]) return;
    const n = Math.max(0, Math.min(6, tone[i] + dt)); tone[i] = n; if (tp >= 0) temp[i] = tp;
    put(i, T[n * 3 + temp[i]]);
  };
  const set = (px, py, c) => { if (px < 0 || py < 0 || px >= PW || py >= PHh) return; const i = py * PW + px; if (!own[i]) return; own[i] = 2; put(i, c); };
  const rng = mulberry((R.seed ^ 0x51e7) >>> 0);
  const taken = [];
  const free = (x, y, r) => kit.clear(x, y, r) && !taken.some(([tx, ty, tr]) => Math.hypot(tx - x, (ty - y) * 1.3) < tr + r)
    && !DECOR.some((q) => !q.forest && Math.hypot(q.x - x, (q.y - y) * 1.4) < 12 * (q.s || 1) + r);
  const spot = (r, tries = 30) => {
    for (let k = 0; k < tries; k++) {
      const x = 16 + rng() * (kit.SW - 32), y = 16 + rng() * (H - 32);
      if (free(x, y, r)) return [x, y];
    }
    return null;
  };

  yield;
  // ---- scoured rock: a few black outcrops breaking the snow
  const RK = ROCK.map(hexRGB);
  const nRock = 4 + (rng() * 4 | 0);
  for (let n = 0; n < nRock; n++) {
    yield;
    const big = n < 2, r = big ? 9 + rng() * 6 : 4 + rng() * 4;
    const at0 = spot(r + 6);
    if (!at0) continue;
    const [cx, cy] = at0, sd = (rng() * 1e5) | 0;
    taken.push([cx, cy, r + 4]);
    const rr = (a) => r * (0.62 + 0.55 * vn(Math.cos(a) * 1.6 + 3, Math.sin(a) * 1.6 + 3, sd));
    const x0 = P(cx - r * 1.4), x1 = P(cx + r * 1.4), y0 = P(cy - r), y1 = P(cy + r);
    // its shadow on the snow, thrown away from the sun (down-right at noon), cool, longer when the sun is low
    const shx = 2.2 * SX * (1 + LOW * 1.4), shy = 1.6 * (1 - LOW * 0.4);
    for (let py = y0; py <= y1 + P(3); py++) for (let px = x0 - P(LOW * 5); px <= x1 + P(4 + LOW * 5); px++) {
      const x = px / K - cx - shx, y = (py / K - cy - shy) * 1.6, a = Math.atan2(y, x);
      if (Math.hypot(x, y) < rr(a) * 0.95) shift(px, py, -1, 0);
    }
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      const x = px / K - cx, y = (py / K - cy) * 1.6, a = Math.atan2(y, x), q = Math.hypot(x, y) / rr(a);
      if (q > 1) continue;
      // lit on the upper left, dark down-right; the bottom rim darkest
      const lit = -(x / r) * 0.5 * SX - (y / r) * 0.7 + (vn(px / 3, py / 3, sd) - 0.5) * 0.9;
      let k = lit > 0.55 ? 4 : lit > 0.1 ? 3 : lit > -0.4 ? 2 : 1;
      if (q > 0.86 && y > 0) k = 0;
      // snow packed on the windward (west) side and lying in its pockets
      const snowy = (x / r < -0.25 + vn(px / 4, py / 5, sd + 1) * 0.5 && q < 0.95) || (vn(px / 2.5, py / 2.5, sd + 2) > 0.7 && y < r * 0.4);
      if (snowy) { const i = py * PW + px; if (own[i]) { tone[i] = lit > 0 ? 5 : 4; temp[i] = lit > 0 ? 2 : 0; set(px, py, T[tone[i] * 3 + temp[i]]); } }
      else set(px, py, RK[k]);
    }
  }

  yield;
  // ---- frozen puddles: sunk lenses of ice
  const IC = ICE.map(hexRGB);
  const nPud = 3 + (rng() * 4 | 0);
  for (let n = 0; n < nPud; n++) {
    yield;
    const rx = 4.5 + rng() * 7, ry = rx * (0.4 + rng() * 0.12);
    const at0 = spot(rx + 5);
    if (!at0) continue;
    const [cx, cy] = at0, sd = (rng() * 1e5) | 0;
    taken.push([cx, cy, rx + 3]);
    // (the same sheet as the meres', at a puddle's scale: a shaded north
    // rim and a wet thaw line on the sunlit south, snow streaked over the
    // windward half, a clear dark window in the lee, cracks with a lit lip)
    const wob = (a) => 1 + (vn(Math.cos(a) * 1.4 + 9, Math.sin(a) * 1.4 + 9, sd) - 0.5) * 0.35;
    const WIN = [Math.round(IC[0][0] * 0.55), Math.round(IC[0][1] * 0.55), Math.round(IC[0][2] * 0.6)], WET = [22, 40, 54];
    const wx = cx - rx * 0.3, wy = cy + ry * 0.15;                  // where the window lies (downwind of the middle)
    for (let py = P(cy - ry - 2); py <= P(cy + ry + 2); py++) for (let px = P(cx - rx - 2); px <= P(cx + rx + 2); px++) {
      const x = (px / K - cx) / rx, y = (py / K - cy) / ry, a = Math.atan2(y, x), q = Math.hypot(x, y) / wob(a);
      if (q > 1.18) continue;
      if (q > 1) { if (y < 0) shift(px, py, -1, 0); else shift(px, py, 1, 2); continue; }   // the sunk rim: shaded north, lit south
      if (q > 0.9 && y > 0.3) { set(px, py, WET); continue; }                                 // the thaw line along the sunlit edge
      if (q > 0.84 && y < 0) { set(px, py, IC[0]); continue; }                                 // the north rim's shadow on the ice
      const u = windU(px / K, py / K), v = windV(px / K, py / K);
      const S = vn(u / 7, v / 2.2, sd + 3) - x * 0.18;                                            // snow streaks, more on the windward (west) half
      if (S > 0.62 && q < 0.92) { shift(px, py, S > 0.72 ? 1 : 0, S > 0.72 ? 2 : 1); continue; }
      const wd = Math.hypot((px / K - wx) / (rx * 0.42), (py / K - wy) / (ry * 0.5)) + (vn(px / 2.5, py / 2.5, sd + 5) - 0.5) * 0.5;
      if (wd < 1 && q < 0.8) { set(px, py, ((px + py * 2 + sd) % 11) < 1 && y > -0.2 ? IC[1] : WIN); continue; }   // the window, the sun's sheen across it
      let k = y < -0.1 ? 2 : 3;
      if (((px + py * 2 + sd) % 23) < 2 && q < 0.8) k = 4;
      set(px, py, IC[k]);
    }
    // cracks, from the rim inward, a lit lip on their upper-left side
    for (let c = 0; c < 2 + (rng() * 2 | 0); c++) {
      const a0 = rng() * 6.3;
      let x = P(cx + Math.cos(a0) * rx * 0.8), y = P(cy + Math.sin(a0) * ry * 0.8), a = a0 + Math.PI + (rng() - 0.5) * 0.8;
      for (let k = 0; k < rx * 1.4; k++) {
        a += (rng() - 0.5) * 0.5; x += Math.round(Math.cos(a)); y += Math.round(Math.sin(a) * 0.6);
        const xx = (x / K - cx) / rx, yy = (y / K - cy) / ry;
        if (xx * xx + yy * yy > 0.8) break;
        set(x, y, IC[0]); if (k & 1) set(x - 1, y - 1, IC[4]);
      }
    }
  }

  yield;
  // ---- (upgrade 2026-11-22) wind tails: every standing piece holds a long tongue of snow in its lee,
  // downwind (east-south-east), a lit back on its north side, a blue flank and a sharp shadow on its south
  const TAILS = new Set(["rmspruce", "rmrock", "rmrunestone", "rmskaldstone", "rmcairn", "rmlonghouse", "rmrack", "rmwhale", "rmboat", "rmicefall"]);
  for (const q of DECOR) {
    yield;
    if (q.forest || !TAILS.has(q.t) || q.x < 0 || q.x > W || q.y < 0 || q.y > H) continue;
    const sz = q.s || 1, big = q.t === "rmlonghouse" || q.t === "rmicefall" || q.t === "rmwhale";
    const R = (big ? 7 : q.t === "rmspruce" ? 3.2 : 4) * sz, Lt = R * (big ? 4.2 : 6.5) * (0.8 + hash(q.x, q.y) * 0.5);
    const fx = q.x + (big ? 10 : 3) * sz, fy = q.y + 7;                // the tail leaves the piece's foot on its lee side
    let Lc = 0;                                                       // cut where it would run onto the road or water
    for (let a = 0; a <= Lt; a += 2) { if (!kit.clear(fx + a * WC, fy + a * WS, 1)) break; Lc = a; }
    if (Lc < 6) continue;
    const bx0 = P(fx - R - 2), bx1 = P(fx + Lc * WC + R + 2), by0 = P(fy - R - 2), by1 = P(fy + Lc * WS + R + 2);
    for (let py = by0; py <= by1; py++) for (let px = bx0; px <= bx1; px++) {
      const dx = px / K - fx, dy = py / K - fy, a = dx * WC + dy * WS, b = (-dx * WS + dy * WC) * 1.5;
      if (a < -R * 0.6 || a > Lc) continue;
      const f = Math.max(0, a) / Lt, hw = R * (a < 0 ? Math.sqrt(1 - (a / (R * 0.6)) ** 2) : Math.pow(1 - f, 1.4)) + (vn(px / 3, py / 4, q.x | 0) - 0.5) * 1.2;
      if (hw <= 0.4 || Math.abs(b) > hw) continue;
      const e = b / hw;                                               // -1 north rim .. +1 south rim
      const fade = a > Lc * 0.75 && hash(px, py * 7) < (a - Lc * 0.75) / (Lc * 0.25);   // the tail's end breaks up
      if (fade) continue;
      if (e < -0.6) shift(px, py, 2, 2);
      else if (e < -0.1) shift(px, py, 1, 2);
      else if (e < 0.6) shift(px, py, SX > 0 ? -1 : 1, SX > 0 ? 0 : 2);
      else shift(px, py, -2, 0);
    }
  }

  const ST = STRAW.map(hexRGB);
  yield;
  // ---- scoured ground: the wind has stripped the snow off a few low rises down to frozen earth and dead grass
  const ER = [hexRGB("#3a3036"), hexRGB("#52463f"), hexRGB("#6c5e50"), hexRGB("#8a7a64")];
  const nEarth = 1 + (rng() * 2 | 0);
  for (let n = 0; n < nEarth; n++) {
    yield;
    const rx = 6 + rng() * 9, ry = rx * (0.32 + rng() * 0.12), at0 = spot(rx + 4);
    if (!at0) continue;
    const [cx, cy] = at0, sd = (rng() * 1e5) | 0;
    taken.push([cx, cy, rx + 2]);
    for (let py = P(cy - ry - 2); py <= P(cy + ry + 2); py++) for (let px = P(cx - rx - 3); px <= P(cx + rx + 3); px++) {
      const u = windU(px / K - cx, py / K - cy), v = windV(px / K - cx, py / K - cy);
      const q = Math.hypot(u / rx, v / ry) + (fbm(px / 5, py / 4, sd) - 0.5) * 0.9;
      if (q > 1.05) continue;
      if (q > 0.88) { if (hash(px, py * 3 + sd) < 0.4) set(px, py, ER[hash(px + 1, py) < 0.5 ? 1 : 2]); continue; }   // the ragged, dusted rim
      const nn = vn(u / 6, v / 1.6, sd + 3), lit = -(u / rx) * 0.5 * SX - (v / ry) * 0.6 + (vn(px / 6, py / 6, sd + 4) - 0.5) * 0.5;
      if (nn > 0.62 || (q > 0.7 && nn > 0.45)) { shift(px, py, nn > 0.75 ? 1 : 0, 2); continue; }   // snow streaked over it along the wind
      set(px, py, ER[lit > 0.45 ? 2 : lit > -0.45 ? 1 : 0]);
      if (hash(px, py + sd) < 0.015) set(px, py - 1, ST[2]);   // stubs of dead grass
    }
  }

  yield;
  // ---- animal tracks: a fox's line of prints and a hare's bounding groups, wandering across the open snow
  const print = (px, py) => { shift(px, py, -2, 0); shift(px + (SX > 0 ? 1 : -1), py + 1, 1, 2); };
  const nTrack = 2 + (rng() * 3 | 0);
  for (let n = 0; n < nTrack; n++) {
    yield;
    const at0 = spot(4);
    if (!at0) continue;
    let [x, y] = at0, hd = rng() * 6.3;
    const hare = n % 2 === 1, steps = 26 + (rng() * 30 | 0), stride = hare ? 7 : 2.6;
    for (let k = 0; k < steps; k++) {
      hd += (rng() - 0.5) * 0.5 + Math.sin(k * 0.3 + n) * 0.08;
      x += Math.cos(hd) * stride; y += Math.sin(hd) * stride * 0.7;
      if (x < 6 || y < 6 || x > kit.SW - 6 || y > H - 6 || !kit.clear(x, y, 1)) break;
      const nx = -Math.sin(hd), ny = Math.cos(hd) * 0.7;
      if (hare) {        // two small fore prints behind two long hind prints side by side
        print(P(x - Math.cos(hd) * 1.5), P(y - Math.sin(hd) * 1));
        print(P(x - Math.cos(hd) * 0.6 + nx * 0.4), P(y - Math.sin(hd) * 0.4 + ny * 0.4));
        for (const sgn of [-1, 1]) { const hx = x + Math.cos(hd) * 1.2 + nx * sgn * 0.9, hy = y + Math.sin(hd) * 0.8 + ny * sgn * 0.9; print(P(hx), P(hy)); print(P(hx + Math.cos(hd) * 0.5), P(hy + Math.sin(hd) * 0.35)); }
      } else {
        const sgn = k & 1 ? 1 : -1;
        print(P(x + nx * sgn * 0.5), P(y + ny * sgn * 0.5));
      }
    }
  }

  yield;
  // ---- sastrugi: sharp ridges carved by the wind, in clusters
  const nSas = 4 + (rng() * 4 | 0);
  for (let n = 0; n < nSas; n++) {
    yield;
    const at0 = spot(14);
    if (!at0) continue;
    const [cx, cy] = at0, cnt = 3 + (rng() * 5 | 0);
    for (let k = 0; k < cnt; k++) {
      const sx = cx + (rng() - 0.5) * 22, sy = cy + (rng() - 0.5) * 12;
      if (!free(sx, sy, 3)) continue;
      const len = 5 + rng() * 9, hw = 0.9 + rng() * 1.1, L = Math.round(len * K);
      for (let t = 0; t <= L; t++) {
        const f = t / L, w = Math.max(1, Math.round(hw * K * Math.sin(Math.PI * Math.pow(f, 0.7))));
        const x = P(sx) + Math.round(t * WC), y = P(sy) + Math.round(t * WS);
        shift(x, y - w, 2, 2);                         // the lit crest
        for (let q = 1 - w; q < 0; q++) shift(x, y + q, 1, 2);
        shift(x, y, -1, 0); shift(x, y + 1, -2, 0);    // its blue face and the sharp shadow under it
        if (w > 1) shift(x, y + 2, -1, 0);
      }
    }
  }

  yield;
  // ---- tussocks: dead grass poking out of little drifts
  const nTus = 14 + (rng() * 8 | 0);
  for (let n = 0; n < nTus; n++) {
    yield;
    const at0 = spot(6);
    if (!at0) continue;
    const cnt = 1 + (rng() * 4 | 0);
    for (let k = 0; k < cnt; k++) {
      const tx = at0[0] + (rng() - 0.5) * 14, ty = at0[1] + (rng() - 0.5) * 7;
      if (!free(tx, ty, 2)) continue;
      const bx = P(tx), by = P(ty), wN = 2 + (rng() * 3 | 0);
      // its drift: a lit mound and a blue lee to the east
      for (let q = -wN - 2; q <= wN + 4; q++) { shift(bx + q, by + 1, q < 2 ? 1 : -1, q < 2 ? 2 : 0); if (Math.abs(q) < wN) shift(bx + q, by, 1, 2); }
      const blades = 4 + (rng() * 6 | 0);
      for (let b = 0; b < blades; b++) {
        const ox = Math.round((rng() - 0.5) * wN * 2), hgt = 4 + (rng() * 7 | 0), lean = rng() < 0.65 ? 1 : 0;
        for (let h = 0; h < hgt; h++) {
          const yy = by - h, xx = bx + ox + (lean && h > hgt / 2 ? 1 : 0);
          set(xx, yy, ST[h === hgt - 1 ? 3 : h > hgt / 2 ? 2 : h > 0 ? 1 : 0]);
        }
      }
      taken.push([tx, ty, 3]);
    }
  }

  yield;
  // ---- needles and twigs on the wood's floor; glints on the open snow
  const NE = [hexRGB("#34463c"), hexRGB("#4a5a46"), hexRGB("#5a4a3a")];
  for (let k = 0; k < 2600; k++) {
    yield;
    const x = rng() * kit.SW, y = rng() * H, px = P(x), py = P(y);
    const wd = forestDepthAt(x, y);
    if (wd > -2 && hash(px, py) < 0.5) { const c = NE[(rng() * 3) | 0]; set(px, py, c); if (rng() < 0.4) set(px + 1, py + (rng() < 0.5 ? 1 : -1), c); }
    else if (wd < -10 && k < 700) { const i = py * PW + px; if (own[i] === 1 && tone[i] >= 4) shift(px, py, 2, 2); }
  }
  ctx.putImageData(img, 0, 0);
};

// ---- the road: a trodden track over old flagstones ------------------------
// paintRoad (road.js) has laid the packed snow, its runners and ruts in the
// realm's PATH colours. Over it, in a few stretches, the clans' old road
// shows through: courses of dark flagstones (lengths and widths varying,
// tones from noise patches, never per stone), snow lying in their joints and
// drifted over their ends; churned grit along the lanes. No flags in bends
// (a flag belongs wholly to one arm) nor at the gate's cleft.
const rimeRoad = function* (ctx) {
  if (typeof document === "undefined" || PTS.length < 2) return;
  const R = REALM, seed = (R.seed | 0) % 100000;
  const cv = ctx.canvas, PW = cv.width, PHh = cv.height, K = PW / W;
  const img = ctx.getImageData(0, 0, PW, PHh), d = img.data;
  yield;
  // the old flags: a cool grey only a few steps below the trodden snow
  const STN = ["#4e5a94", "#6272a4", "#7888b4", "#94a4c8", "#bccaea"].map(hexRGB);
  const DUST = [hexRGB("#cddcf4"), hexRGB("#eaf4ff")];
  const GRIT = [hexRGB("#8a8270"), hexRGB("#6e6656")];
  const put = (px, py, c) => { if (px < 0 || py < 0 || px >= PW || py >= PHh) return; const o = (py * PW + px) << 2; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; };
  const half = PATH_HALF - 5;
  yield;
  // where the road bends, no flags
  const bendy = (dd) => { const a0 = angleAt(Math.max(0, dd - 16)), a1 = angleAt(Math.min(TOTAL_LEN, dd + 16)); let da = Math.abs(a1 - a0); if (da > Math.PI) da = 2 * Math.PI - da; return da > 0.06; };
  yield;
  // courses: boundaries along the road
  const courses = [];
  for (let s = 0, k = 0; s < TOTAL_LEN; k++) { courses.push(s); s += 8 + hash(k, seed + 3) * 8; }
  let ci = 0;
  for (let dd = 70; dd < TOTAL_LEN - 50; dd += 0.5 / K * 2) {
    const patch = vn(dd / 60, 0.5, seed + 31);
    if (patch < 0.72 || bendy(dd)) continue;
    while (ci < courses.length - 2 && courses[ci + 1] <= dd) ci++;
    const c0 = courses[ci], c1 = courses[ci + 1], fu = (dd - c0) / (c1 - c0);
    const [x0, y0] = posAt(dd), a = angleAt(dd), nx = -Math.sin(a), ny = Math.cos(a);
    for (let o = -half; o <= half; o += 0.5) {
      // stones across this course: widths 5-9, the joints staggered by course
      let acc = -half - hash(ci, seed) * 6, si = 0, w = 0;
      while (acc <= o) { w = 7 + hash(ci * 13 + si, seed + 9) * 7; acc += w; si++; }
      // only some stones show at all: the rest lie under the snow
      const sid = ci * 31 + si;
      const want = (patch - 0.72) * 2.2 - 0.05 - Math.pow(Math.abs(o) / half, 2) * 0.4;
      if (hash(sid, seed + 17) > want) continue;
      const fo = (o - (acc - w)) / w;
      // each stone's edge broken: corners rounded off, a ragged snow line
      const ex = Math.min(fu, 1 - fu) * (c1 - c0), ey = Math.min(fo, 1 - fo) * w;
      const rag = (hash(Math.round(dd * 4), Math.round(o * 4) + sid) - 0.5) * 1.2;
      if (ex < 0.6 + rag * 0.5 || ey < 0.6 + rag * 0.5 || Math.hypot(Math.max(0, 1.8 - ex), Math.max(0, 1.8 - ey)) > 1.5 + rag) continue;
      const px = Math.round((x0 + nx * o) * K), py = Math.round((y0 + ny * o) * K);
      // snow dusting over it in drifts; a lit upper-left edge, a shaded lower
      const dust = vn(dd / 4, o / 4, seed + 41);
      if (dust > 0.7) { put(px, py, DUST[dust > 0.8 ? 1 : 0]); continue; }
      const edgeLit = (ex < 1.3 && fu < 0.5) || (ey < 1.3 && fo < 0.5), edgeDk = (ex < 1.3 && fu >= 0.5) || (ey < 1.3 && fo >= 0.5);
      const tn = 1.6 + (vn(dd / 22, o / 16, seed + 51) - 0.5) * 1.6 + (edgeLit ? 1 : 0) - (edgeDk ? 1 : 0);
      put(px, py, STN[Math.max(0, Math.min(4, Math.round(tn)))]);
    }
  }
  yield;
  // churned grit along the lanes, sparse
  const rng = mulberry((R.seed ^ 0x77a1) >>> 0);
  for (let k = 0; k < TOTAL_LEN * 0.9; k++) {
    const dd = rng() * TOTAL_LEN, lane = [-18, 0, 18][(rng() * 3) | 0] + (rng() - 0.5) * 8;
    const [x0, y0] = posAt(dd), a = angleAt(dd);
    const px = Math.round((x0 - Math.sin(a) * lane) * K), py = Math.round((y0 + Math.cos(a) * lane) * K);
    put(px, py, GRIT[rng() < 0.6 ? 0 : 1]); if (rng() < 0.5) put(px + 1, py, GRIT[0]);
  }
  ctx.putImageData(img, 0, 0);
};


// (upgrade 2026-11-22) a spruce as boughs, not a stack of triangles: nine drooping skirts, each with a
// ragged needle hem whose tips dip, wider on one side than the other; snow lies ON each bough in a lumpy
// load thicker by the trunk (lit on top, its blue-violet lee under the lip), clumps hang at a few tips,
// dark gaps between the skirts show the shade inside the tree. Footprint and height as before.
const rmspruce = (ctx, x, y, s, o) => {
  const gy = y + 8, band = o.forest ? o.band || 0 : 0, sd = o.seed | 0, S = s * U;
  const H = (42 + (o.v % 2) * 6) * S, w0 = (11.6 + hash(sd, 1) * 2) * S, lean = (hash(sd, 2) - 0.5) * 3 * s;
  if (!o.forest) vShade(ctx, x, gy, 10 * S, 3, w0 * 1.5, 4 * S / 1.4, 0.28);
  sculpt(Math.ceil(w0 * 2.6) + 20, Math.ceil(H) + 26, 12, (ob, M) => {
    const NEED = mat(["#17544c", "#134842", "#0f3e3b"][band], { contrast: 1.4 });
    const INNER = mat(["#0c302e", "#0a2a28", "#082422"][band], { contrast: 0.6 });
    const N = 9;
    ob.part(); ob.capsule(0, 0, 2.6 * s, lean * 0.2, -10 * s, 2.2 * s, M.wood, 0, { round: 1 });
    // the dark heart of the tree, seen between the skirts
    ob.part(); ob.poly([[lean, -H + 4 * s], [lean + w0 * 0.42, -10 * s], [lean * 0.2, -6 * s], [-w0 * 0.42, -10 * s]], INNER, -1, { round: 0.6 });
    const bandH = (H - 12 * s) / N;
    for (let i = 0; i < N; i++) {
      const f = i / N, by = -7 * s - (H - 13 * s) * f, cx = lean * f, th = bandH * 1.55, z = i * 0.6;
      const tw = w0 * (1 - f * 0.84) * (1 + (hash(sd, i + 5) - 0.5) * 0.16);
      const wl = tw * (0.9 + hash(sd, i + 21) * 0.2), wr = tw * (0.9 + hash(sd, i + 33) * 0.2);
      const droop = (1.6 + tw * 0.12) * (1 - f * 0.5);
      // the skirt: apex, then down each side to a dipping tip, then a ragged hem back to the trunk
      const pts = [[cx - tw * 0.08, by - th], [cx + tw * 0.08, by - th]];
      pts.push([cx + wr * 0.55, by - th * 0.42], [cx + wr, by + droop]);
      const teeth = Math.max(3, Math.round(tw / 2.2));
      for (let k = 1; k < teeth * 2; k++) {
        const u = 1 - k / teeth;                                   // 1 .. -1 across the hem
        const side = u >= 0 ? wr : wl, xx = cx + u * side;
        const sag = droop * Math.abs(u) * 0.75 + 1.2 + (k % 2 ? 1.6 + hash(sd * 3 + i, k) * 1.2 : 0);
        pts.push([xx, by + sag - (1 - Math.abs(u)) * 0.6]);
      }
      pts.push([cx - wl, by + droop], [cx - wl * 0.55, by - th * 0.42]);
      ob.part(); ob.poly(pts, NEED, z, { round: 0.9, ny: -0.05 });
      // its snow load: thick by the trunk, thinning to the tips, a lumpy lower lip
      const ld = 0.5 + hash(sd, i + 60) * 0.25, sp = [[cx - tw * 0.1, by - th - 0.6], [cx + tw * 0.1, by - th - 0.6]];
      const lipN = 6;
      sp.push([cx + wr * 0.86, by - th * 0.05 + droop * 0.5]);
      for (let k = 0; k <= lipN * 2; k++) {
        const u = 1 - k / lipN, side = u >= 0 ? wr : wl;
        const yy = by - th * (0.1 + ld * 0.16) * (1 - Math.abs(u) * 0.5) + droop * Math.abs(u) * 0.45 + (k % 2 ? 0.9 : -0.2) * (0.6 + hash(sd + i, k + 90));
        sp.push([cx + u * side * 0.9, yy]);
      }
      sp.push([cx - wl * 0.86, by - th * 0.05 + droop * 0.5]);
      ob.part(); ob.poly(sp, M.snow, z + 0.3, { round: 0.85, ny: -0.4 });
      // the lee under the lip: a band of shaded snow on the bough's east half
      ob.part(); ob.poly([[cx + tw * 0.1, by - th * 0.35], [cx + wr * 0.8, by - th * 0.02 + droop * 0.5], [cx + wr * 0.6, by + droop * 0.4 + 0.6], [cx + tw * 0.15, by - th * 0.18]], M.snowB, z + 0.25, { round: 0.5, ny: 0.2 });
      // a clump hanging off a tip now and then
      if (i < N - 2 && hash(sd, i + 77) < 0.55) {
        const lt = hash(sd, i + 88) < 0.5 ? -1 : 1, tx = cx + lt * (lt > 0 ? wr : wl) * 0.92;
        ob.part(); ob.ellipse(tx, by + droop - 0.6, 1.5, 1.1, M.snow, z + 0.35, { round: 0.9 });
      }
    }
    ob.part(); ob.capsule(lean, -H + 2 * s, 0.9, lean, -H - 4, 0.5, M.woodDk, 6, {});
    ob.part(); ob.ellipse(lean, -H + 0.5, 2.4, 1.7, M.snow, 7, { round: 0.9 });
  }, ctx, x, gy);
};

// ---- black scoured rock ------------------------------------------------------
const rockShape = (x, gy, w, h, sd, v) => {
  const n = 9, pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, a = Math.PI * (1 + t);           // the upper half, west to east
    const j = 1 + (hash(sd + v * 17, k) - 0.5) * 0.5 * (k % 2 ? 1.2 : 0.7);
    pts.push([x + Math.cos(a) * w * j, gy + Math.sin(a) * h * j * (v === 2 ? 0.7 : 1) - (v === 3 && k > n / 2 ? h * 0.25 : 0)]);
  }
  return pts;
};
// ============ LOOK C PIECES, SCULPTED (the pixel sculptor, pix/pix.js) ============
// The clans' props re-sculpted the way the Iron's irspruce / ircrag are: each piece is built from parts
// in art pixels (RES per board unit) round its foot, shaded under ONE sun from the upper left, inked in a
// one-pixel line tinted from its own material, and baked into the decor sprite, so footprints and feet are
// as they were. Look C "bold": bright snow on every top and lee, deep blue-violet shadow, sea-teal and
// ochre paint, big snow loads. They are listed in RIME_ART.flat (no 2-px ring); the old painters are gone.
const Q = 1 / RES, U = 2;                                   // one art pixel in board units; art pixels per unit
const PXM = {};
const MM = () => PXM.snow ? PXM : Object.assign(PXM, {
  snow: mat("#cddcf4", { contrast: 1.85 }), snowB: mat("#a9c0e6", { contrast: 1.3 }),
  rock: mat("#4a4878", { contrast: 0.95 }), rockDk: mat("#3c3a64"), rockLt: mat("#6e6caa", { contrast: 0.9 }),
  iceB: mat("#8fb8cc", { contrast: 1.4 }), iceLt: mat("#cfe8f2", { contrast: 1.2 }), iceDk: mat("#4e7690"), wet: mat("#1f3a4a", { contrast: 0.8 }),
  seal: mat("#a49c94", { contrast: 1.7 }), sealDk: mat("#5e5660", { contrast: 1.2 }), sealHd: mat("#6a626c", { contrast: 1.5 }), eye: flat("#1a1618"),
  stone: mat("#8c8a98", { contrast: 1.4 }), wallA: mat("#7e7a88"), wallB: mat("#64606f"),
  wood: mat("#76583c"), woodDk: mat("#4a3426"), log: mat("#8e6e48"), logEnd: mat("#c9a574"),
  hull: mat("#6e5440"), hull2: mat("#5a4636"), tar: mat("#3a3234"),
  teal: mat("#2f8a84"), ochre: mat("#d49a30"), red: mat("#bd4a3e"),
  bone: mat("#e8e0cc", { contrast: 1.7 }), boneFar: mat("#c0b8a2", { contrast: 1.5 }), runeGold: flat("#e8b650"), runeTeal: flat("#3aa098"), runeDk: flat("#2c2a3a"), dark: mat("#2a2230"),
  turf: mat("#66704a"), turfDk: mat("#454e36"), straw: mat("#9a8658", { contrast: 0.7 }),
  fish: mat("#a8926e"), fishDk: mat("#4e443a"), steel: mat("#c4c8d0"),
});
// build a sculpt round the foot (0,0): `above` / `below` art pixels of room, `w` across
const sculpt = (w, above, below, build, ctx, x, gy) => {
  const obj = new Pix(w, above + below, w >> 1, above);
  build(obj, MM());
  const img = obj.resolve({ line: "tint", sun: decorSun() }), cv = toCanvas(img);
  ctx.drawImage(cv, x - img.ox * Q, gy - img.oy * Q, img.w * Q, img.h * Q);
};
// the cast shadow in blue-violet: rows of whole art pixels, its rim broken
const vShade = (ctx, x, gy, cx, cy, rx, ry, a) => {
  if (longShade()) return;
  ctx.fillStyle = `${VIO}${a})`;
  for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
    const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry, d = u * u + v * v;
    if (d > 1 || (d > 0.62 && (i + j) & 1)) continue;
    ctx.fillRect(x + i * Q, gy + j * Q, Q, Q);
  }
};
// a chain of capsules along a curve: p(t) -> [x, y], radius r0 -> r1
const along = (o, p, n, r0, r1, m, z, opt = {}) => {
  let a = p(0);
  for (let k = 1; k <= n; k++) {
    const b = p(k / n);
    o.capsule(a[0], a[1], r0 + (r1 - r0) * ((k - 1) / n), b[0], b[1], r0 + (r1 - r0) * (k / n), m, z, opt);
    a = b;
  }
};
const bez = (a, b, c, d) => (t) => { const m = 1 - t; return [m * m * m * a[0] + 3 * m * m * t * b[0] + 3 * m * t * t * c[0] + t * t * t * d[0], m * m * m * a[1] + 3 * m * m * t * b[1] + 3 * m * t * t * c[1] + t * t * t * d[1]]; };
const SNOW_N = { n: [-0.25, -0.55, 0.8], round: 0.35 };
// a lump of snow: lit crown, blue lee
const lump = (o, M, cx, cy, rx, ry, z = 5) => { o.part(); o.ellipse(cx, cy, rx, ry, M.snow, z, { round: 0.85 }); };
const bank = (o, M, cx, rx, z = 6) => { o.part(); o.ellipse(cx, -0.5, rx, Math.max(2, rx * 0.26), M.snow, z, { round: 0.8 }); };
const jit = (a, b) => hash(a * 7.31 + b * 3.7, b + 11);

// ---- the cairn ---------------------------------------------------------------------
const rmcairn = (ctx, x, y, s, o) => {
  const gy = y + 8, sd = o.seed | 0, S = s * U;
  vShade(ctx, x, gy, 8 * S, 2, 9 * S, 3.2 * S, 0.26);
  sculpt(Math.ceil(44 * S) + 16, Math.ceil(34 * S) + 24, 10, (ob, M) => {
    const courses = [[9, 3], [7.5, 2.6], [6, 2.4], [4.4, 2.2], [3, 2]];
    let yy = 0;
    courses.forEach(([cw, ch], ri) => {
      const cx = (jit(sd, ri) - 0.5) * 3.2 * s, hw = cw * S * (0.9 + jit(sd, ri + 9) * 0.2), hh = ch * S, tl = (jit(sd, ri + 20) - 0.5) * 2.4 * s;
      ob.part(); ob.poly([[cx - hw, yy], [cx - hw * 0.94, yy - hh + tl], [cx + hw * 0.9, yy - hh - tl], [cx + hw, yy]], ri % 2 ? M.rockDk : M.rock, ri * 0.4, { round: 0.65, ny: -0.1 });
      ob.part(); ob.rect(cx - hw * (0.3 - jit(sd, ri + 4) * 0.4), yy - hh + 1, 1, hh - 1, M.rockDk, ri * 0.4 + 0.1, { bias: -1 });
      ob.part(); ob.poly([[cx - hw * 0.98, yy - hh + tl + 0.5], [cx - hw * 0.4, yy - hh + tl - 1.5 - jit(sd, ri) * 1.5], [cx + hw * (0.1 + jit(sd, ri + 30) * 0.7), yy - hh - tl - 0.5], [cx + hw * 0.5, yy - hh - tl + 1]], M.snow, ri * 0.4 + 0.3, SNOW_N);
      yy -= hh * 0.92;
    });
    ob.part(); ob.ellipse(0, yy - 1, 4.4 * s, 1.8, M.snow, 4, { round: 0.8 });
    // a clan's teal rag on a stick
    ob.part(); ob.capsule(1, yy, 0.9, 1, yy - 15 * s, 0.8, M.woodDk, 4.5, {});
    ob.part(); ob.poly([[1.6, yy - 15 * s], [8 * s + 2, yy - 14 * s], [6.5 * s, yy - 12 * s], [8 * s, yy - 10.4 * s], [1.6, yy - 10.6 * s]], M.teal, 5, { n: [-0.3, -0.2, 0.9] });
    bank(ob, M, -13 * s, 7 * s);
  }, ctx, x, gy);
};

// ---- rune stone and skald's stone ------------------------------------------------------
const slabPts = (w, h, head) => {
  const pts = [[-w, 0]];
  if (head) {
    pts.push([-w * 0.82, -h * 0.62], [-w * 1.12, -h * 0.72]);
    for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 + k / 8); pts.push([Math.cos(a) * w * 1.16, -h * 0.74 + Math.sin(a) * h * 0.28]); }
    pts.push([w * 1.12, -h * 0.72], [w * 0.82, -h * 0.62]);
  } else {
    pts.push([-w * 0.96, -h * 0.7]);
    for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 + k / 8); pts.push([Math.cos(a) * w * 0.94 + w * 0.06, -h * 0.72 + Math.sin(a) * h * 0.3]); }
    pts.push([w * 0.9, -h * 0.6]);
  }
  pts.push([w, 0]);
  return pts;
};
const rmrunestone = (ctx, x, y, s, o) => {
  const gy = y + 8, sd = o.seed | 0, w = 5.5 * s * U, h = 21 * s * U;
  vShade(ctx, x, gy, 9 * s * U, 2, 8 * s * U, 3.2 * s * U / 1.4, 0.26);
  sculpt(Math.ceil(w * 3.4) + 16, Math.ceil(h * 1.15) + 20, 10, (ob, M) => {
    ob.part(); ob.poly(slabPts(w, h, 0), M.stone, 0, { round: 1, ny: -0.05 });
    const sid = ob._pid;
    // the serpent band, cut and painted: teal edge, ochre core, looping down the face
    const band = (t) => {
      const q = t * 3.1, bx = Math.sin(q * 2.1 + 0.4) * w * 0.55, by = -3 - t * h * 0.78 + Math.sin(q * 4.2) * 1.4;
      return [bx, by];
    };
    ob.part(); along(ob, band, 28, 2.0, 2.0, M.teal, 1, { round: 0.8 });
    ob.part(); along(ob, band, 28, 1.0, 1.0, M.runeGold, 2, {});
    const hd = band(1);
    ob.part(); ob.ellipse(hd[0], hd[1], 2.8, 2.2, M.ochre, 2.5, { round: 0.9 });
    ob.part(); ob.dot(hd[0] + 0.5, hd[1] - 0.5, M.teal, 3, {});
    // runes: short cut ticks beside the band
    // (upgrade 2026-11-22) runes cut beside the band: a stave and its branches, deep enough to read
    for (let k = 0; k < 7; k++) {
      const t = (k + 0.5) / 7, b = band(t), d = k % 2 ? 4.6 : -4.6, rx = b[0] + d, ry = b[1];
      ob.part(); ob.line(rx, ry - 2.5, rx, ry + 2.5, M.runeDk, 1.5, {});
      const g = (sd + k) % 4;
      if (g === 0) ob.line(rx, ry - 2.5, rx + 2, ry - 0.5, M.runeDk, 1.5, {});
      else if (g === 1) { ob.line(rx, ry - 1.5, rx + 2, ry - 2.5, M.runeDk, 1.5, {}); ob.line(rx, ry, rx + 2, ry - 1, M.runeDk, 1.5, {}); }
      else if (g === 2) ob.line(rx - 1.5, ry - 1, rx + 1.5, ry + 1, M.runeDk, 1.5, {});
      else ob.line(rx, ry - 2.5, rx - 2, ry - 0.5, M.runeDk, 1.5, {});
    }
    // lichen: ochre-orange crusts and pale grey-green rosettes on the stone's face, its foot dark with damp
    for (let k = 0; k < 9; k++) { const lx = (jit(sd, k + 60) - 0.5) * w * 1.6, ly = -h * (0.1 + jit(sd, k + 70) * 0.75); ob.part(); ob.dot(lx, ly, k % 3 ? M.ochre : M.iceLt, 0.8, {}); if (k % 2) ob.dot(lx + 1, ly + 1, M.ochre, 0.8, {}); }
    ob.toneLine(-w * 0.95, -2, w * 0.95, -2, -1, sid); ob.toneLine(-w * 0.95, -3, w * 0.9, -3, -1, sid);
    ob.part(); ob.poly([[-w * 0.92, -h * 0.84], [-w * 0.3, -h * 1.03], [w * 0.5, -h * 1.0], [w * 0.92, -h * 0.82], [w * 0.2, -h * 0.9], [-w * 0.3, -h * 0.8]], M.snow, 3, SNOW_N);
    bank(ob, M, -w * 0.9, 7 * s, 6);
  }, ctx, x, gy);
};
const rmskaldstone = (ctx, x, y, s, o) => {
  const gy = y + 8, sd = o.seed | 0, w = 5.2 * s * U, h = 30 * s * U;
  vShade(ctx, x, gy, 10 * s * U, 2, 9 * s * U, 3 * s * U / 1.4, 0.26);
  sculpt(Math.ceil(w * 3.6) + 16, Math.ceil(h * 1.15) + 20, 10, (ob, M) => {
    ob.part(); ob.poly(slabPts(w, h, 1), M.stone, 0, { round: 1, ny: -0.05 });
    const pid = ob._pid;
    for (const f of [0.66, 0.34]) ob.toneLine(-w * 1.0, -h * f, w * 1.0, -h * f, -1, pid);
    // the sun-wheel in the head: an ochre ring, spokes
    const wy = -h * 0.84, wr = w * 0.62;
    ob.part(); for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; ob.dot(Math.cos(a) * wr, wy + Math.sin(a) * wr * 0.9, M.runeGold, 2, {}); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ob.line(Math.cos(a) * wr, wy + Math.sin(a) * wr * 0.9, -Math.cos(a) * wr, wy - Math.sin(a) * wr * 0.9, M.runeGold, 2, {}); }
    ob.dot(0, wy, M.runeTeal, 2.5, {});
    // the ship under sail, teal hull, ochre sail, prow and stern curling
    const sy = -h * 0.4;
    ob.part(); ob.poly([[-w * 0.8, sy - 3], [w * 0.8, sy - 3], [w * 0.5, sy], [-w * 0.5, sy]], M.teal, 2, { n: [0, 0.1, 0.95] });
    ob.part(); ob.line(-w * 0.82, sy - 3, -w * 0.9, sy - 6, M.teal, 2, {}); ob.part(); ob.line(w * 0.82, sy - 3, w * 0.92, sy - 6, M.teal, 2, {});
    ob.part(); ob.poly([[-w * 0.4, sy - 15], [w * 0.4, sy - 15], [w * 0.34, sy - 5], [-w * 0.34, sy - 5]], M.ochre, 2, { round: 0.6 });
    ob.toneLine(-w * 0.1, sy - 15, -w * 0.08, sy - 6, -1, ob._pid); ob.toneLine(w * 0.18, sy - 15, w * 0.16, sy - 6, -1, ob._pid);
    ob.part(); ob.line(0, sy - 17, 0, sy - 3, M.woodDk, 2.5, {});
    // waves, a row of teal dashes
    ob.part(); for (let k = 0; k < 5; k++) { ob.line(-w * 0.8 + k * w * 0.4, -h * 0.2 + (k % 2), -w * 0.8 + k * w * 0.4 + 2, -h * 0.2 + (k % 2), M.runeTeal, 2, {}); }
    ob.part(); ob.poly([[-w * 1.14, -h * 0.9], [-w * 0.4, -h * 1.04], [w * 0.6, -h * 1.03], [w * 1.12, -h * 0.88], [0, -h * 0.94]], M.snow, 3, SNOW_N);
    ob.part(); ob.poly([[-w * 1.1, -h * 0.72], [-w * 0.5, -h * 0.74], [-w * 0.45, -h * 0.68], [-w * 1.08, -h * 0.66]], M.snow, 3, SNOW_N);
    bank(ob, M, -w * 0.9, 7 * s, 6);
  }, ctx, x, gy);
};

// ---- whale bones ---------------------------------------------------------------------------
const rmwhale = (ctx, x, y, s, o) => {
  const gy = y + 8, sd = o.seed | 0, v = o.v % 2, S = s * U;
  vShade(ctx, x, gy, 8 * S, 2.5, 26 * S, 4.2 * S / 1.2, v ? 0.3 : 0.26);
  sculpt(Math.ceil(66 * S) + 20, Math.ceil(32 * S) + 24, 16, (ob, M) => {
    if (v === 0) {
      // ribs hooking up out of the snow from a buried spine, all bowed one way, tallest at the chest
      // (upgrade 2026-11-22) each rib is an ARCH: up from the spine half-buried on the north, over, and down into
      // the snow on the south; the far leg in shade, the near leg lit, a snow load on every crown
      const n = 6;
      ob.part(); for (let k = 0; k < 9; k++) ob.ellipse((-20 + k * 4.4) * S, (-5.5 + k * 0.3) * S, 2.4 * s, 1.8 * s, M.boneFar, -0.5, { round: 0.8 });
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1), bx = (-17 + t * 30) * S, by = (-5 + t * 0.6) * S, fy = (0.5 + t * 0.6) * S;
        const hg = (9 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 9) * S;
        const top = [bx + 2 * s, by - hg];
        ob.part(); along(ob, bez([bx, by], [bx - 3 * s, by - hg * 0.6], [top[0] - 4 * s, top[1]], top), 8, 1.9 * s, 1.3 * s, M.boneFar, 0, { round: 1 });
        ob.part(); along(ob, bez(top, [top[0] + 5 * s, top[1]], [bx + 6 * s, fy - hg * 0.45], [bx + 4 * s, fy]), 9, 1.3 * s, 1.9 * s, M.bone, 2 + k * 0.05, { round: 1 });
        ob.part(); ob.ellipse(top[0] + 1, top[1] - 1.4 * s, 2.8 * s, 1.1 * s, M.snow, 4, { round: 0.8 });
        lump(ob, M, bx + 4 * s, fy + 0.5, 4.4 * s, 1.8 * s, 6);
        lump(ob, M, bx, by + 0.5, 3.6 * s, 1.5 * s, 1);
      }
      bank(ob, M, -20 * S, 11 * s, 7); bank(ob, M, 10 * S, 12 * s, 7);
    } else {
      // the skull: a long flat rostrum ending in the brain-case, the jaw beside it
      const P = (a, b) => [a * S, b * S];
      ob.part(); ob.poly([P(-22, -3), P(-4, -6.5), P(8, -10), P(15, -8), P(16, -1), P(6, 0), P(-8, -0.5), P(-22, -1.5)], M.bone, 1, { round: 0.3, ny: -0.35 });
      ob.part(); ob.ellipse(9 * S, -4.5 * S, 3.6 * s, 2.6 * s, M.runeDk, 2, {});
      ob.part(); ob.poly([P(-22, -1.5), P(-8, -0.5), P(6, 0), P(16, -1), P(15, -3), P(2, -2.5), P(-12, -2.2)], M.boneFar, 1.4, { round: 0.2, ny: 0.3 });
      ob.part(); ob.line(-19 * S, -3.1 * S, -16 * S, -3.3 * S, M.runeDk, 2, {}); ob.line(-6 * S, -5.4 * S, 2 * S, -6.4 * S, M.boneFar, 2, { noLine: true, bias: -1 });
      ob.toneLine(-20 * S, -2.6 * S, 2 * S, -2.6 * S, -1, ob._pid - 1);
      ob.part(); ob.poly([P(2, -8), P(8, -10.3), P(14, -8.6), P(8, -8.2)], M.snow, 3, SNOW_N);
      ob.part(); ob.poly([P(-18, -4), P(-10, -5), P(-6, -5.6), P(-14, -3.4)], M.snow, 3, SNOW_N);
      ob.part(); along(ob, bez(P(-18, 4), P(-10, 1), P(2, 0.6), P(12, 4.5)), 12, 2.4 * s, 1.6 * s, M.boneFar, 0, { round: 1 });
      for (let k = 0; k < 8; k++) { const a = bez(P(-18, 4), P(-10, 1), P(2, 0.6), P(12, 4.5))((k + 0.5) / 8); ob.dot(a[0], a[1] - 3 * s - 1, M.bone, 0.5, {}); }
      bank(ob, M, -16 * S, 9 * s, 7);
    }
  }, ctx, x, gy);
};

// ---- boats ---------------------------------------------------------------------------------
// a hull's side in clinker: strakes, the upper lap overhanging the lower (higher z) so its shadow falls on the one below
const clinker = (ob, top, keel, x0, x1, mats, z0, dir = 1) => {
  const n = mats.length, N = 24;
  for (let b = 0; b < n; b++) {
    const t0 = b / n, t1 = (b + 1) / n, up = [], dn = [];
    for (let k = 0; k <= N; k++) {
      const u = -1 + 2 * k / N, xx = x0 + (x1 - x0) * (k / N), ya = top(u), yb = keel(u);
      up.push([xx, ya + (yb - ya) * t0]); dn.push([xx, ya + (yb - ya) * t1 + 0.5]);
    }
    ob.part(); ob.poly([...up, ...dn.reverse()], mats[b], z0 - b * 0.3, { n: [0, -0.2, 0.9], ny: -0.2 });
  }
};
const rmboat = (ctx, x, y, s, o) => {
  const gy = y + 8 + 2 * s, S = s * U, L = 13 * S, H = 5 * S, dir = o.v % 2 ? -1 : 1;
  vShade(ctx, x, gy, 4 * S, 2, L * 1.25, 3 * S / 1.5, 0.28);
  sculpt(Math.ceil(L * 2) + 30, Math.ceil(H) + 22, 14, (ob, M) => {
    const base = -1.4 * S;
    for (const k of [-0.62, 0.58]) { ob.part(); ob.ellipse(k * L, base + 0.5, 3.4 * s, 2.2 * s, M.rock, 0, { round: 0.9 }); }
    const prof = (u) => base - H * (1 - u * u) - (u * dir > 0.8 ? (u * dir - 0.8) * 12 * s : 0);
    const top = (u) => prof(u), bot = () => base + 1;
    clinker(ob, (u) => top(u), bot, -L, L, [M.hull, M.hull2, M.teal], 2);
    ob.part(); ob.poly([...Array.from({ length: 17 }, (_, k) => { const u = -0.85 + k * 0.106; return [u * L, prof(u) - 1.4]; }), ...Array.from({ length: 17 }, (_, k) => { const u = 0.85 - k * 0.106; return [u * L, prof(u) + 1.6 + Math.sin(k * 1.7) * 0.4]; })], M.snow, 5, SNOW_N);
    // (upgrade 2026-11-22) the keel lit along its spine, a pair of oars laid against the hull, icicles
    // under the gunwale, a drift banked against the lee end
    for (let k = 0; k < 16; k++) { const u0 = -0.78 + k * 0.1, u1 = u0 + 0.1; ob.toneLine(u0 * L, prof(u0) - 0.6, u1 * L, prof(u1) - 0.6, 1); }
    for (const q of [0, 1]) { ob.part(); ob.capsule(-dir * L * (0.2 - q * 0.12), base + 1.5 - q, 0.8, dir * L * (0.55 + q * 0.1), base - H * 0.55 - q, 0.7, M.wood, 4.5 + q * 0.1, { round: 0.9 }); }
    ob.part(); ob.ellipse(dir * L * 0.62, base - H * 0.5, 1.6 * s, 0.9, M.wood, 4.6, { round: 0.6 });
    for (let k = 0; k < 6; k++) { const ix = -L * 0.7 + k * L * 0.28; ob.part(); ob.line(ix, base + 0.5, ix, base + 1.5 + (k % 2), M.iceLt, 4.4, {}); }
    ob.part(); ob.ellipse(dir * L * 1.02, base + 0.2, 5 * s, 2.4 * s, M.snow, 5.5, { round: 0.85 });
    bank(ob, M, -L * 0.95, 8 * s, 6);
  }, ctx, x, gy);
};
const rmlongship = (ctx, x, y, s, o) => {
  const dir = o.v % 2 ? -1 : 1, gy = y + 8 + 6 * s, S = s * U, L = 30 * S, H = 7.5 * S;
  const X = (u) => u * L * dir, keel = (u) => -1.5 * S - Math.pow(Math.abs(u), 3) * 4 * S, rail = (u) => -1.5 * S - H - Math.pow(Math.abs(u), 2.4) * 3.5 * S;
  vShade(ctx, x, gy, 7 * S, 3, L * 1.12, 4.2 * S / 1.5, 0.3);
  sculpt(Math.ceil(L * 2) + 60, Math.ceil(H + 34 * S) + 28, 14, (ob, M) => {
    // rollers under the keel
    for (const u of [-0.55, 0, 0.55]) { ob.part(); ob.ellipse(X(u), 0.6, 1.5 * S, 1.2 * S, M.wood, -1, { round: 0.9 }); }
    clinker(ob, rail, keel, X(-1), X(1), [M.teal, M.hull, M.hull2, M.hull, M.hull2], 2);
    ob.part(); along(ob, (t) => { const u = -1 + 2 * t; return [X(u), rail(u) - 0.5]; }, 30, 1.3, 1.3, M.wood, 4, { round: 0.8 });
    // prow and stern posts curling up; the dragon's head on the prow
    for (const end of [1, -1]) {
      const u = end * 0.97, bx = X(u), by = rail(u), up = (end === 1 ? 13 : 10) * S, k = end * dir;
      ob.part(); along(ob, bez([bx - k * 4 * s, by + 4 * s], [bx + k * 6 * s, by + 2], [bx + k * 6 * s, by - up * 0.55], [bx + k * 3 * s, by - up]), 10, 2.6 * s, 1.5 * s, M.hull2, 3, { round: 1 });
      if (end === 1) {
        const hx = bx + k * 3 * s, hy = by - up;
        ob.part(); ob.poly([[hx - k * 4 * s, hy - 4.4 * s], [hx + k * 13 * s, hy - 1.6 * s], [hx + k * 12 * s, hy + 3.4 * s], [hx - k * 1 * s, hy + 5 * s]], M.ochre, 4, { round: 0.5, ny: -0.2 });
        ob.part(); ob.dot(hx + k * 2.4 * s, hy - 1 * s, M.teal, 5, {}); ob.part(); ob.dot(hx + k * 2.4 * s + 1, hy - 1 * s, M.teal, 5, {});
        for (let q = 0; q < 3; q++) { ob.part(); ob.ellipse(hx - k * (2 + q * 2) * s, hy - (3.5 + q * 1.4) * s, 1.4, 1.4, M.woodDk, 3.5, {}); }
        ob.part(); ob.ellipse(hx + k * 0.5, hy - 4 * s, 3.4 * s, 1.1, M.snow, 5, { round: 0.8 });
      } else { ob.part(); ob.ellipse(bx + k * 2.4 * s, by - up - 1, 2.8 * s, 2.8 * s, M.ochre, 4, { round: 1 }); }
    }
    // the mast and yard along the deck on two crutches, the sail furled and striped
    const yy = rail(0) - 12 * s;
    for (const u of [-0.45, 0.4]) { ob.part(); ob.capsule(X(u), rail(u) - 1, 1, X(u), yy + 1, 1, M.woodDk, 2.5, {}); }
    ob.part(); ob.capsule(X(-0.62), yy, 1.4, X(0.62), yy, 1.4, M.wood, 3, { round: 1 });
    for (let k = 0; k < 8; k++) { const u0 = X(-0.5 + k * 0.125), u1 = X(-0.5 + (k + 1) * 0.125); ob.part(); ob.poly([[Math.min(u0, u1), yy + 1], [Math.max(u0, u1), yy + 1], [Math.max(u0, u1), yy + 5.5 * s], [Math.min(u0, u1), yy + 5.5 * s]], k % 2 ? M.ochre : M.red, 2.8, { n: [0, 0.2, 0.9], round: 0.2 }); }
    ob.part(); ob.capsule(X(-0.5), yy - 1.8, 1, X(0.5), yy - 1.8, 1, M.snow, 4, { round: 0.7 });
    // shields along the rail, on the hull's side
    for (let k = 0; k < 9; k++) {
      const u = -0.68 + k * 0.17, cx = X(u), cy = rail(u) + 4.6 * S / 1.2;
      ob.part(); ob.ellipse(cx, cy, 4.3 * s, 4.3 * s, k % 2 ? M.teal : M.ochre, 5, { round: 1 });
      ob.part(); ob.ellipse(cx - 0.2, cy - 0.2, 1.3, 1.3, M.steel, 6, { round: 1 });
    }
    bank(ob, M, X(-0.9), 12 * s, 7);
  }, ctx, x, gy);
};

// ---- a fish-drying rack ---------------------------------------------------------------------
const rmrack = (ctx, x, y, s, o) => {
  const gy = y + 8, S = s * U, span = 14 * S, hh = 15 * S, sd = o.seed | 0;
  vShade(ctx, x, gy, 7 * S, 2.5, span * 1.12, 3 * S / 1.3, 0.24);
  sculpt(Math.ceil(span * 2) + 36, Math.ceil(hh) + 22, 12, (ob, M) => {
    for (const e of [-1, 1]) {
      ob.part(); ob.capsule(e * span - 6 * s, 0, 1.6 * s, e * span + 2 * s, -hh, 1.4 * s, M.woodDk, 0, { round: 1 });
      ob.part(); ob.capsule(e * span + 6 * s, 1, 1.6 * s, e * span - 2 * s, -hh, 1.4 * s, M.wood, 1, { round: 1 });
    }
    ob.part(); ob.capsule(-span - 5, -hh, 1.5 * s, span + 5, -hh, 1.5 * s, M.wood, 2, { round: 1 });
    ob.part(); ob.capsule(-span - 4, -hh - 2.2, 1.1, span + 4, -hh - 2.2, 1.1, M.snow, 5, { round: 0.7 });
    // stockfish (upgrade 2026-11-22): split cod hung in PAIRS over the pole, tied at the tails, one
    // fish in front of the pole and its mate behind; a forked tail, a split belly showing the pale
    // flesh, a dark head at the bottom; snow caught on the pairs' shoulders
    const fish = (fx, top, len, wd, z, back) => {
      const m = back ? M.fishDk : (jit(fx | 0, len | 0) < 0.3 ? M.boneFar : M.fish);
      ob.part(); ob.poly([[fx - 0.6, top + 1.6], [fx + 0.6, top + 1.6], [fx + wd, top + len * 0.45], [fx + wd * 0.8, top + len * 0.85], [fx, top + len], [fx - wd * 0.8, top + len * 0.85], [fx - wd, top + len * 0.45]], m, z, { round: 0.9 });
      const fp = ob._pid;
      if (!back) { ob.toneLine(fx, top + 3, fx, top + len * 0.8, 1, fp); ob.toneLine(fx + 1, top + 3, fx + 1, top + len * 0.75, -1, fp); }
      ob.part(); ob.poly([[fx - wd * 0.8, top + len * 0.82], [fx + wd * 0.8, top + len * 0.82], [fx + wd * 0.5, top + len + 1.2], [fx - wd * 0.5, top + len + 1.2]], back ? M.dark : M.fishDk, z + 0.1, { round: 0.6 });
      ob.part(); ob.poly([[fx - 0.6, top + 2.4], [fx - 3.4 * s, top - 1.6], [fx - 1.4 * s, top - 0.2], [fx, top + 0.8], [fx + 1.4 * s, top - 0.2], [fx + 3.4 * s, top - 1.6], [fx + 0.6, top + 2.4]], back ? M.dark : m, z + 0.2, {});
      if (!back) { ob.part(); ob.dot(fx - 3 * s, top - 1.4, M.fishDk, z + 0.25, {}); ob.dot(fx + 3 * s, top - 1.4, M.fishDk, z + 0.25, {}); }
    };
    for (let k = 0; k < 6; k++) {
      const fx = -span + 6 * s + k * (span * 2 - 12 * s) / 5 + (jit(sd, k + 5) - 0.5) * 2 * s, top = -hh + 1;
      const len = (9 + jit(sd, k) * 4) * S * 0.75, wd = 1.7 * s;
      fish(fx + 1.6 * s, top - 1, len * 0.92, wd * 0.9, 0.5, true);
      fish(fx - 1.4 * s, top, len, wd, 3, false);
      ob.part(); ob.rect(fx - 2, top - 2.2, 4, 1.8, M.straw, 3.6, {});
      if (jit(sd, k + 40) < 0.6) { ob.part(); ob.ellipse(fx - 1.4 * s, top + 1.5, 2.2 * s, 0.9, M.snow, 3.7, { round: 0.8 }); }
    }
    bank(ob, M, -span, 8 * s, 6);
  }, ctx, x, gy);
};

// ---- black scoured rock, sculpted: a dark body, a lit west facet, a dark east flank, a snow cap that sits on top
const rockSculpt = (ob, M, w, h, sd, v, snow) => {
  const pts = rockShape(0, 0, w, h, sd, v), n = pts.length - 1;
  ob.part(); ob.poly([...pts, [w * 0.97, 0], [-w * 0.97, 0]], M.rock, 0, { round: 0.7, ny: -0.2 });
  ob.part(); ob.poly([pts[1], pts[2], pts[3], [w * 0.05, -h * 0.4], [-w * 0.55, -h * 0.2], [-w * 0.8, -h * 0.1]], M.rockLt, 1, { n: [-0.6, -0.55, 0.6] });
  ob.part(); ob.poly([[w * 0.15, 0], [w * 0.4, -h * 0.5], [w * 0.88, -h * 0.12], [w * 0.9, 0]], M.rockDk, 1, { n: [0.7, -0.1, 0.7] });
  for (let k = 0; k < 3; k++) { const cx = (hash(sd, k + 40) - 0.3) * w * 1.1, l = h * (0.3 + hash(sd, k + 50) * 0.3); ob.part(); ob.capsule(cx, -1, 0.55, cx + (k - 1) * 1.2, -l, 0.4, M.rockDk, 1.5, {}); }
  if (snow) {
    const top = pts.slice(1, n - 2), low = top.map(([px, py], i) => [px * 0.96, py + h * (0.24 + hash(sd, i + 70) * 0.18)]).reverse();
    ob.part(); ob.poly([...top.map(([px, py]) => [px, py - 0.4]), ...low], M.snow, 3, SNOW_N);
    ob.part(); ob.ellipse(-w * 0.62, -0.5, w * 0.34, 2.2, M.snow, 4, { round: 0.8 });
  }
};
const rmrock = (ctx, x, y, s, o) => {
  const gy = y + 8, v = o.v % 4, w = (9 + v * 1.5) * s * U, h = (8 + (v === 1 ? 4 : 0)) * s * U;
  vShade(ctx, x, gy, w * 0.25, 1, w * 1.15, 3.2 * s * U / 1.4, 0.3);
  sculpt(Math.ceil(w * 2) + 24, Math.ceil(h * 1.2) + 14, 10, (ob, M) => rockSculpt(ob, M, w, h, o.seed, v, true), ctx, x, gy);
};

// ---- frozen waterfall / ice crag, sculpted ------------------------------------------------------
const rmicefall = (ctx, x, y, s, o) => {
  const gy = y + 8, sd = o.seed, v = o.v % 2, S = s * U;
  vShade(ctx, x, gy, 7 * S / 1.4, 1, 20 * S / 1.4, 4 * S / 1.8, 0.3);
  sculpt(Math.ceil(46 * S) + 24, Math.ceil(34 * S) + 16, 12, (ob, M) => {
    if (v === 0) {
      const w = 17 * S, h = 26 * S;
      ob.part(); ob.poly([[-w, 0], [-w * 0.95, -h * 0.55], [-w * 0.6, -h * 0.9], [-w * 0.1, -h], [w * 0.45, -h * 0.86], [w * 0.9, -h * 0.5], [w, 0]], M.rock, 0, { round: 0.7, ny: -0.2 });
      ob.part(); ob.poly([[-w * 0.97, 0], [-w * 0.93, -h * 0.55], [-w * 0.6, -h * 0.88], [-w * 0.3, -h * 0.6], [-w * 0.5, 0]], M.rockLt, 1, { n: [-0.6, -0.55, 0.6] });
      ob.part(); ob.poly([[w * 0.55, 0], [w * 0.5, -h * 0.7], [w * 0.88, -h * 0.5], [w * 0.98, 0]], M.rockDk, 1, { n: [0.7, -0.1, 0.7] });
      for (let k = 0; k < 4; k++) { const cx = (-0.8 + k * 0.5) * w; ob.part(); ob.capsule(cx, -1, 0.5, cx + Math.sin(k) * 2, -h * (0.35 + hash(sd, k) * 0.25), 0.4, M.rockDk, 1.5, {}); }
      ob.part(); ob.poly([[-w * 0.95, -h * 0.57], [-w * 0.6, -h * 0.91], [-w * 0.1, -h * 1.01], [w * 0.45, -h * 0.87], [w * 0.88, -h * 0.52], [w * 0.4, -h * 0.72], [-w * 0.2, -h * 0.78], [-w * 0.7, -h * 0.62]], M.snow, 3, SNOW_N);
      // the frozen pool at its foot, then the ice curtain frozen down the face
      ob.part(); ob.ellipse(0, -0.5, 9 * S, 2.6 * S, M.iceB, 2, { round: 0.4, ny: -0.3 });
      ob.part(); ob.ellipse(2 * S, 0, 3.2 * S, 1 * S, M.wet, 2.5, { round: 0.3 });
      const top = -h * 0.78;
      for (let k = 0; k < 9; k++) {
        const cx = (-6 + k * 1.5) * S, len = h * 0.78 - hash(sd, k) * 3 * S, wd = (1.3 + hash(sd, k + 9)) * S, t0 = top + hash(sd, k + 3) * 2;
        ob.part(); ob.poly([[cx, t0], [cx + wd, t0], [cx + wd, t0 + len * 0.85], [cx + wd * 0.5, t0 + len], [cx, t0 + len * 0.85]], k % 3 === 0 ? M.iceLt : k % 3 === 1 ? M.iceB : M.iceDk, 4 + k * 0.05, { round: 0.9 });
      }
      ob.part(); ob.ellipse(-8 * S, -1, 3 * S, 1.4, M.snow, 5, { round: 0.8 });
      // (upgrade 2026-11-22) icicles hanging from the snow cap's lip, a lit west edge on each
      for (let k = 0; k < 14; k++) {
        const t = k / 13, ix = (-0.9 + t * 1.75) * w, cap = ix < -w * 0.6 ? -h * 0.6 : ix < -w * 0.1 ? -h * 0.8 : ix < w * 0.45 ? -h * 0.78 : -h * 0.6;
        if (ix > -6 * S && ix < 8 * S) continue;
        const L = 3 + hash(sd, k + 30) * 6 * s;
        ob.part(); ob.poly([[ix - 1, cap], [ix + 1, cap], [ix, cap + L]], k % 2 ? M.iceLt : M.iceB, 3.5, { round: 0.6 });
      }
    } else {
      const spires = [[-9, 14, 4.5], [-2, 22, 5.5], [6, 17, 5], [12, 10, 4]];
      spires.forEach(([dx, hh, wd], i) => {
        const cx = dx * S, h = hh * S * (0.9 + hash(sd, i) * 0.2), w = wd * S, z = i * 0.4;
        ob.part(); ob.poly([[cx - w, 0], [cx - w * 0.8, -h * 0.7], [cx - w * 0.2, -h], [cx + w * 0.5, -h * 0.88], [cx + w, -h * 0.3], [cx + w, 0]], M.iceB, z, { round: 0.7 });
        ob.part(); ob.poly([[cx - w * 0.95, 0], [cx - w * 0.78, -h * 0.7], [cx - w * 0.2, -h * 0.97], [cx - w * 0.05, -h * 0.5], [cx - w * 0.4, 0]], M.iceLt, z + 0.1, { n: [-0.6, -0.5, 0.6] });
        ob.part(); ob.poly([[cx + w * 0.4, 0], [cx + w * 0.4, -h * 0.55], [cx + w * 0.95, -h * 0.3], [cx + w * 0.95, 0]], M.iceDk, z + 0.1, { n: [0.7, -0.1, 0.7] });
        ob.part(); ob.capsule(cx + w * 0.1, -2, 0.45, cx + w * 0.1 + Math.sin(i * 2) * 1.5, -h * 0.55, 0.35, M.iceDk, z + 0.2, {});
        ob.part(); ob.poly([[cx - w * 0.82, -h * 0.7], [cx - w * 0.2, -h * 1.02], [cx + w * 0.5, -h * 0.9], [cx + w * 0.2, -h * 0.76], [cx - w * 0.4, -h * 0.68]], M.snow, z + 0.3, SNOW_N);
      });
    }
    ob.part(); ob.ellipse(-14 * S, 0, 6 * S, 1.8, M.snow, 6, { round: 0.8 });
  }, ctx, x, gy);
};

// ---- a seal: body, raised or lowered head, tail flippers (art pixels)
const sealS = (ob, M, x, y, S, dir, up, z = 8) => {
  const L = 5.4 * S;
  ob.part(); ob.ellipse(x, y, L, 1.8 * S, M.seal, z, { round: 0.9 });
  ob.part(); ob.ellipse(x + dir * L * 0.92, y - (up ? 2.2 : 0.8) * S, 1.6 * S, 1.4 * S, M.sealHd, z + 0.1, { round: 0.9 });
  for (let k = 0; k < 3; k++) { ob.part(); ob.dot(x + (k - 1) * L * 0.4, y - 0.6 * S + (k % 2) * S * 0.7, M.sealDk, z + 0.05, {}); }
  ob.part(); ob.dot(x + dir * (L * 0.92 + 1.2 * S), y - (up ? 2.5 : 1.1) * S, M.eye, z + 0.2, {});
  ob.part(); ob.poly([[x - dir * L * 0.9, y], [x - dir * (L + 2 * S), y - 1.2 * S], [x - dir * (L + 2.4 * S), y + 0.8 * S]], M.sealDk, z - 0.1, {});
  ob.part(); ob.ellipse(x - dir * 1 * S, y + 0.8 * S, L * 0.45, 0.7 * S, M.sealDk, z + 0.05, { round: 0.5 });
};
const rmsealrock = (ctx, x, y, s, o) => {
  const gy = y + 8, sd = o.seed, S = s * U, w = 15 * S, h = 8 * S;
  vShade(ctx, x, gy, 4 * S, 1, w * 1.1, 3.4 * S / 1.8, 0.3);
  sculpt(Math.ceil(w * 2) + 40, Math.ceil(h) + 40 * s, 10, (ob, M) => {
    rockSculpt(ob, M, w, h, sd, 0, false);
    ob.part(); ob.ellipse(-w * 0.6, -h * 0.5, w * 0.3, 2.4, M.snow, 3, { round: 0.8 });
    sealS(ob, M, -6 * S, -h * 0.7, S, 1, true);
    sealS(ob, M, 6 * S, -h * 0.55, S * 0.95, -1, false);
    sealS(ob, M, 1 * S, -1.2 * S, S * 0.9, 1, true, 9);
    if (o.v % 2) sealS(ob, M, -13 * S, -0.8 * S, S * 0.75, -1, true, 9);
  }, ctx, x, gy);
};

// ---- a tussock of dead grass in its drift (flat: it carries its own underline)
const rmtussock = (ctx, x, y, s, o) => {
  const gy = y + 8, sd = o.seed;
  ctx.fillStyle = SNOW_SH; ellipse(ctx, x + 2 * s, gy + 0.6, 7 * s, 1.8 * s); ctx.fill();
  ctx.fillStyle = SNOW; ellipse(ctx, x, gy, 6 * s, 2 * s); ctx.fill();
  const n = 9 + (o.v % 3) * 2;
  for (let k = 0; k < n; k++) {
    const bx = x + (hash(sd, k) - 0.5) * 9 * s, hh = (4 + hash(sd, k + 20) * 6) * s, lean = (0.4 + hash(sd, k + 40) * 1.4) * s;
    ctx.strokeStyle = STRAW[k % 4]; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(ap(bx), gy - 0.5); ctx.quadraticCurveTo(bx, gy - hh * 0.6, bx + lean * 2, gy - hh); ctx.stroke();
  }
  ctx.fillStyle = STRAW[0]; ctx.fillRect(ap(x - 3 * s), ap(gy - 0.5), 6 * s, 0.5);
  ctx.fillStyle = SNOW_LT; ctx.fillRect(ap(x - 4 * s), ap(gy - 1), 3 * s, 0.5);
};

// ---- the longhouse (live: its smoke) ------------------------------------------------
// Long and low: drystone-and-turf walls, a turf roof heavy with snow (the turf
// shows only at the eaves, straw hanging from it), the gable boards crossed
// over each end of the ridge and carved into dragon heads (ochre, teal eyes),
// a timber door with a teal lintel, a woodpile, smoke from the roof-hole.
const BODIES = new Map();
onBoard(() => {
  releaseDeep(BODIES); releaseDeep(FLOE_SP); BODIES.clear(); FLOE_SP.clear();
  dropGate();   // (its posts and shields are sculpted under the level's sun)
  // the ice sheet is as big as the board, and no other chapter needs the last one
  releaseDeep(ICE_SHEET.B?.sheets); ICE_SHEET.B = null; ICE_SHEET.key = ""; iceGoing = null;
});
const longhouseBody = (s, v) => {
  const key = `lh|${s}|${v}${sunKey()}`;
  let sp = BODIES.get(key);
  if (sp) return sp;
  const hw = Math.ceil(30 * s + 8), top = Math.ceil(38 * s + 8), bot = Math.ceil(12 + 6 * s);
  const cv = bakeSprite(hw * 2, top + bot, (c) => {
    const x = hw, gy = top + 8, dir = v % 2 ? -1 : 1, LA = 46 * s, S = s * U;
    vShade(c, x, gy, 12 * s, 3, LA * 1.2, 9 * s, 0.28);
    sculpt(hw * 4, (top + 8) * U + 10, (bot - 8) * U + 6, (ob, M) => {
      // the low south wall: drystone courses (mortar and block tone, no ink), the stones lit on the west
      ob.part(); ob.poly([[-LA, 0], [-LA - 1, -13], [LA + 1, -13], [LA, 0]], M.wallA, 0, { n: [0, 0.2, 0.92] });
      const wp = ob._pid;
      for (let r = 0; r < 3; r++) {
        const yy = -4.2 * (r + 1);
        ob.toneLine(-LA, yy, LA, yy, -1, wp);
        for (let xx = -LA + 3 + (r % 2) * 5; xx < LA; xx += 8 + jit(r, xx) * 5) { ob.toneLine(xx, yy, xx, yy + 4, -1, wp); ob.tone(xx + 2, yy + 1, jit(xx, r) < 0.5 ? 1 : -1, wp); ob.tone(xx + 3, yy + 1, jit(xx, r) < 0.5 ? 1 : -1, wp); }
      }
      // the door near one end, a teal lintel
      const dx = -dir * LA * 0.55;
      ob.part(); ob.rect(dx - 5, -12, 10, 12, M.woodDk, 2, { n: [0, 0, 1] });
      ob.part(); ob.rect(dx - 3.4, -10, 6.8, 10, M.wood, 2.5, { n: [0, 0, 1] });
      ob.toneLine(dx - 3.4, -10, dx - 3.4, 0, 1, ob._pid); ob.toneLine(dx, -10, dx, 0, -1, ob._pid);
      ob.part(); ob.rect(dx - 6.6, -14, 13.2, 2.8, M.teal, 3, { n: [0, -0.3, 0.9] });
      ob.part(); ob.dot(dx + 1.6, -5, M.ochre, 3, {});
      // the roof (upgrade 2026-11-22): a hipped turf roof with a long ridge, read as PLANES, not a mound:
      // the south slope facing us, a sliver of the north slope above the ridge catching the sky, a hip at
      // each end (the west lit, the east in blue lee); snow over all of it, the turf showing where the wind
      // scours the ridge and the hips, a lumpy cornice overhanging the eave, icicles under it.
      const eaveY = -11, RX = LA * 0.68, ER = LA + 4;
      const ridge = (u) => -42 + 5 * u * u;                       // the ridge sags to its ends (u -1..1 along it)
      const south = [], north = [];
      for (let k = 0; k <= 20; k++) { const u = -1 + k / 10; south.push([u * RX, ridge(u)]); }
      for (let k = 20; k >= 0; k--) { const u = -1 + k / 10; north.push([u * RX * 0.97, ridge(u) - 4.5 + Math.abs(u) * 1.2]); }
      ob.part(); ob.poly([...south, [ER, eaveY], [-ER, eaveY]], M.snow, 1, { n: [0, 0.32, 0.95] });
      const rp = ob._pid;
      ob.part(); ob.poly([...south.slice().reverse(), ...north.slice().reverse()].reverse(), M.snow, 1.2, { n: [0, -0.75, 0.66] });
      const np = ob._pid;
      for (const e of [-1, 1]) {
        const r0 = [e * RX, ridge(e)], r1 = [e * RX * 0.97, ridge(e) - 4.5 + 1.2];
        ob.part(); ob.poly([r1, r0, [e * ER, eaveY], [e * (ER + 1), eaveY - 6], [e * (RX + (ER - RX) * 0.55), ridge(e) - 1.5]], M.snow, 1.4, { n: [e * 0.72, -0.18, 0.67] });
      }
      // the ridge's crest, a lit line along it
      for (let k = 0; k < 20; k++) { const u0 = -1 + k / 10, u1 = u0 + 0.1; ob.toneLine(u0 * RX, ridge(u0) - 0.5, u1 * RX, ridge(u1) - 0.5, 1, np); }
      const slope = (u, f) => [u * (RX + (ER - RX) * f), ridge(u) + (eaveY - ridge(u)) * f];
      // wind ridges along the south slope: blue lee lines under a lit lip
      for (let f = 0.22; f < 0.86; f += 0.21) {
        for (let u = -0.85 + jit(f, 3) * 0.2; u < 0.8; u += 0.3 + jit(u, f) * 0.2) {
          const a = slope(u, f), b = slope(u + 0.14 + jit(f, u) * 0.1, f + 0.02);
          ob.toneLine(a[0], a[1], b[0], b[1], -1, rp); ob.toneLine(a[0], a[1] - 1, b[0], b[1] - 1, 1, rp);
        }
      }
      // turf where the wind has scoured it: along the ridge and on the hips
      const patches = [[-0.82, 0.12, 6], [0.8, 0.14, 6.5], [-0.35, 0.06, 5], [0.3, 0.08, 4], [0.58, 0.42, 3.2], [-0.6, 0.5, 3]];
      patches.forEach(([u, f, rw]) => {
        const [px, py] = slope(u, f);
        ob.part(); ob.ellipse(px, py, rw, rw * 0.34, M.turfDk, 1.6, { round: 0.8 });
        ob.part(); ob.ellipse(px - 0.6, py - 0.5, rw * 0.7, rw * 0.2, M.turf, 1.75, { round: 0.8 });
      });
      // the turf eave with straw hanging from it, a lumpy snow cornice over its lip, icicles
      ob.part(); ob.poly([[-ER, eaveY - 4], [ER, eaveY - 4], [ER, eaveY + 1], [-ER, eaveY + 1]], M.turfDk, 2, { n: [0, 0.15, 0.95] });
      const tp = ob._pid;
      for (let k = 0; k < 44; k++) { const ex = -LA - 2 + k * (LA * 2 + 4) / 43 + jit(k, 2); ob.part(); ob.line(ex, eaveY + 1, ex + 0.3, eaveY + 1 + 1 + Math.floor(jit(k, 9) * 3), M.straw, 2.2, {}); }
      ob.toneLine(-LA - 3, eaveY - 3, LA + 3, eaveY - 3, 1, tp);
      const lip = [[-ER - 1, eaveY - 6]];
      for (let k = 0; k <= 30; k++) { const xx = -ER + k * (2 * ER) / 30; lip.push([xx, eaveY - 3 + (k % 2 ? 1.2 + jit(k, 4) * 1.4 : 0)]); }
      lip.push([ER + 1, eaveY - 6]);
      ob.part(); ob.poly(lip, M.snow, 2.6, { round: 0.3, ny: -0.3 });
      for (let k = 0; k < 9; k++) {
        const ix = -ER + 6 + k * (2 * ER - 12) / 8 + (jit(k, 31) - 0.5) * 4, il = 2 + Math.floor(jit(k, 32) * 4);
        if (Math.abs(ix - (-dir * LA * 0.55)) < 7) continue;            // none over the door
        ob.part(); ob.line(ix, eaveY - 1, ix, eaveY + il, M.iceLt, 2.8, {});
      }
      // the smoke-hole's louvred hood on the ridge, snow on it
      const hx = dir * RX * 0.2, hy = ridge(dir * 0.2) - 1;
      ob.part(); ob.rect(hx - 6, hy - 5, 12, 6, M.woodDk, 3, { n: [0, 0.1, 0.95] });
      ob.toneLine(hx - 4, hy - 3, hx + 4, hy - 3, -1, ob._pid); ob.toneLine(hx - 4, hy - 1, hx + 4, hy - 1, -1, ob._pid);
      ob.part(); ob.rect(hx - 7, hy - 7.2, 14, 3, M.snow, 4, SNOW_N);
      // the gables: barge boards crossed over each ridge end, carved into dragon heads
      for (const e of [-1, 1]) {
        const gx = e * RX * 1.02, gyR = ridge(e) + 9;
        for (const sd2 of [-1, 1]) {
          ob.part(); ob.capsule(gx + sd2 * 6, gyR + 12, 1.5, gx - sd2 * 4.6, gyR - 10, 1.3, M.woodDk, 4, { round: 1 });
          const hx2 = gx - sd2 * 4.6, hy2 = gyR - 10;
          ob.part(); ob.poly([[hx2, hy2 - 2.2], [hx2 - sd2 * 6.4, hy2 - 0.6], [hx2 - sd2 * 5.6, hy2 + 2.4], [hx2 + sd2 * 0.6, hy2 + 2.2]], M.ochre, 5, { round: 0.4, ny: -0.2 });
          ob.part(); ob.dot(hx2 - sd2 * 2.4, hy2 - 0.6, M.teal, 6, {});
          ob.part(); ob.ellipse(hx2 - sd2 * 1.5, hy2 - 3, 3, 1.1, M.snow, 6, { round: 0.8 });
        }
      }
      // firelight in the door's crack (the hearth inside)
      ob.part(); ob.line(dx - 3.4, -1, dx - 3.4, -7, flat("#f0a040"), 2.6, {});
      ob.part(); ob.dot(dx - 3.4, -8, flat("#c8682c"), 2.6, {});
      // the woodpile at the far end, snow on it
      const wx = dir * (LA + 8);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - (r === 2 ? 1 : 0); k++) {
        const lx = wx + (k - 1) * 4.6 + (r % 2) * 2.3, ly = -2.4 - r * 4.2;
        ob.part(); ob.ellipse(lx, ly, 2.4, 2.3, M.log, 2, { round: 0.9 }); ob.part(); ob.ellipse(lx - 0.4, ly - 0.4, 1.2, 1.2, M.logEnd, 2.5, { round: 0.7 });
      }
      ob.part(); ob.poly([[wx - 6, -12.4], [wx - 3, -14.4], [wx + 3, -14.4], [wx + 6, -12.4], [wx + 4, -10.6], [wx - 4, -10.6]], M.snow, 5, SNOW_N);
      bank(ob, M, -LA - 2, 10 * s, 7);
    }, c, x, gy);
  }, false);
  sp = { cv, hw, top, bot, smoke: [hw + (v % 2 ? -1 : 1) * 46 * s * 0.68 * 0.2 / U, top + 8 - 22 * s - 6 * s] };
  BODIES.set(key, sp);
  return sp;
};
// smoke: puffs rising from a point, leaning downwind, fading; on the 2-unit grid
const smokePuffs = (ctx, x, y, time, n = 6, col = "196,200,208", a0 = 0.5) => {
  for (let k = 0; k < n; k++) {
    const ph = (time * 0.22 + k / n) % 1, r = 1.2 + ph * 3.6;
    const px = x + ph * 10 + Math.sin(time * 0.9 + k * 1.7) * 1.2, py = y - ph * 20;
    ctx.fillStyle = `rgba(${col},${(a0 * (1 - ph)).toFixed(3)})`;
    ellipse(ctx, ap(px), ap(py), ap(r) || 0.5, ap(r * 0.8) || 0.5); ctx.fill();
  }
};
const rmlonghouse = (ctx, x, y, s, o) => {
  if (typeof document === "undefined") return;
  const ss = Math.round(s * 10) / 10, sp = longhouseBody(ss, o.v || 0);
  ctx.drawImage(sp.cv, x - sp.hw, y - sp.top, sp.hw * 2, sp.top + sp.bot);
  smokePuffs(ctx, x - sp.hw + sp.smoke[0], y - sp.top + sp.smoke[1], (o.time || 0) + (o.seed % 7));
};

// ============ THE GATE THE RAIDERS COME OUT OF ============
// A glacier wall along the spawn edge, ~90 units either side of the road and
// fading into the spruce wood beyond; the road comes out of a CLEFT cut
// through it (flaring at its mouth, its floor in the north wall's cold
// shadow), and a carved clan gate stands in the mouth: two posts, painted in
// bands and topped with dragon heads looking out, a lintel hung with shields.
// The ice is a height field in edge-local coordinates (e: depth in from the
// board's edge, s: along it) rendered in the board's camera pixel by pixel —
// ground far to near, each sample lifted by its height, steep drops filled as
// faces — and baked once a board into two layers:
//   far:  everything north of the road (left entry) or all of the ice (top
//         entry), the cleft's shadow, the north gate post; drawn in the spawn
//         layer, under the foes and the wood.
//   near: the cleft's south wall (left entry) and the gate's lintel and
//         posts; drawn by the "rmgate" v 9 piece, sorted south of the road,
//         so the column walks under the lintel and behind the south wall.
// Everything is worked out from the road (PTS) — the pieces' own x, y only
// sort them and block halls, like the Iron camp's gatehouse.
const G_HMAX = 30;
const GEOM = { key: "" };
const dropGate = () => { release(GEOM.far); release(GEOM.near); GEOM.far = GEOM.near = null; };
const rimeGeom = () => {
  const key = `${REALM.id}|${PTS[0]}|${PTS[1]}|${PTS.length}`;
  if (GEOM.key === key) return GEOM;
  dropGate();
  const [x0, y0] = posAt(0), [x1, y1] = posAt(Math.min(60, TOTAL_LEN));
  const left = x0 <= y0;
  const e0 = left ? x0 : y0, s0 = left ? y0 : x0;
  const de = left ? x1 - x0 : y1 - y0, ds = left ? y1 - y0 : x1 - x0;
  const slope = de > 0.1 ? ds / de : 0;
  const sd = (REALM.seed | 0) % 9973;
  const sRoad = (e) => s0 + (e - e0) * slope;
  const FD = left ? 54 : 48, SW = left ? 10 : 6;
  const sR = sRoad(FD);
  // the foot wanders out in lobes (each lobe's flanks show a south face),
  // calm by the cleft so the mouth sits square to the road
  const foot = (s) => FD + ((vn(s / 26, 1.5, sd) - 0.5) * 24 + (vn(s / 9, 4.5, sd) - 0.5) * 5) * sstep(28, 62, Math.abs(s - sR));
  const amp = (s) => 1 - sstep(85, 170, Math.abs(s - sR));
  const F0 = foot(sR);
  const cw = (e) => PATH_HALF + 4 + 9 * sstep(F0 - SW - 8, F0 + 2, e);
  const across = Math.cos(Math.atan(slope));
  // (what depends on e or s alone is handed in: the bake below asks for a whole grid of heights)
  const hgtOf = (e, s, a, ft, road, c) => {
    if (a <= 0) return 0;
    const F = ft - (1 - a) * 34;
    let h = G_HMAX * Math.sqrt(a) * sstep(F, F - SW, e);
    if (h <= 0) return 0;
    h += 2.2 * (vn(e / 7, s / 7, sd + 5) - 0.5) * sstep(F - SW, F - SW - 6, e);
    return Math.max(0, h * sstep(c, c + 6, Math.abs(s - road) * across));
  };
  const hgt = (e, s) => { const a = amp(s); return a <= 0 ? 0 : hgtOf(e, s, a, foot(s), sRoad(e), cw(e)); };
  Object.assign(GEOM, { key, left, e0, s0, slope, sRoad, FD, SW, sR, F0, cw, hgt, hgtOf, foot, amp, sd, far: null, near: null });
  // the gate: posts either side of the road at the mouth; on a left entry
  // turned to face south-east (the north post set back), so its lintel reads
  const eg = F0 - 4, sg = sRoad(eg), off = PATH_HALF + 3, turn = left ? 9 : 0;
  GEOM.gate = { eg, posts: [sg - off, sg + off], es: [eg - turn, eg + turn] };
  return GEOM;
};
const toBoard = (G, e, s) => (G.left ? [e, s] : [s, e]);
export const rimeIceAt = (x, y) => { if (!PTS.length) return 0; const G = rimeGeom(); return G.left ? G.hgt(x, y) : G.hgt(y, x); };

// a carved post, sculpted: banded teal/ochre, a dragon head on top looking outward (out: +1 / -1)
const gatePost = (c, x, gy, h, out) => {
  const H = Math.round(h * RES);
  sculpt(56, H + 44, 12, (o, M) => {
    o.part(); o.capsule(0, 0, 4.8, 0, -H, 4.6, M.wood, 0, { round: 1 });
    o.toneLine(3, -H * 0.05, 3, -H * 0.95, -1, o._pid);
    for (let k = 0; k < 4; k++) {
      const by = -H * (0.22 + k * 0.17);
      o.part(); o.capsule(0, by, 5, 0, by - 4, 5, k % 2 ? M.teal : M.ochre, 1, { round: 1 });
      o.part(); o.dot(-0.5, by - 2, M.woodDk, 2, {});
    }
    // (upgrade 2026-11-22) interlace cut between the bands: crossing diagonal grooves, lit lips
    for (let k = 0; k < 3; k++) {
      const y0 = -H * (0.22 + k * 0.17) - 5, y1 = -H * (0.22 + (k + 1) * 0.17) + 1, pid = o._pid - 0;
      for (let q = y0; q > y1 + 2; q -= 4) { o.toneLine(-3.6, q, 2.6, q - 3, -1); o.toneLine(2.6, q, -3.6, q - 3, -1); o.toneLine(-3.6, q - 1, 1.6, q - 3.6, 1); }
    }
    // a wolf pelt hung from the top band, ragged hem, grey-brown with a pale belly stripe
    const py0 = -H * 0.82, ph = H * 0.2;
    o.part(); o.poly([[-5.6, py0], [5.6, py0 + 1], [6.2, py0 + ph * 0.7], [4.4, py0 + ph], [2.6, py0 + ph * 0.8], [0.6, py0 + ph * 1.05], [-1.6, py0 + ph * 0.78], [-3.8, py0 + ph * 0.98], [-6, py0 + ph * 0.6]], M.sealDk, 2.2, { round: 0.7 });
    for (let q = 0; q < 5; q++) o.toneLine(-4 + q * 2, py0 + 2, -4.4 + q * 2, py0 + ph * 0.7, q % 2 ? 1 : -1, o._pid);
    o.part(); o.ellipse(-3, py0 + 0.5, 3.4, 1.3, M.snow, 2.6, { round: 0.8 });
    o.part(); o.line(-4, -H * 0.62, -4, -H * 0.3, M.snow, 2, {});
    o.part(); o.ellipse(-1, -0.5, 8, 2.8, M.snow, 6, { round: 0.8 });
    // the neck curling up and out, the head with an open jaw
    o.part(); along(o, bez([0, -H + 2], [-out * 3, -H - 8], [out * 3, -H - 12], [out * 5, -H - 15]), 8, 3.4, 2.4, M.woodDk, 3, { round: 1 });
    const hx = out * 5, hy = -H - 15;
    o.part(); o.poly([[hx - out * 2.4, hy - 3.8], [hx + out * 9, hy - 2.2], [hx + out * 9.2, hy], [hx + out * 3.4, hy + 0.2]], M.ochre, 4, { round: 0.4, ny: -0.2 });
    o.part(); o.poly([[hx + out * 3, hy + 1], [hx + out * 8.4, hy + 0.8], [hx + out * 7.4, hy + 3.2], [hx - out * 0.4, hy + 3.8]], M.ochre, 3.5, { round: 0.3 });
    o.part(); o.dot(hx + out * 2.4, hy - 2, M.teal, 5, {});
    for (let q = 0; q < 3; q++) { o.part(); o.dot(hx + out * (4.5 + q * 1.5), hy + 0.6, M.bone, 4.2, {}); }      // teeth
    o.part(); o.line(hx + out * 5, hy + 1.6, hx + out * 10.5, hy + 3.4, M.red, 4.1, {});                          // the tongue lolling out
    o.part(); o.poly([[hx - out * 1.6, hy - 3.4], [hx - out * 4.6, hy - 7.4], [hx - out * 0.2, hy - 4]], M.woodDk, 4.3, {});  // a swept-back ear
    for (let q = 0; q < 3; q++) { o.part(); o.ellipse(-out * (0.4 + q * 1.4) + out * 1, -H - 5 - q * 3.2, 1.4, 1.4, M.woodDk, 2.5, {}); }
    o.part(); o.ellipse(hx + out * 2, hy - 4.6, 4.4, 1.5, M.snow, 5, { round: 0.8 });
  }, c, x, gy);
};
const shield = (c, x, y, rx, ry, k) => {
  sculpt(20, 12, 8, (o, M) => {
    o.part(); o.ellipse(0, 0, rx * 2 + 0.8, ry * 2 + 0.8, M.woodDk, 0, { round: 1 });
    o.part(); o.ellipse(0, 0, rx * 2 - 0.4, ry * 2 - 0.4, k % 2 ? M.teal : M.ochre, 0.5, { round: 1 });
    const R2 = rx * 2 - 0.6, R3 = ry * 2 - 0.6;
    o.part(); o.poly([[0, 0], [0, -R3], [R2 * 0.7, -R3 * 0.7], [R2, 0], [0, 0], [0, R3], [-R2 * 0.7, R3 * 0.7], [-R2, 0]], k % 2 ? M.ochre : M.red, 0.6, { round: 1 });
    o.part(); o.ellipse(-0.2, -0.2, Math.max(1, rx * 0.6), Math.max(1, ry * 0.6), M.steel, 1, { round: 1 });
  }, c, x, y);
};

// bake the ice and the gate (once a board)
const bakeRimeGate = () => {
  const G = rimeGeom();
  if (G.far) return G;
  const left = G.left, smin = G.sR - 175, smax = G.sR + 175, emax = G.FD + 12;
  const bx0 = left ? -2 : Math.max(-2, smin), by0 = left ? Math.max(-2, smin - G_HMAX - 6) : -2;
  const bx1 = left ? emax + 4 : Math.min(W, smax), by1 = left ? Math.min(H + 2, smax + 4) : emax + 4;
  const w = bx1 - bx0, h = by1 - by0, PW = Math.ceil(w * PX), PH = Math.ceil(h * PX);
  const mk = () => { const cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; return cv; };
  const far = mk(), near = mk();
  const fi = far.getContext("2d").createImageData(PW, PH), ni = near.getContext("2d").createImageData(PW, PH);
  const IC = ICE.map(hexRGB), RK = ROCK.map(hexRGB);
  const SN = [hexRGB("#9cb4c8"), hexRGB("#b8cee0"), hexRGB("#d0e2ee"), hexRGB("#e6f2f8"), hexRGB("#f8fcfe")];
  const sd = G.sd;
  const put = (img, px, py, c, a = 255) => {
    if (px < 0 || py < 0 || px >= PW || py >= PH) return;
    const o = (py * PW + px) << 2, D = img.data;
    if (a < 255 && D[o + 3]) return;
    D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = a;
  };
  const step = 0.5;
  // the ice's height on the grid the march below walks (half a unit both ways), with room for its looks to the side
  // (a unit) and back toward the light (7 across, 3 up, or the other way about): each height once, not up to six times
  const NB = 14, ys = [];
  for (let gy = by0 - 2; gy <= by1 + G_HMAX; gy += step) ys.push(gy);
  const NR = ys.length, GW = PW + NB + 2, GH = NR + NB + 2, Z = new Float64Array(GW * GH);
  const xOf = (i) => bx0 + (i - NB + 0.5) / PX, yOf = (j) => (j < NB ? ys[0] - (NB - j) * step : j - NB < NR ? ys[j - NB] : ys[NR - 1] + (j - NB - NR + 1) * step);
  const eAt = Float64Array.from({ length: left ? GW : GH }, (_, i) => (left ? xOf(i) : yOf(i))), sAt = Float64Array.from({ length: left ? GH : GW }, (_, i) => (left ? yOf(i) : xOf(i)));
  const roadE = eAt.map((v) => G.sRoad(v)), cwE = eAt.map((v) => G.cw(v)), ampS = sAt.map((v) => G.amp(v)), footS = sAt.map((v) => G.foot(v));
  const zRow = (j) => { for (let i = 0, o = j * GW; i < GW; i++, o++) { const a = left ? i : j, b = left ? j : i; Z[o] = G.hgtOf(eAt[a], sAt[b], ampS[b], footS[b], roadE[a], cwE[a]); } };
  for (let j = 0; j < GH; j++) zRow(j);
  // for each screen column: ground samples far (north) to near (south)
  const column = (px) => {
    const bx = bx0 + (px + 0.5) / PX;
    let prevSy = -1e9, lipPy = -1e9, onTop = false;
    const icl = 2 + Math.floor(Math.pow(hash(px, 3 + sd), 2) * 9), icOn = hash(px >> 1, 91 + sd) < 0.55;
    for (let r = 0, z = NB * GW + NB + px; r < NR; r++, z += GW) {
      const gy = ys[r], e = left ? bx : gy, s = left ? gy : bx, ie = left ? NB + px : NB + r, is = left ? NB + r : NB + px;
      const hh = Z[z];
      const sy = gy - hh, spy = Math.floor((sy - by0) * PX);
      const nearSide = left && s > roadE[ie];
      const img = nearSide ? ni : fi;
      if (hh < 0.4) {
        // the cleft's floor (the road) in the north wall's shadow, and the
        // foot of the ice in its own
        const inCleft = e < G.F0 + 2 && Math.abs(s - roadE[ie]) < cwE[ie] + 7 && ampS[is] > 0.5;
        const hn = Z[z - 14 * GW - 6];
        if ((inCleft && e < G.F0 - 1 + (hash(px, spy) - 0.5) * 3) || hn > 6) {
          for (let q = Math.max(spy, Math.floor((prevSy - by0) * PX) + 1); q <= spy + 1; q++) put(fi, px, q, [40, 58, 92], 82);
        }
        prevSy = sy;
        continue;
      }
      // the surface's slope and light
      // (on a board entered from the top the two have always been taken the other way about, and its ice is lit so)
      const dx = (Z[z + 2] - Z[z - 2]) / 2, dy = (Z[z + 2 * GW] - Z[z - 2 * GW]) / 2, gxB = left ? dx : dy, gyB = left ? dy : dx;
      const sl = Math.hypot(gxB, gyB);
      const lit = (gxB * 0.42 + gyB * 0.58) / Math.max(0.25, sl) * Math.min(1, sl * 1.5) - (gyB < 0 ? Math.min(0.5, -gyB * 0.2) : 0);
      const dz = hash(px, Math.floor(gy * 2) + sd) - 0.5;
      let col = null;
      if (sl < 0.55) {
        // the top: snow, ridged by the wind, lit toward the sun
        let t = 3 + lit * 1.4 + dz * 0.6 + (vn(e / 6, s / 12, sd + 9) - 0.5) * 0.9;
        // crevasses across the ice, running out to the foot: a blue crack, lit lip
        const F = footS[is], cr = (s + 5 * Math.sin(e / 7 + sd)) / 23, fc = cr - Math.floor(cr), ci = Math.floor(cr);
        if (e < F - G.SW - 2 && hash(ci, sd) < 0.55 && e > F - G.SW - 4 - hash(ci, sd + 1) * 26) { if (fc < 0.04) col = IC[0]; else if (fc < 0.08) col = IC[2]; else if (fc < 0.12) t = 4; }
        if (!col) col = SN[Math.max(1, Math.min(4, Math.round(t)))];
      } else {
        // a face: blue ice in vertical streaks, black rock showing through
        // in bands, a white lip and icicles where it breaks from the top
        const rocky = vn(s / 13, (gy - hh) / 7, sd + 3) > 0.72 && sl > 1.2 && hh > G_HMAX * 0.4;
        col = rocky ? RK[Math.max(1, Math.min(5, Math.round(2.4 + lit * 2 + dz * 0.6)))] : null;
      }
      if (sl < 0.55) onTop = true;
      else if (onTop) { onTop = false; lipPy = Math.floor((prevSy - by0) * PX); }
      const faceT = (q) => {
        // lit by its facing, paler under the lip, darkening to its foot,
        // in vertical streaks a few pixels wide
        const fd = Math.max(0, Math.min(1, (q - lipPy) / (G_HMAX * PX * 0.9)));
        const st = (hash(px >> 2, 77 + sd) - 0.5) * 0.9 + (hash(px >> 1, 78 + sd) - 0.5) * 0.4;
        let k = Math.round(2.3 + lit * 1.4 + st - fd * 1.6);
        if (q - lipPy <= 1) return SN[3];
        if (icOn && q - lipPy < icl) k = q - lipPy < icl - 1 ? 4 : 3;
        return IC[Math.max(0, Math.min(4, k))];
      };
      // fill the run this sample covers: a drop is a face, painted down to here
      const p0 = Math.floor((prevSy - by0) * PX);
      if (spy > p0 + 1 && prevSy > -1e8) {
        for (let q = p0 + 1; q <= spy; q++) put(img, px, q, col && sl >= 0.55 ? col : sl >= 0.55 ? faceT(q) : col);
      } else put(img, px, spy, sl >= 0.55 && !col ? faceT(spy) : col);
      prevSy = sy;
    }
  };
  for (let px = 0; px < PW; px++) column(px);
  far.getContext("2d").putImageData(fi, 0, 0);
  near.getContext("2d").putImageData(ni, 0, 0);
  inkOutline(far, INK, 1, "under"); inkOutline(near, INK, 1, "under");
  // the gate
  const { posts, es } = G.gate, PH_ = 32;
  const draw = (cv, fn) => { const c = cv.getContext("2d"); c.save(); c.imageSmoothingEnabled = false; c.scale(PX, PX); c.translate(-bx0, -by0); fn(c); c.restore(); };
  const [pnx, pny] = toBoard(G, es[0], posts[0]), [psx, psy] = toBoard(G, es[1], posts[1]);
  const gate = (c) => {
    if (left) {
      // a rope slung from head to head across the road, sagging, hung with
      // shields and, at its lowest, a horned skull: reads at any angle
      const ax = pnx, ay = pny - PH_ + 3, bx = psx, by = psy - PH_ + 3, sag = 9;
      const at = (t) => [ax + (bx - ax) * t, ay + (by - ay) * t + sag * 4 * t * (1 - t)];
      for (let t = 0; t <= 1; t += 0.01) { const [rx, ry] = at(t); c.fillStyle = "#3a2e26"; c.fillRect(ap(rx - 0.25), ap(ry), 1, 1); c.fillStyle = "#8e7656"; c.fillRect(ap(rx - 0.25), ap(ry), 0.5, 0.5); }
      for (let k = 0; k < 4; k++) { const [rx, ry] = at(0.16 + k * 0.23 + (k > 1 ? 0.0 : 0)); if (k === 2) continue; c.fillStyle = "#3a2e26"; c.fillRect(ap(rx), ap(ry), 0.5, 2); shield(c, rx + 0.25, ry + 4.2, 2.1, 2.3, k); }
      // the skull: a pale dome, dark eyes, horns curling up
      const [kx, ky] = at(0.55);
      c.fillStyle = "#3a2e26"; c.fillRect(ap(kx), ap(ky), 0.5, 1.5);
      sculpt(40, 30, 12, (o, M) => {
        for (const e of [-1, 1]) { o.part(); along(o, bez([e * 3, -2], [e * 9, -3], [e * 10, -8], [e * 7, -12]), 7, 1.5, 0.7, M.bone, 0, { round: 1 }); }
        o.part(); o.ellipse(0, 0, 4.6, 4.2, M.bone, 1, { round: 1 });
        o.part(); o.rect(-2.6, 2.4, 5.2, 2.6, M.boneFar, 1, { round: 0.3 });
        o.part(); o.dot(-1.8, -0.2, M.runeDk, 2, {}); o.dot(1.4, -0.2, M.runeDk, 2, {});
      }, c, kx, ky + 3.6);
    } else {
      const top = pny - PH_ + 1, lx = Math.min(pnx, psx), rx = Math.max(pnx, psx), Lw = Math.round((rx - lx + 4) * RES);
      sculpt(Lw + 16, 22, 10, (o, M) => {
        o.part(); o.rect(-Lw / 2, -2, Lw, 7, M.wood, 0, { n: [0, 0.25, 0.9] });
        o.toneLine(-Lw / 2, 3, Lw / 2, 3, -1, o._pid);
        o.part(); o.poly([[-Lw / 2, -3], [-Lw / 2 + 5, -5.6], [Lw / 2 - 5, -5.6], [Lw / 2, -3]], M.snow, 3, SNOW_N);
        o.part(); o.ellipse(0, -1, 4.4, 3.2, M.ochre, 3, { round: 1 });
      }, c, (lx + rx) / 2, top - 0.5);
      for (let k = 0; k < 5; k++) shield(c, lx + 6 + k * (rx - lx - 12) / 4, top + 3.5, 2.6, 2.4, k);
    }
  };
  // (never through part(): asked for from inside another sprite's bake, its layer is that sprite's size, and it cut the
  // rope and its shields away)
  if (left) {
    draw(far, (c) => gatePost(c, pnx, pny, PH_, 1));
    draw(near, (c) => { gatePost(c, psx, psy, PH_, 1); gate(c); });
  } else {
    draw(near, (c) => { gatePost(c, pnx, pny, PH_, -1); gatePost(c, psx, psy, PH_, 1); gate(c); });
  }
  G.far = far; G.near = near; G.box = [bx0, by0, w, h];
  return G;
};
const drawGateFar = (ctx, time) => {
  const G = bakeRimeGate(), [x, y, w, h] = G.box;
  ctx.drawImage(G.far, x, y, w, h);
  // spindrift blowing off the lip of the ice, downwind
  for (let k = 0; k < 10; k++) {
    const ph = (time * 0.35 + k * 0.137) % 1, u = hash(k, 3) * 300 - 150;
    const [lx, ly] = toBoard(G, G.foot(G.sR + u) - G.SW - 2, G.sR + u);
    if (G.amp(G.sR + u) < 0.4 || Math.abs(u) < G.cw(G.F0) + 4) continue;
    ctx.fillStyle = `rgba(240,248,252,${(0.75 * (1 - ph)).toFixed(2)})`;
    ctx.fillRect(ap(lx + ph * 22), ap(ly - G_HMAX + ph * 6 + Math.sin(time * 3 + k) * 1.5), 1, 0.5);
  }
};
const drawGateNear = (ctx) => { const G = bakeRimeGate(), [x, y, w, h] = G.box; ctx.drawImage(G.near, x, y, w, h); };
const GATE_NEAR_V = 9;
const PIECES = { key: "", near: false };
const hasNear = () => {
  const key = `${REALM.id}|${PTS[0]}|${DECOR.length}`;
  if (PIECES.key !== key) { PIECES.key = key; PIECES.near = DECOR.some((d) => d.t === "rmgate" && d.v === GATE_NEAR_V); }
  return PIECES.near;
};
const rmgate = (ctx, x, y, s, o) => { if (PTS.length < 2 || typeof document === "undefined") return; if (o.v === GATE_NEAR_V) drawGateNear(ctx); };
const rmice = () => {};
// the edge wood round the gate: no tree on the ice, none hiding the mouth
// (asked of every piece every frame: a tree remembers its answer; a board's trees are its own objects)
const LIFT = new WeakMap();
const rimeGateTree = (d) => {
  if (!d.forest || PTS.length < 2) return 0;
  let v = LIFT.get(d);
  if (v === undefined) LIFT.set(d, (v = gateTreeAt(d)));
  return v;
};
const gateTreeAt = (d) => {
  const G = rimeGeom(), e = G.left ? d.x : d.y, s = G.left ? d.y : d.x;
  if (G.hgt(e, s) > 0.5 || G.hgt(e + 6, s) > 0.5 || G.hgt(e, s - 6) > 0.5) return -1;
  const sg = G.sRoad(G.gate.eg);
  if (G.left) { if (d.x > G.gate.eg - 24 && d.x < G.gate.eg + 50 && d.y > sg - PATH_HALF - 10 && d.y < sg + PATH_HALF + 56) return -1; }
  else if (Math.abs(d.x - sg) < PATH_HALF + 18 && d.y < G.F0 + 52) return -1;
  return 0;
};

// ============ THE ICE ON THE WATER ============
// Still water freezes from its shores (REALM.rimeIce, see the header): a
// sheet of fast ice baked once a board OVER the painted water, keyed to
// world coordinates, drawn with the gate's layer (after water.js's live
// marks, so nothing glints through it). Nature's terms:
//  - the shore edge is thick: a frost rim beside a shaded bank, a thin wet
//    THAW line beside a sunlit one (the light comes from the upper left);
//  - snow lies over part of the sheet in streaks along THE wind, piled
//    against the shore the wind blows onto; where it blew off, clear dark
//    WINDOWS show the deep water, with the sun's sheen across them;
//  - a crack network: dark hairlines with a lit upper-left lip, branching,
//    a few long ones out from the shore;
//  - PRESSURE RIDGES where two sheets met (a lit crest over a shadow,
//    rubble on it) and on sea ice LEADS of open water along the ridge line;
//  - the seaward edge is ragged, its face shaded over a dark wet line of
//    water, and beyond it BRASH: loose cakes drifting slowly (baked, stamped
//    live), then the floes and bergs.
//  - a fishing hole, chipped through a big mere's sheet.
// The sheet is art over water: skiffs row under it, ships sail through it,
// so it stays thin (a sea band of ~5-26 px), and a LANDING beach keeps a lane
// of open water (the longships' lane) through it.
// `rimeFastIceAt(x, y)` (0..1) tells coast.js where the sea is covered.
const ICE_SHEET = { key: "", B: null };
const SEA_THICK = { top: 11, bottom: 8, left: 10, right: 10 };    // base thickness by coast edge (units)
// The River Watch rows the coast SEA_OFF (16) px out (terrain.js): the sea
// sheet never reaches past SEA_CAP, so a skiff always rows open water.
const SEA_CAP = 11;
const MERE_ICE = 8;
// the sheet's own tones (RGB)
const RGB_ICE = ICE.map(hexRGB);
const RGB_SNOW = [SNOW_DK, SNOW_SH, SNOW, SNOW_LT].map(hexRGB);
const RGB_CRACK = hexRGB("#3b5a70"), RGB_RIDGE_SH = hexRGB("#5d82a0");
const lerp3 = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];

// where the sea is iced (SEA_ICE.at, coast.js). Made out here, where it can see `cover` alone: a function made inside iceBake
// keeps all of the bake's work sheets alive with it, 34 MB of them, and the sea holds on to it until the next coast
const iceAt = (cover) => (x, y) => x >= 0 && y >= 0 && x < W && y < H && cover[(y | 0) * W + (x | 0)] > 0;
// where the longships land: a lane of open water is kept through the ice
const landingSpots = () => {
  const out = [];
  for (const L of REALM.landings || []) {
    if (!L || L.at == null) continue;
    if (Array.isArray(L.at)) out.push([L.at[0] * 48 + 24 + MX, L.at[1] * 48 + 24 + MY]);
    else if (PTS.length > 1) out.push(posAt(Math.max(0.05, Math.min(0.95, L.at)) * TOTAL_LEN));
  }
  return out;
};

// (in steps, steps.js: begun, or gone on with from where the board's getting ready left it, ahead.js)
let iceGoing = null;   // { key, it }
function* iceSteps() {
  const key = `${REALM.id}|${PTS.length}|${PONDS.length}|${COAST ? COAST.edge + COAST.depth : ""}|${RES}`;
  if (ICE_SHEET.key === key) return ICE_SHEET.B;
  if (iceGoing?.key !== key) { releaseDeep(ICE_SHEET.B?.sheets); ICE_SHEET.key = ""; ICE_SHEET.B = null; SEA_ICE.at = null; SEA_ICE.id = REALM.id; iceGoing = { key, it: layIce() }; }
  const me = iceGoing;
  while (iceGoing === me && !me.it.next().done) yield;
  if (iceGoing === me) { ICE_SHEET.key = key; iceGoing = null; }
  return ICE_SHEET.B;
}
const iceBake = () => finish(iceSteps());
function* layIce() {
  if (typeof document === "undefined" || REALM.rimeIce === false || RES !== PX) return null;
  const opt = REALM.rimeIce || {};
  const seaT = COAST && opt.sea !== false ? (opt.sea ?? SEA_THICK[COAST.edge] ?? 9) : 0;
  const mereT = opt.mere === false ? 0 : (opt.mere ?? MERE_ICE);
  // (an "ice" pond is painted frozen whole by water.js; lava never)
  const ponds = mereT ? PONDS.filter((p) => !p.t || p.t === "swamp") : [];
  if (!seaT && !ponds.length) return null;
  const K = PX, PW = W * K, PH = H * K, N = PW * PH, sd = (REALM.seed | 0) % 9973;
  const st = new Uint8Array(N);      // 0 land, 1 still water (ice forms), 2 water kept open (a river, the castle's water, a landing lane)
  const who = new Uint8Array(N);     // 1 the sea, 2+i pond i
  const base = [seaT];               // thickness per `who` - 1
  // ---- the sea, by its geometry
  if (seaT) {
    const e = COAST.edge, along = e === "top" || e === "bottom", span = along ? PW : PH;
    const line = new Float32Array(span + 1);
    for (let i = 0; i <= span; i++) line[i] = Math.max(0, coastLine(i / K));
    for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
      const u = along ? i : j, v = along ? (e === "top" ? j : PH - 1 - j) : (e === "left" ? i : PW - 1 - i);
      if (line[u] * K - v <= 0) continue;
      const k = j * PW + i;
      st[k] = i > (W - 96) * K ? 2 : 1; who[k] = 1;
    }
  }
  yield;
  // ---- the meres, by the colour of the painted water (the shore is wobbled by water.js)
  if (ponds.length) {
    const g = groundLayer().getContext("2d").getImageData(0, 0, PW, PH).data;
    ponds.forEach((p, n) => {
      const m = Math.min(p.w, p.h) / 2;
      base.push(Math.min(mereT, Math.max(3, m * 0.42)));
      const x0 = Math.max(0, Math.floor((p.x - p.w / 2 - 14) * K)), x1 = Math.min(PW - 1, Math.ceil((p.x + p.w / 2 + 14) * K));
      const y0 = Math.max(0, Math.floor((p.y - p.h / 2 - 14) * K)), y1 = Math.min(PH - 1, Math.ceil((p.y + p.h / 2 + 14) * K));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const k = j * PW + i;
        if (st[k]) continue;
        const o = k << 2, r = g[o], gg = g[o + 1], b = g[o + 2];
        // the cold water's tones: teal-blue (green well over red, blue over green), or the channel's near-black blue
        if ((gg - r >= 20 && b - gg >= 8 && r + gg + b < 490) || (b - r >= 20 && r + gg + b < 210)) { st[k] = 1; who[k] = 2 + n; }
      }
    });
  }
  // rivers run on; the longships' lanes stay open (a lane lies at the
  // stretch of shore nearest the landing's road spot)
  const lanes = landingSpots().map(([lx, ly]) => {
    let bx = lx, by = ly, bd = Infinity;
    for (let j = 0; j < PH; j += 2) for (let i = 0; i < PW; i += 2) {
      if (st[j * PW + i] !== 1) continue;
      const q = (i / K - lx) ** 2 + (j / K - ly) ** 2;
      if (q < bd) { bd = q; bx = i / K; by = j / K; }
    }
    return [bx, by];
  });
  if (RIVERS.length || lanes.length) for (let j = 0; j < PH; j += 1) for (let i = 0; i < PW; i += 1) {
    const k = j * PW + i;
    if (st[k] !== 1) continue;
    const x = i / K, y = j / K;
    if (RIVERS.length && inRiver(x, y, 1)) { st[k] = 2; continue; }
    for (const [lx, ly] of lanes) {
      const rr = 46 * (0.8 + 0.4 * vn(x / 9, y / 9, sd + 3));
      if (Math.hypot(x - lx, y - ly) < rr) { st[k] = 2; break; }
    }
  }
  yield;
  // ---- distance to the nearest land pixel (two sweeps, carrying the seed)
  const sx = new Int16Array(N), sy = new Int16Array(N), d2 = new Int32Array(N);
  const FAR = 0x3fffffff;
  for (let k = 0, j = 0; j < PH; j++) for (let i = 0; i < PW; i++, k++) {
    if (st[k]) { d2[k] = FAR; sx[k] = -1; } else { d2[k] = 0; sx[k] = i; sy[k] = j; }
  }
  const take = (k, i, j, n) => {
    if (sx[n] < 0) return;
    const dx = i - sx[n], dy = j - sy[n], q = dx * dx + dy * dy;
    if (q < d2[k]) { d2[k] = q; sx[k] = sx[n]; sy[k] = sy[n]; }
  };
  for (let j = 1; j < PH; j++) {
    const row = j * PW, up = row - PW;
    for (let i = 0; i < PW; i++) { const k = row + i; if (!d2[k]) continue; take(k, i, j, up + i); if (i) { take(k, i, j, up + i - 1); take(k, i, j, k - 1); } if (i < PW - 1) take(k, i, j, up + i + 1); }
    for (let i = PW - 2; i >= 0; i--) { const k = row + i; if (d2[k]) take(k, i, j, k + 1); }
  }
  for (let j = PH - 2; j >= 0; j--) {
    const row = j * PW, dn = row + PW;
    for (let i = PW - 1; i >= 0; i--) { const k = row + i; if (!d2[k]) continue; take(k, i, j, dn + i); if (i < PW - 1) { take(k, i, j, dn + i + 1); take(k, i, j, k + 1); } if (i) take(k, i, j, dn + i - 1); }
    for (let i = 1; i < PW; i++) { const k = row + i; if (d2[k]) take(k, i, j, k - 1); }
  }
  yield;
  // ---- the sheet
  const D = new Uint8ClampedArray(N * 4);
  // the painted box of each water (the sea, each mere), so a frame stamps only those
  const boxes = base.map(() => [PW, PH, 0, 0]);
  const put = (k, col) => {
    const o = k << 2; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255;
    const i = k % PW, j = (k - i) / PW, b = boxes[who[k] - 1];
    if (!b) return;
    if (i < b[0]) b[0] = i; if (i > b[2]) b[2] = i; if (j < b[1]) b[1] = j; if (j > b[3]) b[3] = j;
  };
  const isIce = (k) => k >= 0 && k < N && D[(k << 2) + 3] === 255 && st[k] === 1;
  const wa = REALM.water || {}, deep = hexRGB(wa.deep || "#1f3a4a");
  const WET = lerp3(deep, [6, 18, 28], 0.4), WIN = lerp3(deep, RGB_ICE[0], 0.3), WIN_LT = lerp3(deep, RGB_ICE[1], 0.62);
  const LX = 0.586, LY = 0.81;                         // the light, down and to the right
  const cover = new Uint8Array(W * H);
  const streak = (px, py) => { const L = 3 + (hash(py, sd + 5) * 5 | 0), id = Math.floor((px + hash(py, sd + 6) * 9) / L); return hash(id, py * 31 + sd); };
  const dz0 = (px, py) => hash(Math.floor(px / 3), py + sd);
  const thick = new Float32Array(N);                   // the local sheet thickness, for the dressing passes
  const starts = [], cakes = [], holes = [];
  const rng = mulberry((REALM.seed ^ 0x1ce5) >>> 0);
  // (as far out as any sheet or its brash can reach, squared, in pixels: past it the water is open)
  const open2 = base.map((b, q) => { const t = b * 1.4 + 1.3; return (((q === 0 ? Math.min(t, SEA_CAP) : t) + 3.3) * K) ** 2; });
  for (let k = 0, j = 0; j < PH; j++, (j & 63) || (yield)) for (let i = 0; i < PW; i++, k++) {
    if (st[k] !== 1 || !d2[k] || d2[k] > open2[who[k] - 1]) continue;
    const d = Math.sqrt(d2[k]) / K, x = i / K, y = j / K, ax = sx[k] / K, ay = sy[k] / K;
    const nx = (x - ax) / d, ny = (y - ay) / d;         // the shore's outward normal, land to water
    // the sheet's reach from this stretch of shore: smooth along the shore, ragged at the pixel
    let T = base[who[k] - 1] * (0.6 + 0.8 * vn(ax / 16, ay / 16, sd + 1)) + (vn(x / 3.5, y / 3.5, sd + 2) - 0.5) * 2.6;
    if (T < 1.6) T = 1.6;
    if (who[k] === 1 && T > SEA_CAP) T = SEA_CAP;
    thick[k] = T;
    if (d > T + 1.1) {
      // brash: loose cakes beyond the edge
      if (d < T + 3.2 && (i % K) === 0 && (j % K) === 0 && hash(i, j + sd) < 0.007 && cakes.length < 36) cakes.push({ x, y, z: (hash(j, i + sd) * 3) | 0, v: (hash(i + 7, j) * 3) | 0, tx: -ny, ty: nx, ph: hash(i, j) * 6.28 });
      continue;
    }
    if (d > T) { put(k, WET); continue; }              // the dark water under the sheet's edge
    if ((i % K) === 1 && (j % K) === 1 && who[k] === 1) cover[(j >> 1) * W + (i >> 1)] = 255;
    const q = d / T, lit = nx * LX + ny * LY;           // lit < 0: a sunlit shore; > 0: the bank's shade falls on the water
    const shade = lit > 0.3 && d < 1.6 + lit * 1.4;
    if (d > T - Math.min(0.9, T * 0.2)) { put(k, shade ? RGB_ICE[1] : RGB_ICE[2]); continue; }   // the edge's face
    if (d > T - 1.4 && T > 4 && !shade && dz0(i, j) > 0.45) { put(k, RGB_ICE[4]); continue; }   // its lip catching the light
    // snow: drifts along the wind, piled where the wind blows onto the shore, thinning out to the edge
    const u = windU(x, y), v = windV(x, y);
    let S = fbm(u / 38, v / 11, sd + 11) + (1 - q) * 0.1 - (nx * WC + ny * WS) * 0.1 - 0.13;
    const dz = streak(i, j);
    // the shore: a wet thaw line on a sunlit bank, a frost rim on a shaded one
    if (d < 0.6 && lit < -0.3) { put(k, WET); continue; }
    if (d < Math.min(T * 0.3, lit < -0.3 ? 1.1 : 1.3 + vn(x / 3, y / 3, sd + 4) * 1.2)) { put(k, shade ? RGB_SNOW[1] : dz > 0.55 ? RGB_SNOW[3] : RGB_SNOW[2]); continue; }
    // a pressure ridge where two sheets met, and (at sea) a lead beside it
    const ridgeOn = vn(ax / 30, ay / 30, sd + 5) > 0.48 && T > 4.5;
    const rd = T * (0.5 + (vn(ax / 22, ay / 22, sd + 6) - 0.5) * 0.3);
    if (ridgeOn && Math.abs(d - rd) < 0.55) { put(k, d < rd ? (dz > 0.4 ? RGB_SNOW[3] : RGB_SNOW[2]) : hash(i, j + 3) < 0.3 ? RGB_SNOW[1] : RGB_RIDGE_SH); continue; }
    if (ridgeOn && who[k] === 1 && d > rd + 0.8 && d < rd + 1.6 && vn(ax / 40, ay / 40, sd + 7) > 0.55) { put(k, WET); continue; }
    if (S > 0.6) { put(k, shade ? RGB_SNOW[1] : dz > 0.6 ? RGB_SNOW[3] : RGB_SNOW[2]); continue; }
    if (S > 0.54) { put(k, RGB_SNOW[shade ? 0 : 1]); continue; }       // a drift's blue lee edge
    if (S < 0.42 && q > 0.2 && vn(x / 13, y / 8, sd + 9) < (who[k] === 1 ? 0.42 : 0.37) + (vn(x / 3, y / 3, sd + 10) - 0.5) * 0.12) {
      // a clear window: deep water seen through the ice, the sun's sheen laid across it
      const band = (x * 0.8 - y * 1.3 + 400) % 17;
      put(k, !shade && band < 1.2 && vn(x / 10, y / 10, sd + 8) > 0.45 ? WIN_LT : WIN);
      if ((i % K) === 0 && (j % K) === 0 && hash(i, j + 9) < 0.006 && d > 1.5) starts.push([i, j, 1]);
      continue;
    }
    // bare ice: pale where it is thick by the shore, bluer out toward the edge
    let t = q < 0.4 ? (dz > 0.7 ? 3 : 2) : q < 0.8 ? 2 : dz > 0.5 ? 2 : 1;
    if (shade) t = Math.max(0, t - 1);
    if (hash(i, j * 3 + 11) > 0.988) t = 4;
    put(k, RGB_ICE[t]);
    if ((i % K) === 0 && (j % K) === 0 && d > 1.2 && d < 2.6 && hash(i, j + 13) < 0.02) starts.push([i, j, 0]);
    if ((i % K) === 0 && (j % K) === 0 && q > 0.3 && q < 0.7 && T > 6 && hash(i, j + 19) < 0.0025) starts.push([i, j, 2]);
    if (who[k] > 1 && (i % K) === 0 && (j % K) === 0 && q > 0.35 && q < 0.6 && hash(i, j + 17) < 0.004) holes.push([i, j, who[k]]);
  }
  yield;
  // ---- cracks: from the shore inward and across the sheet, a lit lip up-left
  const crack = (i, j, a0, len, swing, depth) => {
    let x = i, y = j, a = a0;
    for (let s = 0; s < len; s++) {
      a += (rng() - 0.5) * 0.3; a = Math.max(a0 - swing, Math.min(a0 + swing, a));
      x += Math.cos(a); y += Math.sin(a);
      const ci = Math.round(x), cj = Math.round(y), k = cj * PW + ci;
      if (!isIce(k) || (st[k] === 1 && Math.sqrt(d2[k]) / K > thick[k] - 1)) return;
      put(k, RGB_CRACK);
      const kl = k - PW - 1;
      if (isIce(kl) && D[(kl << 2)] !== RGB_CRACK[0]) put(kl, RGB_ICE[4]);
      if (depth < 2 && s === Math.round(len * (0.45 + rng() * 0.3)) && rng() < 0.6) crack(ci, cj, a + (rng() < 0.5 ? 0.6 : -0.6), len * 0.45, 0.35, depth + 1);
    }
  };
  for (const [i, j, win] of starts) {
    const k = j * PW + i, nx = i - sx[k], ny = j - sy[k], a0 = Math.atan2(ny, nx) + (rng() - 0.5) * 1.2;
    crack(i, j, win === 2 ? a0 + Math.PI / 2 * (rng() < 0.5 ? 1 : -1) : a0, (win === 1 ? 4 : win === 2 ? 14 + rng() * 16 : 6 + rng() * 9) * K + (rng() < 0.2 ? 14 * K : 0), win === 2 ? 0.35 : 0.5, 0);
  }
  // a fishing hole on a big mere, with the chips round it
  for (const n of new Set(holes.map((h) => h[2]))) {
    const p = ponds[n - 2]; if (!p || p.w < 80) continue;
    const [i, j] = holes.find((h) => h[2] === n);
    for (let dy = -3 * K; dy <= 3 * K; dy++) for (let dx = -4 * K; dx <= 4 * K; dx++) {
      const k = (j + dy) * PW + i + dx, r = Math.hypot(dx / 2.2, dy / 1.5) / K;
      if (!isIce(k)) continue;
      if (r < 1) put(k, WET); else if (r < 1.6) put(k, dy < 0 ? RGB_ICE[1] : RGB_ICE[4]); else if (r < 2.8 && hash(dx, dy + sd) < 0.25) put(k, RGB_SNOW[3]);
    }
  }
  const sheets = boxes.filter((b) => b[2] >= b[0]).map((b) => cutPixels(D, PW, PH, b));   // (a picture each: one of the whole board was 7 MB)
  ICE_SHEET.B = { cover, cakes, sheets };
  // coast.js keeps its swell, surf and swash off the fast ice
  if (seaT) SEA_ICE.at = iceAt(cover);
  return ICE_SHEET.B;
}
// How much fast ice lies on the sea at board point (x, y): 1 under the sheet,
// 0 on open water (coast.js keeps its swell off the ice). Art only.
export const rimeFastIceAt = (x, y) => {
  const B = iceBake();
  if (!B || x < 0 || y < 0 || x >= W || y >= H) return 0;
  return B.cover[(y | 0) * W + (x | 0)] / 255;
};

// ---- brash: the loose cakes beyond the sheet's edge, drifting slowly ----
// (three looks at three sizes, each stamped at its own size: no scaling)
const CAKES = [];
const cakeSprite = (v, z) => {
  const key = v * 3 + z;
  if (CAKES[key]) return CAKES[key];
  return (CAKES[key] = bakeSprite(8, 6, (c) => {
    const x = 4, y = 3, r = 1.1 + z * 0.55 + v * 0.2, sd = v * 7 + z;
    const pts = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, j = 1 + (hash(sd, i) - 0.5) * 0.4; pts.push([x + Math.cos(a) * r * j, y + Math.sin(a) * r * 0.5 * j]); }
    poly(c, pts.map(([px, py]) => [px, py + 1])); c.fillStyle = rgba(ICE[0], 0.9); c.fill();           // its dark side and the water under it
    poly(c, pts.map(([px, py]) => [px, py + 0.5])); c.fillStyle = ICE[1]; c.fill();
    poly(c, pts); c.fillStyle = v === 1 ? ICE[3] : ICE[2]; c.fill();
    c.fillStyle = v === 1 ? ICE[4] : ICE[3]; c.fillRect(ap(x - r * 0.6), ap(y - r * 0.3), r * 0.7, 0.5);
  }, false));
};
const drawBrash = (ctx, B, time) => {
  for (const ck of B.cakes) {
    const sp = cakeSprite(ck.v, ck.z), sl = Math.sin(time * 0.21 + ck.ph) * 5;     // a slow drift along the shore, there and back
    const x = ap(ck.x + ck.tx * sl), y = ap(ck.y + ck.ty * sl + Math.round(Math.sin(time * 0.7 + ck.ph * 3) * 0.5 * PX) / PX);
    ctx.drawImage(sp, x - 4, y - 3, 8, 6);
  }
};

// ---- floes, bergs, skerries, seals ----
// Each baked once with its waterline: the lit lap, an underwater skirt in
// pale teal, a dark reflection in the water, lit faces to the upper left.
// REALM.rimeFloes lists them (grid px, on the waterline); a board with sea
// or meres and no list gets a few sown, clear of the road and the beach.
const FLOES = { key: "", list: [] };
const floeList = () => {
  const key = `${REALM.id}|${PONDS.length}|${COAST ? COAST.edge : ""}`;
  if (FLOES.key === key) return FLOES.list;
  FLOES.key = key;
  let list = [];
  if (Array.isArray(REALM.rimeFloes)) list = REALM.rimeFloes.map((f) => ({ ...f, x: f.x + MX, y: f.y + MY }));
  else if (REALM.rimeFloes !== false) {
    const rng = mulberry((REALM.seed ^ 0xf10e) >>> 0);
    const ok = (x, y, r) => nearestOnPath(x, y).d > PATH_HALF + 16 + r && x > 10 && x < W - 110 && y > 10 && y < H - 6 && !list.some((f) => Math.hypot(f.x - x, f.y - y) < 34);
    if (COAST) {
      const kinds = ["floe", "floe", "berg", "floe", "skerry", "floe", "seals", "floe"];
      for (let k = 0, n = 0; k < 400 && n < 7; k++) {
        const x = rng() * W, y = rng() * H, dd = seaDepthAt(x, y);
        if (dd < 24 || dd > 120 || !ok(x, y, 10)) continue;
        list.push({ x, y, t: kinds[n % kinds.length], s: 0.8 + rng() * 0.45, v: (rng() * 4) | 0 }); n++;
      }
    }
    for (const p of PONDS) {
      if (p.t || p.w < 60) continue;
      for (let k = 0, n = 0; k < 60 && n < (p.w > 110 ? 2 : 1); k++) {
        const a = rng() * 6.28, r = rng() * 0.42, x = p.x + Math.cos(a) * p.w * r, y = p.y + Math.sin(a) * p.h * r;
        if (!ok(x, y, 0)) continue;
        list.push({ x, y, t: "floe", s: 0.6 + rng() * 0.3, v: (rng() * 4) | 0 }); n++;
      }
    }
  }
  FLOES.list = list.sort((a, b) => a.y - b.y);
  return list;
};
const FLOE_SP = new Map();
const floeSprite = (f) => {
  const s = Math.round((f.s || 1) * 10) / 10, v = (f.v || 0) % 4, key = `${f.t}|${s}|${v}|${REALM.id}`;
  let sp = FLOE_SP.get(key);
  if (sp) return sp;
  const wa = REALM.water || {}, deep = wa.deep || "#1f3a4a", edge = wa.edge || "#2c5266";
  const hw = Math.ceil(26 * s), top = Math.ceil(26 * s), bot = Math.ceil(10 * s), S = s * U, sd = v * 31 + s * 10;
  // the water's part (the pale skirt under the ice, its dark reflection) is baked flat; the ice itself is sculpted over it
  const cv = bakeSprite(hw * 2, top + bot, (c) => {
    const x = hw, y = top;
    const skirt = (rx, ry) => { c.fillStyle = rgba(mix(edge, ICE[2], 0.45), 0.85); ellipse(c, x, y + 1.2, rx, ry); c.fill(); };
    const reflect = (rx, ry, dx = 1.5) => { c.fillStyle = rgba(deep, 0.75); ellipse(c, x + dx, y + ry * 0.9 + 1, rx * 0.85, ry * 0.55); c.fill(); };
    if (f.t === "floe" || f.t === "seals") { const rx = (f.t === "seals" ? 13 : 8 + v * 1.5) * s, ry = rx * 0.42, th = (f.t === "seals" ? 2.2 : 1.6) * s; skirt(rx * 1.22, ry * 1.5); reflect(rx, ry + th); }
    else if (f.t === "berg") { const rx = (9 + v) * s; skirt(rx * 1.35, 4.2 * s); c.fillStyle = rgba(deep, 0.78); ellipse(c, x + rx * 0.4, y + 2.4 * s, rx * 1.1, 2.6 * s); c.fill(); }
    else { const rx = 10 * s, ry = 5 * s; c.fillStyle = rgba(mix(edge, "#5a6a70", 0.3), 0.8); ellipse(c, x, y + 1, rx * 1.25, ry * 0.9); c.fill(); c.fillStyle = rgba(deep, 0.7); ellipse(c, x + 2, y + ry * 0.55 + 1, rx * 0.9, ry * 0.5); c.fill(); }
  }, false);
  const ob = new Pix(cv.width, cv.height, hw * PX, top * PX), M = MM();
  const wet = mat(deep, { contrast: 0.8 });
  if (f.t === "floe" || f.t === "seals") {
    const big = f.t === "seals", rx = (big ? 13 : 8 + v * 1.5) * S, ry = rx * 0.42, th = (big ? 2.2 : 1.6) * S;
    const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, j = 1 + (hash(sd + 2, i) - 0.5) * 0.4; pts.push([Math.cos(a) * rx * j, Math.sin(a) * ry * j]); }
    ob.part(); ob.poly(pts.map(([px, py]) => [px, py + th]), M.iceDk, 0, { n: [0.2, 0.3, 0.8] });
    ob.part(); ob.rect(-rx * 0.9, ry + th - 1, rx * 1.6, 1.2, wet, 0.5, {});
    ob.part(); ob.poly(pts, M.iceB, 1, { round: 0.35, ny: -0.3 });
    ob.part(); ob.ellipse(-rx * 0.3, -ry * 0.1, rx * 0.68, ry * 0.7, M.snow, 2, { round: 0.85 });
    ob.part(); ob.ellipse(rx * 0.42, -ry * 0.1, 2.6 * S, 1 * S, wet, 1.5, { round: 0.2 });
    for (let i = 0; i < 3; i++) { ob.part(); ob.rect((hash(sd, i) - 0.2) * rx, (hash(sd, i + 9) - 0.5) * ry, 3, 1, M.iceDk, 1.6, {}); }
    if (big) {
      sealS(ob, M, -5 * S, -ry * 0.3, S * 0.9, 1, true, 6);
      sealS(ob, M, 4 * S, -ry * 0.05, S * 0.85, -1, false, 6);
      if (v % 2) sealS(ob, M, -1 * S, ry * 0.45, S * 0.7, 1, true, 6.5);
    }
  } else if (f.t === "berg") {
    const rx = (9 + v) * S, hh = (13 + v * 2) * S;
    ob.part(); ob.poly([[-rx, 0], [-rx * 0.8, -hh * 0.55], [-rx * 0.35, -hh], [rx * 0.2, -hh * 0.8], [rx * 0.55, -hh * 0.92], [rx, -hh * 0.3], [rx * 0.9, 0]], M.iceB, 1, { round: 0.6, ny: -0.1 });
    ob.part(); ob.poly([[-rx * 0.98, 0], [-rx * 0.78, -hh * 0.55], [-rx * 0.35, -hh * 0.96], [-rx * 0.15, -hh * 0.5], [-rx * 0.4, 0]], M.iceLt, 1.2, { n: [-0.6, -0.5, 0.6] });
    ob.part(); ob.poly([[rx * 0.25, 0], [rx * 0.22, -hh * 0.78], [rx * 0.55, -hh * 0.9], [rx * 0.98, -hh * 0.3], [rx * 0.88, 0]], M.iceDk, 1.2, { n: [0.7, -0.1, 0.7] });
    ob.part(); ob.capsule(rx * 0.1, -2, 0.5, rx * 0.15, -hh * 0.6, 0.4, M.iceDk, 1.5, {});
    ob.part(); ob.poly([[-rx * 0.8, -hh * 0.57], [-rx * 0.35, -hh * 1.02], [rx * 0.2, -hh * 0.82], [rx * 0.55, -hh * 0.95], [rx * 0.78, -hh * 0.58], [rx * 0.3, -hh * 0.7], [-rx * 0.4, -hh * 0.72]], M.snow, 3, SNOW_N);
    ob.part(); ob.rect(-rx * 0.99, -1.4 * S, rx * 1.95, 1.4 * S, wet, 2, { round: 0.2 });
  } else {
    const rx = 10 * S, ry = 7.5 * S;
    rockSculpt(ob, M, rx, ry, sd, 0, false);
    ob.part(); ob.rect(-rx * 0.95, -1.2 * S, rx * 1.9, 1.2 * S, M.rockDk, 2, { round: 0.2 });
    ob.part(); ob.ellipse(-rx * 0.45, -ry * 0.6, rx * 0.35, 2, M.snow, 3, { round: 0.8 });
    for (let i = 0; i < 4; i++) { ob.part(); ob.rect(-rx * 0.8 + i * rx * 0.45, -ry * (1.0 + hash(sd, i) * 0.1), 2 + hash(sd, i + 60) * 2, 1, M.snow, 3, {}); }
  }
  const img = ob.resolve({ line: "tint", sun: decorSun() }), over = toCanvas(img);
  { const c2 = cv.getContext("2d"); c2.setTransform(1, 0, 0, 1, 0, 0); c2.drawImage(over, 0, 0); }
  sp = { cv, hw, top, bot };
  FLOE_SP.set(key, sp);
  return sp;
};
const drawFloes = (ctx, time) => {
  if (typeof document === "undefined") return;
  for (const f of floeList()) {
    const sp = floeSprite(f), s = f.s || 1, ph = hash(Math.round(f.x), Math.round(f.y));
    const floe = f.t === "floe" || f.t === "seals";
    const bob = Math.round(Math.sin(time * 0.55 + ph * 6) * 0.6 * PX) / PX * (floe ? 1 : 0);
    ctx.drawImage(sp.cv, f.x - sp.hw, f.y - sp.top + bob, sp.hw * 2, sp.top + sp.bot);
    // the slow lap of foam round it
    const rx = (f.t === "berg" ? 12 : f.t === "seals" ? 15 : f.t === "floe" ? 10 : 12) * s, ry = rx * 0.38;
    ctx.fillStyle = "rgba(226,240,246,0.7)";
    for (let k = 0; k < 14; k++) {
      if ((k + Math.floor(time * 0.6 + ph * 9)) % 3 === 0) continue;
      const a = k / 14 * Math.PI * 2 + time * 0.08, px = f.x + Math.cos(a) * rx * (1.05 + 0.08 * Math.sin(time * 0.9 + k)), py = f.y + 1.5 + Math.sin(a) * ry;
      if (py < f.y) continue;
      ctx.fillRect(ap(px), ap(py), 1.5, 0.5);
    }
  }
};

const drawRimeGate = (ctx, time) => {
  if (typeof document !== "undefined") {
    const B = iceBake();
    if (B) { for (const { cv, x, y } of B.sheets) ctx.drawImage(cv, x / PX, y / PX, cv.width / PX, cv.height / PX); drawBrash(ctx, B, time); }
  }
  drawFloes(ctx, time);
  if (PTS.length < 2 || typeof document === "undefined") return;
  drawGateFar(ctx, time);
  if (!hasNear()) drawGateNear(ctx);
};

// the gate's posts and arch throw a shadow under the level's sun (sceneryday.js columnCast); the ice is flat
const castRimeGate = (ctx) => {
  if (PTS.length < 2) return;
  drawGateFar(ctx, 0);
  if (!hasNear()) drawGateNear(ctx);
};

// ============ THE REGISTRY ============
export const RIME_ART = {
  // baked without the 2px ring: the tussock carries its own underline
  flat: ["rmicefall", "rmsealrock", "rmrock", "rmtussock", "rmice", "rmcairn", "rmrunestone", "rmskaldstone", "rmwhale", "rmboat", "rmlongship", "rmrack", "rmlonghouse", "rmspruce"],
  decor: {
    rmspruce, rmrock, rmcairn, rmrunestone, rmskaldstone, rmwhale, rmboat, rmlongship, rmrack,
    rmicefall, rmsealrock, rmtussock, rmlonghouse, rmgate, rmice,
  },
  live: ["rmlonghouse", "rmgate", "rmice"],
  box: {
    rmspruce: [16, 50], rmrock: [18, 18], rmcairn: [12, 24], rmrunestone: [10, 26], rmskaldstone: [10, 36],
    rmwhale: [30, 26], rmboat: [18, 12], rmlongship: [36, 28], rmrack: [20, 20], rmicefall: [24, 30],
    rmsealrock: [22, 14], rmtussock: [10, 12],
  },
  dress: {},
  spawn: { rimegate: drawRimeGate },
  cast: { rimegate: castRimeGate },
  ready: { rimegate: iceSteps },   // (a level being made ready before it opens, ahead.js)
  gateTree: { rimegate: rimeGateTree },
  turf: { rime: rimeTurf },
  road: { rime: rimeRoad },
  // the country beyond the board (render/apron.js): no biome of its own (the
  // frost biome is the Frostfang Pass's too), but its pieces may go out there
  apron: {
    landscape: ["rmspruce", "rmrock", "rmcairn", "rmicefall", "rmtussock"],
    tall: ["rmspruce"],
  },
};
