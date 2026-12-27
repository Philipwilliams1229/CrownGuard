// ============ RENDER: THE APRON ============
// The world beyond the board. On a screen whose shape isn't the board's 3:2,
// the strip the board doesn't cover (usually on its left, sometimes above or
// below it) is filled with MORE OF THE REALM: its ground running on past the
// board's edges, the road leaving by the spawn edge, rivers and the sea
// carrying on, and the realm's own scenery thickening away from the field —
// Greenwood's wood, Frostfang's snowy pines, the fens' dead trees and bog
// pools, the Wastes' obsidian and embers, the Marches' pines and crags.
// Nothing can be built out here; it is only picture.
//
//   drawApronGround(ctx) / drawApronFront(ctx)   (draw.js; since 2026-12-11, art/briefs/extend-view.md)
//
// Painted in WORLD space into the battle canvas's own margin (render/view.js VIEW: the board plus the land
// past it), baked once per realm / VIEW / sun / overhaul as one strip canvas per side at the board's grain
// (see "the apron in the battle's own frame" below). paintApron(canvas) is kept only to clear the old DOM
// layer behind the battle canvas until it is removed. No light is baked here any more: the grade, the
// hour's colour and the falloff into the distance are frame passes over the whole view.
//
// How the join stays invisible: the ground is world.js's own tone map, cut
// into its turfTones (tone by tone, cool / plain / warm by the sun on the
// swells) and frayed in its own dither on the BOARD's pixel grid; within ~30
// world units of the board it is evaluated on world.js's own noise lattice,
// so it is the board's field, and its fleck layer carries on, thinning. The
// sea and the beach are coast.js's pixels (coastPixel), the rivers water.js's
// (drawRiver, baked into the ground at its grain), the road road.js's
// (paintRoadStrip, in the direction of march) with the Marches' flags laid on
// it and the Iron camp's dark carried down it. The gate's crag carries on
// past the edge as the same heightfield, drawn the way the board draws it.
// Board trees whose sprites cross an edge are drawn whole by the board itself
// now, over the margin. The Rimewater's snow is rimeTurf's own field (rimeTones).

import { W, H, RES, PATH_HALF, WALL_W } from "../data/constants.js";
import { REALM } from "../data/maps.js";
import { tintRing, mirrorsFor } from "./scenery-gwpix.js";
import { PTS } from "../engine/path.js";
import { DECOR, RIVERS, FOREST, COAST, forestDepthAt, seaDepthAt } from "../data/terrain.js";
import { drawTree, decorShadowItem, spawnShadow } from "./scenery.js";
import { ovhOn, OVH, setDefaults as ovhDefaults } from "./overhaul/index.js";
ovhDefaults({ apronRiver: (ctx, rv) => drawRiverSteps(ctx, rv, 0, REALM.water) });
import { DAY, onBoard } from "../data/sun.js";
import { VIEW as V, isBoardView, viewKey } from "./view.js";
import { release, releaseDeep } from "./release.js";
import { castShadowSteps } from "./sceneryday.js";
import { steps, finish } from "./steps.js";
import { IRON_ART } from "./scenery-iron.js";
import { HOLLOW_ART } from "./scenery-hollow.js";
import { RIME_ART, snowField } from "./scenery-rime.js";
import { castleRunSteps } from "./castle.js";
import { lightingOn } from "../data/prefs.js";
import { mix, darken, lighten, rgba, hash, tuft, stone, shadow, soft, strokePts, blobBall, bakeSprite, part, PX } from "./paint.js";
import { turfTones, setEdgeCasters, reliefOf, hillTone, HILL_CELL, HILL_AMP, bushSprite as boardBush } from "./world.js";
import { punchCols, toneOf as meadowTone, rich } from "./look-c.js";
import { groundKind, pixelTuft } from "./groundblend.js";
import { paintRoadStrip } from "./road.js";
import { coastTones, coastPixel } from "./coast.js";
import { gateCrag, hasCrag } from "../data/gatecrag.js";
import { riverOut } from "./riverout.js";
import { dropRiver, drawRiverSteps } from "./water.js";

// ---- shared bits -----------------------------------------------------------

const hexRGB = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

// value noise on an unbounded lattice (the board's own lattice stops a few
// cells past its edges; the apron runs on for as far as the screen needs)
const vnoise = (seed, cell, x, y) => {
  const fx = x / cell, fy = y / cell, xi = Math.floor(fx), yi = Math.floor(fy);
  let u = fx - xi, v = fy - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = hash(seed + xi * 7919, yi), b = hash(seed + (xi + 1) * 7919, yi);
  const c = hash(seed + xi * 7919, yi + 1), d = hash(seed + (xi + 1) * 7919, yi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
};

// The same for one field (a seed and a cell), remembering the last cell it was asked in: a row of a grid crosses few
// cells, and a cell's four corners are four hashes.
const openMemo = (seed, cell) => {
  let X = NaN, Y = NaN, a = 0, b = 0, c = 0, d = 0;
  return (x, y) => {
    const fx = x / cell, fy = y / cell, xi = Math.floor(fx), yi = Math.floor(fy);
    if (xi !== X || yi !== Y) {
      X = xi; Y = yi;
      a = hash(seed + xi * 7919, yi); b = hash(seed + (xi + 1) * 7919, yi); c = hash(seed + xi * 7919, yi + 1); d = hash(seed + (xi + 1) * 7919, yi + 1);
    }
    let u = fx - xi, v = fy - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };
};
// world.js's own lattice noise, evaluated on the fly: its lattice runs three
// cells past the board's top/left edges and five past the others, so just
// outside the board this IS the board's ground field, and the seam has
// nothing to show
const boardMemo = (seed, cell) => {
  const gw = Math.ceil(W / cell) + 8, gh = Math.ceil(H / cell) + 8;
  let I = -1, a = 0, b = 0, c = 0, d = 0;
  return (x, y) => {
    const fx = Math.max(0, x / cell + 3), fy = Math.max(0, y / cell + 3);
    const xi = Math.min(gw - 2, fx | 0), yi = Math.min(gh - 2, fy | 0), i = yi * gw + xi;
    if (i !== I) { I = i; a = hash(seed, i); b = hash(seed, i + 1); c = hash(seed, i + gw); d = hash(seed, i + gw + 1); }
    let u = Math.min(1, fx - xi), v = Math.min(1, fy - yi);
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  };
};
// value noise that is the board's own lattice at the seam and the unbounded one `wf` of the way out
const fieldMemo = (seed, cell) => {
  const near = boardMemo(seed, cell), far = openMemo(seed, cell);
  return (x, y, wf) => (wf <= 0 ? near(x, y) : wf >= 1 ? far(x, y) : near(x, y) * (1 - wf) + far(x, y) * wf);
};

// how far outside the board (x, y) lies, in world units (0 inside)
const outside = (x, y) => {
  const dx = x < 0 ? -x : x > W ? x - W : 0, dy = y < 0 ? -y : y > H ? y - H : 0;
  return dx && dy ? Math.hypot(dx, dy) : dx + dy;
};

// ---- what each country looks like past its edges ---------------------------
// `big`: the landmarks, weighted; `dense`: how thick they get far out;
// `near`: how thick right at an open (non-forest) board edge; `cell`: the
// grid they're sown on; `floor`: dark woodland floor under the thick of it;
// `low`: the small stuff between them.
const BIOMES = {
  green: { big: { tree: 5, pine: 4, rock: 0.4 }, dense: 0.95, near: 0.18, cell: 17, floor: true, low: "meadow" },
  burnt: { big: { deadtree: 5, pine: 1.5, rock: 1 }, dense: 0.7, near: 0.15, cell: 20, floor: true, low: "cinder" },
  frost: { big: { snowpine: 6, icerock: 1.6, crystal: 0.4 }, dense: 0.8, near: 0.15, cell: 19, floor: false, low: "drift" },
  marsh: { big: { willow: 3, deadtree: 2, mushroom: 0.3, reeds: 1.5 }, dense: 0.7, near: 0.15, cell: 21, floor: true, low: "bog" },
  fen: { big: { deadtree: 5, reeds: 1.6, cairn: 0.3, gravestone: 0.2 }, dense: 0.62, near: 0.12, cell: 21, floor: false, low: "bog" },
  ash: { big: { obsidian: 4, deadtree: 1.6, vent: 0.35 }, dense: 0.45, near: 0.1, cell: 25, floor: false, low: "ember" },
  iron: { big: { pine: 5, rock: 3, tree: 0.8 }, dense: 0.78, near: 0.14, cell: 19, floor: true, low: "crag" },
};
// landmark types a realm's own recipe may add to the mix (camps, banners and
// watchtowers belong to the field, not the country beyond it)
const LANDSCAPE = new Set(["tree", "pine", "snowpine", "deadtree", "willow", "rock", "icerock", "obsidian", "mushroom", "reeds", "cairn", "crystal"]);
const TALL = new Set(["tree", "pine", "snowpine", "willow", "deadtree"]);
// a chapter's own pieces join in: scenery-iron.js / scenery-hollow.js may carry
// `apron: { biome, big, landscape: [types], tall: [types] }` — `big` replaces
// that biome's landmark mix, `landscape` lets its recipes' pieces out here,
// `tall` marks the ones that stand like trees
// (joined on first paint, not at load: the registries sit in an import cycle)
let joined = false;
const joinChapters = () => {
  if (joined) return;
  joined = true;
  for (const { apron } of [IRON_ART, HOLLOW_ART, RIME_ART]) {
    if (!apron) continue;
    if (apron.biome && apron.big && BIOMES[apron.biome]) BIOMES[apron.biome] = { ...BIOMES[apron.biome], big: apron.big };
    for (const t of apron.landscape || []) LANDSCAPE.add(t);
    for (const t of apron.tall || []) TALL.add(t);
  }
};
// the edge wood's own mix (map.wood), or the greenwood's oaks and pines
const woodPick = (R, h) => {
  const types = R.wood?.types;
  if (!types) return h < 0.68 ? "tree" : "pine";
  const tot = types.reduce((a, [, w]) => a + w, 0);
  let acc = 0;
  for (const [t, w] of types) { acc += w / tot; if (h < acc) return t; }
  return types[types.length - 1][0];
};

const biomeOf = (R) => {
  switch (R.ambient) {
    case "snow": return "frost";
    case "fireflies": return "marsh";
    case "wisps": return "fen";
    case "dust": return "iron";
    case "embers": return R.spawn === "grove" ? "burnt" : "ash";
    default: return "green";
  }
};

// the realm's landmark mix: its biome's, plus whatever its recipe favours
const mixFor = (R, B) => {
  const w = { ...B.big };
  // trees and stones carry their weight; the odd cairn or toadstool stays odd
  const MINOR = new Set(["cairn", "mushroom", "reeds", "crystal"]);
  for (const t of R.decorRecipe?.types || []) if (LANDSCAPE.has(t)) w[t] = (w[t] || 0) + (MINOR.has(t) ? 0.3 : 1.2);
  for (const d of R.decor || []) if (LANDSCAPE.has(d.t)) w[d.t] = (w[d.t] || 0) + 0.25;
  const list = Object.entries(w), total = list.reduce((a, [, v]) => a + v, 0);
  return (h) => { let acc = 0; for (const [t, v] of list) { acc += v / total; if (h < acc) return t; } return list[list.length - 1][0]; };
};

// a piece's rough reach from its foot, in world units: [half width, up, down]
const reachOf = (t, s) => (TALL.has(t) ? [17 * s, 50 * s, 10] : [13 * s, 24 * s, 8]);

// ---- the road and rivers, carried on off the board -------------------------

// A gentle wander that keeps heading away from the board.
const runOut = (x, y, ang, seed, len = 1400, step = 8, calm = 60) => {
  const pts = [];
  for (let s = step; s <= len; s += step) {
    const k = smooth((s - calm) / 160);
    const a = ang + k * (0.32 * Math.sin(s * 0.0065 + seed) + 0.14 * Math.sin(s * 0.019 + seed * 2.1));
    x += Math.cos(a) * step; y += Math.sin(a) * step;
    pts.push([x, y]);
  }
  return pts;
};

// Where the road leaves by the spawn edge, it carries on out of the realm.
const roadOut = () => {
  if (!PTS.length) return null;
  const [x0, y0] = PTS[0];
  if (x0 > 30 && y0 > 30) return null;
  let j = 1;
  while (j < PTS.length - 1 && Math.hypot(PTS[j][0] - x0, PTS[j][1] - y0) < 24) j++;
  const ang = Math.atan2(y0 - PTS[j][1], x0 - PTS[j][0]);
  return [[x0, y0], ...runOut(x0, y0, ang, (REALM.seed % 71) * 0.3)];
};

const segsOf = (pts) => {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], len = Math.hypot(x2 - x1, y2 - y1);
    if (len > 0.001) segs.push({ x1, y1, x2, y2, len });
  }
  return segs;
};
const distSegs = (segs, x, y) => {   // (the squares pass over what is plainly further off; Math.hypot, slow, decides the rest: to the last bit as before)
  let best = Infinity, lim = Infinity;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i], vx = s.x2 - s.x1, vy = s.y2 - s.y1;
    const t = Math.max(0, Math.min(1, ((x - s.x1) * vx + (y - s.y1) * vy) / (s.len * s.len)));
    const ex = x - (s.x1 + vx * t), ey = y - (s.y1 + vy * t);
    if (ex * ex + ey * ey > lim) continue;
    const d = Math.hypot(ex, ey);
    if (d < best) { best = d; lim = d * d * (1 + 1e-9); }
  }
  return best;
};

// The road's polyline, bucketed (cells of CB world units, each listing the
// segments within reach), so the many "how far from the road" questions
// (the verge's shade, the paving, what may stand where) ask only the few
// segments near them. dist() also leaves the nearest point's distance along
// the road (from its board end) in `.al` and its signed offset in `.v`.
const roadIndex = (pts) => {
  const n = pts.length, cum = new Float32Array(n);
  for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  // (each segment's start, run, 1/length² and length, as flat arrays)
  const SX = new Float64Array(n), SY = new Float64Array(n), VX = new Float64Array(n), VY = new Float64Array(n), IL2 = new Float64Array(n), LEN = new Float64Array(n);
  for (let i = 0; i < n - 1; i++) {
    SX[i] = pts[i][0]; SY[i] = pts[i][1]; VX[i] = pts[i + 1][0] - SX[i]; VY[i] = pts[i + 1][1] - SY[i];
    const L2 = VX[i] * VX[i] + VY[i] * VY[i]; IL2[i] = L2 > 0 ? 1 / L2 : 0; LEN[i] = Math.sqrt(L2) || 1;
  }
  const CB = 24, M = PATH_HALF + 36, buckets = new Map(), bk = (cx, cy) => (cx + 4096) * 8192 + cy + 4096;
  for (let i = 0; i < n - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    for (let cx = Math.floor((Math.min(x1, x2) - M) / CB); cx <= Math.floor((Math.max(x1, x2) + M) / CB); cx++)
      for (let cy = Math.floor((Math.min(y1, y2) - M) / CB); cy <= Math.floor((Math.max(y1, y2) + M) / CB); cy++) {
        const key = bk(cx, cy); let l = buckets.get(key); if (!l) buckets.set(key, (l = [])); l.push(i);
      }
  }
  const I = { pts, cum, CB, buckets, bk, al: 0, v: 0, total: cum[n - 1],
    // (1e9 past the buckets' reach)
    dist(x, y, l = buckets.get(bk(Math.floor(x / CB), Math.floor(y / CB)))) {
      if (!l) return 1e9;
      let best = 1e9, bi = -1, bt = 0;
      for (let q = 0; q < l.length; q++) {
        const i = l[q], x1 = SX[i], y1 = SY[i], vx = VX[i], vy = VY[i];
        let t = ((x - x1) * vx + (y - y1) * vy) * IL2[i];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const ex = x - x1 - vx * t, ey = y - y1 - vy * t, dd = ex * ex + ey * ey;
        if (dd < best) { best = dd; bi = i; bt = t; }
      }
      if (bi >= 0) { I.al = cum[bi] + bt * LEN[bi]; I.v = (VX[bi] * (y - SY[bi]) - VY[bi] * (x - SX[bi])) / LEN[bi]; }
      return Math.sqrt(best);
    },
  };
  return I;
};

// A river that runs off the left, top or bottom edge keeps running (the
// right-hand end goes in under the castle wall and stays there).
// one course for every river past the board, shared with the live water (riverout.js): rivers whose ends
// meet off the board run on as one (Glacier Foot's two arms used to cross in an X past its bottom edge)
const riversOut = () => RIVERS.map((rv, i) => riverOut(rv, i, 1400, RIVERS));

// ---- small things ----------------------------------------------------------

// a low bush: the board's own (world.js bushSprite, the 2026-11-22 redraw), so the two match
const bush = (ctx, x, y, k, leaf, v) => {
  const cv = boardBush(rich(leaf, 1.22), v % 3, 1), w = cv.width / PX, h = cv.height / PX;
  ctx.drawImage(cv, x - (w / 2) * k, y - (h - 6) * k, w * k, h * k);
};

// a snow drift: a long low mound of the ground's own snow, straight into the
// pixels of the sprite being baked — its crest toward the wind (west), a lit
// band along its top from the upper-left sun, its front face a step down,
// the lee falling long to the east, and a one-pixel blue line at its foot
const drift = (ctx, x, y, s, seed, R) => {
  const cv = ctx.canvas, CW = cv.width, CH = cv.height, img = ctx.getImageData(0, 0, CW, CH), d = img.data;
  const base = mix(R.GRASS_LT, "#eef4f8", 0.3);
  const C = [mix(base, "#ffffff", 0.3), base, mix(base, "#a9bccc", 0.32), mix(R.GRASS_DK, "#8aa2ba", 0.45)].map(hexRGB);
  const put = (px, py, c) => { if (px < 0 || py < 0 || px >= CW || py >= CH) return; const o = (py * CW + px) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; };
  const cx = Math.round(x * PX), cy = Math.round(y * PX), hw = Math.round(12 * s * PX), ht = 2 + Math.round(1.6 * s * PX);
  const crest = -0.3 + (hash(seed, 3) - 0.5) * 0.2;
  for (let px = -hw; px <= hw; px++) {
    const u = px / hw, w = u < crest ? (u - crest) / (1 + crest) : (u - crest) / (1 - crest);
    // (a lumpy profile, in whole pixels: two slow humps along it)
    const lump = 0.85 + 0.3 * hash(seed, Math.floor((px + hw) / 7) + 11);
    const h = Math.round(ht * Math.pow(Math.max(0, 1 - w * w), u < crest ? 0.55 : 0.9) * lump);
    if (h <= 0) continue;
    const lit = u < crest + 0.12 ? 2 : u < crest + 0.5 ? 1 : 0;
    for (let q = 0; q <= h; q++) {
      const row = cy - h + q;
      put(cx + px, row, q < lit ? C[0] : q === h && h > 1 ? C[2] : u > crest + 0.55 && q > h / 2 ? C[2] : C[1]);
    }
    // the lee: a line of blue under its east side, a pixel down and along
    if (u > crest - 0.1 && u < 0.97) put(cx + px + 1, cy + 1, C[3]);
  }
  ctx.putImageData(img, 0, 0);
};
// a bog pool: black water in a sodden rim, a glint of sky
const pool = (ctx, x, y, s, seed, R) => {
  const wa = R.water || { deep: "#22302c", edge: "#2f423c", shine: "#4a6a58" };
  blobBall(ctx, x, y, 13 * s, 5.5 * s, darken(R.GRASS_DK, 0.35), seed, { hi: 0, lo: 0, wobble: 0.16, n: 11 });
  blobBall(ctx, x + 0.5, y + 0.4, 11 * s, 4.3 * s, wa.deep, seed + 1, { hi: 0, lo: 0, wobble: 0.16, n: 11 });
  ctx.fillStyle = rgba(wa.shine, 0.5);
  ctx.fillRect(Math.round((x - 5 * s) * PX) / PX, Math.round((y - 1.5 * s) * PX) / PX, 4 * s, 0.5);
};

// a clump of grass as pixel blades (groundblend.js pixelTuft, as the board's
// meadow grows them), straight into the pixels of the sprite being baked,
// its foot a touch of shade
const ptuft = (ctx, x, y, s, cols, seed, n) => {
  const cv = ctx.canvas, CW = cv.width, img = ctx.getImageData(0, 0, CW, cv.height), d = img.data;
  const C4 = cols.map(hexRGB);
  const put = (px, py, c) => { if (px < 0 || py < 0 || px >= CW || py >= cv.height) return; const o = (py * CW + px) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; };
  const shade = (px, py) => { if (px < 0 || py < 0 || px >= CW || py >= cv.height) return; const o = (py * CW + px) * 4; if (!d[o + 3]) { d[o] = 20; d[o + 1] = 24; d[o + 2] = 18; d[o + 3] = 56; } };
  pixelTuft(put, shade, Math.round(x * PX), Math.round(y * PX), s, seed, C4, n ? { n } : {});
  ctx.putImageData(img, 0, 0);
};
// each kind of country's tuft colours, root to tip (world.js's tuftCols)
const tuftColsOf = (R, kind) => punchCols(tuftColsRaw(R, kind), kind === "drift" ? "snow" : kind === "cinder" ? "ash" : kind === "bog" ? "marsh" : "grass");
const tuftColsRaw = (R, kind) => kind === "drift" ? ["#6e6a5c", "#9a947e", "#c4bca0", "#e2dac4"]
  : kind === "cinder" ? [mix(R.GRASS_DK, "#3a2e22", 0.3), mix(R.GRASS_DK, "#6e6050", 0.5), "#8e7e66", mix(R.GRASS_LT, "#c8a860", 0.4)]
  : kind === "bog" ? [R.TUFT || R.GRASS_DK, mix(R.GRASS, R.TUFT || R.GRASS_DK, 0.3), mix(R.GRASS_LT, "#c8bc88", 0.35), mix(R.GRASS_LT, "#e0d49c", 0.5)]
  : [R.TUFT || R.GRASS_DK, mix(R.TUFT || R.GRASS_DK, R.GRASS, 0.55), mix(R.GRASS, R.GRASS_LT, 0.6), lighten(R.GRASS_LT, 0.22)];

// The small stuff between the landmarks, sown thicker the farther out.
function paintLow(ctx, kind, R, x, y, h, dens) {
  const cols = tuftColsOf(R, kind), sd = Math.round(h * 997);
  switch (kind) {
    case "meadow": {
      const leaf = mix(R.GRASS_DK, "#3f7a40", 0.5);
      if (h < 0.3 * dens + 0.05) bush(ctx, x, y, 0.75 + hash(h * 1e4, 1) * 0.4, hash(h * 1e4, 2) < 0.5 ? leaf : lighten(leaf, 0.1), Math.floor(hash(h * 1e4, 3) * 3));
      else ptuft(ctx, x, y, 0.45 + h * 0.4, cols, sd);
      break;
    }
    case "cinder":
      if (h < 0.25) stone(ctx, x, y, 1.6, 1.1, "#3a302c");
      else ptuft(ctx, x, y, 0.4 + h * 0.35, cols, sd, 3);
      break;
    case "drift":
      if (h < 0.35) drift(ctx, x, y, 0.6 + h * 1.2, Math.round(h * 991), R);
      else if (h < 0.7) ptuft(ctx, x, y, 0.4 + h * 0.3, cols, sd, 2);
      else stone(ctx, x, y, 2, 1.3, "#9fb4c2");
      break;
    case "bog":
      if (h < 0.22 * dens + 0.06) pool(ctx, x, y, 0.6 + h * 0.6, Math.round(h * 991), R);
      else ptuft(ctx, x, y, 0.55 + h * 0.45, cols, sd, 5);
      break;
    case "ember": {
      const X = Math.round(x * PX) / PX, Y = Math.round(y * PX) / PX, a = 1 / PX;
      if (h < 0.4) {
        ctx.fillStyle = rgba("#8a8078", 0.55);
        ctx.fillRect(X, Y, Math.round((1.5 + h * 3) * PX) / PX, a);
      } else if (h < 0.62) {
        // a live coal: a hot pixel in a plus of dull glow (no soft halo)
        ctx.fillStyle = "rgba(200,84,40,0.45)";
        ctx.fillRect(X - a, Y, 3 * a, a); ctx.fillRect(X, Y - a, a, 3 * a);
        ctx.fillStyle = h < 0.5 ? "#f0a040" : "#e0602c";
        ctx.fillRect(X, Y, a, a);
      } else stone(ctx, x, y, 1.8 + h, 1.2 + h * 0.6, "#2e2830");
      break;
    }
    case "crag":
      if (h < 0.45) stone(ctx, x, y, 2 + h * 3, 1.4 + h * 2, mix("#8a8a84", R.GRASS_DK, 0.2));
      else ptuft(ctx, x, y, 0.4 + h * 0.4, cols, sd);
      break;
  }
}

// how far a piece of small stuff reaches from its foot: [half width, up, down]
// (the drifts, bushes and pools are the big ones)
const lowReach = (kind, h, dn) => ((kind === "drift" && h < 0.38) || (kind === "meadow" && h < 0.3 * dn + 0.1) || (kind === "bog" && h < 0.22 * dn + 0.1) ? [26, 14, 8] : [7, 8, 3]);

// The small stuff is stamped, not painted: each look (eight per kind, three
// thicknesses of cover) is baked once per realm into a little un-inked sprite.
const LOWS = new Map();
function stampLow(ctx, kind, R, x, y, h, dens, hold = null) {
  const hv = Math.floor(h * 8), dv = Math.min(2, Math.floor(dens * 3));
  const key = `${kind}|${R.id}|${hv}|${dv}`;
  let cv = LOWS.get(key);
  if (!cv) {
    if (LOWS.size > 400) LOWS.clear();
    cv = bakeSprite(36, 24, (c) => paintLow(c, kind, R, 18, 16, (hv + 0.5) / 8, (dv + 0.5) / 3), false);
    LOWS.set(key, cv);
  }
  if (hold) { hold.push({ cv, x, y }); return; }   // (a long-shadow sun: laid after the shadows, see paintApron)
  ctx.drawImage(cv, x - 18, y - 16, 36, 24);
}

// ---- the ground ------------------------------------------------------------
// The board's own turf, carried on: world.js's tone map (the same warped noise,
// on its own lattice near the board, an unbounded one farther out), cut into
// the realm's turfTones — tone by tone, cool / plain / warm by the sun on the
// swells — and frayed in the turf's own dither (DITH, or DITH_WIND on snow and
// ash) indexed by the BOARD's pixel grid, so right at the edge every pixel is
// the one the board would have painted. The sea and the beach are coast.js's
// own pixels (coastPixel). Then the turf's fleck layer, thinning with
// distance, and the gate's crag carried on past the edge.

// each country's crag (scenery.js cragMat): its stone and what grows on it
const cragMatOf = (R) => {
  const grove = R.spawn === "grove";
  if (R.ambient === "snow") return { rock: "#8d9eae", moss: null, snow: true, bare: true };
  if (R.ambient === "embers" && !grove) return { rock: "#4c4454", moss: null, lava: "#f08a3c", bare: true };
  if (R.ambient === "fireflies") return { rock: "#77766a", moss: "#56753c" };
  return { rock: "#9b958a", moss: mix("#5d8f3a", R.GRASS_DK, 0.3) };
};
const INK_C = [36, 26, 38], SHADOW_C = [28, 20, 30];

// The apron's ground, `r` pixels per world unit, over the world rect
// [vx0, vx0 + gw/r) x [vy0, vy0 + gh/r). Pixels under the board are left
// clear. `road`: the road carried off the board ({ pts, segs }) or null.
const IN = 3;
// each turf pixel's tone and temperature turned into its colour (reg 0: the meadow's palette, 1: the wood floor's)
const words = (pal) => Uint32Array.from(pal, (c) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0);
const layTones = (d, reg, tn8, tp8, pal0, pal1) => {
  const D = new Uint32Array(d.buffer), A = words(pal0), B = words(pal1);
  for (let i = 0; i < D.length; i++) { const g = reg[i]; if (g < 2) D[i] = (g ? B : A)[tn8[i] * 3 + tp8[i]]; }
};
function* paintGround(vx0, vy0, gw, gh, r, dens, road) {
  const R = REALM, seed = R.seed | 0;
  let T0 = performance.now();
  const img = new ImageData(gw, gh), d = img.data;
  const TT = turfTones(R), look = TT.look, DZ = TT.dith, lee = !!look.lee;
  const kind = groundKind(R);
  // the Rimewater lays its own snow over all of the turf (rimeTones below): from this it wants only the sea and the
  // beach, so nothing is worked out away from them
  const snowy = R.groundArt === "rime";
  joinChapters();
  const B0 = BIOMES[biomeOf(R)], shadeK = B0.floor ? 0.16 : 0.05;

  // ---- the fields, every G world units (the board's own FS grid) ----
  const G = r < 1.5 ? 4 : 2, HS = G === 2 ? 2 : 1;
  const ux0 = Math.floor(vx0 / G) * G - 2 * G, uy0 = Math.floor(vy0 / G) * G - 2 * G;
  const UW = Math.ceil(gw / r / G) + 7, UH = Math.ceil(gh / r / G) + 7, N = UW * UH;
  const tone = new Float32Array(N), swell = new Float32Array(N), sun = new Float32Array(N);
  const sea = COAST ? new Float32Array(N) : null, wood = FOREST ? new Float32Array(N) : null, pools = FOREST ? new Float32Array(N) : null;
  const nWa = fieldMemo(seed + 41, 110), nWb = fieldMemo(seed + 53, 110), n1 = fieldMemo(seed + 11, 70), n2 = fieldMemo(seed + 23, 26), n3 = fieldMemo(seed + 37, 9);
  const nHill = fieldMemo(seed + 89, HILL_CELL), nD = fieldMemo(seed + 67, 12), nE = fieldMemo(seed + 71, 5);
  const sandW = COAST ? COAST.sand : 0;
  // the road's shade on the grass beside it (the board darkens 16 units of
  // verge): a coarse distance first, the fine one only near it
  const roadD = !road ? null : (x, y) => road.I.dist(x, y) - PATH_HALF;
  // the board's lone trees near an edge cast their shade on out
  const nearDecor = DECOR.filter((q) => !q.forest && (q.x < 40 || q.y < 40 || q.x > W - 40 || q.y > H - 40));
  // (a row at a time in a function of its own, here and below: the engine takes a good while to compile a loop inside a
  // function as long as this one, and runs it slowly until then; a screen's land is painted once)
  const gridRow = (j) => {
    const y = uy0 + j * G;
    const rowIn = y > 14 && y < H - 14;
    for (let i = 0; i < UW; i++) {
      const x = ux0 + i * G;
      // (deep under the board nothing is needed but the sun's neighbours)
      if (rowIn && x > 14 && x < W - 14) { i = Math.max(i, Math.floor((W - 14 - ux0) / G) - 1); continue; }
      const od = outside(x, y), wf = smooth((od - 3) / 26), k = j * UW + i;
      if (sea) sea[k] = seaDepthAt(x, y);
      if (snowy && sea[k] < -(sandW + 60)) continue;
      const wx = (nWa(x, y, wf) - 0.5) * 44, wy = (nWb(x, y, wf) - 0.5) * 44;
      const sw = n1(x + wx, y + wy, wf) * 0.56 + n2(x + wx * 0.5, y + wy * 0.5, wf) * 0.3;
      if (!snowy) swell[k] = sw + nHill(x, y, wf) * HILL_AMP;   // (world.js: the long rise and fall)
      // the board's sun gradient, held at its edge values out here
      const cx = Math.min(W, Math.max(0, x)), cy = Math.min(H, Math.max(0, y));
      let t = sw + n3(x, y, wf) * 0.14 + 0.05 - 0.1 * (cx / W * 0.55 + cy / H * 0.45);
      if (roadD) { const rd = roadD(x, y); if (rd < 16) t -= 0.06 * (1 - Math.max(0, rd) / 16); }
      if (FOREST) {
        const fd = forestDepthAt(x, y);
        wood[k] = fd;
        if (fd > -40) t -= 0.24 * Math.min(1, (fd + 40) / 40);
        if (fd > 0) pools[k] = nD(x + wx * 0.35 + y * 0.3, y + wy * 0.35, wf) * 0.8 + nE(x, y, wf) * 0.2;
      }
      for (const q of nearDecor) {
        const s = q.s || 1, tree = TALL.has(q.t), rr = (tree ? 17 : 10) * s;
        const dx = x - (q.x + (tree ? 7 : 3) * s), dy = (y - (q.y + (tree ? 7 : 8))) * 1.7, qq = (dx * dx + dy * dy) / (rr * rr);
        if (qq < 4) t -= (tree ? 0.22 : 0.09) * Math.exp(-qq * 1.3);
      }
      t -= shadeK * wf * dens(x, y);
      tone[k] = t;
    }
  };
  if (!snowy || sea) for (let j = 0; j < UH; j++) { gridRow(j); if (!(j & 7)) yield; }
  PROF.grid += performance.now() - T0; T0 = performance.now();
  // the sun on the swells (world.js reliefOf: a slope facing the sun is lit)
  const RL = reliefOf(look), gain = RL.gain;
  const sunRow = (j) => {
    const ya = Math.max(0, j - HS) * UW, yb = Math.min(UH - 1, j + HS) * UW;
    for (let i = 0; i < UW; i++) {
      const xa = Math.max(0, i - HS), xb = Math.min(UW - 1, i + HS);
      const v = ((swell[j * UW + xb] - swell[j * UW + xa]) * RL.ax + (swell[yb + i] - swell[ya + i]) * RL.ay) / (2 * HS * G) * gain;
      sun[j * UW + i] = v < -1 ? -1 : v > 1 ? 1 : v;
    }
  };
  if (!snowy) for (let j = 0; j < UH; j++) sunRow(j);
  yield;

  // ---- each pixel: a tone on its ramp, a temperature, a region ----
  const NP = gw * gh;
  const tn8 = new Uint8Array(NP), tp8 = new Uint8Array(NP), reg = new Uint8Array(NP);   // reg: 0 meadow, 1 floor, 2 sea/sand/crag, 3 the board
  const pal = [TT.meadow, TT.floor];
  const CT = COAST ? { ...coastTones(R), px: 1 / r } : null;
  const warmth = RL.warmth;
  const inv = 1 / r, iG = 1 / G;
  // the board's pixel grid under each column and row, for the dither
  const colD = new Int32Array(gw), colT = new Int32Array(gw);
  for (let px = 0; px < gw; px++) { const b = Math.floor((vx0 + (px + 0.5) * inv) * RES); colD[px] = b & 127; colT[px] = (b + 53) & 127; }
  // (the ground runs on IN units under the board: scaled down smoothly by
  // the browser, clear pixels there would bleed into the seam's last row
  // and let the page show through)
  const pxA = Math.max(0, Math.ceil((IN - vx0) * r - 0.5)), pxB = Math.min(gw, Math.floor((W - IN - vx0) * r - 0.5) + 1);
  const pxRow = (py) => {
    const y = vy0 + (py + 0.5) * inv;
    const rowIn = y > IN && y < H - IN;
    const fy = (y - uy0) * iG, yi = fy | 0, v = fy - yi, rowK = yi * UW;
    const bY = Math.floor(y * RES), drow = (bY & 127) * 128, trow = ((bY + 71) & 127) * 128;
    for (let px = 0; px < gw; px++) {
      if (rowIn && px === pxA && pxB > pxA) { for (let q = pxA; q < pxB; q++) reg[py * gw + q] = 3; px = pxB - 1; continue; }
      if (snowy && !sea) continue;
      const x = vx0 + (px + 0.5) * inv, i = py * gw + px;
      const dz = DZ[drow + colD[px]], dt = DZ[trow + colT[px]];
      const fx = (x - ux0) * iG, xi = fx | 0, u = fx - xi, k = rowK + xi;
      const w01 = (1 - u) * v, w11 = u * v, w00 = (1 - u) - w01, w10 = u - w11;
      const t = tone[k] * w00 + tone[k + 1] * w10 + tone[k + UW] * w01 + tone[k + UW + 1] * w11;
      const sI = sea ? sea[k] * w00 + sea[k + 1] * w10 + sea[k + UW] * w01 + sea[k + UW + 1] * w11 : -1e9;
      if (sI > -(sandW + 14)) {
        // (exact at the seam; farther out the depth field eased off its grid)
        const c = coastPixel(CT, x > -24 && x < W + 24 && y > -24 && y < H + 24 ? seaDepthAt(x, y) : sI, t, dz, sandW, x, y);
        if (c) { const o = i << 2; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; reg[i] = 2; continue; }
      }
      if (snowy) continue;
      const sn = sun[k] * w00 + sun[k + 1] * w10 + sun[k + UW] * w01 + sun[k + UW + 1] * w11;
      const depth = wood ? wood[k] * w00 + wood[k + 1] * w10 + wood[k + UW] * w01 + wood[k + UW + 1] * w11 : -999;
      let tn, rg = 0;
      if (depth + dz * 7 > 0) {
        // the wood's floor, with the odd fleck of sun through the canopy
        const tt = t + dz * 0.1;
        tn = tt < 0.36 ? 1 : tt < 0.5 ? 2 : 3;
        if (depth > 6 && tn < 3) {
          const pl = pools[k] * w00 + pools[k + 1] * w10 + pools[k + UW] * w01 + pools[k + UW + 1] * w11 + dt * 0.25 + dz * 0.06;
          if (pl > 0.63) tn += pl > 0.72 ? 2 : 1;
        }
        rg = 1;
      } else if (B0.floor && t + dz * 0.1 < 0.08) {
        // the dark floor under the thick of the landscape's own wood
        tn = t + dz * 0.1 < 0.0 ? 1 : 2; rg = 1;
      } else {
        const tt = t + sn * warmth + dz * 0.07;
        tn = hillTone(meadowTone(tt, look.patch), sn, dt, RL);   // the board's own bands (world.js)
      }
      const wv = sn + (t - 0.47) * 1.3 + dt * 0.22;
      tn8[i] = tn; reg[i] = rg;
      tp8[i] = (lee ? sn + dt * 0.3 < -0.45 : wv < -0.42) ? 0 : wv > 0.42 ? 2 : 1;
    }
  };
  for (let py = 0; py < gh; py++) { pxRow(py); if (!(py & 15)) yield; }

  PROF.px += performance.now() - T0; T0 = performance.now();
  // ---- the fleck layer (world.js paintDetail), thinning with distance ----
  // (only at the board's own grain: coarser, a fleck would be a blot)
  if (r > 1.5 && !snowy) {
    const shift = (px, py, s) => {
      if (px < 0 || py < 0 || px >= gw || py >= gh) return;
      const i = py * gw + px;
      if (reg[i] > 1) return;
      const n = tn8[i] + s; tn8[i] = n < 0 ? 0 : n > 6 ? 6 : n;
    };
    const turf = (px, py) => px >= 0 && py >= 0 && px < gw && py < gh && reg[py * gw + px] < 2;
    // (a stroke's far end may fall on the board, or the rim beside the seam
    // would be left without any)
    const open = (px, py) => px >= 0 && py >= 0 && px < gw && py < gh && reg[py * gw + px] !== 2;
    const wx0 = Math.floor(vx0 * RES), wy0 = Math.floor(vy0 * RES);   // board px of pixel (0, 0)
    const nDr = fieldMemo(seed + 61, 36), driftAt = (x, y) => nDr(x, y, smooth((outside(x, y) - 3) / 26));
    const thin = (x, y) => 1 - 0.75 * smooth((outside(x, y) - 20) / 200);
    if (kind === "snow") {
      // wind-carved ridges along the one wind, thick in the drifts
      const tilt = -0.12;
      for (let ry = -6; ry < gh + gw * 0.12; ry += 6) {
        if (!(ry % 48)) yield;
        const RY = ry + wy0;
        let px = Math.floor(hash(RY, seed + 5) * 24) - 12, run = 0;
        while (px < gw) {
          const PXw = px + wx0, h0 = hash(PXw * 3 + 1, RY * 7 + seed), h3 = hash(PXw + 11, RY + 3), h4 = hash(PXw + 1, RY + 4);
          const py = ry + Math.round(px * tilt) + Math.round((hash(PXw, RY + 9) - 0.5) * 3);
          const len = 5 + Math.floor(Math.pow(h3, 1.4) * 13);
          const x = vx0 + px * inv, y = vy0 + py * inv;
          const dr = turf(px, py) ? smooth((driftAt(x, y) - 0.3) / 0.45) * thin(x, y) : 0;
          if (h0 < 0.42 * dr * dr && open(px + len, py)) {
            const ah = len > 11 && h4 < 0.5 ? 2 : 1, sk = 0.6 + h4 * 0.6;
            for (let k = 0; k < len; k++) {
              const f = k / (len - 1), yy = py - Math.round(ah * Math.sin(Math.PI * Math.pow(f, sk)));
              if (k > 0 && k < len - 1) shift(px + k, yy, 1);
              if (f > 0.3) { shift(px + k, yy + 1, -1); if (turf(px + k, yy + 1)) tp8[(yy + 1) * gw + px + k] = 0; }
            }
            run++;
            px += len + (run < 3 && hash(PXw, RY + 17) < 0.3 ? 0 : 3 + Math.floor(hash(PXw, RY + 13) * 20));
          } else { run = 0; px += 4 + Math.floor(hash(PXw, RY + 15) * 10); }
        }
      }
    } else {
      const ashy = kind === "ash" || (kind === "grass" && R.ambient === "embers"), burnt = kind === "grass";
      const step = 5;
      const fleckRow = (cy) => {
        for (let cx = -((wx0 % step) + step) % step; cx < gw; cx += step) {
          const CX = cx + wx0, CY = cy + wy0;
          const h0 = hash(CX * 7 + 3, CY * 13 + seed);
          const px = cx + Math.floor(hash(CX, CY + 71) * step), py = cy + Math.floor(hash(CX + 5, CY + 72) * step);
          if (!turf(px, py)) continue;
          const x = vx0 + (px + 0.5) * inv, y = vy0 + (py + 0.5) * inv;
          const dr = smooth((driftAt(x, y) - 0.28) / 0.5);
          if (h0 > look.fleck * (0.04 + 1.5 * dr * dr) * thin(x, y)) continue;
          const h3 = hash(CX + px - cx, CY + py - cy + 3), h4 = hash(CX + px - cx + 1, CY + py - cy + 4);
          if (ashy) {
            if (h3 < 0.55) { shift(px, py, burnt ? -1 : -2); if (h4 < 0.5) shift(px + 1, py, -1); }
            else if (h3 < 0.85) { shift(px, py, 1); shift(px + 1, py, 1); }
            else { shift(px, py, -1); shift(px, py - 1, -1); shift(px + (h4 < 0.5 ? 1 : 0), py - 2, 1); }
          } else {
            if (h3 < 0.3) { shift(px, py, 1); if (h4 < 0.5) shift(px + 1, py - 1, 1); continue; }
            const len = 2 + Math.floor(h3 * 2.2), lean = h4 < 0.4 ? 1 : 0;
            for (let k = 0; k < len - 1; k++) shift(px, py - k, -1);
            shift(px + lean, py - len + 1, 1);
            if (h4 > 0.75) { shift(px - 2, py, -1); shift(px - 3, py - 1, 1); }
          }
        }
      };
      for (let cy = -((wy0 % step) + step) % step; cy < gh; cy += step) { fleckRow(cy); if (!(cy & 7)) yield; }
    }
  }
  // (the Rimewater: the board's own snow field, rimeTones below, in place of the ramp's)
  const palR = snowy ? yield* rimeTones(tn8, tp8, reg, gw, gh, vx0, vy0, r) : null;
  layTones(d, reg, tn8, tp8, palR || pal[0], palR || pal[1]);
  PROF.fleck += performance.now() - T0; T0 = performance.now();
  yield;
  yield* paintCragOut(d, reg, gw, gh, vx0, vy0, r);
  const cv = mkCanvas(gw, gh);
  cv.getContext("2d").putImageData(img, 0, 0);
  PROF.crag += performance.now() - T0;
  return cv;
}

// ---- the Rimewater's snow field, carried on -----------------------------------
// The board's snow is scenery-rime.js rimeTurf's own field (drifts stretched along the wind, wind-carved
// dunes with their lee wedges, ripples, the wood's cold shade), not the turf ramp's tone map, so the
// apron's turf would meet it along a line. This is THAT field (snowField, shared), on the same 2-unit grid
// (nodes at even world units, so they are the board's own nodes at the seam) and the board's pixel grid;
// its rocks, puddles and tussocks stay the board's. Returns rimeTurf's palette; writes tn8 / tp8 for every
// turf pixel. (The canvas is at the board's own grain: a pixel of it is an art pixel, bakeApron's r = RES.)
function* rimeTones(tn8, tp8, reg, gw, gh, vx0, vy0, r) {
  const R = REALM, seed = (R.seed | 0) % 100000;
  const T0 = turfTones(R).meadow;
  const T = T0.map((c, k) => {
    const tp = k % 3, tn = (k / 3) | 0, m = (a, b, t) => [0, 1, 2].map((q) => Math.round(a[q] + (b[q] - a[q]) * t));
    if (tp === 0) return m(c, [58, 70, 168], 0.26 + (6 - tn) * 0.03);
    if (tp === 2 && tn >= 3) return m(c, [255, 255, 255], 0.12 + tn * 0.03);
    return c;
  });
  // (three grid nodes to spare all round, for the slope's two-unit reach)
  const gx0 = Math.floor(vx0 / 2) - 3, gy0 = Math.floor(vy0 / 2) - 3, inv = 1 / r;
  const snow = snowField(seed, gx0, gy0, Math.ceil(gw / r / 2) + 8, Math.ceil(gh / r / 2) + 8, Math.floor((vx0 + 0.5 * inv) * RES), gw);
  const tt = new Uint8Array(gw), skip = new Uint8Array(gw);
  for (let py = 0, o = 0; py < gh; py++, o += gw) {
    let any = false;
    for (let q = 0; q < gw; q++) any = !(skip[q] = reg[o + q] > 1 ? 1 : 0) || any;
    if (!any) continue;
    snow.row(Math.floor((vy0 + (py + 0.5) * inv) * RES)); snow.tones(tt, skip);
    if (!(py & 15)) yield;
    for (let q = 0; q < gw; q++) if (!skip[q]) { const v = tt[q]; tn8[o + q] = (v / 3) | 0; tp8[o + q] = v % 3; reg[o + q] = 0; }
  }
  return T;
}

// ---- the gate's crag, carried on past the board's edge -------------------
// The crag the gate is cut into (gatecrag.js) is a ridge running back from
// the mouth; the board bakes the part on the board. Out here the rest of it
// is drawn the same way — column by column as the camera sees it, tops and
// south faces, the stone in lit facets with moss (or snow) on their tops,
// turf on the high ground, inked where it stands up off the field — sinking
// back into the wood a hundred and fifty units behind the face.
let HILL = null;
const hillOut = () => {
  if (!hasCrag(REALM)) return null;
  const C = gateCrag();
  if (!C) return null;
  if (HILL && HILL.C === C) return HILL;
  const { mx, my, nx, ny, hillAt } = C;
  const at = (x, y) => {
    const u = (x - mx) * nx + (y - my) * ny;
    if (u < -250) return 0;
    const z = hillAt(x, y);
    return u < -150 ? z * smooth((u + 250) / 100) : z;
  };
  HILL = { C, at };
  return HILL;
};

// The crag's pixels don't depend on the screen: they are worked out once per
// realm (and grain) over the part of the ridge the screen shows, on the
// ground's own pixel grid, as a list of puts and blends; each paint replays
// the ones on its canvas onto its ground (a blend over whatever ground lies
// there). A screen that shows more of it (a turn of the device) works out
// the union once.
const CRAGS = new Map();
let VIEW = [0, 0, W, H];
function* paintCragOut(d, reg, gw, gh, gx0, gy0, r) {
  const Hh = hillOut();
  if (!Hh) return;
  // (the screen's reach, padded and rounded out to 64 units, so a small
  // resize finds it already worked out)
  const Q = 64, key = `${REALM.id}|${r}`;
  const need = [Math.floor((VIEW[0] - 40) / Q) * Q, Math.floor((VIEW[1] - 40) / Q) * Q, Math.ceil((VIEW[2] + 40) / Q) * Q, Math.ceil((VIEW[3] + 90) / Q) * Q];
  let ops = CRAGS.get(key);
  const same = ops && ops.C === Hh.C, q0 = same && ops.req;
  if (!same || need[0] < q0[0] || need[1] < q0[1] || need[2] > q0[2] || need[3] > q0[3]) {
    if (CRAGS.size > 8) CRAGS.clear();
    const req = same ? [Math.min(need[0], q0[0]), Math.min(need[1], q0[1]), Math.max(need[2], q0[2]), Math.max(need[3], q0[3])] : need;
    ops = yield* cragOps(Hh, r, req); ops.req = req; CRAGS.set(key, ops);
  }
  const { oi, oc, n, VW } = ops;
  if (!n) return;
  const dx = ops.ox - Math.round(gx0 * r), dy = ops.oy - Math.round(gy0 * r);
  for (let q = 0; q < n; q++) {
    let v = oi[q];
    const bl = v < 0;
    if (bl) v = -v - 1;
    const vy = (v / VW) | 0, px = v - vy * VW + dx, py = vy + dy;
    if (px < 0 || py < 0 || px >= gw || py >= gh) continue;
    const i = py * gw + px;
    if (reg[i] === 3) continue;
    const c = oc[q], o = i << 2;
    if (bl) {
      const a = (c >>> 24) / 255;
      d[o] += ((c & 255) - d[o]) * a; d[o + 1] += (((c >> 8) & 255) - d[o + 1]) * a; d[o + 2] += (((c >> 16) & 255) - d[o + 2]) * a;
    } else { d[o] = c & 255; d[o + 1] = (c >> 8) & 255; d[o + 2] = (c >> 16) & 255; d[o + 3] = 255; reg[i] = 2; }
  }
}
function* cragOps(Hh, r, box) {
  let TC = performance.now();
  const OI = [], OC = [], res = { C: Hh.C, n: 0 };
  const R = REALM, C = Hh.C, { seed, mx, my, nx, ny, tx, ty, FL } = C, mat = cragMatOf(R);
  // the ridge's reach in the world, and the part of it on this canvas
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  for (const s of [-170, 170]) for (const u of [FL + 12, -250]) {
    const x = mx + tx * s + nx * u, y = my + ty * s + ny * u;
    X0 = Math.min(X0, x); X1 = Math.max(X1, x); Y0 = Math.min(Y0, y); Y1 = Math.max(Y1, y);
  }
  // (only the part the screen shows, and what can cast or rise into it)
  X0 = Math.max(X0, box[0]); X1 = Math.min(X1, box[2]); Y0 = Math.max(Y0, box[1]); Y1 = Math.min(Y1, box[3]);
  if (X0 >= X1 || Y0 >= Y1) return res;
  // (all of it under the board: nothing to do)
  if (X0 > 0 && X1 < W && Y0 > 0 && Y1 - 50 < H) return res;
  // a canvas of its own over the ridge's box, on the ground's pixel grid
  const ox = Math.floor((X0 - 2) * r), oy = Math.floor((Y0 - 62) * r);
  const vx0 = ox / r, vy0 = oy / r, gw = Math.ceil((X1 + 2) * r) - ox, gh = Math.ceil((Y1 + 2) * r) - oy;
  const inv = 1 / r, vx1 = vx0 + gw * inv, vy1 = vy0 + gh * inv;
  Object.assign(res, { ox, oy, VW: gw });
  // heights every 2 units, eased between
  const S = 2, HX = Math.ceil((X1 - X0) / S) + 3, HY = Math.ceil((Y1 - Y0) / S) + 3;
  // (filled as they're asked for: most of the ridge's box lies under the
  // board, where only its projection past an edge is wanted)
  const Hc = new Float32Array(HX * HY).fill(NaN);
  const hC = (k) => { let z = Hc[k]; if (z !== z) { const i = k % HX, j = (k / HX) | 0; z = Hc[k] = Hh.at(X0 + (i - 1) * S, Y0 + (j - 1) * S); } return z; };
  const hAt = (x, y) => {
    const fx = (x - X0) / S + 1, fy = (y - Y0) / S + 1;
    if (fx < 0 || fy < 0 || fx >= HX - 1 || fy >= HY - 1) return 0;
    const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * HX + i;
    return (hC(k) * (1 - u) + hC(k + 1) * u) * (1 - v) + (hC(k + HX) * (1 - u) + hC(k + HX + 1) * u) * v;
  };
  // the sun from the upper left and fairly high (as the board's crag)
  const Lx = -0.391, Ly = -0.485, Lz = 0.782;
  let LG = 0;
  const litAt = (x, y) => {
    const hx = (hAt(x + 1, y) - hAt(x - 1, y)) / 2, hy = (hAt(x, y + 1) - hAt(x, y - 1)) / 2;
    LG = Math.hypot(hx, hy);
    return (-Lx * hx - Ly * hy + Lz) / Math.sqrt(hx * hx + hy * hy + 1);
  };
  const shaded = (x, y, z) => { for (let k = 1; k <= 14; k += 2) if (hAt(x - 0.586 * k, y - 0.81 * k) > z + k * 2.6) return true; return false; };
  // the light, its slope and the cast shadow per height cell, worked out once
  // (a ground row asks for them far more often than there are cells)
  const Lc = new Float32Array(HX * HY), Gc = new Float32Array(HX * HY), Cc = new Uint8Array(HX * HY), Dn = new Uint8Array(HX * HY);
  const cellOf = (x, y) => {
    const i = Math.round((x - X0) / S) + 1, j = Math.round((y - Y0) / S) + 1;
    if (i < 1 || j < 1 || i >= HX - 1 || j >= HY - 1) return -1;
    const k = j * HX + i;
    if (Dn[k]) return k;
    Dn[k] = 1;
    const z = hC(k), cx = X0 + (i - 1) * S, cy = Y0 + (j - 1) * S;
    // (flat ground with nothing up-sun of it: lit, and in no one's shadow)
    if (z <= 0.3 && !(hAt(cx - 2, cy - 2) > 0.3 || hAt(cx - 3, cy - 4) > 0 || hAt(cx - 5, cy - 6.5) > 0 || hAt(cx - 7, cy - 10) > 0 || hAt(cx - 8.2, cy - 11.4) > 0)) { Lc[k] = Lz; return k; }
    Lc[k] = litAt(cx, cy); Gc[k] = LG; Cc[k] = shaded(cx, cy, z) ? 1 : 0;
    return k;
  };
  const tone = (l) => (l > 0.55 ? 0 : l > 0.28 ? 1 : l > -0.05 ? 2 : l > -0.3 ? 3 : 4);
  const rock = [lighten(mat.rock, 0.34), lighten(mat.rock, 0.12), mat.rock, darken(mat.rock, 0.3), darken(mat.rock, 0.52)].map(hexRGB);
  const top = [lighten(R.GRASS, 0.14), R.GRASS, mix(R.GRASS, R.GRASS_DK, 0.55), darken(R.GRASS_DK, 0.18), darken(R.GRASS_DK, 0.4)].map(hexRGB);
  const moss = mat.moss ? [lighten(mat.moss, 0.22), mat.moss, darken(mat.moss, 0.3)].map(hexRGB) : mat.snow ? ["#f4f9fb", "#dde8ef", "#b4c4d2"].map(hexRGB) : null;
  const lava = mat.lava ? hexRGB(mat.lava) : null, lavaDk = mat.lava ? hexRGB(darken(mat.lava, 0.45)) : null;
  // the canvas columns and rows it can touch
  const c0 = Math.max(0, Math.floor((X0 - vx0) * r)), c1 = Math.min(gw - 1, Math.ceil((X1 - vx0) * r));
  const r0 = Math.max(0, Math.floor((Y0 - vy0 - 60) * r)), r1 = Math.min(gh - 1, Math.ceil((Y1 - vy0) * r));
  const BW = c1 - c0 + 1, BH = r1 - r0 + 1;
  if (BW <= 0 || BH <= 0) return res;
  const kindB = new Uint8Array(BW * BH), zB = new Float32Array(BW * BH), lB = new Float32Array(BW * BH), castB = new Uint8Array(BW * BH), cellB = new Int32Array(BW * BH);
  const gB = new Float32Array(BW * BH);   // the world y of the ground each pixel shows
  const put = (i, c) => { OI.push(i); OC.push((c[0] | (c[1] << 8) | (c[2] << 16) | (255 << 24)) >>> 0); };
  const blend = (i, c, a) => { OI.push(-i - 1); OC.push((c[0] | (c[1] << 8) | (c[2] << 16) | (a << 24)) >>> 0); };
  const done = () => { res.oi = Int32Array.from(OI); res.oc = Uint32Array.from(OC); res.n = OI.length; return res; };
  const G0 = Math.ceil((Y1 - vy0) * r);   // the nearest ground row, in canvas rows
  const Gtop = Math.floor((Y0 - vy0) * r);
  // the crag, front to back per column (each ground row paints from where it
  // stands on screen up to what's already painted in front of it)
  // (a column, and below a row, at a time in a function of its own: paintGround's note on that)
  const column = (px) => {
    const x = vx0 + (px + 0.5) * inv;
    let front = BH + r0;
    // (a column over the board only shows what rises past its top or stands
    // below its bottom edge)
    const over = x > 0 && x < W;
    if (over && vy0 >= 0 && vy1 <= H) return;
    const skipA = over ? Math.floor((60 - vy0) * r) : 1e9, skipB = over ? Math.ceil((H - vy0) * r) : -1e9;
    for (let gy = G0; gy >= Gtop; gy--) {
      if (gy > skipA && gy < skipB) { gy = skipA + 1; front = Math.min(front, skipA); continue; }
      const y = vy0 + (gy + 0.5) * inv, z = hAt(x, y);
      if (z <= 0.35) { if (gy < front) front = gy; continue; }
      const sp = Math.floor(gy - z * r);
      if (sp >= front) continue;
      const ck = cellOf(x, y);
      const l = ck < 0 ? Lz : Lc[ck], g = ck < 0 ? 0 : Gc[ck], cast = ck < 0 ? 0 : Cc[ck];
      const steepG = g > (mat.bare ? 1.7 : 1.15) + (vnoise(seed + 5, 2.5, x, y) - 0.5) * 0.9;
      for (let q = Math.max(r0, sp); q < Math.min(front, r1 + 1); q++) {
        const b = (q - r0) * BW + (px - c0);
        const steep = steepG || q > sp + 1;
        kindB[b] = steep ? 1 : 2; zB[b] = z - (q - sp) * inv; lB[b] = l; castB[b] = cast; gB[b] = y;
      }
      front = Math.max(r0, sp);
      if (front <= r0) break;
    }
  };
  for (let px = c0; px <= c1; px++) { column(px); if (!(px & 7)) yield; }
  PROF.cMarch = (PROF.cMarch || 0) + performance.now() - TC; TC = performance.now();
  // (the rest only looks inside the box the crag actually covers, a pixel or two round it)
  let tb0 = BH, tb1 = -1, tc0 = BW, tc1 = -1;
  for (let by = 0; by < BH; by++) for (let bx = 0, row = by * BW; bx < BW; bx++) if (kindB[row + bx]) { if (by < tb0) tb0 = by; if (by > tb1) tb1 = by; if (bx < tc0) tc0 = bx; if (bx > tc1) tc1 = bx; }
  if (tb1 < 0) return res;
  tb0 = Math.max(0, tb0 - 3); tb1 = Math.min(BH - 1, tb1 + 3); tc0 = Math.max(0, tc0 - 2); tc1 = Math.min(BW - 1, tc1 + 2);
  // stone in blocks: each rock pixel belongs to the nearest of a scatter of
  // seeds in 3D (the board's own cells, in world units, so they carry on)
  const vor = (x, y, z) => {
    const X = x / 17, Y = y / 17, Z = z / 8.5;
    const xi = Math.floor(X), yi = Math.floor(Y), zi = Math.floor(Z);
    const sx = X - xi < 0.5 ? -1 : 1, sy = Y - yi < 0.5 ? -1 : 1, sz = Z - zi < 0.5 ? -1 : 1;
    let f1 = 99, id = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let e = 0; e < 2; e++) {
      const cx = xi + a * sx, cy = yi + b * sy, cz = zi + e * sz;
      const qx = cx + 0.2 + 0.6 * hash(cx * 31 + cz + seed, cy) - X, qy = cy + 0.2 + 0.6 * hash(cy * 17 + cz, cx + seed) - Y, qz = cz + 0.2 + 0.6 * hash(cz * 13 + seed, cx * 7 + cy) - Z;
      const dq = qx * qx + qy * qy + qz * qz * 0.8;
      if (dq < f1) { f1 = dq; id = ((cx * 73856093) ^ (cy * 19349663) ^ (cz * 83492791)) | 0; }
    }
    return id;
  };
  const cellRow = (by) => { for (let b = by * BW + tc0, be = by * BW + tc1; b <= be; b++) if (kindB[b] === 1) cellB[b] = vor(vx0 + ((b % BW) + c0 + 0.5) * inv, gB[b], zB[b]); };
  for (let by = tb0; by <= tb1; by++) { cellRow(by); if (!(by & 7)) yield; }
  const idx = (b) => (((b / BW) | 0) + r0) * gw + (b % BW) + c0;
  // (the board's pixels: the ground runs IN units under it, as paintGround's)
  const apronPx = (b) => { const x = vx0 + ((b % BW) + c0 + 0.5) * inv, y = vy0 + (((b / BW) | 0) + r0 + 0.5) * inv; return !(x > IN && x < W - IN && y > IN && y < H - IN); };
  PROF.cVor = (PROF.cVor || 0) + performance.now() - TC; TC = performance.now();
  // the crag's shadow on the field first
  let lastKey = -1, lastSh = false;
  const shadeRow = (by) => { for (let b = by * BW + tc0, be = by * BW + tc1; b <= be; b++) {
    if (kindB[b] || !apronPx(b)) continue;
    const q = ((b / BW) | 0) + r0, x = vx0 + ((b % BW) + c0 + 0.5) * inv, y = vy0 + (q + 0.5) * inv;
    // (tested a world unit at a time)
    const key = Math.floor(x) * 65536 + Math.floor(y);
    if (key !== lastKey) { lastKey = key; const ck = cellOf(x, y); lastSh = ck >= 0 && Cc[ck] === 1 && hAt(x, y) <= 0.3; }
    if (lastSh) blend(idx(b), SHADOW_C, 70);
  } };
  for (let by = tb0; by <= tb1; by++) { shadeRow(by); if (!(by & 7)) yield; }
  PROF.cShadow = (PROF.cShadow || 0) + performance.now() - TC; TC = performance.now();
  const stonePx = (b) => {
    const k = kindB[b];
    if (!k || !apronPx(b)) return;
    const bx = b % BW, by = (b / BW) | 0, i = idx(b);
    const wxp = (bx + c0) * 2 * inv + vx0 * 2, wyp = (by + r0) * 2 * inv + vy0 * 2;   // board-art px, for the noise
    let t = tone(lB[b]) + castB[b];
    if (k === 1) {
      const id = cellB[b];
      t += Math.floor(hash(id, 5) * 3) - 1;
      const other = (bb) => bb >= 0 && bb < BW * BH && kindB[bb] === 1 && cellB[bb] !== id;
      const up = by > 0 && other(b - BW), up2 = by > 1 && other(b - 2 * BW), up3 = by > 2 && other(b - 3 * BW);
      const dn = by < BH - 1 && other(b + BW), dn2 = by < BH - 2 && other(b + 2 * BW);
      const rt = bx < BW - 1 && other(b + 1), lt = bx > 0 && other(b - 1);
      if (dn) t = 4;
      else if (rt) t = Math.max(t + 1, 3);
      else if (up || (lt && !dn2)) t -= 2;
      else if (up2 || up3) t -= 1;
      else if (dn2) t += 1;
      t = Math.max(0, Math.min(4, t));
      let col = rock[t];
      const patch = vnoise(seed + 7, 16, wxp, wyp);
      if (dn && lava && vnoise(seed + 12, 11, wxp, wyp) > 0.7) col = lava;
      else if (dn2 && lava && vnoise(seed + 12, 11, wxp, wyp + 1) > 0.7) col = lavaDk;
      else if (moss && !dn && !rt && ((up || up2 || (up3 && hash(bx, seed + 14) < 0.5)) && patch > (mat.snow ? 0.42 : 0.58) || patch > 0.72 && (mat.snow || hash(bx >> 1, by >> 1) < 0.85))) col = moss[Math.min(2, Math.max(0, (up ? 0 : 1) + castB[b]))];
      put(i, col);
    } else {
      const l = lB[b], z = zB[b];
      // the low foot is left to the field, along a ragged line
      if (z < 3.6 + (vnoise(seed + 19, 5, wxp, wyp) - 0.5) * 3) { kindB[b] = 4; if (castB[b]) blend(i, SHADOW_C, 70); return; }
      if (mat.bare) t = Math.min(2, (l > 0.52 ? 1 : 2) - (z > 6 && l > 0.52 && vnoise(seed + 3, 9, wxp, wyp) < 0.2 ? 1 : 0)) + castB[b];
      else {
        t = (l > 0.96 ? 0 : l > 0.52 ? 1 : l > 0.28 ? 2 : 3) + castB[b];
        t = Math.max(0, Math.min(4, t + (t === 1 && vnoise(seed + 8, 4, wxp, wyp) > 0.8 ? -1 : 0) + (vnoise(seed + 3, 9, wxp, wyp) < 0.16 ? 1 : 0)));
      }
      put(i, top[t]);
    }
  };
  const paintRow = (by) => { for (let b = by * BW + tc0, be = by * BW + tc1; b <= be; b++) stonePx(b); };
  for (let by = tb0; by <= tb1; by++) { paintRow(by); if (!(by & 7)) yield; }
  PROF.cPaint = (PROF.cPaint || 0) + performance.now() - TC; TC = performance.now();
  // the turf's lit rim where it breaks over the rock
  for (let by = Math.max(tb0, 1); by <= Math.min(tb1, BH - 5); by++) for (let b = by * BW + tc0, be = by * BW + tc1; b <= be; b++) {
    if (kindB[b] !== 2 || kindB[b + BW] !== 1 || !apronPx(b)) continue;
    if (kindB[b + 2 * BW] !== 1 || kindB[b + 3 * BW] !== 1) { put(idx(b + BW), top[2]); if (kindB[b + 2 * BW] === 1) put(idx(b + 2 * BW), top[2]); continue; }
    put(idx(b), top[0]); put(idx(b + BW), top[3]); kindB[b + BW] = 3;
    const bx = b % BW, by = (b / BW) | 0, hang = hash(bx + c0, by + r0 + seed) < 0.3 ? 1 + Math.floor(hash(bx + c0 + 1, by + r0 + seed) * 3) : 0;
    for (let q = 2; q < 2 + hang; q++) if (kindB[b + q * BW] === 1) put(idx(b + q * BW), top[q === 1 + hang ? 3 : 2]);
  }
  // ink round it, only where it stands up off the ground; its foot in shade
  const solid = (b) => kindB[b] > 0 && kindB[b] < 4;
  const out = new Uint8Array(BW * BH);
  for (let by = Math.max(tb0, 1); by <= Math.min(tb1, BH - 2); by++) for (let bx = Math.max(tc0, 1); bx <= Math.min(tc1, BW - 2); bx++) {
    const b = by * BW + bx;
    if (solid(b)) continue;
    const z0 = kindB[b] === 4 ? zB[b] : 0;
    if ((solid(b - 1) && zB[b - 1] - z0 > 2.2) || (solid(b + 1) && zB[b + 1] - z0 > 2.2) || (solid(b - BW) && zB[b - BW] - z0 > 2.2) || (solid(b + BW) && kindB[b + BW] !== 2 && zB[b + BW] - z0 > 2.2)) out[b] = 1;
  }
  for (let by = tb0; by <= tb1; by++) for (let b = by * BW + tc0, be = by * BW + tc1; b <= be; b++) if (out[b] && apronPx(b)) blend(idx(b), INK_C, 235);
  for (let by = tb0; by <= Math.min(tb1, BH - 3); by++) for (let b = by * BW + tc0, be = by * BW + tc1; b <= be; b++) {
    if (!solid(b) || solid(b + BW) || out[b + BW] || zB[b] >= 3) continue;
    if (apronPx(b + BW)) blend(idx(b + BW), SHADOW_C, 120);
    if (apronPx(b + 2 * BW)) blend(idx(b + 2 * BW), SHADOW_C, 60);
  }
  return done();
}

// ---- the Marches' paving, carried on --------------------------------------
// scenery-iron.js lays the board's flags; the road strip gives the verge and
// leaves the middle bare, so out here the flags carry on in the same stone:
// courses across the road, each cut into flags of its own widths, beginning
// with a course joint right at the board's edge; a tone from a slow patch
// (not per stone), a lit lip on each flag's upper left and a dark joint on
// its lower right, kerb stones along each side — and the turf taking more of
// them the farther out, until the road is a grassy trace into the wood.
function paveOut(g, lx0, ly0, lw, lh, k, road) {
  const R = REALM, seed = R.seed | 0, main = R.PATH_MAIN, dk = R.PATH_DK;
  const tones = [mix(main, "#fff3d2", 0.07), mix(main, "#b09a74", 0.12), main, mix(main, "#8e9698", 0.14), mix(main, dk, 0.16), mix(main, dk, 0.3)].map(hexRGB);
  const kerbT = [mix(main, "#d0ccc0", 0.3), mix(main, "#b8b4aa", 0.22), mix(main, dk, 0.08)].map(hexRGB);
  // (a flag gone: moss and turf in its hole, near the flags' own value so it
  // reads as a grassed-over stone, not a hole, in the camp's dark)
  const gone = [mix(main, "#6a7a4a", 0.35), mix(main, R.GRASS, 0.45), mix(mix(main, dk, 0.3), R.GRASS_DK, 0.3)].map(hexRGB);
  const jointC = hexRGB(mix(main, dk, 0.62)), mossC = hexRGB(mix(R.TUFT || R.GRASS_DK, R.GRASS_DK, 0.4)), verge = hexRGB(mix(R.GRASS_DK, dk, 0.3));
  const HALF = PATH_HALF, KERB = HALF - 4.5, KOUT = HALF - 1;
  const RI = road.I, pts = road.pts, n = pts.length, cum = RI.cum;
  // where it leaves the board: the courses start there
  let aE = 0;
  for (let i = 1; i < n && !aE; i++) {
    if (outside(pts[i][0], pts[i][1]) <= 0) continue;
    const L = cum[i] - cum[i - 1];
    for (let t = 0; t <= L; t += 0.25) {
      const f = t / L;
      if (outside(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f) > 0) { aE = cum[i - 1] + t; break; }
    }
  }
  // (and one course under the board's edge, for the ground running on there)
  const course = [aE - 6, aE], kerbs = [[aE - 3], [aE - 7]];
  for (let c = 1; course[c] < cum[n - 1]; c++) course.push(course[c] + 5 + hash(c, seed + 301) * 6.5);
  for (const side of [0, 1]) { const K = kerbs[side]; for (let c = 0; K[c] < cum[n - 1]; c++) K.push(K[c] + 6 + hash(c * 2 + side, seed + 303) * 5); }
  const find = (arr, a) => { let lo = 0, hi = arr.length - 1; if (a < arr[0]) return -1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (arr[m] <= a) lo = m; else hi = m; } return lo; };
  const breaks = new Map();
  const breaksOf = (c) => {
    let b = breaks.get(c);
    if (!b) { b = []; for (let v = -KERB + 3 + hash(c, seed + 305) * 7, q = 0; v < KERB - 3; v += 5 + hash(c * 16 + q++, seed + 307) * 9) b.push(v); breaks.set(c, b); }
    return b;
  };
  // the camp's gate stands in the dark of the wood (scenery-iron.js bakeCamp):
  // the column comes out of it, so out here the road starts in it
  const camp = R.spawn === "ironcamp", DARK = HALF + 16, DR = DARK + 6;
  const ik = 1 / k;
  const toneOf = new Map();
  // (only the pixels in the road's own buckets, in the box round them)
  const cells = [];
  let bx0 = lw, by0 = lh, bx1 = 0, by1 = 0;
  for (const key of RI.buckets.keys()) {
    const cx = Math.floor(key / 8192) - 4096, cy = (key % 8192) - 4096;
    const X0 = Math.max(0, Math.floor((cx * RI.CB - lx0) * k)), X1 = Math.min(lw, Math.ceil(((cx + 1) * RI.CB - lx0) * k));
    const Y0 = Math.max(0, Math.floor((cy * RI.CB - ly0) * k)), Y1 = Math.min(lh, Math.ceil(((cy + 1) * RI.CB - ly0) * k));
    if (X1 > X0 && Y1 > Y0) {
      cells.push([X0, X1, Y0, Y1, RI.buckets.get(key)]);
      bx0 = Math.min(bx0, X0); bx1 = Math.max(bx1, X1); by0 = Math.min(by0, Y0); by1 = Math.max(by1, Y1);
    }
  }
  if (!cells.length) return;
  const BW = bx1 - bx0, BH = by1 - by0, NB = BW * BH;
  const img = g.getImageData(bx0, by0, BW, BH), d = img.data;
  const ids = new Int32Array(NB).fill(-1), tn = new Uint8Array(NB), nearK = new Uint8Array(NB);
  const acr = camp ? new Float32Array(NB).fill(1e9) : null, alr = camp ? new Float32Array(NB) : null;
  for (const [X0, X1, Y0, Y1, l] of cells) for (let py = Y0; py < Y1; py++) {
    const y = ly0 + (py + 0.5) * ik;
    for (let px = X0; px < X1; px++) {
      const x = lx0 + (px + 0.5) * ik;
      // (under the board, but for the few units the ground runs on under it)
      if (x > IN + 1 && x < W - IN - 1 && y > IN + 1 && y < H - IN - 1) continue;
      const dist = RI.dist(x, y, l), best = dist * dist, al = RI.al, v = RI.v;
      const av = Math.abs(v), bi = (py - by0) * BW + px - bx0;
      if (camp && best < DR * DR) { acr[bi] = dist; alr[bi] = al; }
      // (farther out the verge creeps over the kerbs and the strip's edge, a
      // unit at a time)
      const eat = av > KERB - 6 ? smooth((al - aE - 10) / 90) * (1.5 + 5.5 * hash(Math.floor(x) * 5 + seed, Math.floor(y) * 11 + 7)) : 0;
      if (av >= KOUT + (eat > 1 ? 3 : 0)) continue;
      const far = smooth((al - aE - 50) / 340);
      let id, t;
      if (eat && av > KOUT - eat) { id = 3e6; t = 30; }
      else if (av < KERB) {
        const c = find(course, al);
        if (c < 0) continue;
        const b = breaksOf(c);
        let f = 0; while (f < b.length && b[f] < v) f++;
        id = c * 64 + f;
        // (each flag's look worked out once, not per pixel)
        t = toneOf.get(id);
        if (t === undefined) {
          t = Math.max(0, Math.min(4, Math.floor(vnoise(seed + 211, 2.6, c, f * 0.7 + 3) * 4.4 + (hash(id, seed + 5) - 0.5) * 1.4)));
          // (a flag gone: turf and earth in the hole it left)
          if (hash(id, seed + 9) < 0.04 + 0.62 * far) t = 20 + Math.floor(hash(id, seed + 15) * 3);
          toneOf.set(id, t);
        }
      } else {
        const side = v > 0 ? 1 : 0, c = find(kerbs[side], al);
        if (c < 0) continue;
        id = 2e6 + side * 1e5 + c;
        t = toneOf.get(id);
        if (t === undefined) {
          t = 10 + Math.floor(hash(id, seed + 11) * 3);
          if (hash(id, seed + 13) < 0.1 + 0.7 * far) t = 20 + Math.floor(hash(id, seed + 17) * 3);
          toneOf.set(id, t);
        }
      }
      ids[bi] = id; tn[bi] = t; nearK[bi] = av > KERB - 3 ? 1 : 0;
    }
  }
  // (its stepped bands on the camp's own ordered dither, on the board's grid)
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], campY0 = Math.max(0, Math.floor(PTS[0][1] - 130));
  // At the seam it is the board's own dark, level for level: full on the road,
  // easing off over twenty units to the verge's edge in its ordered steps.
  // Out along the road it eases off to a dim way through the wood (the wood's
  // own shade, not a slab), its sides broken in one-unit blocks and its steps
  // settling from the ordered dither into plain bands.
  const darkIn = (i, px, py) => {
    const a = acr[i];
    if (a >= DR) return;
    const x = lx0 + (px + 0.5) * ik, y = ly0 + (py + 0.5) * ik, out = Math.max(0, alr[i] - aE);
    const jt = smooth(out / 16), blk = hash(Math.floor(x) * 7 + seed, Math.floor(y) * 3 + 1), wv = vnoise(seed + 401, 13, x, y);
    // (its sides, and the steps along it, ragged: a slow wander and one-unit blocks)
    const ae = a + jt * (8 * wv + 4 * blk - 7), oj = out + jt * (26 * (wv - 0.5) + 10 * (blk - 0.5));
    let aa = clamp01((DARK - ae) / 20) * (1 - 0.55 * smooth(oj / 90));
    // (and farther out the sun comes through the canopy in pools on it)
    const sp = vnoise(seed + 67, 4.5, x + y * 0.3, y) * 0.75 + vnoise(seed + 71, 11, x, y) * 0.25 + blk * 0.05;
    if (sp > 0.66) aa -= smooth((out - 20) / 40) * (sp > 0.73 ? 0.3 : 0.17);
    const bx = Math.floor(x * PX), by = Math.floor(y * PX) - campY0 * PX;
    const dth = B4[(by & 3) * 4 + (bx & 3)] / 16, q = dth + (0.5 - dth) * smooth(out / 30);
    const lvl = Math.min(4, Math.floor(aa * 4 + q));
    if (lvl <= 0) return;
    const o = i << 2, al = [0, 60, 110, 160, 205][lvl] / 255;
    d[o] = Math.round(d[o] * (1 - al) + 14 * al); d[o + 1] = Math.round(d[o + 1] * (1 - al) + 14 * al); d[o + 2] = Math.round(d[o + 2] * (1 - al) + 18 * al);
  };
  const seen = new Uint8Array(NB);
  for (const [X0, X1, Y0, Y1] of cells) for (let py = Y0; py < Y1; py++) for (let px = X0; px < X1; px++) {
    const i = (py - by0) * BW + px - bx0, id = ids[i];
    if (seen[i]) continue;
    seen[i] = 1;
    if (id < 0) { if (camp) darkIn(i, px, py); continue; }
    const other = (j) => ids[j] !== id;
    const dn = py < by1 - 1 && other(i + BW), rt = px < bx1 - 1 && other(i + 1);
    const upO = py > by0 && other(i - BW), lf = px > bx0 && other(i - 1);
    const t = tn[i], kerb = t >= 10 && t < 20;
    let c;
    if (t === 30) c = hash(px * 3, py * 5 + seed) < 0.3 ? mossC : verge;
    else if (t >= 20) c = hash(px * 3, py * 5 + seed) < 0.18 ? mossC : gone[t - 20];
    else if (dn || rt) c = nearK[i] && hash(px, py + seed) < 0.3 ? mossC : jointC;
    else if (kerb) c = kerbT[upO || lf ? 0 : t - 10];
    else c = tones[upO || lf ? Math.max(0, t - 1) : t + (hash(px * 7, py * 13 + seed) < 0.07 ? 1 : 0)];
    const o = i << 2;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    if (camp) darkIn(i, px, py);
  }
  g.putImageData(img, bx0, by0);
}

// ---- the castle wall, running on past the top and bottom -------------------
// Past the board's top and bottom the castle carries on: its towers at the
// board's rhythm (every RUN_STEP past the last of the board's own), its
// walls, its ground. castle.js paints each length by the same code and from
// the same list of towers as the board's own stone, so they meet at the
// board's edge with no seam; each length runs a little in under the board,
// which hides its cut end. Baked once per realm and gate, and again only if
// a taller screen needs a longer one.
const RUNS = { key: "", top: null, bot: null };
// a new sun: the castle runs (castle.js bakes the sun into them) bake again
const dropRuns = (key = "") => { release(RUNS.top?.cv); release(RUNS.bot?.cv); Object.assign(RUNS, { key, top: null, bot: null }); };
onBoard(() => { dropRuns(); releaseDeep(LOWS); LOWS.clear(); dropGoing(); });   // (the tufts' key carries the board; a bake part way holds pieces given back here)
// (in steps: a board made ready ahead asks for them a few ms at a time, ahead.js; the frame that needs them takes them whole)
function* wallOutSteps(vy0, vy1) {
  if (!PTS.length || typeof document === "undefined") return;
  const [gx, gy] = PTS[PTS.length - 1];
  const key = `${REALM.id}|${gx}|${gy}|${DAY.on && lightingOn()}`;   // (the runs carry the sun's shadow only while the board's castle does)
  if (RUNS.key !== key) dropRuns(key);
  const ya = Math.floor((vy0 - 16) / 64) * 64, yb = H + Math.ceil((vy1 - H + 16) / 64) * 64;
  if (vy0 < 0 && !(RUNS.top?.y0 <= ya)) { const R = yield* castleRunSteps(ya, 12); release(RUNS.top?.cv); RUNS.top = R; yield; }
  if (vy1 > H && !(RUNS.bot && RUNS.bot.y0 + RUNS.bot.h >= yb)) { const R = yield* castleRunSteps(H - 12, yb); release(RUNS.bot?.cv); RUNS.bot = R; yield; }
}
const paintWallOut = (ctx) => { for (const R of [RUNS.top, RUNS.bot]) if (R) ctx.drawImage(R.cv, R.x0, R.y0, R.w, R.h); };

// ---- the whole apron ---------------------------------------------------------

let STATS = { ms: 0, items: 0, key: "" };
let PROF = {};
export const apronStats = () => ({ ...STATS, frame: { n: FT.n, ms: FT.ms } });
if (typeof window !== "undefined") window.__cgApron = () => apronStats();   // (labs and view-shot scripts)

// The old DOM layer behind the battle canvas (CrownguardGame.jsx's apronRef): the land beyond the board
// is painted by draw() now (drawApronGround / drawApronFront), so this only clears that canvas. Kept so
// the old call does nothing until the lead removes the layer.
export function paintApron(canvas) {
  if (!canvas || !canvas.width) return;
  if (canvas.__apronKey === "off") return;
  canvas.__apronKey = "off";
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
}

// ---- the apron in the battle's own frame (2026-12-11, art/briefs/extend-view.md) ----
// The land beyond the board, baked in WORLD space at the board's grain (RES art px a unit) as one strip
// canvas per side of the VIEW's margin (render/view.js: above / below on an iPad, the left on a phone),
// the strips abutting the board's edge exactly (pixel grid on the board's). draw() lays:
//   drawApronGround(ctx)  right after the board's ground layer: the ground, water, road, the castle run,
//                         the small stuff, the cast shadows, and the standing landmarks of the top and side
//                         strips (all north of / beside the board, so the board's own pieces, drawn later,
//                         stand in front of them)
//   drawApronFront(ctx)   after the actors: the landmarks of the bottom strip (south of everything)
// No light is baked in: the realm's grade, the hour's colour and the falloff into the distance are frame
// passes over the whole view (atmosphere.js / daygrade.js). A board-only VIEW (every lab, sim) does nothing.
// Cached per realm / VIEW / sun / overhaul; the old strips are released (release.js) when it changes.
const AP = { key: "", strips: [], going: null };   // going: { key, it, made } a bake part way through and the canvases it holds
const dropGoing = () => { if (AP.going) { AP.going.it.return(); for (const cv of AP.going.made) release(cv); } AP.going = null; };
const dropStrips = () => { dropGoing(); for (const s of AP.strips) { release(s.ground); release(s.front); } AP.strips = []; AP.key = ""; };
const mkCanvas = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, w); cv.height = Math.max(1, h); return cv; };

// (FT: frames drawn and their ms, the bake left out; read with apronStats().frame)
const FT = { n: 0, ms: 0 };
export function drawApronGround(ctx) {
  if (isBoardView()) return;
  try { finish(apronSteps()); } catch (err) { console.error("apron bake failed", err); dropGoing(); AP.key = apronKey(); return; }
  const t = performance.now();
  for (const s of AP.strips) ctx.drawImage(s.ground, s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
  FT.n++; FT.ms += performance.now() - t;
}
export function drawApronFront(ctx) {
  if (isBoardView()) return;
  const t = performance.now();
  for (const s of AP.strips) if (s.front) ctx.drawImage(s.front, s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0);
  FT.ms += performance.now() - t;
}

// (the lighting switch counts only where a run of the castle shows, above or below the board)
const apronKey = () => `${REALM.id}|${viewKey()}|${PTS.length}|${PTS[0]}|${DAY.on ? DAY.id + (V.y0 < 0 || V.y1 > H ? lightingOn() : "") : ""}|${DAY.v}|${ovhOn() ? 1 : 0}`;

// the bake for the VIEW as it stands, in steps (steps.js): begun, or gone on with from where it was left
export function* apronSteps() {
  if (isBoardView()) return;
  const key = apronKey();
  if (AP.key === key) return;
  if (AP.going?.key !== key) { dropStrips(); const made = []; AP.going = { key, made, it: bakeApron(key, made) }; }
  const G = AP.going;
  try { while (AP.going === G && !G.it.next().done) yield; } catch (err) { if (AP.going === G) dropGoing(); throw err; }
}
function* bakeApron(key, made) {
  const R = REALM;
  const t0 = performance.now();
  // the VIEW on the board's pixel grid, and its margin cut into strips (the corners go with top / bottom)
  const k = RES;
  const vx0 = Math.floor(V.x0 * k) / k, vy0 = Math.floor(V.y0 * k) / k, vx1 = Math.ceil(V.x1 * k) / k, vy1 = Math.ceil(V.y1 * k) / k;
  const rects = [];
  if (vy0 < 0) rects.push({ side: "top", x0: vx0, y0: vy0, x1: vx1, y1: 0 });
  if (vy1 > H) rects.push({ side: "bot", x0: vx0, y0: H, x1: vx1, y1: vy1 });
  if (vx0 < 0) rects.push({ side: "left", x0: vx0, y0: 0, x1: 0, y1: H });
  if (vx1 > W) rects.push({ side: "right", x0: W, y0: 0, x1: vx1, y1: H });
  if (!rects.length) { STATS = { ms: 0, items: 0, key }; AP.key = key; AP.going = null; return; }
  const strips = rects.map((r) => {
    const w = Math.round((r.x1 - r.x0) * k), h = Math.round((r.y1 - r.y0) * k);
    return { ...r, w, h, ground: mkCanvas(w, h), front: r.side === "bot" ? mkCanvas(w, h) : null };
  });
  for (const s of strips) made.push(s.ground, s.front);
  // run a drawing pass into every strip it may touch (world units; `box` [x0, y0, x1, y1] culls)
  const each = (fn, box = null, which = "ground") => {
    for (const s of strips) {
      const cv = which === "front" ? s.front || s.ground : s.ground;
      if (box && (box[2] < s.x0 || box[0] > s.x1 || box[3] < s.y0 || box[1] > s.y1)) continue;
      const c = cv.getContext("2d");
      c.setTransform(k, 0, 0, k, -s.x0 * k, -s.y0 * k);
      c.imageSmoothingEnabled = false;
      fn(c, s);
    }
  };

  joinChapters();
  const B = BIOMES[biomeOf(R)];
  const pick = mixFor(R, B);
  const seed = R.seed | 0;
  const rightWall = (x) => x > W - WALL_W - 34, nGrove = openMemo(seed + 91, 58);
  // how thick the landmarks stand at (x, y): the realm's wood where it has
  // one, else thin at the board's edge and thickening away from it, in
  // groves and clearings
  const dens = (x, y) => {
    if (rightWall(x) && x < W + 170) return 0;
    if (COAST && seaDepthAt(x, y) > -(COAST.sand + 8)) return 0;
    const wood = FOREST ? smooth((forestDepthAt(x, y) + 6) / 36) : 0;
    const far = B.near + (B.dense - B.near) * smooth(outside(x, y) / 150);
    const grove = 0.35 + 1.25 * nGrove(x, y);
    return Math.max(wood * 0.97, Math.min(1, far * grove));
  };

  // 1. ground at the board's own grain, a canvas per side (overlapping the board by a few units,
  //    which the strips clip off)
  const r = RES;
  // (the road ends in the gate's crag where there is one; only the chapters'
  // camps and barrows stand at an edge the road runs on past)
  // (and only as far as the screen reaches: it keeps heading away)
  const road = (() => {
    let pts = hasCrag(R) ? null : roadOut();
    if (!pts) return null;
    const m = 70, q = pts.findIndex(([x, y]) => x < vx0 - m || x > vx1 + m || y < vy0 - m || y > vy1 + m);
    if (q > 0) pts = pts.slice(0, q + 2);
    return { pts, segs: segsOf(pts), I: roadIndex(pts) };
  })();
  const rivers = riversOut();
  const layer = function* (x0, y0, x1, y1, k) {
    const lx0 = Math.floor(x0 * k) / k, ly0 = Math.floor(y0 * k) / k;
    const lw = Math.ceil((x1 - lx0) * k), lh = Math.ceil((y1 - ly0) * k);
    const cv = yield* paintGround(lx0, ly0, lw, lh, k, dens, road);
    made.push(cv);
    yield;
    if (ovhOn()) yield* steps(OVH.apronGround(cv.getContext("2d"), [lx0, ly0, lx0 + lw / k, ly0 + lh / k], k));
    let T0 = performance.now();
    const g = cv.getContext("2d");
    // the rivers and the road into the ground's own pixels, at its grain
    // (baked only over the strips beyond the board: a river's body costs by
    // its area, and the board has its own)
    if (rivers.length) {
      const X1 = lx0 + lw / k, Y1 = ly0 + lh / k;
      const e = IN + 1, strips = [[lx0, ly0, Math.min(X1, e), Y1], [Math.max(lx0, W - e), ly0, X1, Y1], [Math.max(lx0, e), ly0, Math.min(X1, W - e), Math.min(Y1, e)], [Math.max(lx0, e), Math.max(ly0, H - e), Math.min(X1, W - e), Y1]];
      for (const [a, b, c2, e] of strips) {
        if (c2 - a < 1 || e - b < 1) continue;
        const sw = Math.round((c2 - a) * k), sh = Math.round((e - b) * k);
        const tmp = mkCanvas(sw, sh);
        const tc = tmp.getContext("2d");
        tc.setTransform(k, 0, 0, k, -a * k, -b * k);
        let any = false;
        for (const rv of rivers) {
          const m = rv.w / 2 + 30;
          if (!rv.pts.some(([x, y]) => x > a - m && x < c2 + m && y > b - m && y < e + m)) continue;
          if (ovhOn()) yield* steps(OVH.apronRiver(tc, rv, [a, b, c2, e], k)); else yield* drawRiverSteps(tc, rv, 0, R.water);
          any = true;
        }
        if (any) g.drawImage(tmp, Math.round((a - lx0) * k), Math.round((b - ly0) * k));
        release(tmp);
        yield;
      }
    }
    PROF.river += performance.now() - T0; T0 = performance.now();
    // (paintRoadStrip wants the points in the direction of march)
    if (road) yield* paintRoadStrip(g, [...road.pts].reverse(), { x0: lx0, y0: ly0, k, extEnd: 30 });
    PROF.strip = (PROF.strip || 0) + performance.now() - T0;
    if (road && R.groundArt === "iron") { yield; paveOut(g, lx0, ly0, lw, lh, k, road); yield; }
    PROF.road += performance.now() - T0;
    return { cv, x: lx0, y: ly0, w: lw / k, h: lh / k };
  };
  PROF = { grid: 0, px: 0, fleck: 0, crag: 0, river: 0, road: 0 };
  // (each side's strip on a canvas of its own; the ones above and below overlap the side ones by a few
  // units, so no seam can open between them)
  const E = IN + 2, OV = 4;
  VIEW = [vx0, vy0, vx1, vy1];
  const layers = [];
  if (vx0 < 0) layers.push(yield* layer(vx0, vy0, E, vy1, r));
  if (vx1 > W) layers.push(yield* layer(W - E, vy0, vx1, vy1, r));
  const sx0 = vx0 < 0 ? E - OV : vx0, sx1 = vx1 > W ? W - E + OV : vx1;
  if (vy0 < 0 && sx1 > sx0) layers.push(yield* layer(sx0, vy0, sx1, E, r));
  if (vy1 > H && sx1 > sx0) layers.push(yield* layer(sx0, H - E, sx1, vy1, r));
  const tG = performance.now();
  each((c) => { for (const L of layers) c.drawImage(L.cv, L.x, L.y, L.w, L.h); });
  for (const L of layers) release(L.cv);
  for (const rv of rivers) dropRiver(rv);

  // 2. the castle wall running on
  yield;
  yield* wallOutSteps(vy0, vy1);
  each((c) => paintWallOut(c));
  yield;
  const tR = performance.now();

  // 3. what stands on it: the small stuff, then the landmarks, sorted by
  //    their feet (the board's own pieces that cross an edge are drawn by the board, whole)
  const wet = (x, y, m) => (COAST && seaDepthAt(x, y) > -(COAST.sand + m)) || rivers.some((rv) => distSegs(rv.segs, x, y) < rv.w / 2 + m);
  const onRoad = (x, y, m) => road && road.I.dist(x, y) < PATH_HALF + m;
  const hits = (x, y, t, s) => {
    const [hw, up, dn] = reachOf(t, s);
    return x + hw > 0 && x - hw < W && y + dn > 0 && y - up < H;
  };
  const hill = hillOut();
  const M = 60, lx0 = vx0 - M, lx1 = vx1 + M, ly0 = vy0 - 20, ly1 = vy1 + 60;
  // small stuff, on a finer grid
  const lc = 12;
  const lows = [];
  for (let j = Math.floor(ly0 / lc); j <= Math.ceil(ly1 / lc); j++) {
    for (let i = Math.floor(lx0 / lc); i <= Math.ceil(lx1 / lc); i++) {
      const h = hash(seed + i * 131, j * 7 + 5);
      const x = (i + 0.08 + hash(seed + i, j * 3 + 1) * 0.84) * lc, y = (j + 0.1 + hash(seed + j, i * 3 + 2) * 0.8) * lc;
      const od = outside(x, y);
      if (od < 4) continue;
      // quieter with distance: the small stuff thins out as the light fails;
      // and sparse in the first rows, so they never line up along the seam
      if (hash(seed + i * 23, j * 29) < 0.7 * smooth((od - 60) / 220) + 0.5 * (1 - smooth((od - 6) / 44))) continue;
      const dn = dens(x, y);
      if (hash(seed + i * 17, j * 19) > 0.3 + dn * 0.55) continue;
      // (clear of the board by its whole sprite, and never on the castle —
      // which runs on past the board's right edge — or the trodden earth at
      // its foot)
      const [rw, ru, rd] = lowReach(B.low, h, dn);
      if (x + rw > 0 && x - rw < W && y + rd > 0 && y - ru < H) continue;
      if (x + rw > W - WALL_W - 6 && x - rw < W + 170) continue;
      if (wet(x, y, 4) || onRoad(x, y, 4) || (hill && hill.at(x, y) > 1)) continue;
      stampLow(null, B.low, R, x, y, h, dn, lows);
    }
  }
  const tL = performance.now();
  const items = [];
  const c = B.cell;
  for (let j = Math.floor(ly0 / c); j <= Math.ceil(ly1 / c); j++) {
    for (let i = Math.floor(lx0 / c); i <= Math.ceil(lx1 / c); i++) {
      const x = (i + 0.5 + (hash(seed + i * 3, j * 5) - 0.5) * 0.9) * c;
      const y = (j + 0.5 + (hash(seed + i * 7, j * 11 + 1) - 0.5) * 0.9) * c;
      const dn = dens(x, y);
      if (hash(seed + i * 13, j * 17 + 2) > dn) continue;
      const inWood = FOREST && forestDepthAt(x, y) > 0;
      const t = inWood ? woodPick(R, hash(seed + i, j + 3)) : pick(hash(seed + i * 5, j * 9 + 4));
      const s = TALL.has(t) ? 0.95 + hash(seed + i, j + 6) * 0.65 : 0.8 + hash(seed + i, j + 6) * 0.6;
      if (hits(x, y, t, s)) continue;
      const fp = TALL.has(t) ? 13 * s : 9 * s;
      if (wet(x, y, fp) || onRoad(x, y, 12 + fp)) continue;
      // on the gate's crag: up on its top, never on its face
      let lift = 0;
      if (hill) {
        const z = hill.at(x, y);
        if (z > 0.8) {
          const slope = Math.abs(hill.at(x, y + 3) - hill.at(x, y - 3)) / 6 + Math.abs(hill.at(x + 3, y) - hill.at(x - 3, y)) / 6;
          if (z > 2.5 && (slope > 0.9 || z < hill.C.HMAX * 0.3)) continue;
          lift = Math.round(z * PX) / PX;
          if (hits(x, y - lift, t, s)) continue;
        }
      }
      items.push({ x, y, t, s, forest: true, lift });
    }
  }
  items.sort((a, b) => a.y - b.y);
  // the time of day: the cast shadows of everything out here, and of every board piece (a board tree's
  // shadow runs on past the edge), on the ground under them all, as the board's are (sceneryday.js)
  const mir = mirrorsFor("tree");
  const lowBox = (L) => [L.x - 18, L.y - 16, L.x + 18, L.y + 8];
  if (DAY.on && DAY.len > 0) {
    const sh = [];
    for (const d of [...items, ...DECOR]) { const it = decorShadowItem(d); if (it) { if (d.lift) it.lift = (it.lift || 0) + d.lift; sh.push(it); } yield; }
    for (const L of lows) sh.push({ sp: { cv: L.cv, hw: 18, top: 16, bot: 8 }, x: L.x, y: L.y, mirror: mir, round: true });
    const gate = yield* spawnShadow();   // (the camp's gate at the board's edge: its shadow runs on past it)
    if (gate) { made.push(gate.pre.cv); sh.push(gate); }
    for (const s of strips) {
      const g = s.ground.getContext("2d");
      g.setTransform(k, 0, 0, k, -s.x0 * k, -s.y0 * k);
      yield* castShadowSteps(g, sh, s.x0, s.y0, s.x1, s.y1, r);
    }
    if (gate) release(gate.pre.cv);
    // the pieces just past the board's edges throw their shadows onto it too (world.js lays them)
    // (each one whose shadow, along DAY.fall for up to its height x DAY.len, can reach the board)
    const [fx, fy] = DAY.fall;
    const edge = items.filter((d) => {
      const L = reachOf(d.t, d.s)[1] * 1.3 * DAY.len, ex = d.x + fx * L, ey = d.y + fy * L;
      return Math.max(d.x, ex) + 30 > 0 && Math.min(d.x, ex) - 30 < W && Math.max(d.y, ey) + 12 > 0 && Math.min(d.y, ey) - 12 < H;
    });
    setEdgeCasters(`${R.id}|${DAY.id}|${edge.length}|${edge.length ? Math.round(edge[0].x) + "," + Math.round(edge[0].y) : ""}`, edge);
  }
  // (the small stuff, mirrored under an eastern sun like the board's hem)
  for (const L of lows) {
    each((g) => {
      if (!mir || !(DAY.on && DAY.len > 0)) { g.drawImage(L.cv, L.x - 18, L.y - 16, 36, 24); return; }
      g.save(); g.translate(2 * L.x, 0); g.scale(-1, 1); g.drawImage(L.cv, L.x - 18, L.y - 16, 36, 24); g.restore();
    }, lowBox(L));
  }
  // the landmarks: the bottom strip's on its FRONT canvas (laid after the actors), the rest on the ground
  for (const d of items) {
    const [hw, up, dn] = reachOf(d.t, d.s), pad = 24;
    const box = [d.x - hw - pad, d.y - up - d.lift - pad, d.x + hw + pad, d.y + dn + pad];
    for (const s of strips) {
      if (box[2] < s.x0 || box[0] > s.x1 || box[3] < s.y0 || box[1] > s.y1) continue;
      const g = (s.front || s.ground).getContext("2d");
      g.setTransform(k, 0, 0, k, -s.x0 * k, -s.y0 * k);
      g.imageSmoothingEnabled = false;
      if (!d.lift) { drawTree(g, d, 0); continue; }
      g.save(); g.translate(0, -d.lift); drawTree(g, d, 0); g.restore();
    }
    yield;
  }
  const tI = performance.now();
  AP.strips = strips; AP.key = key; AP.going = null;
  const mb = strips.reduce((a, s) => a + s.w * s.h * 4 * (s.front ? 2 : 1), 0) / 1048576;
  STATS = { ms: tI - t0, items: items.length, key, r, mb, parts: `[${Object.entries(PROF).map(([k, v]) => k + " " + v.toFixed(0)).join(", ")}] ground ${(tG - t0).toFixed(0)} water/road/wall ${(tR - tG).toFixed(0)} low ${(tL - tR).toFixed(0)} items ${(tI - tL).toFixed(0)}` };
}

const DEFAULT_LIGHT = { tint: "255,244,222", amount: 0.09, vignette: 0.26 };

// The apron's darkening (the vignette and the falloff with distance), for a
// layer laid over the apron AFTER its bake: the fog and mist beyond the board
// (weatherfx.js paintWeatherEdge). Both are plain blends toward a dark, so
// laid "source-atop" over that layer they shade it just as they would have
// had it lain under them (the board's own fog is under the board's grade).
// The tint (multiply, ~1%) and a realm's glow (added) are left out. World
// units, the caller's transform; the falloff mask is kept per realm and rect.
let SHADE = null;
export function apronShade(ctx, x0, y0, x1, y1) {
  const L = REALM.light || DEFAULT_LIGHT, op = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = "source-atop";
  if (L.vignette > 0) {
    const gr = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.92);
    gr.addColorStop(0, "rgba(12,10,18,0)");
    gr.addColorStop(0.62, `rgba(12,10,18,${L.vignette * 0.35})`);
    gr.addColorStop(1, `rgba(12,10,18,${L.vignette})`);
    ctx.fillStyle = gr;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  const key = `${REALM.id}|${x0}|${y0}|${x1}|${y1}`;
  if (!SHADE || SHADE.key !== key) SHADE = { key, cv: falloffMask(x0, y0, x1, y1) };
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(SHADE.cv, x0, y0, SHADE.cv.width * FALL_S, SHADE.cv.height * FALL_S);
  ctx.restore();
  ctx.globalCompositeOperation = op;
}

// Darker and quieter with distance from the board: a small mask, one texel
// per 6 world units, stretched smooth over the whole rect.
const FALL_S = 6;
// (exported for the frame passes that lay the falloff over the margin: atmosphere.js / daygrade.js)
export function falloffMask(x0, y0, x1, y1) {
  const S = FALL_S, mw = Math.ceil((x1 - x0) / S) + 1, mh = Math.ceil((y1 - y0) / S) + 1;
  const cv = document.createElement("canvas");
  cv.width = mw; cv.height = mh;
  const c = cv.getContext("2d"), img = c.createImageData(mw, mh), d = img.data;
  const [r, g, b] = [20, 16, 26];
  for (let j = 0; j < mh; j++) {
    for (let i = 0; i < mw; i++) {
      const o = (j * mw + i) * 4, dd = outside(x0 + i * S, y0 + j * S);
      d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = Math.round(255 * 0.42 * smooth(dd / 260));
    }
  }
  c.putImageData(img, 0, 0);
  return cv;
}
