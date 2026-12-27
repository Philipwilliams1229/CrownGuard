// ============ RENDER: SCENERY OF THE HOLLOWFEN ============
// The chapter's own ground art (bog, reeds, drowned trees, graves and barrows), plugged into the shared
// renderers through one registry object. Nothing here is called at module
// load, so importing the shared scenery kit back from scenery.js is safe.
//
//   decor: { type: (ctx, x, y, s, o) => void }   o = { seed, v, band, time, forest, sway }
//          painted into a baked sprite once per (type, size, variant) unless
//          the type is listed in `live`; feet at (x, y + ~8) like scenery.js
//   live:  [type, ...]            painted every frame instead (flames, flags)
//   box:   { type: [hw, top] }    bake box at s = 1 (default [38, 42])
//   dress: { type: [w, stones] }  ground dress tucked round the foot after inking
//   spawn: { kind: (ctx, time) => void }   the enemy's gate (REALM.spawn)
//   turf:  { key: (ctx, kit) => void }     world.js, over the turf, under the road
//   road:  { key: (ctx, kit) => void }     world.js, over the road
//          key = REALM.groundArt; kit = { clear(x, y, margin), rng, SW }
//
// The fen (groundArt "fen", spawn "barrowgate"): a drowned kingdom under a
// cold moon. Everything here imports only paint.js and the data modules —
// never scenery.js, which imports THIS file (a cycle that would trip over
// HOLLOW_ART before it exists, depending on which module loads first).
//
// Pieces (all baked once per type/size/variant; the lights keep a baked body
// and only their flames, glows and bells are painted live):
//   fendead    a pale drowned dead tree, weed hanging from its limbs (4 shapes)
//   fenwillow  a weeping willow in the fen's dark teal
//   fensnag    a broken pale stump with bracket fungus
//   reedbed    reeds and bulrushes standing in a strip of black water
//   bogpool    a small bog pool with lily pads
//   fengrave   headstones: leaning slab, ring cross, broken, a crooked pair
//   fencairn   a cairn of flat fen stones, a skull or slab on top
//   fenbones   a half-sunk ribcage, skull and long bones, a rusted helm
//   fenstatue  the old kingdom sunk to the chest: a crowned king, a fallen head
//   fenshrine  a broken wayside shrine with a witch-fire votive (live)
//   bellstone  the court's bell-stones: a bronze bell under a lintel (live)
//   fencandle  corpse-candles: a lantern on a crooked stake, a skull of candles (live)
//   lichfence  a run of lychyard fence: iron pales on stone posts, or wood

import { lighten, darken, mix, rgba, soft, shadow as softShadow, ball, glow, blade, tuft, stone, hash, lin, rad, blobPath, part, bakeSprite, bakeSpriteSteps, inkOutline, roundRect, ellipse, PX, SUN } from "./paint.js";
import { REALM } from "../data/maps.js";
import { PTS, nearestOnPath, posAt, angleAt, TOTAL_LEN } from "../engine/path.js";
import { PONDS, RIVERS, BRIDGES, FOREST, forestDepthAt, inRiver } from "../data/terrain.js";
import { W, H, PATH_HALF, WALL_W, MX, MY, RES } from "../data/constants.js";
import { Pix, mat, flat as pixFlat, toCanvas } from "./pix/pix.js";
import { vnoise as cnoise } from "../data/gatecrag.js";
import { gateGeom, fullMound } from "../data/barrowgate.js";
import { waterLook } from "./waterlook.js";
import { decorSun, longShade } from "./scenery-gwpix.js";
import { onBoard } from "../data/sun.js";
import { release, releaseDeep } from "./release.js";
import { finish } from "./steps.js";

export const HOLLOW_ART = { decor: {}, live: [], box: {}, dress: {}, spawn: {}, turf: {}, road: {} };
// the landscape beyond the board (apron.js): the fen's own landmarks, sown
// out past the edges; the lights stay on the board (they'd freeze out there)
HOLLOW_ART.apron = {
  biome: "fen",
  big: { fendead: 5, fenwillow: 1.6, reedbed: 1.8, fensnag: 1, fengrave: 0.3, fencairn: 0.3, bogpool: 0.4 },
  landscape: ["fendead", "fenwillow", "fensnag", "reedbed", "bogpool", "fengrave", "fencairn", "fenbones", "fenstatue", "lichfence"],
  tall: ["fendead", "fenwillow"],
};

// ---- the fen's colours ------------------------------------------------
const BONE = "#e0d8c4", BONE_DK = "#a89e86";
const STONE = "#8d8f84";           // fen stone: grey going green
const MOSS = "#56703e", MOSS_LT = "#7a9048", LICHEN = "#b8b478";
const VERDI = "#5a8a78", BRONZE = "#8a7a4a";
const TEAL = "#7ce0b8";
const PEAT = "#262a22", BOGW = "#1c2624", BOGW_LT = "#3e5650";
const DRIFT = "#aaa392";           // drowned wood, bleached
const WEED = "#4e5e4c";

const ap = (v) => Math.round(v * PX) / PX;
// look B: a cast shadow with a body to it. The soft fall-off paint.js lays, a
// third stronger, and a hard stepped core (rows of whole art pixels, no edge
// blur) so a stone's shadow reads as a shape on the ground, not a smudge.
const shadow = (ctx, x, y, rx, ry, a = 0.28) => {
  softShadow(ctx, x, y, rx, ry, Math.min(0.5, a * 1.3));
  const cr = rx * 0.62, cy = ry * 0.6, step = 1 / PX;
  ctx.fillStyle = "rgba(28,20,30," + (a * 0.55).toFixed(3) + ")";
  for (let v = -cy; v < cy; v += step) {
    const w = cr * Math.sqrt(Math.max(0, 1 - ((v + step / 2) / cy) ** 2));
    if (w > 0.3) ctx.fillRect(ap(x - w), ap(y + v), ap(w * 2), step);
  }
};
const px1 = (c, x, y, w = 0.5, h = 0.5) => c.fillRect(ap(x), ap(y), w, h);

// A piece painted on its own layer with a 1px line of its own dark along
// its underside (foliage), or all round. `box` bounds it in world units.
const inkPart = (ctx, fn, ink, box, only = "under") => {
  if (typeof document === "undefined") { fn(ctx); return; }
  const m = ctx.getTransform();
  const cw = ctx.canvas.width, ch = ctx.canvas.height;
  const px0 = Math.max(0, Math.floor(m.a * box[0] + m.e) - 2), py0 = Math.max(0, Math.floor(m.d * box[1] + m.f) - 2);
  const pw = Math.min(cw, Math.ceil(m.a * box[2] + m.e) + 3) - px0, ph = Math.min(ch, Math.ceil(m.d * box[3] + m.f) + 3) - py0;
  if (pw <= 0 || ph <= 0) return;
  const layer = document.createElement("canvas");
  layer.width = pw; layer.height = ph;
  const c = layer.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingEnabled = false;
  c.setTransform(m.a, m.b, m.c, m.d, m.e - px0, m.f - py0);
  fn(c);
  inkOutline(layer, ink, 1, only);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, px0, py0); ctx.restore();
};

const poly = (c, pts) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};
// fill the current path lit from the left, shaded to the right
const litFill = (c, x0, x1, col, hi = 0.32, lo = 0.42) => {
  c.fillStyle = lin(c, x0, 0, x1, 0, [[0, lighten(col, hi)], [0.5, col], [1, darken(col, lo)]]);
  c.fill();
};

// A tapering limb along a gentle curve, lit on its sunward side.
const limb = (c, x0, y0, x1, y1, w0, w1, col, bend = 0, o = {}) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const rx = -dy / L, ry = dx / L;
  const cx = (x0 + x1) / 2 + rx * bend, cy = (y0 + y1) / 2 + ry * bend;
  const N = 6, A = [], B = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const tx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * u * (cy - y0) + 2 * t * (y1 - cy), tl = Math.hypot(tx, ty) || 1;
    const w = (w0 + (w1 - w0) * t) / 2;
    A.push([px - (ty / tl) * w, py + (tx / tl) * w]);
    B.push([px + (ty / tl) * w, py - (tx / tl) * w]);
  }
  c.beginPath();
  A.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  for (let i = B.length - 1; i >= 0; i--) c.lineTo(B[i][0], B[i][1]);
  c.closePath();
  let nx = rx, ny = ry;
  if (nx * SUN.x + ny * SUN.y < 0) { nx = -nx; ny = -ny; }
  const mx = (x0 + x1) / 2 + rx * bend * 0.5, my = (y0 + y1) / 2 + ry * bend * 0.5, hw = Math.max(w0, 1) / 2 + 0.3;
  c.fillStyle = lin(c, mx + nx * hw, my + ny * hw, mx - nx * hw, my - ny * hw, [[0, lighten(col, o.hi ?? 0.34)], [0.45, col], [1, darken(col, o.lo ?? 0.45)]]);
  c.fill();
};

// A lumpy clump of leaves: dark body, the lit body slid toward the sun, a
// lit cap and a few flecks (like the Greenwood's, in the fen's own colours).
const clump = (c, x, y, r, leaf, seed, lit) => {
  const b = lit > 0.62 ? lighten(leaf, 0.1) : lit > 0.3 ? leaf : darken(leaf, 0.14);
  const dk = darken(b, 0.36), lt = lighten(b, 0.24);
  const ry = r * 0.8;
  const shape = (ox, oy, k) => blobPath(c, x + ox, y + oy, r * k, ry * k, seed, 0.22, 9);
  shape(0, 0, 1); c.fillStyle = dk; c.fill();
  c.save(); shape(0, 0, 1); c.clip();
  shape(-r * 0.16, -r * 0.24, 1); c.fillStyle = b; c.fill();
  if (lit > 0.3) { shape(-r * 0.38, -r * 0.5, 0.74); c.fillStyle = lt; c.fill(); }
  for (let i = 0; i < 6; i++) {
    const a = hash(seed, i + 90) * Math.PI * 2, d = Math.sqrt(hash(seed, i + 100)) * r * 0.8;
    const sunny = Math.cos(a) * SUN.x + Math.sin(a) * SUN.y > 0.15;
    c.fillStyle = sunny ? lighten(b, 0.38) : dk;
    px1(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 1, 0.5);
  }
  c.restore();
};

// a skull, facing the camera: dome, cheek shade, sockets and a nose notch
const skull = (c, x, y, r, col = BONE) => {
  ball(c, x, y, r, r * 0.9, col, { hi: 0.35, lo: 0.45 });
  ball(c, x + r * 0.05, y + r * 0.62, r * 0.62, r * 0.38, darken(col, 0.12), { hi: 0.1, lo: 0.4 });
  c.fillStyle = "#2b2430";
  ellipse(c, x - r * 0.38, y + r * 0.12, r * 0.26, r * 0.3); c.fill();
  ellipse(c, x + r * 0.36, y + r * 0.12, r * 0.26, r * 0.3); c.fill();
  px1(c, x - 0.25, y + r * 0.46, 0.5, 0.5);
};

// a long bone lying on the ground
const longBone = (c, x0, y0, x1, y1, w, col = BONE) => {
  c.strokeStyle = darken(col, 0.18); c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(x0, y0 + 0.3); c.lineTo(x1, y1 + 0.3); c.stroke();
  c.strokeStyle = col; c.lineWidth = w * 0.7;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  for (const [bx, by] of [[x0, y0], [x1, y1]]) {
    ball(c, bx - w * 0.3, by, w * 0.62, w * 0.55, col, { hi: 0.3, lo: 0.35 });
    ball(c, bx + w * 0.3, by + w * 0.1, w * 0.58, w * 0.5, col, { hi: 0.3, lo: 0.35 });
  }
};

// sedge: thin olive blades, paler at the tips (the fen's own grass)
const sedge = (c, x, y, s, seed, n = 5, col = "#6c6e44", tip = "#a09a62") => tuft(c, x, y, s, darken(col, 0.18), tip, seed, { n, wind: 0.15 });

// a flat lily pad on dark water, notched
const lilyPad = (c, x, y, r, seed, col = "#4a6a42") => {
  const a0 = hash(seed, 1) * Math.PI * 2;
  c.fillStyle = rgba("#0c1210", 0.55);
  ellipse(c, x + 0.4, y + 0.5, r, r * 0.55); c.fill();
  c.beginPath();
  c.moveTo(x, y);
  c.ellipse(x, y, r, r * 0.55, 0, a0 + 0.45, a0 + Math.PI * 2 - 0.1);
  c.closePath();
  c.fillStyle = lin(c, x - r, y - r * 0.5, x + r, y + r * 0.5, [[0, lighten(col, 0.28)], [0.5, col], [1, darken(col, 0.3)]]);
  c.fill();
};

// ---- trees --------------------------------------------------------------

// A pale drowned dead tree: a bleached, twisted trunk flaring into roots,
// forked limbs ending in thin fingers, and drowned weed hanging off them.
// Four shapes by variant; the wood's are greyer the deeper they stand.
const fenDead = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const H = (i) => hash(seed, i);
  const col = o.forest ? ["#a19c8c", "#8a877b", "#737168"][o.band] : ["#aaa392", "#b2ac9a", "#a29d8e", "#aea694"][v % 4];
  const kind = o.forest ? (v % 2 ? 3 : 0) : v % 4;
  shadow(ctx, x + 7 * s, gy, 13 * s, 3.6 * s, 0.26);
  // the wet root-hollow it drowned in
  if (kind !== 2) {
    ctx.fillStyle = rgba(PEAT, 0.8);
    blobPath(ctx, x + 1, gy + 0.5, 8 * s, 2.6 * s, seed, 0.15, 9); ctx.fill();
    ctx.fillStyle = rgba(BOGW_LT, 0.7);
    px1(ctx, x - 4 * s, gy - 0.5, 3, 0.5);
  }
  const tall = kind === 1 ? 17 : kind === 3 ? 25 : 22;
  const lean = (kind === 2 ? 5 : (H(1) - 0.5) * 4) * s;
  const topX = x + lean, topY = gy - tall * s;
  const tips = [];
  // limbs behind the trunk first, then the trunk, then those in front
  const limbs = [];
  const fork = (x0, y0, ang, len, w, depth, sd) => {
    const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    limbs.push([x0, y0, x1, y1, w, Math.max(0.7, w * 0.55), (hash(sd, 1) - 0.5) * len * 0.3]);
    if (depth <= 0) { tips.push([x1, y1]); return; }
    fork(x1, y1, ang - 0.38 - hash(sd, 2) * 0.35, len * (0.58 + hash(sd, 3) * 0.18), w * 0.6, depth - 1, sd * 3 + 1);
    fork(x1, y1, ang + 0.34 + hash(sd, 4) * 0.35, len * (0.52 + hash(sd, 5) * 0.2), w * 0.58, depth - 1, sd * 3 + 2);
  };
  const up = -Math.PI / 2;
  if (kind === 1) {
    // a broken snag: one living limb and a splintered top
    fork(x + lean * 0.5, gy - 11 * s, up - 0.9, 9 * s, 2.1 * s, 1, seed + 5);
  } else {
    fork(topX, topY, up - 0.5 - H(2) * 0.3, (9 + H(3) * 3) * s, 2.4 * s, kind === 3 ? 2 : 1, seed + 7);
    fork(topX, topY, up + 0.45 + H(4) * 0.3, (8 + H(5) * 3) * s, 2.2 * s, 1, seed + 9);
    fork(x + lean * 0.55, gy - tall * s * 0.55, (kind === 2 ? up - 1.1 : up + 1.0), (7 + H(6) * 2) * s, 1.8 * s, 1, seed + 11);
    if (kind === 0) fork(topX, topY, up + (H(7) - 0.5) * 0.3, 7 * s, 1.8 * s, 1, seed + 13);
  }
  part(ctx, (c) => {
    // roots, then the trunk, flaring at the foot
    for (const [rx, rl] of [[-1, 6], [1, 5.5], [-0.4, 3.5]]) limb(c, x + rx * 1.2 * s, gy - 3 * s, x + rx * rl * s, gy + 0.6, 2.2 * s, 0.8, col, rx * 1.2);
    limb(c, x, gy, topX, topY, 4.6 * s, 2.6 * s, col, (H(8) - 0.5) * 4 * s);
    if (kind === 1) {
      // the splintered top
      c.fillStyle = lighten(col, 0.3);
      poly(c, [[topX - 1.4 * s, topY + 1], [topX - 0.8 * s, topY - 2.5 * s], [topX, topY - 0.3], [topX + 0.6 * s, topY - 3.5 * s], [topX + 1.3 * s, topY + 1]]);
      c.fill();
    }
    // bark: a dark seam down the shaded side, knots
    c.fillStyle = darken(col, 0.45);
    for (let k = 0; k < 5; k++) px1(c, x + lean * (0.2 + k * 0.14) + 0.8 * s, gy - 4 * s - k * 3 * s, 0.5, 2);
    ball(c, x + lean * 0.4 - 0.4 * s, gy - tall * s * 0.4, 0.9 * s, 1.1 * s, darken(col, 0.5), { hi: 0, lo: 0.2 });
    for (const L of limbs) limb(c, ...L.slice(0, 6), col, L[6]);
  });
  // drowned weed hanging off the limbs, in ragged strands
  const hang = tips.concat(limbs.map((L) => [(L[0] + L[2]) / 2, (L[1] + L[3]) / 2]));
  hang.forEach(([hx, hy], i) => {
    if (hash(seed, i + 30) > (o.forest ? 0.45 : 0.6)) return;
    const n = 1 + Math.floor(hash(seed, i + 40) * 3);
    for (let k = 0; k < n; k++) {
      const len = (4 + hash(seed, i * 5 + k) * 7) * s;
      const sx = hx + (k - n / 2) * 1.2;
      blade(ctx, sx, hy - 0.5, sx + (hash(seed, i + k + 60) - 0.5) * 2, hy + len, 0.9 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
    }
  });
  // lichen on the lit side of the trunk
  ctx.fillStyle = mix(LICHEN, col, 0.3);
  for (let k = 0; k < 4; k++) px1(ctx, x + lean * 0.3 - 1.6 * s + hash(seed, k + 70), gy - 6 * s - hash(seed, k + 71) * tall * 0.6 * s, 1, 0.5);
};

// A weeping willow in the fen's own colours: a gnarled dark trunk forking
// into a tall crown, and the crown one fountain of long strands — rising
// from its top, arching out and falling to the ground, pale where the moon
// catches them on the upper left, the trunk showing where they part.
const strand = (c, x0, y0, x1, y1, out, w, col, tip) => {
  // a tapered arc: out over the crown's shoulder, then straight down
  const cx = x0 + out, cy = y0 - 1.5;
  const N = 7, A = [], B = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const k = t * t;
    const px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const ww = (w * (1 - t * 0.7)) / 2;
    A.push([px - ww, py + k * 0.2]); B.push([px + ww, py]);
  }
  c.beginPath();
  A.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  for (let i = B.length - 1; i >= 0; i--) c.lineTo(B[i][0], B[i][1]);
  c.closePath();
  c.fillStyle = lin(c, 0, y0, 0, y1, [[0, tip], [0.35, col], [1, darken(col, 0.25)]]);
  c.fill();
};
const fenWillow = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const H = (i) => hash(seed, i);
  const leaf = o.forest ? ["#4b6454", "#42594b", "#394e43"][o.band] : ["#4d6858", "#536e5c", "#48625a", "#506a54"][v % 4];
  const bark = "#4d4238";
  const R = (13 + H(1) * 3) * s, Ry = R * 0.7;
  const cx = x + (H(2) - 0.5) * 3 * s, cy = gy - 30 * s;
  shadow(ctx, x + 9 * s, gy - 1, 18 * s, 5.5 * s, 0.26);
  shadow(ctx, x + 2 * s, gy, 9 * s, 2.4 * s, 0.3);
  // the back of the fountain, falling behind the trunk in its own shade
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, ox = (t - 0.5) * 2;
    const x0 = cx + ox * R * 0.7, y0 = cy - Ry * 0.3 + Math.abs(ox) * Ry * 0.4;
    const x1 = cx + ox * R * 1.28, y1 = gy - 6 - H(i + 10) * 8 * s;
    strand(ctx, x0, y0, x1, y1, ox * R * 0.45, 1.6 * s, darken(leaf, 0.45), darken(leaf, 0.3));
  }
  // trunk and the limbs it lifts into the crown
  part(ctx, (c) => {
    for (const [rx, rl] of [[-1, 7], [1, 6.5]]) limb(c, x + rx * 1.6 * s, gy - 3 * s, x + rx * rl * s, gy + 0.6, 2.6 * s, 0.9, bark, rx);
    limb(c, x, gy, x - 0.8 * s, gy - 13 * s, 6 * s, 4.4 * s, bark, 1.5 * s, { hi: 0.4 });
    limb(c, x - 0.8 * s, gy - 12 * s, cx - 6 * s, cy + 2 * s, 3.2 * s, 1.6 * s, bark, -2 * s, { hi: 0.4 });
    limb(c, x - 0.4 * s, gy - 12 * s, cx + 5 * s, cy + 1 * s, 3 * s, 1.5 * s, bark, 2 * s, { hi: 0.4 });
    ball(c, x + 0.6 * s, gy - 7 * s, 1 * s, 1.3 * s, darken(bark, 0.5), { hi: 0, lo: 0.2 });
    c.fillStyle = darken(bark, 0.45);
    px1(c, x + 1.2 * s, gy - 11 * s, 0.5, 3);
  });
  // the crown's dark heart, and a few leaf masses on top of it
  inkPart(ctx, (c) => { blobPath(c, cx + s, cy + Ry * 0.1, R * 0.95, Ry * 0.95, seed + 11, 0.12, 12); c.fillStyle = darken(leaf, 0.5); c.fill(); }, darken(leaf, 0.75), [cx - R * 1.2, cy - Ry * 1.2, cx + R * 1.3, cy + Ry * 1.4]);
  const clumps = [[-R * 0.4, -Ry * 0.2, R * 0.5], [R * 0.4, -Ry * 0.15, R * 0.46], [-R * 0.05, -Ry * 0.55, R * 0.46]];
  clumps.forEach(([px, py, r], i) => {
    const lit = 0.5 + ((px / R) * SUN.x + (py / Ry) * SUN.y) * 1.3;
    inkPart(ctx, (c) => clump(c, cx + px, cy + py, r, leaf, seed * 7 + i * 13, lit), darken(leaf, 0.75), [cx + px - r * 1.4, cy + py - r * 1.3, cx + px + r * 1.4, cy + py + r * 1.2]);
  });
  // the fountain: strands from all over the crown's top, arching out and
  // falling, lowest-rooted first so the upper ones spill over them
  const list = [];
  for (let i = 0; i < 34; i++) {
    const a = Math.PI * (1.02 + H(i + 40) * 0.96), k = 0.25 + H(i + 41) * 0.75;
    const x0 = cx + Math.cos(a) * R * k * 0.9, y0 = cy + Math.sin(a) * Ry * k * 0.9 + Ry * 0.15;
    list.push([x0, y0, i]);
  }
  for (let i = 0; i < 10; i++) list.push([cx + (H(i + 90) - 0.5) * R * 1.8, cy + Ry * (0.3 + H(i + 91) * 0.4), i + 50]);
  list.sort((p, q) => q[1] - p[1]);
  for (const [x0, y0, i] of list) {
    const ox = (x0 - cx) / R;
    const x1 = x0 + ox * R * 0.5 + (H(i + 60) - 0.5) * 2;
    // a parting in front of the trunk
    const low = Math.abs(x1 - x) < 4 * s ? 0.4 : 1;
    const y1 = Math.min(gy - 3, y0 + (gy - y0) * (0.5 + H(i + 61) * 0.5) * low);
    const sun = ox * SUN.x + ((y0 - cy) / Ry) * SUN.y;
    const col = sun > 0.35 ? lighten(leaf, 0.2) : sun > -0.1 ? leaf : darken(leaf, 0.2);
    const tip = sun > 0.2 ? lighten(leaf, 0.45) : lighten(col, 0.18);
    strand(ctx, x0, y0, x1, y1, ox * R * 0.35, (1.5 + H(i + 62) * 0.6) * s, col, tip);
  }
};

// A broken pale stump with a shelf of bracket fungus and a weed rag.
const fenSnag = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const col = o.forest ? ["#9a9585", "#838075", "#6e6c64"][o.band] : DRIFT;
  shadow(ctx, x + 4 * s, gy, 8 * s, 2.6 * s, 0.26);
  const hh = (8 + hash(seed, 1) * 4) * s;
  part(ctx, (c) => {
    for (const rx of [-1, 1]) limb(c, x + rx * s, gy - 2 * s, x + rx * 5 * s, gy + 0.6, 2 * s, 0.8, col, rx);
    limb(c, x, gy, x + 0.5 * s, gy - hh, 5 * s, 4 * s, col);
    c.fillStyle = lighten(col, 0.3);
    poly(c, [[x - 1.6 * s, gy - hh + 0.6], [x - 1 * s, gy - hh - 2.5 * s], [x - 0.2 * s, gy - hh], [x + 0.8 * s, gy - hh - 1.6 * s], [x + 2.4 * s, gy - hh + 0.8]]);
    c.fill();
    c.fillStyle = darken(col, 0.45);
    px1(c, x + 1 * s, gy - hh + 2, 0.5, hh - 3);
  });
  // bracket fungus, rust and cream
  const fcol = v % 2 ? "#b0703e" : "#c8b890";
  for (let k = 0; k < 3; k++) part(ctx, (c) => ball(c, x + (k % 2 ? 2.2 : -1.8) * s, gy - (3 + k * 2.4) * s, 2.2 * s - k * 0.3, 0.9 * s, fcol, { hi: 0.4, lo: 0.4, fy: -0.9 }));
  if (v > 1) blade(ctx, x - 1.5 * s, gy - hh + 1, x - 2 * s, gy - hh + 7 * s, 0.8 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
};

// ---- the bog ----------------------------------------------------------

// Reeds and bulrushes standing in a strip of black water: tall blades,
// some straw-pale and broken, and velvet cattail heads.
const reedBed = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const H = (i) => hash(seed, i);
  // the water at their feet
  ctx.fillStyle = PEAT;
  blobPath(ctx, x + 1, gy + 0.6, 13 * s, 3.8 * s, seed, 0.18, 10); ctx.fill();
  ctx.fillStyle = BOGW;
  blobPath(ctx, x + 1, gy + 0.4, 11.5 * s, 3 * s, seed + 1, 0.18, 10); ctx.fill();
  ctx.fillStyle = rgba(BOGW_LT, 0.9);
  px1(ctx, x - 6 * s, gy - 1, 4, 0.5); px1(ctx, x + 4 * s, gy + 1.5, 3, 0.5);
  const cols = ["#5c6a44", "#6e7448", "#8a8452", "#5a6440"];
  const stand = (n, h0, h1, lighter, k0) => {
    for (let i = 0; i < n; i++) {
      const bx = x + (-10 + (i + H(k0 + i)) * (20 / n)) * s, by = gy + (H(k0 + i + 30) - 0.3) * 2;
      const hh = (h0 + H(k0 + i + 60) * (h1 - h0)) * s, lean = (H(k0 + i + 90) - 0.45) * 5 * s;
      const col = lighter ? lighten(cols[i % 4], 0.08) : darken(cols[i % 4], 0.12);
      if (H(k0 + i + 120) < 0.18) {
        // a broken blade, folded over
        const kx = bx + lean * 0.6, ky = by - hh * 0.6;
        blade(ctx, bx, by, kx, ky, 0.8 * s, darken(col, 0.2), col, 0.4);
        blade(ctx, kx, ky, kx + 4 * s * Math.sign(lean || 1), ky + 4 * s, 0.5 * s, col, "#b8ac74", 0.4);
      } else blade(ctx, bx, by, bx + lean, by - hh, 0.85 * s, darken(col, 0.25), i % 3 ? lighten(col, 0.25) : "#b8ac74", 0.45);
    }
  };
  stand(9, 13, 22, false, 0);
  // bulrushes: a stalk and a velvet head, lit on the left
  const nb = 2 + (v % 3);
  for (let i = 0; i < nb; i++) {
    const bx = x + (-7 + i * (14 / Math.max(1, nb - 1)) + (H(i + 200) - 0.5) * 3) * s;
    const hh = (17 + H(i + 210) * 7) * s, lean = (H(i + 220) - 0.5) * 3 * s;
    blade(ctx, bx, gy, bx + lean, gy - hh - 4 * s, 0.55 * s, "#4e5a38", "#8a8452", 0.5);
    part(ctx, (c) => {
      const hx = bx + lean * 0.85, hy = gy - hh;
      roundRect(c, hx - 1.3 * s, hy - 3.4 * s, 2.6 * s, 6.8 * s, 1.3 * s);
      litFill(c, hx - 1.3 * s, hx + 1.3 * s, "#5e4030", 0.3, 0.45);
    });
  }
  stand(8, 7, 14, true, 300);
};

// A small bog pool: a peat rim with moss, black water with the sky in it,
// lily pads and (on some) a pale flower, and sedge at one end.
const bogPool = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 6;
  const rx = (13 + hash(seed, 1) * 3) * s, ry = (5.5 + hash(seed, 2) * 1.5) * s;
  ctx.fillStyle = mix(PEAT, MOSS, 0.35);
  blobPath(ctx, x, gy, rx + 2.5, ry + 2, seed, 0.14, 12); ctx.fill();
  ctx.fillStyle = PEAT;
  blobPath(ctx, x + 0.5, gy + 0.3, rx + 0.8, ry + 0.6, seed + 1, 0.14, 12); ctx.fill();
  ctx.save();
  blobPath(ctx, x, gy, rx, ry, seed + 2, 0.12, 12); ctx.clip();
  ctx.fillStyle = BOGW; ctx.fillRect(x - rx - 2, gy - ry - 2, rx * 2 + 4, ry * 2 + 4);
  // the far bank's shade on the water, then the cold sky
  ctx.fillStyle = rgba("#0c1210", 0.6); ctx.fillRect(x - rx - 2, gy - ry - 2, rx * 2 + 4, 1.8);
  soft(ctx, x - rx * 0.25, gy - ry * 0.1, rx * 0.6, ry * 0.45, [[0, rgba(BOGW_LT, 0.9)], [1, rgba(BOGW_LT, 0)]]);
  ctx.fillStyle = rgba("#9ab4ac", 0.7);
  px1(ctx, x - rx * 0.5, gy - ry * 0.15, 4, 0.5); px1(ctx, x - rx * 0.1, gy + ry * 0.2, 2.5, 0.5);
  // look B, the wet sheen: broken horizontal glints, fading along their length
  for (let q = 0; q < 6; q++) {
    const gx = x - rx * 0.8 + hash(seed, q + 60) * rx * 1.5, gyy = gy - ry * 0.7 + hash(seed, q + 66) * ry * 1.4, len = 2 + Math.floor(hash(seed, q + 72) * 4);
    for (let i = 0; i < len; i++) { ctx.fillStyle = rgba("#9ab4ac", 0.5 * (1 - i / (len + 1))); px1(ctx, gx + i * 0.5, gyy, 0.5, 0.5); }
  }
  ctx.restore();
  // lily pads
  const np = 2 + (v % 3);
  for (let i = 0; i < np; i++) {
    const a = hash(seed, i + 10) * Math.PI * 2, d = 0.3 + hash(seed, i + 20) * 0.45;
    lilyPad(ctx, x + Math.cos(a) * rx * d + rx * 0.15, gy + Math.sin(a) * ry * d, (2 + hash(seed, i + 30) * 0.8) * s, seed + i);
  }
  if (v % 2 === 0) {
    const fx = x + rx * 0.3, fy = gy - ry * 0.1;
    for (let k = 0; k < 5; k++) { const a = k * 1.256; ball(ctx, fx + Math.cos(a) * 0.9, fy - 0.5 + Math.sin(a) * 0.55, 0.8, 0.6, "#ece4dc", { hi: 0.3, lo: 0.2 }); }
    ball(ctx, fx, fy - 0.6, 0.5, 0.45, "#e0c060", { hi: 0.2, lo: 0.2 });
  }
  // sedge standing at the reedy end, moss on the lip
  for (let k = 0; k < 3; k++) sedge(ctx, x - rx * (0.95 - k * 0.12), gy - ry * 0.3 + k * 1.6, 0.7 + k * 0.1, seed + k, 4);
  ctx.fillStyle = MOSS_LT;
  for (let k = 0; k < 5; k++) px1(ctx, x - rx * 0.5 + hash(seed, k + 80) * rx * 1.4, gy + ry + 0.8 + hash(seed, k + 81), 1, 0.5);
};

// ---- stones of the dead ---------------------------------------------

// a stone slab standing up: its top edge seen from above (a paler sliver),
// then its face, lit from the left
const standing = (c, pts, col, top = 1.4) => {
  poly(c, pts.map(([x, y]) => [x, y - top]));
  c.fillStyle = lighten(col, 0.42); c.fill();
  poly(c, pts);
  const xs = pts.map((p) => p[0]);
  litFill(c, Math.min(...xs), Math.max(...xs), col, 0.26, 0.42);
};
// lichen and moss on a stone's face
const weather = (c, x, y, w, h, seed, mossy = 0.5) => {
  c.fillStyle = LICHEN;
  for (let k = 0; k < 3; k++) px1(c, x - w * 0.4 + hash(seed, k + 1) * w * 0.7, y - h * (0.3 + hash(seed, k + 4) * 0.6), 1, 0.5);
  c.fillStyle = "#c8a860";
  px1(c, x - w * 0.2 + hash(seed, 9) * w * 0.4, y - h * 0.55, 0.5, 0.5);
  if (hash(seed, 10) < Math.min(1, mossy * 1.3 + 0.1)) {
    c.fillStyle = MOSS;
    for (let k = 0; k < 4; k++) px1(c, x - w * 0.5 + k * w * 0.22, y - 0.8 - hash(seed, k + 12) * 2.2, 1, 0.5 + hash(seed, k + 14) * 1.5);
    c.fillStyle = MOSS_LT;
    px1(c, x - w * 0.45, y - 1.5, 1, 0.5);
  }
};

const fenGrave = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const kind = v % 4;
  const col = mix(STONE, ["#8a8c80", "#90887a", "#7e8480", "#888a7c"][hash(seed, 3) * 4 | 0], 0.5);
  shadow(ctx, x + 4 * s, gy, 9 * s, 2.8 * s, 0.28);
  const lean = (hash(seed, 1) - 0.5) * 0.26;
  const stoneAt = (sx, k, form, sd, ln) => {
    ctx.save(); ctx.translate(sx, gy); ctx.rotate(ln);
    const w = 5 * k, h = 14 * k;
    part(ctx, (c) => {
      if (form === "round") {
        c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h + w); c.arc(0, -h + w, w, Math.PI, 0); c.lineTo(w, 0); c.closePath();
        const face = new Path2D(); face.moveTo(-w, 0); face.lineTo(-w, -h + w); face.arc(0, -h + w, w, Math.PI, 0); face.lineTo(w, 0); face.closePath();
        c.save(); c.translate(0, -1.3 * k); c.fillStyle = lighten(col, 0.42); c.fill(face); c.restore();
        c.fillStyle = lin(c, -w, 0, w, 0, [[0, lighten(col, 0.26)], [0.5, col], [1, darken(col, 0.42)]]); c.fill(face);
      } else if (form === "gable") {
        standing(c, [[-w, 0], [-w, -h + 3 * k], [0, -h], [w, -h + 3 * k], [w, 0]], col, 1.3 * k);
      } else {
        standing(c, [[-w * 0.9, 0], [-w, -h * 0.8], [-w * 0.6, -h], [w * 0.7, -h * 0.96], [w, -h * 0.75], [w * 0.9, 0]], col, 1.3 * k);
      }
      // the carving: a ring cross, or lines of a worn name
      c.fillStyle = darken(col, 0.5);
      if (hash(sd, 5) < 0.5) {
        px1(c, -0.25, -h + 3.5 * k, 0.5, 5 * k); px1(c, -2 * k, -h + 5.2 * k, 4 * k, 0.5);
        c.strokeStyle = darken(col, 0.5); c.lineWidth = 0.5;
        c.beginPath(); c.arc(0, -h + 5.4 * k, 1.5 * k, 0, Math.PI * 2); c.stroke();
      } else {
        for (let r = 0; r < 3; r++) px1(c, -3 * k, -h + (5 + r * 2.2) * k, (5 - r * 1.2) * k, 0.5);
      }
      c.fillStyle = lighten(col, 0.4);
      px1(c, -w + 0.5, -h * 0.7, 0.5, 2);
      // a crack from the top
      c.fillStyle = darken(col, 0.55);
      for (let t = 0; t < 5; t++) px1(c, w * 0.3 + Math.sin(t + sd) * 0.5, -h + 1 + t * 1.2, 0.5, 0.5);
      weather(c, 0, 0, w * 2, h, sd);
    });
    ctx.restore();
  };
  if (kind === 0) stoneAt(x, s, "round", seed, lean);
  else if (kind === 1) {
    // a ring cross, the ring standing proud of the arms
    ctx.save(); ctx.translate(x, gy); ctx.rotate(lean * 0.6);
    part(ctx, (c) => {
      const k = s, top = -21 * k;
      const shape = (dy) => {
        c.beginPath();
        c.rect(-2 * k, top + 3 * k + dy, 4 * k, -top - 3 * k);
        c.rect(-6.5 * k, top + 6.5 * k + dy, 13 * k, 3.4 * k);
        c.moveTo(4.8 * k, top + 8.2 * k + dy); c.arc(0, top + 8.2 * k + dy, 4.8 * k, 0, Math.PI * 2);
        c.moveTo(3.2 * k, top + 8.2 * k + dy); c.arc(0, top + 8.2 * k + dy, 3.2 * k, 0, Math.PI * 2, true);
        c.moveTo(-2 * k, top + dy + 3 * k); c.rect(-2 * k, top + dy, 4 * k, 4 * k);
      };
      shape(-1.2 * k); c.fillStyle = lighten(col, 0.42); c.fill("nonzero");
      shape(0); c.fillStyle = lin(c, -6 * k, 0, 6 * k, 0, [[0, lighten(col, 0.26)], [0.5, col], [1, darken(col, 0.42)]]); c.fill("nonzero");
      // the socket stone it stands in
      standing(c, [[-4.5 * k, 0.8], [-4 * k, -2.5 * k], [4 * k, -2.5 * k], [4.5 * k, 0.8]], darken(col, 0.08), 1.6 * k);
      c.fillStyle = darken(col, 0.5);
      px1(c, -0.25, top + 7 * k, 0.5, 2.5 * k);
      weather(c, 0, -2 * k, 8 * k, 18 * k, seed);
    });
    ctx.restore();
  } else if (kind === 2) {
    // broken: the stump still standing, its top face-up in the grass
    part(ctx, (c) => {
      const w = 5 * s;
      standing(c, [[x - w, gy], [x - w, gy - 8 * s], [x - 3 * s, gy - 9.5 * s], [x - 1 * s, gy - 7.2 * s], [x + 1.5 * s, gy - 9.8 * s], [x + 3 * s, gy - 8 * s], [x + w, gy - 8.6 * s], [x + w, gy]], col, 1.2 * s);
      weather(c, x, gy, w * 2, 8 * s, seed, 0.9);
    });
    part(ctx, (c) => {
      poly(c, [[x + 6 * s, gy + 1.5], [x + 15 * s, gy - 1.4 * s], [x + 17 * s, gy + 2 * s], [x + 8 * s, gy + 4.6 * s]]);
      c.fillStyle = lin(c, x + 6 * s, gy - 1, x + 17 * s, gy + 4, [[0, lighten(col, 0.3)], [0.6, lighten(col, 0.12)], [1, col]]); c.fill();
      poly(c, [[x + 8 * s, gy + 4.6 * s], [x + 17 * s, gy + 2 * s], [x + 17 * s, gy + 3.2 * s], [x + 8 * s, gy + 5.8 * s]]);
      c.fillStyle = darken(col, 0.4); c.fill();
      c.fillStyle = darken(col, 0.45);
      for (let r = 0; r < 2; r++) px1(c, x + (9 + r) * s, gy + (1.8 - r * 0.8) * s, 5 * s, 0.5);
      c.fillStyle = MOSS; px1(c, x + 15 * s, gy - 0.4 * s, 1.5, 1);
    });
  } else {
    // a crooked pair and a sunken footstone
    stoneAt(x - 5 * s, s * 0.78, "gable", seed + 1, lean - 0.08);
    stoneAt(x + 5 * s, s * 0.64, "round", seed + 2, lean + 0.14);
    part(ctx, (c) => standing(c, [[x - 1.5 * s, gy + 3.5], [x - 1.5 * s, gy + 1], [x + 2 * s, gy + 0.8], [x + 2 * s, gy + 3.5]], darken(col, 0.05), 0.8));
  }
};

// A cairn of flat fen stones, each its own lit slab, moss in the joints,
// a skull or a standing slab on top.
const fenCairn = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  shadow(ctx, x + 5 * s, gy, 12 * s, 3.4 * s, 0.28);
  const tiers = [[0, 9.5, 3.4], [-0.6, 8, 3.1], [0.9, 6.4, 2.9], [-0.4, 5, 2.6], [0.4, 3.6, 2.2]];
  let yy = gy - 2.6 * s;
  tiers.forEach(([dx, wr, hr], i) => {
    const cx = x + dx * s + (hash(seed, i) - 0.5) * 1.2 * s;
    const col = mix(STONE, i % 2 ? "#9a9484" : "#7e8478", 0.4);
    part(ctx, (c) => {
      blobPath(c, cx, yy, wr * s, hr * s, seed + i * 7, 0.14, 10);
      c.fillStyle = darken(col, 0.4); c.fill();
      c.save(); blobPath(c, cx, yy, wr * s, hr * s, seed + i * 7, 0.14, 10); c.clip();
      blobPath(c, cx - 0.6 * s, yy - 1.1 * s, wr * s * 0.96, hr * s * 0.72, seed + i * 7 + 1, 0.14, 10);
      c.fillStyle = col; c.fill();
      blobPath(c, cx - 1.6 * s, yy - 1.6 * s, wr * s * 0.6, hr * s * 0.4, seed + i * 7 + 2, 0.2, 8);
      c.fillStyle = lighten(col, 0.3); c.fill();
      c.restore();
      if (i < 2) { c.fillStyle = MOSS; px1(c, cx - wr * s * 0.6, yy + hr * s * 0.4, 2, 0.5); px1(c, cx + wr * 0.3 * s, yy + hr * 0.5 * s, 1.5, 0.5); }
      c.fillStyle = LICHEN; px1(c, cx - wr * 0.3 * s, yy - hr * 0.5 * s, 1, 0.5);
    });
    yy -= hr * s * 1.25;
  });
  if (v % 2) part(ctx, (c) => skull(c, x + 0.4 * s, yy - 0.6 * s, 2.6 * s));
  else part(ctx, (c) => standing(c, [[x - 1.8 * s, yy + 1.5 * s], [x - 2 * s, yy - 5 * s], [x - 0.4 * s, yy - 7 * s], [x + 1.8 * s, yy - 5.5 * s], [x + 2 * s, yy + 1.5 * s]], STONE, 1));
};

// A drowned soldier's bones: a ribcage half-sunk in the turf, a skull, long
// bones, and a rusted helm or a sword standing where it fell.
const fenBones = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 7;
  ctx.fillStyle = rgba(PEAT, 0.55);
  blobPath(ctx, x + 1, gy + 1, 12 * s, 4 * s, seed, 0.2, 10); ctx.fill();
  const flip = v % 2 ? -1 : 1;
  part(ctx, (c) => {
    // ribs: arcs rising from a buried spine, pairs curving toward each other
    c.lineCap = "round";
    c.strokeStyle = darken(BONE, 0.3); c.lineWidth = 1.2 * s;
    c.beginPath(); c.moveTo(x + flip * -6 * s, gy + 0.5); c.lineTo(x + flip * 5 * s, gy + 0.2); c.stroke();
    for (let i = 0; i < 4; i++) {
      const bx = x + flip * (-4.5 + i * 3) * s, h = (6.5 - Math.abs(i - 1.2) * 1.1) * s;
      for (const [sd, lt] of [[1, false], [-1, true]]) {
        c.strokeStyle = lt ? BONE : darken(BONE, 0.22); c.lineWidth = (lt ? 1 : 1.1) * s;
        c.beginPath(); c.moveTo(bx, gy + 0.4); c.quadraticCurveTo(bx + sd * 3.4 * s, gy - h * 0.55, bx + sd * 1.2 * s, gy - h); c.stroke();
      }
    }
    longBone(c, x + flip * -7 * s, gy + 1.2, x + flip * 5 * s, gy + 1.8, 1.3 * s);
  });
  part(ctx, (c) => longBone(c, x + flip * 2 * s, gy + 4 * s, x + flip * 10 * s, gy + 2.5 * s, 1.4 * s));
  if (v === 1 || v === 2) {
    // a rusted helm, dented, tipped on its side
    part(ctx, (c) => {
      const hx = x + flip * 8 * s, hy = gy - 1.2 * s;
      ball(c, hx, hy, 3.6 * s, 3 * s, "#6a5a4c", { hi: 0.35, lo: 0.5 });
      c.fillStyle = "#8a5a36"; px1(c, hx - 1.5 * s, hy - 1.4 * s, 1.5, 0.5); px1(c, hx + 0.5 * s, hy + 0.2, 1, 0.5);
      c.fillStyle = "#2a2226"; roundRect(c, hx - 2.2 * s, hy - 0.2, 4.4 * s, 1 * s, 0.4); c.fill();
    });
  } else if (v === 3) {
    // a sword standing where it fell, rust eating the blade
    part(ctx, (c) => {
      const sx = x + flip * 9 * s;
      poly(c, [[sx - 0.9 * s, gy + 1], [sx - 0.8 * s, gy - 11 * s], [sx, gy - 12.2 * s], [sx + 0.8 * s, gy - 11 * s], [sx + 0.9 * s, gy + 1]]);
      litFill(c, sx - 1 * s, sx + 1 * s, "#8a8a88", 0.3, 0.45);
      c.fillStyle = "#8a5a36"; px1(c, sx - 0.5, gy - 5 * s, 1, 1.5); px1(c, sx, gy - 8 * s, 0.5, 1);
      roundRect(c, sx - 3.2 * s, gy - 13.6 * s, 6.4 * s, 1.3 * s, 0.5); litFill(c, sx - 3 * s, sx + 3 * s, BRONZE);
      roundRect(c, sx - 0.7 * s, gy - 17 * s, 1.4 * s, 3.6 * s, 0.5); litFill(c, sx - 0.7 * s, sx + 0.7 * s, "#5a4030");
      ball(c, sx, gy - 17.4 * s, 1.1 * s, 1 * s, BRONZE, { hi: 0.4, lo: 0.4 });
    });
  }
  part(ctx, (c) => skull(c, x + flip * -9.5 * s, gy - 1.4 * s, 3.1 * s));
  sedge(ctx, x + flip * 11 * s, gy + 2, 0.7, seed, 4);
};

// ---- the old kingdom ------------------------------------------------

// A king of the drowned court, sunk to the chest in a peat pool and tilted
// where the fen let him down; his sword held point-down before him and his
// crown gone green. The other variant: his fallen head, cheek to the mud.
const fenStatue = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const col = mix(STONE, "#a09c8c", 0.45);
  // the pool he stands in
  shadow(ctx, x + 6 * s, gy + 1, 16 * s, 4 * s, 0.28);
  ctx.fillStyle = mix(PEAT, MOSS, 0.3);
  blobPath(ctx, x, gy, 15 * s, 5.2 * s, seed, 0.12, 12); ctx.fill();
  ctx.fillStyle = BOGW;
  blobPath(ctx, x + 0.5, gy, 13 * s, 4.2 * s, seed + 1, 0.12, 12); ctx.fill();
  ctx.fillStyle = rgba(BOGW_LT, 0.9); px1(ctx, x - 10 * s, gy - 1.5, 5, 0.5); px1(ctx, x + 6 * s, gy + 2, 3, 0.5);
  if (v % 2 === 0) {
    ctx.save(); ctx.translate(x, gy); ctx.rotate(((hash(seed, 1) - 0.5) * 0.2) + (v === 2 ? -0.14 : 0.1));
    // the torso rising out of the water, a cloak over the shoulders
    part(ctx, (c) => {
      poly(c, [[-8.4 * s, 0], [-9 * s, -8 * s], [-7.6 * s, -12 * s], [-3 * s, -13.6 * s], [3 * s, -13.6 * s], [7.6 * s, -12 * s], [9 * s, -8 * s], [8.4 * s, 0]]);
      litFill(c, -9 * s, 9 * s, col);
      c.fillStyle = darken(col, 0.35);
      for (const fx of [-6.5, -4.5, 5, 7]) px1(c, fx * s, -7 * s, 0.5, 7 * s);
      c.fillStyle = lighten(col, 0.3); px1(c, -8 * s, -11.5 * s, 3 * s, 0.5);
    });
    // the sword, point-down into the water, and the hands on its pommel
    part(ctx, (c) => {
      poly(c, [[-0.9 * s, -7 * s], [0.9 * s, -7 * s], [0.7 * s, 0], [-0.7 * s, 0]]);
      litFill(c, -1 * s, 1 * s, lighten(col, 0.12));
      roundRect(c, -3.8 * s, -8.2 * s, 7.6 * s, 1.5 * s, 0.6); litFill(c, -3.8 * s, 3.8 * s, col);
    });
    for (const sd of [-1, 1]) part(ctx, (c) => {
      limb(c, sd * 6.8 * s, -11.5 * s, sd * 1.4 * s, -9.4 * s, 3 * s, 2.4 * s, col, sd * 0.8 * s);
      ball(c, sd * 1.1 * s, -9.6 * s, 1.6 * s, 1.4 * s, lighten(col, 0.08), { hi: 0.4, lo: 0.4 });
    });
    // head, beard and crown
    part(ctx, (c) => {
      ball(c, 0, -17.2 * s, 4 * s, 4.3 * s, col, { hi: 0.4, lo: 0.5 });
      // the beard, square-cut over the chest
      poly(c, [[-3 * s, -16 * s], [3 * s, -16 * s], [2.6 * s, -12.6 * s], [-2.6 * s, -12.6 * s]]);
      litFill(c, -3 * s, 3 * s, darken(col, 0.04));
      c.fillStyle = darken(col, 0.3);
      for (const bx of [-1.6, 0, 1.6]) px1(c, bx * s, -15 * s, 0.5, 2 * s);
      // brow, eyes, nose, a stern mouth
      c.fillStyle = darken(col, 0.55);
      px1(c, -2.6 * s, -18.6 * s, 2 * s, 0.5); px1(c, 0.8 * s, -18.6 * s, 2 * s, 0.5);
      px1(c, -2 * s, -18 * s, 1, 1); px1(c, 1.2 * s, -18 * s, 1, 1);
      px1(c, -0.4 * s, -16.9 * s, 1, 0.5);
      c.fillStyle = darken(col, 0.3); px1(c, 0.2 * s, -18 * s, 0.5, 1.5);
      c.fillStyle = lighten(col, 0.35); px1(c, -3.2 * s, -19 * s, 0.5, 2); px1(c, -0.4 * s, -18.2 * s, 0.5, 1);
    });
    part(ctx, (c) => {
      const cy = -21 * s;
      poly(c, [[-3.9 * s, cy + 1.6 * s], [-4 * s, cy - 1.8 * s], [-2.6 * s, cy - 0.3 * s], [-1.3 * s, cy - 2.6 * s], [0, cy - 0.5 * s], [1.3 * s, cy - 2.6 * s], [2.6 * s, cy - 0.3 * s], [4 * s, cy - 1.8 * s], [3.9 * s, cy + 1.6 * s]]);
      litFill(c, -4 * s, 4 * s, VERDI, 0.4, 0.4);
      c.fillStyle = "#a8d8c0"; px1(c, -3 * s, cy - 0.3, 1, 0.5);
      c.fillStyle = BRONZE; px1(c, -0.5, cy + 0.4, 1, 0.5);
    });
    // verdigris tears and moss run down from the crown
    ctx.fillStyle = rgba(VERDI, 0.8);
    px1(ctx, -2.6 * s, -18 * s, 0.5, 5 * s); px1(ctx, 2.8 * s, -17 * s, 0.5, 4 * s); px1(ctx, 3.4 * s, -13 * s, 0.5, 5 * s);
    ctx.fillStyle = MOSS;
    for (let k = 0; k < 5; k++) px1(ctx, (-7 + k * 3.2) * s, -2 * s - hash(seed, k) * 4 * s, 1, 1 + hash(seed, k + 9) * 3);
    ctx.restore();
    // weed caught round him at the waterline
    for (let k = 0; k < 4; k++) blade(ctx, x + (-8 + k * 5) * s, gy - 0.5, x + (-8 + k * 5) * s + 1, gy - 5 * s, 0.7 * s, WEED, "#7a8a5a", 0.4);
  } else {
    // the fallen head, crown slipping off, one eye above the water
    part(ctx, (c) => {
      blobPath(c, x, gy - 7 * s, 11 * s, 9 * s, seed, 0.06, 12);
      c.fillStyle = rad(c, x - 4 * s, gy - 12 * s, 1, x, gy - 7 * s, 12 * s, [[0, lighten(col, 0.3)], [0.55, col], [1, darken(col, 0.42)]]);
      c.fill();
      // the face, turned toward us and tipped
      c.fillStyle = darken(col, 0.45);
      poly(c, [[x - 6 * s, gy - 9.5 * s], [x - 1 * s, gy - 11 * s], [x - 1 * s, gy - 10.4 * s], [x - 6 * s, gy - 9 * s]]); c.fill();
      poly(c, [[x + 1.5 * s, gy - 11.2 * s], [x + 6 * s, gy - 10.6 * s], [x + 6 * s, gy - 10 * s], [x + 1.5 * s, gy - 10.6 * s]]); c.fill();
      px1(c, x - 4.5 * s, gy - 8.6 * s, 2.5 * s, 0.5); px1(c, x + 2.5 * s, gy - 9 * s, 2.5 * s, 0.5);
      poly(c, [[x - 0.4 * s, gy - 9.5 * s], [x + 1.4 * s, gy - 5 * s], [x - 1.2 * s, gy - 4.6 * s]]);
      c.fillStyle = darken(col, 0.25); c.fill();
      c.fillStyle = darken(col, 0.5); px1(c, x - 2.5 * s, gy - 2.6 * s, 5 * s, 0.5);
      c.fillStyle = lighten(col, 0.35); px1(c, x - 1.6 * s, gy - 8 * s, 1, 1.5);
      c.fillStyle = MOSS;
      for (let k = 0; k < 6; k++) px1(c, x - 8 * s + k * 2.6 * s, gy - 15 * s + Math.abs(k - 2.5) * 0.8 * s, 1.5, 1);
    });
    part(ctx, (c) => {
      const cx = x + 7 * s, cy = gy - 14 * s;
      c.save(); c.translate(cx, cy); c.rotate(0.55);
      poly(c, [[-5 * s, 2 * s], [-5.2 * s, -2 * s], [-3.4 * s, -0.4 * s], [-1.7 * s, -3 * s], [0, -0.6 * s], [1.7 * s, -3 * s], [3.4 * s, -0.4 * s], [5.2 * s, -2 * s], [5 * s, 2 * s]]);
      litFill(c, -5 * s, 5 * s, VERDI, 0.4, 0.4);
      c.fillStyle = "#a8d8c0"; px1(c, -3.5 * s, 0, 1, 0.5);
      c.restore();
    });
    for (let k = 0; k < 3; k++) blade(ctx, x - 11 * s + k * 2, gy + 0.5, x - 12 * s + k * 2.5, gy - 7 * s, 0.8 * s, "#5c6a44", "#a09a62", 0.4);
  }
};

// ---- lights: baked bodies, live flames --------------------------------

const BODIES = new Map();
// a live piece's still body, baked once per (type, variant, size)
const body = (key, bw, bh, ox, oy, paint) => {
  let b = BODIES.get(key);
  if (!b) {
    b = { cv: bakeSprite(bw, bh, (c) => paint(c, ox, oy)), bw, bh, ox, oy };
    // tufts of sedge round the foot, after the ink
    BODIES.set(key, b);
  }
  return b;
};
const stampBody = (ctx, b, x, y) => ctx.drawImage(b.cv, x - b.ox, y - b.oy, b.bw, b.bh);

// a witch-fire flame: a teardrop, white-hot at the heart, flickering
const witchFlame = (ctx, x, y, r, time, ph, a = 1) => {
  const f = 0.75 + 0.25 * Math.sin(time * 9 + ph) + 0.1 * Math.sin(time * 23 + ph * 2);
  stepGlow(ctx, x, y - r * 0.5, r * 5.5, 0.4 * a * f);
  const h = r * 2.6 * f, lean = Math.sin(time * 3.1 + ph) * r * 0.35;
  ctx.fillStyle = rgba("#3aa888", 0.85 * a);
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x - r, y - h * 0.5, x + lean, y - h); ctx.quadraticCurveTo(x + r, y - h * 0.5, x + r, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba(TEAL, a);
  ctx.beginPath(); ctx.moveTo(x - r * 0.6, y); ctx.quadraticCurveTo(x - r * 0.6, y - h * 0.4, x + lean * 0.8, y - h * 0.75); ctx.quadraticCurveTo(x + r * 0.6, y - h * 0.4, x + r * 0.6, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba("#eafff4", a);
  ctx.fillRect(ap(x - 0.5), ap(y - h * 0.35), 1, 1);
};

// Corpse-candles. v even: an iron lantern hung from a crooked stake; v odd:
// a skull on a flat stone, three tallow candles guttering on it.
const candleBody = (c, ox, oy, v, s) => {
  const x = ox, gy = oy;
  shadow(c, x + 4 * s, gy, 8 * s, 2.4 * s, 0.28);
  if (v % 2 === 0) {
    const wood = "#4d4238";
    part(c, (cc) => {
      limb(cc, x, gy + 0.5, x + 0.8 * s, gy - 24 * s, 2.4 * s, 1.8 * s, wood, 0.8 * s, { hi: 0.4 });
      limb(cc, x + 0.6 * s, gy - 22 * s, x + 8 * s, gy - 24.5 * s, 1.4 * s, 1 * s, wood, -0.6 * s, { hi: 0.4 });
      cc.fillStyle = darken(wood, 0.45); px1(cc, x + 0.8 * s, gy - 16 * s, 0.5, 8);
    });
    // the chain and the cage
    c.fillStyle = "#2e2a30";
    for (let k = 0; k < 3; k++) px1(c, x + 7.5 * s, gy - 24 * s + k * 1.1, 0.5, 0.6);
    part(c, (cc) => {
      const lx = x + 7.7 * s, ly = gy - 17.5 * s;
      cc.fillStyle = rgba("#1a2420", 1); roundRect(cc, lx - 2.2 * s, ly - 3.2 * s, 4.4 * s, 5.6 * s, 0.8); cc.fill();
      cc.fillStyle = "#3a3438";
      poly(cc, [[lx - 2.8 * s, ly - 3 * s], [lx, ly - 5 * s], [lx + 2.8 * s, ly - 3 * s]]); cc.fill();
      cc.fillRect(lx - 2.6 * s, ly + 2.2 * s, 5.2 * s, 1);
      cc.fillStyle = "#4a4448";
      px1(cc, lx - 2.2 * s, ly - 3 * s, 0.5, 5.4 * s); px1(cc, lx + 1.8 * s, ly - 3 * s, 0.5, 5.4 * s); px1(cc, lx - 0.25, ly - 3 * s, 0.5, 5.4 * s);
      cc.fillStyle = "#6a5a4c"; px1(cc, lx - 2.6 * s, ly - 3.2 * s, 1, 0.5);
    });
    // a skull nailed to the stake, sedge at its foot
    part(c, (cc) => skull(cc, x + 0.6 * s, gy - 14 * s, 1.9 * s));
    for (let k = 0; k < 2; k++) sedge(c, x + (k ? 3 : -3) * s, gy + 0.5, 0.65, 11 + k * 5, 4);
  } else {
    part(c, (cc) => {
      blobPath(cc, x, gy - 1.2 * s, 9 * s, 3 * s, 7, 0.12, 10);
      cc.fillStyle = darken(STONE, 0.35); cc.fill();
      blobPath(cc, x - 0.4, gy - 2.2 * s, 8.4 * s, 2.4 * s, 8, 0.12, 10);
      cc.fillStyle = lin(cc, x - 8 * s, 0, x + 8 * s, 0, [[0, lighten(STONE, 0.3)], [0.6, STONE], [1, darken(STONE, 0.2)]]); cc.fill();
    });
    // the candles, drips running down, then the skull between them
    for (const [cx, hh] of [[-5.2, 6], [5, 8.5], [2.6, 4.5]]) {
      part(c, (cc) => {
        roundRect(cc, x + cx * s - 1 * s, gy - 2.4 * s - hh * s, 2 * s, hh * s, 0.5);
        litFill(cc, x + cx * s - 1 * s, x + cx * s + 1 * s, "#d8ceb0", 0.3, 0.4);
        cc.fillStyle = "#efe6cc"; px1(cc, x + cx * s - 1 * s, gy - 2.4 * s - hh * s + 1.5, 0.5, 2);
        cc.fillStyle = "#b8ae90"; px1(cc, x + cx * s + 0.5 * s, gy - 2.4 * s - 1.5, 0.5, 1.5);
      });
    }
    part(c, (cc) => skull(cc, x - 0.8 * s, gy - 5.2 * s, 2.9 * s));
    // wax pooled on the stone
    c.fillStyle = "#cfc4a4"; px1(c, x + 3 * s, gy - 2.6 * s, 3, 0.5); px1(c, x - 6 * s, gy - 2.4 * s, 2.5, 0.5);
  }
};
const CANDLE_FLAMES = [[[7.7, -18]], [[-5.2, -8.4], [5, -10.9], [2.6, -6.9]]];
const fenCandle = (ctx, x, y, s, o) => {
  const v = (o.v || 0) % 2, gy = y + 8, t = o.time || 0;
  const key = `candle|${v}|${s}`;
  const b = body(key, 30 * s + 8, 34 * s + 12, 12 * s + 4, 30 * s + 6, (c, ox, oy) => candleBody(c, ox, oy, v, s));
  stampBody(ctx, b, x, gy);
  // the light on the ground beneath
  soft(ctx, x + (v ? 0 : 7 * s), gy + 1, 11 * s, 3.4 * s, [[0, rgba(TEAL, 0.14)], [1, rgba(TEAL, 0)]]);
  CANDLE_FLAMES[v].forEach(([fx, fy], i) => witchFlame(ctx, x + fx * s, gy + fy * s, v ? 0.9 * s : 1.2 * s, t, x * 0.3 + i * 2.1));
};

// A broken wayside shrine of the old kingdom: a stepped plinth, two
// pillars, a pediment snapped off on one side (the piece lying beside it)
// and in its dark niche a small bronze idol with a votive of witch-fire.
const shrineBody = (c, ox, oy, s) => {
  const x = ox, gy = oy, col = mix(STONE, "#9c968a", 0.4);
  shadow(c, x + 6 * s, gy, 15 * s, 3.6 * s, 0.3);
  // the fallen piece of pediment, in the grass to the right
  part(c, (cc) => standing(cc, [[x + 11 * s, gy + 2], [x + 12 * s, gy - 2.5 * s], [x + 18 * s, gy - 1 * s], [x + 18.5 * s, gy + 2]], col, 1.6 * s));
  part(c, (cc) => {
    // steps
    standing(cc, [[x - 11 * s, gy], [x - 11 * s, gy - 2.4 * s], [x + 11 * s, gy - 2.4 * s], [x + 11 * s, gy]], darken(col, 0.06), 2.4 * s);
    standing(cc, [[x - 9 * s, gy - 2.6 * s], [x - 9 * s, gy - 4.8 * s], [x + 9 * s, gy - 4.8 * s], [x + 9 * s, gy - 2.6 * s]], col, 1.6 * s);
  });
  // the niche's dark, then the pillars either side of it
  c.fillStyle = "#16141a"; c.fillRect(x - 5.5 * s, gy - 18 * s, 11 * s, 13.4 * s);
  c.fillStyle = "#22202a"; c.fillRect(x - 5.5 * s, gy - 18 * s, 11 * s, 2);
  for (const px of [-8, 5]) part(c, (cc) => {
    roundRect(cc, x + px * s, gy - 19 * s, 3 * s, 14.4 * s, 0.6);
    litFill(cc, x + px * s, x + (px + 3) * s, col, 0.3, 0.45);
    cc.fillStyle = darken(col, 0.4); px1(cc, x + (px + 2) * s, gy - 17 * s, 0.5, 11 * s);
    cc.fillStyle = lighten(col, 0.3); cc.fillRect(x + (px - 0.4) * s, gy - 19.6 * s, 3.8 * s, 1.2 * s);
  });
  // the pediment: whole on the left, snapped away on the right
  part(c, (cc) => {
    poly(cc, [[x - 10 * s, gy - 18.6 * s], [x - 10 * s, gy - 20.6 * s], [x - 0.5 * s, gy - 27 * s], [x + 2.4 * s, gy - 25 * s], [x + 1.2 * s, gy - 23.4 * s], [x + 4 * s, gy - 22.4 * s], [x + 3.4 * s, gy - 20.6 * s], [x + 7.5 * s, gy - 20.4 * s], [x + 7.5 * s, gy - 18.6 * s]]);
    litFill(cc, x - 10 * s, x + 7.5 * s, col, 0.3, 0.4);
    cc.fillStyle = lighten(col, 0.4);
    poly(cc, [[x - 10 * s, gy - 20.6 * s], [x - 0.5 * s, gy - 27 * s], [x - 0.5 * s, gy - 26 * s], [x - 9 * s, gy - 20.2 * s]]); cc.fill();
    cc.fillStyle = darken(col, 0.45);
    px1(cc, x - 8 * s, gy - 19.4 * s, 15 * s, 0.5);
    ball(cc, x - 3 * s, gy - 21.8 * s, 1.1 * s, 1.1 * s, darken(col, 0.35), { hi: 0, lo: 0.2 });
    cc.fillStyle = MOSS; px1(cc, x - 9 * s, gy - 20.4 * s, 2, 1); px1(cc, x - 5 * s, gy - 23.4 * s, 1.5, 0.5);
  });
  // the idol: a small hooded figure in tarnished bronze
  part(c, (cc) => {
    poly(cc, [[x - 2.4 * s, gy - 5.4 * s], [x - 1.8 * s, gy - 11 * s], [x, gy - 13.6 * s], [x + 1.8 * s, gy - 11 * s], [x + 2.4 * s, gy - 5.4 * s]]);
    litFill(cc, x - 2.4 * s, x + 2.4 * s, BRONZE, 0.35, 0.5);
    cc.fillStyle = VERDI; px1(cc, x - 1.4 * s, gy - 10 * s, 1, 3); px1(cc, x + 0.6 * s, gy - 8 * s, 0.5, 2.5);
    cc.fillStyle = "#1a1418"; px1(cc, x - 0.8 * s, gy - 11.4 * s, 1.6 * s, 1);
  });
  // weed and moss at the foot, a candle stub on the step
  for (let k = 0; k < 3; k++) sedge(c, x + (-12 + k * 11) * s, gy + 1, 0.7, 31 + k, 4);
  part(c, (cc) => { roundRect(cc, x + 6 * s, gy - 7.8 * s, 1.6 * s, 3 * s, 0.4); litFill(cc, x + 6 * s, x + 7.6 * s, "#d8ceb0"); });
};
const fenShrine = (ctx, x, y, s, o) => {
  const gy = y + 8, t = o.time || 0;
  const b = body(`shrine|${s}`, 44 * s + 8, 36 * s + 12, 16 * s + 4, 32 * s + 6, (c, ox, oy) => shrineBody(c, ox, oy, s));
  stampBody(ctx, b, x, gy);
  // the idol's witch-light pooling in the niche, and the stub's flame
  glow(ctx, x, gy - 9 * s, 7 * s, TEAL, 0.14 + 0.06 * Math.sin(t * 1.7 + x));
  witchFlame(ctx, x + 6.8 * s, gy - 7.8 * s, 0.8 * s, t, x * 0.2);
};

// The court's bell-stones: a bronze bell gone green, hung under a lintel
// on two leaning stones (v even) or from an iron arm on a single menhir.
// It stirs by itself, and the runes cut in the stones answer it.
const bellBody = (c, ox, oy, v, s) => {
  const x = ox, gy = oy, col = mix(STONE, "#7c7e7a", 0.5);
  shadow(c, x + 6 * s, gy, 14 * s, 3.4 * s, 0.3);
  if (v % 2 === 0) {
    for (const [sx, ln] of [[-8.5, 0.06], [8.5, -0.06]]) part(c, (cc) => {
      cc.save(); cc.translate(x + sx * s, gy); cc.rotate(ln);
      standing(cc, [[-3.2 * s, 0.5], [-3.4 * s, -18 * s], [-2 * s, -21 * s], [2.2 * s, -21 * s], [3.4 * s, -18.4 * s], [3.2 * s, 0.5]], col, 1.4 * s);
      cc.fillStyle = darken(col, 0.5);
      for (let k = 0; k < 3; k++) { px1(cc, -1 * s, -15 * s + k * 4 * s, 2 * s, 0.5); px1(cc, -1 * s, -15 * s + k * 4 * s, 0.5, 2 * s); }
      weather(cc, 0, 0, 6 * s, 20 * s, 41 + sx, 0.8);
      cc.restore();
    });
    part(c, (cc) => standing(cc, [[x - 13 * s, gy - 20 * s], [x - 12.5 * s, gy - 24.5 * s], [x + 12.5 * s, gy - 25 * s], [x + 13 * s, gy - 20.4 * s]], lighten(col, 0.04), 2 * s));
    c.fillStyle = MOSS; px1(c, x - 11 * s, gy - 25.6 * s, 3, 1); px1(c, x + 6 * s, gy - 26 * s, 2, 0.5);
  } else {
    part(c, (cc) => {
      standing(cc, [[x - 5 * s, 0.5 + gy], [x - 5.6 * s, gy - 20 * s], [x - 3 * s, gy - 27 * s], [x + 1.6 * s, gy - 28 * s], [x + 4.6 * s, gy - 22 * s], [x + 5 * s, gy + 0.5]], col, 1.6 * s);
      cc.fillStyle = darken(col, 0.5);
      // a spiral cut in its face
      cc.strokeStyle = darken(col, 0.5); cc.lineWidth = 0.5;
      cc.beginPath();
      for (let a = 0; a < 12; a += 0.4) { const r = 0.3 * a * s; const px = x - 0.5 * s + Math.cos(a) * r, py = gy - 14 * s + Math.sin(a) * r * 0.9; a ? cc.lineTo(px, py) : cc.moveTo(px, py); }
      cc.stroke();
      weather(cc, x, gy, 10 * s, 26 * s, 77, 0.9);
    });
    // the iron arm the bell hangs from
    part(c, (cc) => {
      cc.fillStyle = "#3a3438";
      cc.fillRect(x + 3.6 * s, gy - 21 * s, 8.4 * s, 1.2 * s);
      cc.fillRect(x + 3.6 * s, gy - 21 * s, 1.2 * s, 5 * s);
      cc.fillStyle = "#6a4a36"; px1(cc, x + 7 * s, gy - 21 * s, 1, 0.5);
    });
  }
  for (let k = 0; k < 3; k++) sedge(c, x + (-10 + k * 9) * s, gy + 1, 0.7, 51 + k, 4);
};
const BELL = { cv: null };
const bellSprite = () => {
  if (BELL.cv) return BELL.cv;
  // hung from (6, 1) in a 12 x 12 box
  BELL.cv = bakeSprite(12, 13, (c) => {
    c.fillStyle = "#2e2a30"; c.fillRect(5.5, 0, 1, 2);
    part(c, (cc) => {
      cc.beginPath();
      cc.moveTo(3.4, 3.4); cc.quadraticCurveTo(6, 0.6, 8.6, 3.4);
      cc.quadraticCurveTo(9, 7, 10.4, 9.4); cc.lineTo(1.6, 9.4);
      cc.quadraticCurveTo(3, 7, 3.4, 3.4); cc.closePath();
      cc.fillStyle = lin(cc, 1.6, 0, 10.4, 0, [[0, "#a8d8c0"], [0.3, VERDI], [0.7, "#3e6a5a"], [1, "#2a4a40"]]); cc.fill();
      cc.fillStyle = BRONZE; cc.fillRect(1.6, 8.6, 8.8, 1);
      cc.fillStyle = "#b8a060"; cc.fillRect(2, 8.6, 2.5, 0.5);
    });
    c.fillStyle = "#1a1418"; c.fillRect(5, 9.6, 2, 1);
    ball(c, 6, 10.6, 0.9, 0.9, "#4a4040", { hi: 0.3, lo: 0.3 });
  });
  return BELL.cv;
};
const bellStone = (ctx, x, y, s, o) => {
  const v = (o.v || 0) % 2, gy = y + 8, t = o.time || 0;
  const b = body(`bell|${v}|${s}`, 40 * s + 8, 38 * s + 12, 18 * s + 4, 34 * s + 6, (c, ox, oy) => bellBody(c, ox, oy, v, s));
  stampBody(ctx, b, x, gy);
  // the bell stirs by itself: long quiet, then a slow swing
  const hx = v ? x + 11.4 * s : x, hy = v ? gy - 20 * s : gy - 20.6 * s;
  const ph = x * 0.37 + y * 0.11;
  const swing = Math.sin(t * 2.2 + ph) * 0.18 * Math.max(0, Math.sin(t * 0.35 + ph));
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(swing); ctx.scale(s, s);
  ctx.drawImage(bellSprite(), -6, -0.5, 12, 13);
  ctx.restore();
  // when it swings, the runes answer it
  const lit = Math.max(0, Math.sin(t * 0.35 + ph));
  if (lit > 0.05) {
    ctx.fillStyle = rgba(TEAL, 0.25 + lit * 0.65);
    if (v) { glow(ctx, x - 0.5 * s, gy - 14 * s, 5 * s, TEAL, 0.25 * lit); px1(ctx, x - 0.8 * s, gy - 14.2 * s, 1, 1); }
    else for (const sx of [-8.5, 8.5]) for (let k = 0; k < 3; k++) px1(ctx, x + sx * s - 0.25, gy - 15 * s + k * 4 * s, 1, 1);
    glow(ctx, hx, hy + 8 * s, 9 * s, TEAL, 0.12 * lit);
  }
};

// A run of lychyard fence. v 0/1: wrought-iron pales, spear-headed and
// rusting, between two stone posts (one with a skull on it); v 2/3: split
// wooden pales, one fallen out of line.
const lichFence = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  shadow(ctx, x + 4 * s, gy, 17 * s, 2.4 * s, 0.26);
  const hw = 13 * s;
  if (v < 2) {
    const iron = "#3c3842";
    // the pales, the rails, then the posts over their ends
    part(ctx, (c) => {
      c.fillStyle = iron;
      c.fillRect(x - hw, gy - 11 * s, hw * 2, 0.5);
      c.fillRect(x - hw, gy - 3.5 * s, hw * 2, 0.5);
      const n = 5;
      for (let i = 0; i < n; i++) {
        const px = x - hw + 4 * s + i * ((hw * 2 - 8 * s) / (n - 1));
        const bent = i === 3 && v === 1 ? 0.25 : 0;
        c.save(); c.translate(px, gy); c.rotate(bent);
        c.fillStyle = lin(c, -0.6, 0, 0.6, 0, [[0, "#6a6670"], [0.5, iron], [1, "#24222a"]]);
        c.fillRect(-0.5, -14 * s, 1, 14 * s);
        poly(c, [[-1.1, -14 * s], [0, -16.4 * s], [1.1, -14 * s]]); c.fill();
        c.restore();
        c.fillStyle = "#7a4a30"; if (hash(seed, i) < 0.5) px1(c, px - 0.5, gy - 7 * s + hash(seed, i + 9) * 4, 1, 1);
      }
    });
    for (const [sx, top] of [[-hw, true], [hw, false]]) part(ctx, (c) => {
      standing(c, [[x + sx - 2.6 * s, gy + 0.5], [x + sx - 2.6 * s, gy - 13 * s], [x + sx + 2.6 * s, gy - 13 * s], [x + sx + 2.6 * s, gy + 0.5]], STONE, 1.4 * s);
      standing(c, [[x + sx - 3.2 * s, gy - 12.6 * s], [x + sx - 3.2 * s, gy - 14.4 * s], [x + sx + 3.2 * s, gy - 14.4 * s], [x + sx + 3.2 * s, gy - 12.6 * s]], lighten(STONE, 0.05), 1.6 * s);
      weather(c, x + sx, gy, 5 * s, 12 * s, seed + sx, 0.7);
      if (top) skull(c, x + sx, gy - 17.4 * s, 2.3 * s);
      else ball(c, x + sx, gy - 16.8 * s, 2.2 * s, 2 * s, STONE, { hi: 0.4, lo: 0.45 });
    });
  } else {
    const wood = "#7c7466";
    const n = 6;
    for (let i = 0; i < n; i++) {
      const px = x - hw + i * (hw * 2 / (n - 1));
      const fallen = v === 3 && i === 2;
      const hh = (11 + hash(seed, i) * 3) * s;
      part(ctx, (c) => {
        c.save(); c.translate(px, gy); c.rotate(fallen ? 1.1 : (hash(seed, i + 5) - 0.5) * 0.16);
        poly(c, [[-1.3 * s, 0], [-1.3 * s, -hh + 1.5 * s], [0, -hh], [1.3 * s, -hh + 1.5 * s], [1.3 * s, 0]]);
        litFill(c, -1.3 * s, 1.3 * s, wood, 0.3, 0.45);
        c.fillStyle = darken(wood, 0.45); px1(c, 0.3, -hh + 3, 0.5, hh - 4);
        c.restore();
      });
    }
    part(ctx, (c) => {
      c.save(); c.translate(x, gy - 8 * s); c.rotate(-0.03);
      c.fillStyle = lin(c, 0, -1, 0, 1.4, [[0, lighten(wood, 0.3)], [1, darken(wood, 0.35)]]);
      c.fillRect(-hw - 1, -0.8, hw * 2 + 2, 1.8);
      c.restore();
    });
  }
  for (let k = 0; k < 3; k++) sedge(ctx, x + (-10 + k * 10) * s, gy + 1, 0.65, seed + k, 4);
};

// The drowned throne: a great seat of the old court on a stepped dais,
// half in a peat pool, its high back cracked and weeded, the Hollow King's
// crown left lying on the seat and witch-fire in the eyes cut in its back.
const fenThrone = (ctx, x, y, s, o) => {
  const { seed } = o, gy = y + 8;
  const col = mix(STONE, "#8a8a80", 0.35);
  shadow(ctx, x + 9 * s, gy + 1, 24 * s, 5 * s, 0.32);
  ctx.fillStyle = mix(PEAT, MOSS, 0.3);
  blobPath(ctx, x + 2, gy + 1, 24 * s, 6 * s, seed, 0.1, 14); ctx.fill();
  ctx.fillStyle = BOGW;
  blobPath(ctx, x + 2, gy + 1.5, 22 * s, 4.8 * s, seed + 1, 0.1, 14); ctx.fill();
  ctx.fillStyle = rgba(BOGW_LT, 0.9); px1(ctx, x - 17 * s, gy, 6, 0.5); px1(ctx, x + 12 * s, gy + 3, 4, 0.5);
  // the dais, two steps
  part(ctx, (c) => {
    standing(c, [[x - 17 * s, gy + 1], [x - 17 * s, gy - 3 * s], [x + 17 * s, gy - 3 * s], [x + 17 * s, gy + 1]], darken(col, 0.08), 3 * s);
    standing(c, [[x - 13 * s, gy - 3.4 * s], [x - 13 * s, gy - 6 * s], [x + 13 * s, gy - 6 * s], [x + 13 * s, gy - 3.4 * s]], col, 2.4 * s);
    c.fillStyle = MOSS; px1(c, x - 16 * s, gy - 3.4 * s, 4, 1); px1(c, x + 8 * s, gy - 6.4 * s, 3, 0.5);
  });
  // the high back, pointed, a crack down it and eyes cut through it
  part(ctx, (c) => {
    poly(c, [[x - 9 * s, gy - 12 * s], [x - 9.5 * s, gy - 31 * s], [x - 5 * s, gy - 36 * s], [x, gy - 42 * s], [x + 5 * s, gy - 36 * s], [x + 9.5 * s, gy - 31 * s], [x + 9 * s, gy - 12 * s]]);
    litFill(c, x - 9.5 * s, x + 9.5 * s, col, 0.3, 0.42);
    c.fillStyle = lighten(col, 0.36);
    poly(c, [[x - 9.5 * s, gy - 31 * s], [x - 5 * s, gy - 36 * s], [x, gy - 42 * s], [x, gy - 40.5 * s], [x - 5 * s, gy - 35 * s], [x - 8.6 * s, gy - 30.6 * s]]); c.fill();
    // a carved border and the court's crown cut above the eyes
    c.fillStyle = darken(col, 0.45);
    px1(c, x - 7 * s, gy - 30 * s, 0.5, 17 * s); px1(c, x + 6.5 * s, gy - 30 * s, 0.5, 17 * s);
    poly(c, [[x - 3.2 * s, gy - 30 * s], [x - 3.2 * s, gy - 33 * s], [x - 1.6 * s, gy - 31.4 * s], [x, gy - 34 * s], [x + 1.6 * s, gy - 31.4 * s], [x + 3.2 * s, gy - 33 * s], [x + 3.2 * s, gy - 30 * s]]); c.fill();
    c.fillStyle = "#141216";
    roundRect(c, x - 3.6 * s, gy - 27.5 * s, 2.4 * s, 1.6 * s, 0.6); c.fill();
    roundRect(c, x + 1.2 * s, gy - 27.5 * s, 2.4 * s, 1.6 * s, 0.6); c.fill();
    c.fillStyle = darken(col, 0.55);
    for (let t = 0; t < 8; t++) px1(c, x + 4 * s + Math.sin(t * 1.7) * 0.6, gy - 38 * s + t * 2.4 * s, 0.5, 1.5);
    weather(c, x, gy - 12 * s, 16 * s, 26 * s, seed, 1);
  });
  // the seat and the arms, lions' heads worn to lumps
  part(ctx, (c) => {
    standing(c, [[x - 9 * s, gy - 6 * s], [x - 9 * s, gy - 12.5 * s], [x + 9 * s, gy - 12.5 * s], [x + 9 * s, gy - 6 * s]], lighten(col, 0.05), 4 * s);
  });
  for (const sd of [-1, 1]) part(ctx, (c) => {
    const ax = x + sd * 10.5 * s;
    standing(c, [[ax - 2.4 * s, gy - 6 * s], [ax - 2.4 * s, gy - 16 * s], [ax + 2.4 * s, gy - 16 * s], [ax + 2.4 * s, gy - 6 * s]], col, 3 * s);
    ball(c, ax, gy - 17.6 * s, 2.6 * s, 2.2 * s, col, { hi: 0.4, lo: 0.45 });
  });
  // the crown, left on the seat
  part(ctx, (c) => {
    const cx = x + 1.5 * s, cy = gy - 15 * s;
    poly(c, [[cx - 4 * s, cy + 1.4 * s], [cx - 4.2 * s, cy - 1.6 * s], [cx - 2.6 * s, cy - 0.2 * s], [cx - 1.3 * s, cy - 2.4 * s], [cx, cy - 0.4 * s], [cx + 1.3 * s, cy - 2.4 * s], [cx + 2.6 * s, cy - 0.2 * s], [cx + 4.2 * s, cy - 1.6 * s], [cx + 4 * s, cy + 1.4 * s]]);
    litFill(c, cx - 4 * s, cx + 4 * s, VERDI, 0.45, 0.4);
    c.fillStyle = "#b8e8d0"; px1(c, cx - 3 * s, cy - 0.4, 1, 0.5);
    c.fillStyle = BRONZE; px1(c, cx - 0.5, cy + 0.4, 1, 0.5);
  });
  // weed hanging off the arms and the back
  for (const [wx, wy, wl] of [[-12.5, -16, 7], [11, -16, 9], [-8.5, -31, 8], [8.5, -29, 10]]) blade(ctx, x + wx * s, gy + wy * s, x + (wx + 0.4) * s, gy + (wy + wl) * s, 1 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
  // the eyes: baked with a faint glow; a live throne would cost every frame
  glow(ctx, x - 2.4 * s, gy - 26.7 * s, 3 * s, TEAL, 0.5);
  glow(ctx, x + 2.4 * s, gy - 26.7 * s, 3 * s, TEAL, 0.5);
  ctx.fillStyle = TEAL; px1(ctx, x - 3 * s, gy - 27 * s, 1.5, 1); px1(ctx, x + 1.8 * s, gy - 27 * s, 1.5, 1);
};

// A small barrow of the lesser dead: a low grassed mound, a kerb, and a
// doorway of three slabs sealed with a fourth — the cairnfields' doors.
const fenBarrow = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const turf = mix(REALM.GRASS, "#56664a", 0.55), col = mix(STONE, "#96948a", 0.3);
  const rx = 18 * s, ry = 11 * s, my = gy - 7 * s;
  shadow(ctx, x + 5 * s, gy, rx + 3, 4 * s, 0.3);
  part(ctx, (c) => {
    blobPath(c, x, my, rx, ry, seed, 0.06, 14); c.fillStyle = darken(turf, 0.4); c.fill();
    c.save(); blobPath(c, x, my, rx, ry, seed, 0.06, 14); c.clip();
    blobPath(c, x - rx * 0.08, my - ry * 0.16, rx * 0.9, ry * 0.8, seed + 1, 0.08, 12); c.fillStyle = turf; c.fill();
    blobPath(c, x - rx * 0.3, my - ry * 0.45, rx * 0.5, ry * 0.36, seed + 2, 0.12, 10); c.fillStyle = lighten(turf, 0.2); c.fill();
    for (let i = 0; i < 24; i++) {
      const a = hash(seed, i + 5) * Math.PI * 2, d = Math.sqrt(hash(seed, i + 6)) * 0.9;
      const lit = -Math.cos(a) * d * 0.6 - Math.sin(a) * d * 0.8;
      c.fillStyle = lit > 0.2 ? lighten(turf, 0.32) : lit > -0.3 ? darken(turf, 0.2) : darken(turf, 0.45);
      c.fillRect(ap(x + Math.cos(a) * rx * d), ap(my + Math.sin(a) * ry * d), 0.5, 1.5);
    }
    c.restore();
  });
  // the door: sealed (v even) or broken open (v odd)
  part(ctx, (c) => {
    c.fillStyle = "#0e1010"; c.fillRect(x - 4 * s, gy - 10 * s, 8 * s, 10 * s);
    standing(c, [[x - 7 * s, gy + 0.5], [x - 7 * s, gy - 10 * s], [x - 4 * s, gy - 10 * s], [x - 4 * s, gy + 0.5]], col, 0.8);
    standing(c, [[x + 4 * s, gy + 0.5], [x + 4 * s, gy - 10 * s], [x + 7 * s, gy - 10 * s], [x + 7 * s, gy + 0.5]], col, 0.8);
    standing(c, [[x - 8.5 * s, gy - 9.6 * s], [x - 8 * s, gy - 13 * s], [x + 8 * s, gy - 13.2 * s], [x + 8.5 * s, gy - 9.6 * s]], lighten(col, 0.05), 1.6 * s);
    c.strokeStyle = darken(col, 0.5); c.lineWidth = 0.5;
    c.beginPath(); for (let a = 0; a < 9; a += 0.4) { const r = 0.26 * a * s; const px = x + Math.cos(a) * r, py = gy - 11.4 * s + Math.sin(a) * r * 0.7; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    if (v % 2 === 0) standing(c, [[x - 4.4 * s, gy + 0.5], [x - 4.2 * s, gy - 8.6 * s], [x + 4.2 * s, gy - 9 * s], [x + 4.4 * s, gy + 0.5]], darken(col, 0.1), 0.6);
    weather(c, x, gy, 14 * s, 12 * s, seed, 0.8);
  });
  if (v % 2) {
    // the seal-stone fallen out, a skull in the dark behind it
    part(ctx, (c) => standing(c, [[x + 7 * s, gy + 3], [x + 8 * s, gy - 1 * s], [x + 15 * s, gy], [x + 14.5 * s, gy + 3]], darken(col, 0.1), 1.6));
    part(ctx, (c) => skull(c, x - 0.5 * s, gy - 3.5 * s, 1.8 * s));
  }
  for (const [kx, ky] of [[-14, -2], [-11, 0.5], [11, 0.5], [14.5, -2]]) part(ctx, (c) => standing(c, [[x + kx * s - 2, gy + ky * s + 1.2], [x + kx * s - 1.8, gy + ky * s - 1.6], [x + kx * s + 1.8, gy + ky * s - 1.8], [x + kx * s + 2, gy + ky * s + 1.2]], darken(col, 0.06), 1));
  for (let k = 0; k < 3; k++) sedge(ctx, x + (-17 + k * 16) * s, gy + 1.5, 0.7, seed + k, 4, "#5e6a42", "#9a9460");
};

Object.assign(HOLLOW_ART.decor, {
  fendead: fenDead, fenwillow: fenWillow, fensnag: fenSnag,
  reedbed: reedBed, bogpool: bogPool,
  fengrave: fenGrave, fencairn: fenCairn, fenbones: fenBones,
  fenstatue: fenStatue, fenshrine: fenShrine, bellstone: bellStone, fencandle: fenCandle, lichfence: lichFence,
  fenthrone: fenThrone, fenbarrow: fenBarrow,
});
HOLLOW_ART.live.push("fencandle", "fenshrine", "bellstone");
Object.assign(HOLLOW_ART.box, {
  fendead: [24, 40], fenwillow: [26, 44], fensnag: [12, 20], reedbed: [18, 30], bogpool: [22, 14],
  fengrave: [22, 26], fencairn: [16, 30], fenbones: [18, 20], fenstatue: [22, 30], lichfence: [22, 24],
  fenthrone: [28, 48], fenbarrow: [24, 22],
});
Object.assign(HOLLOW_ART.dress, { fendead: [3, false], fenwillow: [5, false], fengrave: [6, false], fencairn: [9, false], fenstatue: [13, false], fensnag: [3, false] });

// ---- the fifteen-level pieces (2026-10-03) ------------------------------
// The four boards added when the chapter grew (lanternfen, abbeymere,
// barrowdowns, deadweir) brought pieces of their own:
//   fenwisp        a will-o'-wisp: a corpse-light hovering over a bog-oak
//                  stake, a reed clump, a snag or a tussock (live)
//   fenlongbarrow  a long barrow: a tapering mound, kerbed, a forecourt of
//                  standing slabs at its high end (v 0/1), or robbed — the
//                  blocking stone down, a trench down its spine and the
//                  chamber's capstone bared at its tail (v 2/3)
//   fenroundbarrow a bowl barrow in its ditch: crowned by a stone, dug open,
//                  a dead thorn on top, or kerbed with a cist lying open
//   fenstone       a plain standing stone: tall, holed, leaning, or a pair
//   fenmonks       a row of the monks' little crosses, one leaning or down
//   fenhut         the weir-keeper's hut, its roof fallen in
// and the pieces that stand IN the water (`REALM.fenRelics`, drawn flat
// with the water's dressing — see "the drowned relics" below).

// the barrows' turf: the board's own grass gone a little greener and paler
const barrowTurf = () => mix(REALM.GRASS, "#56664a", 0.55);
// Shade a mound already laid as the current path: its dark, the lit body
// slid toward the sun, a lit crown, and blades of grass picked out over it.
const shadeMound = (c, path, cx, cy, rx, ry, turf, seed) => {
  path(c, 0, 0, 1); c.fillStyle = darken(turf, 0.42); c.fill();
  c.save(); path(c, 0, 0, 1); c.clip();
  path(c, -rx * 0.06, -ry * 0.2, 0.93); c.fillStyle = turf; c.fill();
  path(c, -rx * 0.2, -ry * 0.5, 0.62); c.fillStyle = lighten(turf, 0.16); c.fill();
  const n = Math.round(rx * ry / 5);
  for (let i = 0; i < n; i++) {
    const a = hash(seed, i + 5) * Math.PI * 2, d = Math.sqrt(hash(seed, i + 6)) * 0.95;
    const lit = -Math.cos(a) * d * 0.6 - Math.sin(a) * d * 0.8;
    c.fillStyle = lit > 0.25 ? lighten(turf, 0.3) : lit > -0.3 ? darken(turf, 0.18) : darken(turf, 0.42);
    c.fillRect(ap(cx + Math.cos(a) * rx * d), ap(cy + Math.sin(a) * ry * d), 0.5, hash(seed, i + 7) < 0.5 ? 1.5 : 1);
  }
  c.restore();
};
// a small kerb stone set in the turf
const kerb = (c, x, y, w, h, col) => standing(c, [[x - w, y + 0.8], [x - w * 0.9, y - h], [x + w * 0.9, y - h - 0.2], [x + w, y + 0.8]], col, 0.8);

// ---- the will-o'-wisp -----------------------------------------------------
// The light itself: a pale core in a teal halo, drifting in a slow loop,
// two motes trailing it, its light on the ground (or the water) beneath.
// Now and then it gutters out and comes back — the fen's lights never hold.
const wispAt = (t, ph) => [Math.sin(t * 0.62 + ph) * 3.2 + Math.sin(t * 1.7 + ph * 2) * 1.1, Math.sin(t * 1.05 + ph * 1.3) * 2.2];
const wispLight = (ctx, x, y, s, t, ph, gy, water = false) => {
  const k = 0.5 + 0.5 * Math.sin(t * 0.41 + ph * 0.7);
  const fade = smooth01((k - 0.12) / 0.3) * (0.86 + 0.14 * Math.sin(t * 11 + ph * 3));
  if (fade < 0.02) return;
  const [dx, dy] = wispAt(t, ph), px = x + dx * s, py = y + dy * s;
  // its light on what lies beneath: a pool on the turf, a streak on water
  if (water) {
    // its double in the black water, broken into wavering dashes
    for (let q = 0; q < 4; q++) {
      const w = (3.4 - q * 0.7) * s * (1 + 0.25 * Math.sin(t * 2.3 + q + ph));
      ctx.fillStyle = rgba(q ? TEAL : "#d8fff0", (0.6 - q * 0.12) * fade);
      ctx.fillRect(ap(px - w + Math.sin(t * 1.8 + q * 2 + ph) * 0.8), ap(gy + 1 + q * 1.5), ap(w * 2), 0.5);
    }
    soft(ctx, px, gy + 2, 12 * s, 3.4 * s, [[0, rgba(TEAL, 0.2 * fade)], [1, rgba(TEAL, 0)]]);
  } else {
    // (look B: its light on the turf in three hard steps, a pool of cold air)
    for (const [f, al] of [[1, 0.1], [0.62, 0.11], [0.3, 0.14]]) {
      ctx.fillStyle = rgba(TEAL, al * fade);
      const ry = 3.6 * s * f, rx = 12 * s * f;
      for (let v = -ry; v < ry; v += 0.5) { const w = rx * Math.sqrt(1 - ((v + 0.25) / ry) ** 2); ctx.fillRect(ap(px + 1 - w), ap(gy + 0.5 + v), ap(w * 2), 0.5); }
    }
  }
  stepGlow(ctx, px, py, 13 * s, 0.75 * fade);
  // a crisp ring of teal round the heart
  ctx.fillStyle = rgba(TEAL, 0.85 * fade);
  ctx.fillRect(ap(px - 1.5), ap(py - 1), 3, 2); ctx.fillRect(ap(px - 1), ap(py - 1.5), 2, 3);
  // two motes trailing where it was
  for (const [lag, a] of [[0.35, 0.55], [0.75, 0.3]]) {
    const [ex, ey] = wispAt(t - lag, ph);
    ctx.fillStyle = rgba(TEAL, a * fade);
    ctx.fillRect(ap(x + ex * s), ap(y + ey * s + lag * 2), 0.5, 0.5);
  }
  // the core, a crisp plus of white-teal
  ctx.fillStyle = rgba("#f4fffa", Math.min(1, fade * 1.3));
  ctx.fillRect(ap(px - 0.5), ap(py - 1), 1, 2);
  ctx.fillRect(ap(px - 1), ap(py - 0.5), 2, 1);
};
// What it hovers over. v 0: a black bog-oak stake, a rag knotted to it and
// an iron ring; v 1: a clump of reeds and bulrushes; v 2: a rotten snag;
// v 3: a sedge tussock with a skull in it.
const wispBody = (c, ox, oy, v, s) => {
  const x = ox, gy = oy;
  shadow(c, x + 3 * s, gy, 7 * s, 2 * s, 0.26);
  if (v === 0) {
    const wood = "#3a3530";
    part(c, (cc) => {
      limb(cc, x, gy + 0.5, x - 1.4 * s, gy - 18 * s, 2.8 * s, 1.6 * s, wood, 0.6 * s, { hi: 0.42 });
      // a crooked arm near its head, as if it once held a lantern
      limb(cc, x - 1.2 * s, gy - 15 * s, x + 3.4 * s, gy - 18.4 * s, 1.2 * s, 0.8 * s, wood, -0.5 * s, { hi: 0.4 });
    });
    part(c, (cc) => {
      // the rag: a grey strip hanging off a knot, its end frayed
      cc.fillStyle = "#7c7a6c";
      poly(cc, [[x - 1.6 * s, gy - 12 * s], [x + 0.4 * s, gy - 12.4 * s], [x + 2.4 * s, gy - 8 * s], [x + 1.8 * s, gy - 5.5 * s], [x + 1 * s, gy - 7.5 * s], [x + 0.4 * s, gy - 6 * s], [x - 0.4 * s, gy - 9.5 * s]]);
      cc.fill();
      cc.fillStyle = "#a29e8a"; px1(cc, x - 1, gy - 12 * s, 1.5, 0.5);
      cc.fillStyle = "#56544a"; px1(cc, x + 1.2 * s, gy - 8 * s, 0.5, 2);
    });
    c.fillStyle = "#6a4a36"; px1(c, x - 1.6 * s, gy - 4 * s, 1.5, 1); c.fillStyle = "#2a2426"; px1(c, x - 1.1 * s, gy - 3.5 * s, 0.5, 0.5);
    for (let k = 0; k < 2; k++) sedge(c, x + (k ? 2.6 : -2.8) * s, gy + 0.6, 0.6, 61 + k * 5, 4);
  } else if (v === 1) {
    for (let k = 0; k < 7; k++) {
      const bx = x + (k - 3) * 1.3 * s, h = (8 + hash(k, 71) * 7) * s, lean = (hash(k, 72) - 0.5) * 3 * s;
      blade(c, bx, gy + 0.6, bx + lean, gy - h, 0.9 * s, "#4c5638", "#9a9460", 0.35);
    }
    for (const [bx, h] of [[-1.6, 12], [1.8, 10]]) {
      c.fillStyle = "#4a4030"; c.fillRect(ap(x + bx * s), ap(gy - h * s), 0.5, h * s);
      part(c, (cc) => { roundRect(cc, x + bx * s - 0.9, gy - h * s - 3.4 * s, 1.8 + 0.4, 3.6 * s, 0.8); litFill(cc, x + bx * s - 0.9, x + bx * s + 1.3, "#7a5638", 0.3, 0.45); });
    }
    c.fillStyle = rgba(BOGW, 0.9); px1(c, x - 4 * s, gy + 0.5, 8 * s, 0.5);
  } else if (v === 2) {
    part(c, (cc) => {
      poly(cc, [[x - 3.4 * s, gy + 0.5], [x - 2.6 * s, gy - 6 * s], [x - 1.6 * s, gy - 9 * s], [x - 0.6 * s, gy - 7 * s], [x + 0.6 * s, gy - 10.5 * s], [x + 1.6 * s, gy - 6.5 * s], [x + 2.6 * s, gy - 5 * s], [x + 3.6 * s, gy + 0.5]]);
      litFill(cc, x - 3.4 * s, x + 3.6 * s, "#5a5244", 0.36, 0.5);
      cc.fillStyle = "#2a2426"; px1(cc, x - 0.8 * s, gy - 4.5 * s, 1, 1.5);
      cc.fillStyle = "#8a6a44"; px1(cc, x + 1.6 * s, gy - 3.5 * s, 1.5, 1);
    });
    for (let k = 0; k < 2; k++) sedge(c, x + (k ? 3.4 : -3.6) * s, gy + 0.6, 0.6, 66 + k, 4);
  } else {
    for (let k = 0; k < 4; k++) sedge(c, x + (k - 1.5) * 2.2 * s, gy + 0.6 - (k % 2) * 0.6, 0.85, 81 + k, 6);
    part(c, (cc) => skull(cc, x + 0.6 * s, gy - 1.6 * s, 1.7 * s));
    for (let k = 0; k < 2; k++) sedge(c, x + (k ? 2.6 : -2.4) * s, gy + 1.4, 0.7, 91 + k, 4);
  }
};
// where each body's light hangs, and how high
const WISP_AT = [[3.5, -25], [0, -21], [0.5, -18], [0.5, -14]];
const fenWisp = (ctx, x, y, s, o) => {
  const v = (o.v || 0) % 4, gy = y + 8, t = o.time || 0;
  const b = body(`wisp|${v}|${s}`, 22 * s + 8, 22 * s + 12, 11 * s + 4, 18 * s + 6, (c, ox, oy) => wispBody(c, ox, oy, v, s));
  stampBody(ctx, b, x, gy);
  const [wx, wy] = WISP_AT[v];
  wispLight(ctx, x + wx * s, gy + wy * s, s, t, x * 0.13 + y * 0.07, gy);
};

// ---- barrows ----------------------------------------------------------------
// A long barrow, laid east-west. Its high end carries the forecourt; it tapers
// to a low tail. v even: the forecourt at the east end; odd: the west.
const fenLongBarrow = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const turf = barrowTurf(), col = mix(STONE, "#96948a", 0.3);
  const side = v % 2 ? -1 : 1, robbed = v >= 2;
  const rx = 30 * s, ry = 11.5 * s, cy = gy - 6 * s;
  shadow(ctx, x + 6 * s, gy + 0.5, rx + 4, 4.4 * s, 0.3);
  // the outline: squarish ends, taller at the forecourt end, its back edge
  // (the top as we see it) higher than its foot
  const path = (c, ox, oy, k) => {
    c.beginPath();
    const N = 26, top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const u = -1 + (2 * i) / N, e = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 1 / 2.6);
      const hh = ry * k * (0.62 + 0.38 * (u * side + 1) / 2) * (1 + (hash(seed, i) - 0.5) * 0.08);
      const xx = x + ox + u * rx * k;
      top.push([xx, cy + oy - hh * Math.pow(e, 0.7) * 1.1]);
      bot.push([xx, cy + oy + hh * e * 0.5 + (1 - k) * ry * 0.4]);
    }
    top.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
    c.closePath();
  };
  part(ctx, (c) => shadeMound(c, path, x, cy, rx, ry, turf, seed));
  if (robbed) {
    // the robbers' trench down the spine, its spoil heaped either side
    part(ctx, (c) => {
      const xa = Math.min(x - side * rx * 0.5, x + side * rx * 0.12), xb = Math.max(x - side * rx * 0.5, x + side * rx * 0.12), ty = cy - ry * 0.62;
      blobPath(c, (xa + xb) / 2, ty, (xb - xa) / 2, 1.6 * s, seed + 31, 0.1, 10); c.fillStyle = darken(turf, 0.5); c.fill();
      blobPath(c, (xa + xb) / 2, ty + 0.9 * s, (xb - xa) / 2 - 1, 0.9 * s, seed + 32, 0.1, 10); c.fillStyle = "#4e4838"; c.fill();
      c.fillStyle = "#7a7058";
      for (let k = 0; k < 8; k++) px1(c, xa + (xb - xa) * (k / 7) + (hash(seed, k + 40) - 0.5) * 2, ty + 2.4 * s + hash(seed, k + 41) * 1.5, 1.5, 0.5);
    });
    // the chamber's capstone bared at the tail: two uprights and the cap
    const dx = x - side * rx * 0.74;
    part(ctx, (c) => {
      c.fillStyle = "#0e1010"; c.fillRect(dx - 4 * s, cy - 4 * s, 8 * s, 5 * s);
      standing(c, [[dx - 5 * s, cy + 1.5 * s], [dx - 5 * s, cy - 4.5 * s], [dx - 3 * s, cy - 4.5 * s], [dx - 3 * s, cy + 1.5 * s]], col, 0.8);
      standing(c, [[dx + 3 * s, cy + 1.5 * s], [dx + 3 * s, cy - 4.5 * s], [dx + 5 * s, cy - 4.5 * s], [dx + 5 * s, cy + 1.5 * s]], darken(col, 0.06), 0.8);
      standing(c, [[dx - 7 * s, cy - 4 * s], [dx - 6 * s, cy - 7.4 * s], [dx + 6.5 * s, cy - 8 * s], [dx + 7.5 * s, cy - 4.4 * s]], lighten(col, 0.06), 2.2 * s);
      weather(c, dx, cy - 4 * s, 12 * s, 3 * s, seed + 3, 0.9);
    });
  }
  // the forecourt: a shallow crescent of slabs, the tallest blocking the
  // passage in the middle (fallen, on a robbed barrow), the horns lower
  const fx = x + side * rx * 0.5, fy = gy - 1 * s;
  const slabs = [[-9, 5.5, 2.4], [-5, 8.5, 2.2], [5, 8.5, 2.2], [9, 5.5, 2.4]];
  part(ctx, (c) => { c.fillStyle = "#0e1010"; c.fillRect(fx - 3 * s, fy - 9 * s, 6 * s, 9 * s); });
  for (const [dx, h, w] of slabs) part(ctx, (c) => {
    const sx = fx + dx * s, sy = fy + Math.abs(dx) * 0.16 * s;
    standing(c, [[sx - w * s, sy + 0.5], [sx - w * s * 0.9, sy - h * s], [sx, sy - (h + 1) * s], [sx + w * s * 0.9, sy - h * s * 0.94], [sx + w * s, sy + 0.5]], mix(col, "#8a8c80", hash(seed, dx + 20)), 1 * s);
    weather(c, sx, sy, w * 2 * s, h * s, seed + dx, 0.6);
  });
  if (!robbed) part(ctx, (c) => {
    standing(c, [[fx - 3.4 * s, fy + 1], [fx - 3.2 * s, fy - 10 * s], [fx - 0.5 * s, fy - 12 * s], [fx + 3.2 * s, fy - 10.6 * s], [fx + 3.4 * s, fy + 1]], lighten(col, 0.04), 1.2 * s);
    c.strokeStyle = darken(col, 0.5); c.lineWidth = 0.5;
    c.beginPath(); for (let a = 0; a < 8; a += 0.4) { const r = 0.24 * a * s; const px = fx + Math.cos(a) * r, py = fy - 6.5 * s + Math.sin(a) * r * 0.8; a ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    weather(c, fx, fy, 6 * s, 10 * s, seed + 9, 0.7);
  });
  else {
    part(ctx, (c) => standing(c, [[fx + 2 * s, fy + 3.6], [fx + 3 * s, fy + 0.6], [fx + 12 * s, fy + 1], [fx + 11.6 * s, fy + 3.8]], darken(col, 0.06), 1.6));
    part(ctx, (c) => skull(c, fx - 0.4 * s, fy - 2.6 * s, 1.7 * s));
  }
  // the kerb along its foot, gaps where stones were taken
  for (let i = 0; i < 9; i++) {
    const u = -0.92 + i * 0.23, kx = x + u * rx;
    if (Math.abs(kx - fx) < 12 * s || hash(seed, i + 60) < 0.25) continue;
    const e = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 1 / 2.6), hh = ry * (0.62 + 0.38 * (u * side + 1) / 2);
    part(ctx, (c) => kerb(c, kx, cy + hh * e * 0.6 + 1, 1.6 * s, 1.6 * s, darken(col, 0.04)));
  }
  for (let k = 0; k < 4; k++) sedge(ctx, x + (-26 + k * 17) * s, gy + 1.5, 0.7, seed + k, 4, "#5e6a42", "#9a9460");
};

// A bowl barrow in its ditch. v 0: a standing stone on its crown; v 1: dug
// open, a robbers' pit with bones in the spoil; v 2: a dead thorn grown on
// it; v 3: kerbed round, a cist's lid lying open on top.
const fenRoundBarrow = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const turf = barrowTurf(), col = mix(STONE, "#96948a", 0.3);
  const rx = 15 * s, ry = 9.5 * s, cy = gy - 4.5 * s;
  // the ditch round it, and the low bank outside the ditch
  // (translucent, so the bake's ink ring passes it by: a ditch is no object)
  blobPath(ctx, x + 1, gy - 1.5 * s, 23 * s, 9 * s, seed + 5, 0.05, 16); ctx.fillStyle = rgba(lighten(REALM.GRASS, 0.3), 0.28); ctx.fill();
  blobPath(ctx, x + 0.5, gy - 1.8 * s, 21 * s, 7.6 * s, seed + 6, 0.05, 16); ctx.fillStyle = "rgba(18,20,16,0.4)"; ctx.fill();
  blobPath(ctx, x + 0.5, gy - 1.2 * s, 19.5 * s, 6.4 * s, seed + 7, 0.05, 16); ctx.fillStyle = rgba(lighten(REALM.GRASS, 0.2), 0.3); ctx.fill();
  shadow(ctx, x + 5 * s, gy, rx + 2, 4 * s, 0.3);
  const path = (c, ox, oy, k) => blobPath(c, x + ox, cy + oy + (1 - k) * ry * 0.3, rx * k, ry * k, seed, 0.05, 16);
  part(ctx, (c) => shadeMound(c, path, x, cy, rx, ry, turf, seed));
  const topY = cy - ry * 0.55;
  if (v === 0) {
    part(ctx, (c) => {
      standing(c, [[x - 2.6 * s, topY + 1.5 * s], [x - 2.8 * s, topY - 9 * s], [x - 1 * s, topY - 13 * s], [x + 1.8 * s, topY - 12 * s], [x + 2.8 * s, topY - 7 * s], [x + 2.6 * s, topY + 1.5 * s]], col, 1.2 * s);
      weather(c, x, topY + 1, 5 * s, 13 * s, seed + 2, 0.8);
    });
  } else if (v === 1) {
    part(ctx, (c) => {
      blobPath(c, x - 0.5 * s, topY + 0.5, 6 * s, 2.6 * s, seed + 8, 0.15, 10); c.fillStyle = "#16181a"; c.fill();
      blobPath(c, x - 0.5 * s, topY + 1.2, 6 * s, 1.6 * s, seed + 9, 0.15, 10); c.fillStyle = "#3e3a30"; c.fill();
      c.fillStyle = "#6a6250"; for (let k = 0; k < 6; k++) px1(c, x + (hash(seed, k + 30) - 0.5) * 14 * s, topY + 3 * s + hash(seed, k + 31) * 2, 1.5, 0.5);
    });
    part(ctx, (c) => longBone(c, x + 5 * s, topY + 3.2 * s, x + 9 * s, topY + 4 * s, 0.9 * s));
    part(ctx, (c) => skull(c, x - 6.5 * s, topY + 3.4 * s, 1.5 * s));
  } else if (v === 2) {
    const wood = "#8c8676";
    part(ctx, (c) => {
      limb(c, x + 1 * s, topY + 1, x - 1 * s, topY - 10 * s, 2.4 * s, 1.4 * s, wood, -0.8 * s);
      limb(c, x - 0.6 * s, topY - 7 * s, x - 7 * s, topY - 13 * s, 1.3 * s, 0.6 * s, wood, -1 * s);
      limb(c, x - 0.8 * s, topY - 9 * s, x + 5 * s, topY - 16 * s, 1.2 * s, 0.6 * s, wood, 1 * s);
      limb(c, x - 4 * s, topY - 10.5 * s, x - 5 * s, topY - 15 * s, 0.7 * s, 0.4 * s, wood, 0.4 * s);
      limb(c, x + 2.6 * s, topY - 12 * s, x + 7.5 * s, topY - 12.6 * s, 0.7 * s, 0.4 * s, wood, -0.4 * s);
    });
    // a raven's rag of weed caught in it
    blade(ctx, x - 6 * s, topY - 12.6 * s, x - 5.8 * s, topY - 8 * s, 0.9 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
  } else {
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.06 + i * 0.125), kx = x - Math.cos(a) * rx * 1.02, ky = cy + Math.sin(a) * ry * 0.62 + 1;
      if (hash(seed, i + 70) < 0.2) continue;
      part(ctx, (c) => kerb(c, kx, ky, 1.5 * s, 1.5 * s, darken(col, 0.04)));
    }
    part(ctx, (c) => {
      c.fillStyle = "#121414"; c.fillRect(x - 3.4 * s, topY - 1.4 * s, 6.8 * s, 3 * s);
      standing(c, [[x + 3 * s, topY + 2.6 * s], [x + 3.6 * s, topY - 0.4 * s], [x + 11 * s, topY + 0.6 * s], [x + 10.4 * s, topY + 3.4 * s]], lighten(col, 0.04), 1.4 * s);
      weather(c, x + 7 * s, topY + 2.6 * s, 7 * s, 3 * s, seed + 11, 0.7);
    });
  }
  for (let k = 0; k < 3; k++) sedge(ctx, x + (-19 + k * 19) * s, gy + 2, 0.7, seed + k, 4, "#5e6a42", "#9a9460");
};

// ---- a plain standing stone ----------------------------------------------
// v 0: tall and slim; v 1: broad and holed; v 2: leaning hard; v 3: a pair,
// one fallen. Lichen on the lit side, moss at the foot, its sward kept short.
const fenStone = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const col = mix(STONE, ["#8e8c80", "#868a82", "#948e80", "#8a8a7c"][v], 0.45);
  shadow(ctx, x + 4 * s, gy, 8 * s, 2.4 * s, 0.3);
  const stoneAt = (sx, h, w, lean, sd) => part(ctx, (c) => {
    c.save(); c.translate(sx, gy); c.rotate(lean);
    standing(c, [[-w * s, 0.6], [-w * 1.08 * s, -h * 0.55 * s], [-w * 0.7 * s, -h * 0.92 * s], [-w * 0.1 * s, -h * s], [w * 0.62 * s, -h * 0.9 * s], [w * s, -h * 0.5 * s], [w * 0.95 * s, 0.6]], col, 1.3 * s);
    // a vertical fissure, and the weather on it
    c.fillStyle = darken(col, 0.45);
    for (let k = 0; k < 4; k++) px1(c, w * 0.25 * s + Math.sin(k * 1.9 + sd) * 0.5, -h * s * (0.3 + k * 0.13), 0.5, 1.5);
    weather(c, 0, 0, w * 2 * s, h * s, sd, 0.8);
    c.fillStyle = LICHEN; px1(c, -w * 0.6 * s, -h * 0.7 * s, 1.5, 1); px1(c, -w * 0.4 * s, -h * 0.45 * s, 1, 0.5);
    c.restore();
  });
  if (v === 0) stoneAt(x, 20, 3, 0.03, seed);
  else if (v === 1) {
    part(ctx, (c) => {
      standing(c, [[x - 6 * s, gy + 0.6], [x - 6.4 * s, gy - 6 * s], [x - 4.6 * s, gy - 12 * s], [x - 1 * s, gy - 14 * s], [x + 2.6 * s, gy - 15.4 * s], [x + 5.4 * s, gy - 11 * s], [x + 6 * s, gy - 4 * s], [x + 5.6 * s, gy + 0.6]], col, 1.6 * s);
      weather(c, x, gy, 11 * s, 14 * s, seed, 0.9);
      c.fillStyle = LICHEN; px1(c, x - 4 * s, gy - 9 * s, 1.5, 1); px1(c, x - 3 * s, gy - 5 * s, 1, 0.5);
    });
    part(ctx, (c) => {
      ellipse(c, x - 0.4 * s, gy - 8.4 * s, 1.9 * s, 1.7 * s); c.fillStyle = "#121216"; c.fill();
      c.fillStyle = lighten(col, 0.2); px1(c, x + 0.6 * s, gy - 8.4 * s, 1, 0.5);
    });
  } else if (v === 2) stoneAt(x - 1 * s, 18, 3.4, 0.28, seed);
  else {
    stoneAt(x - 4 * s, 16, 2.8, -0.04, seed);
    part(ctx, (c) => standing(c, [[x + 1 * s, gy + 2.6], [x + 1.6 * s, gy - 1.4 * s], [x + 13 * s, gy - 0.8 * s], [x + 12.6 * s, gy + 2.8]], darken(col, 0.04), 1.8 * s));
  }
  for (let k = 0; k < 3; k++) sedge(ctx, x + (-5 + k * 5) * s, gy + 1, 0.62, seed + k, 4, "#5e6a42", "#9a9460");
};

// ---- the monks' graves ----------------------------------------------------
// A row of four small stone crosses over low grassed mounds; one leans, and
// on v odd one has fallen on its mound.
const fenMonks = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, turf = barrowTurf();
  const col = mix(STONE, "#94907e", 0.45);
  shadow(ctx, x + 4 * s, gy + 1, 19 * s, 3 * s, 0.24);
  for (let i = 0; i < 4; i++) {
    const cx = x + (-12 + i * 8) * s, cy = gy - (i % 2) * 0.8 * s;
    part(ctx, (c) => {
      ellipse(c, cx + 0.6 * s, cy + 1.6 * s, 3.4 * s, 1.5 * s); c.fillStyle = darken(turf, 0.3); c.fill();
      ellipse(c, cx + 0.2 * s, cy + 1.2 * s, 3 * s, 1.1 * s); c.fillStyle = turf; c.fill();
      c.fillStyle = lighten(turf, 0.2); px1(c, cx - 1.6 * s, cy + 0.6 * s, 1.5, 0.5);
    }, { ink: "under" });
    const fallen = v % 2 === 1 && i === 2;
    part(ctx, (c) => {
      c.save();
      if (fallen) { c.translate(cx + 1 * s, cy + 1 * s); c.rotate(1.35); }
      else { c.translate(cx, cy); c.rotate(i === 1 ? -0.22 : (hash(seed, i) - 0.5) * 0.12); }
      const h = 9 * s, w = 1.1 * s;
      poly(c, [[-w, 0.5], [-w, -h + 3.4 * s], [-3.2 * s, -h + 3.4 * s], [-3.2 * s, -h + 1.6 * s], [-w, -h + 1.6 * s], [-w, -h], [w, -h], [w, -h + 1.6 * s], [3.2 * s, -h + 1.6 * s], [3.2 * s, -h + 3.4 * s], [w, -h + 3.4 * s], [w, 0.5]]);
      litFill(c, -3.2 * s, 3.2 * s, col, 0.32, 0.42);
      c.fillStyle = lighten(col, 0.4); px1(c, -w, -h, w * 2, 0.5); px1(c, -3.2 * s, -h + 1.6 * s, 2 * s, 0.5);
      c.fillStyle = MOSS; if (hash(seed, i + 10) < 0.6) px1(c, -w, -1.5, 1.5, 1);
      c.fillStyle = LICHEN; px1(c, -2.6 * s, -h + 2.2 * s, 1, 0.5);
      c.restore();
    });
  }
  for (let k = 0; k < 3; k++) sedge(ctx, x + (-16 + k * 16) * s, gy + 2.6, 0.62, seed + k, 4);
};

// ---- the weir-keeper's hut ------------------------------------------------
// A low stone hut, its thatch long gone: the ridge beam and a few rafters
// left over a dark shell, the west gable and its chimney still standing, the
// door hanging off one hinge, a spare sluice board leant by it.
const fenHut = (ctx, x, y, s, o) => {
  const { seed } = o, gy = y + 8;
  const col = mix(STONE, "#64625a", 0.55), wood = "#5e5446", dark = "#121214";
  shadow(ctx, x + 7 * s, gy + 0.5, 22 * s, 4.5 * s, 0.32);
  const x0 = x - 15 * s, x1 = x + 15 * s, eave = gy - 11 * s, back = gy - 20 * s;
  // the shell: the floor we see down into, then the back wall's top
  part(ctx, (c) => {
    c.fillStyle = dark; c.fillRect(x0, back, x1 - x0, eave - back + 1);
    // the back wall's inner face, catching what light gets in
    c.fillStyle = darken(col, 0.3); c.fillRect(x0, back + 1.4 * s, x1 - x0, 4.2 * s);
    c.fillStyle = darken(col, 0.5); for (let k = 0; k < 6; k++) px1(c, x0 + (2 + k * 5 + hash(seed, k + 20) * 2) * s, back + 1.4 * s, 0.5, 2 * s);
    c.fillRect(x0, back + 3.4 * s, x1 - x0, 0.5);
    // the fallen thatch, rotted to a heap on the floor
    blobPath(c, x - 2 * s, eave - 2.4 * s, 9 * s, 2.6 * s, seed + 3, 0.2, 10); c.fillStyle = "#4a4030"; c.fill();
    blobPath(c, x - 3 * s, eave - 3.2 * s, 6 * s, 1.6 * s, seed + 4, 0.2, 10); c.fillStyle = "#6a5a3e"; c.fill();
    c.fillStyle = "#8a7650"; for (let k = 0; k < 5; k++) px1(c, x + (-8 + k * 3.4) * s, eave - 3.6 * s + hash(seed, k) * 1.5, 1.5, 0.5);
    standing(c, [[x0, back + 2 * s], [x0, back], [x1, back], [x1, back + 2 * s]], lighten(col, 0.06), 1.4 * s);
  });
  // the south wall: coursed stone, a dark doorway and a window slit
  part(ctx, (c) => {
    standing(c, [[x0, gy + 0.5], [x0, eave], [x1, eave + 1.5 * s], [x1, gy + 0.5]], col, 1.6 * s);
    c.fillStyle = darken(col, 0.38);
    for (let r = 0; r < 4; r++) {
      const yy = eave + 2.4 * s + r * 2.6 * s;
      px1(c, x0 + 0.5, yy, x1 - x0 - 1, 0.5);
      for (let k = 0; k < 6; k++) px1(c, x0 + ((k * 5 + (r % 2) * 2.5 + hash(seed, r * 9 + k) * 1.5) % 29) * s, yy - 2.4 * s, 0.5, 2.4 * s);
    }
    c.fillStyle = dark; c.fillRect(x - 2 * s, gy - 9 * s, 5 * s, 9 * s);
    c.fillRect(x + 8 * s, gy - 8 * s, 1.6 * s, 3 * s);
    weather(c, x, gy, 26 * s, 9 * s, seed + 4, 0.9);
  });
  // the door, hanging off its top hinge
  part(ctx, (c) => {
    c.save(); c.translate(x + 3 * s, gy - 9 * s); c.rotate(0.32);
    c.fillStyle = lin(c, -4.5 * s, 0, 0, 0, [[0, lighten(wood, 0.25)], [1, darken(wood, 0.3)]]);
    c.fillRect(-4.6 * s, 0, 4.6 * s, 8.4 * s);
    c.fillStyle = darken(wood, 0.45); px1(c, -2.4 * s, 0.5, 0.5, 7.5 * s);
    c.fillStyle = "#2e2a2c"; c.fillRect(-4.4 * s, 1.4 * s, 4.2 * s, 0.6); c.fillRect(-4.4 * s, 6 * s, 4.2 * s, 0.6);
    c.restore();
  });
  // the west gable, its chimney stack
  part(ctx, (c) => {
    poly(c, [[x0 - 1 * s, eave + 0.5], [x0 - 1 * s, back + 2 * s], [x0 + 2.4 * s, back - 5 * s], [x0 + 5 * s, back + 2 * s], [x0 + 5 * s, eave + 0.5]]);
    litFill(c, x0 - 1 * s, x0 + 5 * s, col, 0.34, 0.42);
    roundRect(c, x0 - 0.6 * s, back - 11 * s, 4.6 * s, 8 * s, 0.5); litFill(c, x0 - 0.6 * s, x0 + 4 * s, darken(col, 0.04), 0.3, 0.45);
    c.fillStyle = lighten(col, 0.36); c.fillRect(x0 - 1 * s, back - 11.6 * s, 5.4 * s, 1.2 * s);
    c.fillStyle = dark; c.fillRect(x0 + 0.6 * s, back - 11.4 * s, 2.2 * s, 0.8 * s);
  });
  // the ridge beam and what's left of the rafters
  const wood2 = "#6a5e4c";
  part(ctx, (c) => {
    limb(c, x0 + 2.4 * s, back - 4.6 * s, x1 - 4 * s, back - 3 * s, 1.6 * s, 1.3 * s, wood2, 0.4 * s);
    for (const [rx0, dy, br] of [[6, 0, 0], [12, 0.2, 1], [19, 0.4, 0], [24, 0.6, 1]]) {
      const ax = x0 + rx0 * s, ay = back - 4.4 * s + dy * s;
      limb(c, ax, ay, ax - 1 * s, br ? eave - 4 * s : eave + 0.5, 1 * s, 0.9 * s, wood2, 0.2 * s);
    }
  });
  // a spare sluice board leant against the east end, a rotten coil of rope
  part(ctx, (c) => {
    c.save(); c.translate(x1 + 2.4 * s, gy + 0.5); c.rotate(0.22);
    c.fillStyle = lin(c, -1.8 * s, 0, 1.8 * s, 0, [[0, lighten(wood, 0.3)], [1, darken(wood, 0.35)]]);
    c.fillRect(-1.8 * s, -13 * s, 3.6 * s, 13 * s);
    c.fillStyle = "#2e2a2c"; c.fillRect(-1.8 * s, -10 * s, 3.6 * s, 0.6); c.fillRect(-1.8 * s, -3.4 * s, 3.6 * s, 0.6);
    c.restore();
  });
  part(ctx, (c) => { ellipse(c, x - 9 * s, gy + 1.6 * s, 2.6 * s, 1.2 * s); c.fillStyle = "#6a5c44"; c.fill(); ellipse(c, x - 9 * s, gy + 1.5 * s, 1.2 * s, 0.5 * s); c.fillStyle = "#2e2a24"; c.fill(); });
  for (let k = 0; k < 4; k++) sedge(ctx, x + (-17 + k * 11) * s, gy + 1.5, 0.68, seed + k, 4);
};

Object.assign(HOLLOW_ART.decor, {
  fenwisp: fenWisp, fenlongbarrow: fenLongBarrow, fenroundbarrow: fenRoundBarrow,
  fenstone: fenStone, fenmonks: fenMonks, fenhut: fenHut,
});
HOLLOW_ART.live.push("fenwisp");
Object.assign(HOLLOW_ART.box, {
  fenlongbarrow: [40, 26], fenroundbarrow: [26, 26], fenstone: [12, 28], fenmonks: [22, 16], fenhut: [26, 36],
});
Object.assign(HOLLOW_ART.dress, { fenstone: [5, false] });

// ---- the ground: moss, pools, sedge, bog-cotton -----------------------
// All of it is painted straight into the ground layer's ART pixels (the
// layer is W*RES wide and RES = PX, so one buffer pixel is one art pixel).
// Every mark is a flat colour, or a step toward the plum dark / cream light
// from whatever lies under it, so it stays crisp and low-contrast on the
// turf's tone map and on the causeway alike. The texture gathers into a few
// wet hollows and sedge drifts with open turf between, so the dead read.

const hexC = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const DUSK = hexC("#2a1c2c"), SUNL = hexC("#fff3d2");
const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
// three tones of one colour: lit, itself, shaded
const tone3 = (h, hi = 0.24, lo = 0.3) => { const c = typeof h === "string" ? hexC(h) : h; return [mixC(c, SUNL, hi), c, mixC(c, DUSK, lo)]; };
const smooth01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
// eased value noise in world units, 0..1
const vnoise = (x, y, cell, seed) => {
  const fx = x / cell, fy = y / cell, xi = Math.floor(fx), yi = Math.floor(fy);
  let u = fx - xi, v = fy - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const h = (a, b) => hash(a * 157 + b * 7919, seed);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
};

// A canvas's own pixels, to paint by hand. world (x, y) → pixel P(x), P(y).
const pixKit = (ctx) => {
  const cv = ctx.canvas, PW = cv.width, PH = cv.height, k = PW / W;
  const img = ctx.getImageData(0, 0, PW, PH), d = img.data;
  const K = {
    k, PW, PH,
    P: (v) => Math.round(v * k),
    get: (i, j) => { const o = (Math.max(0, Math.min(PH - 1, j)) * PW + Math.max(0, Math.min(PW - 1, i))) * 4; return [d[o], d[o + 1], d[o + 2]]; },
    set(i, j, c, a = 1) {
      if (i < 0 || j < 0 || i >= PW || j >= PH) return;
      const o = (j * PW + i) * 4;
      if (a >= 1) { d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; return; }
      d[o] += (c[0] - d[o]) * a; d[o + 1] += (c[1] - d[o + 1]) * a; d[o + 2] += (c[2] - d[o + 2]) * a;
    },
    // a step toward the cool dark (t < 0) or the warm light (t > 0)
    shift(i, j, t) { K.set(i, j, t < 0 ? DUSK : SUNL, t < 0 ? -t : t); },
    flush: () => ctx.putImageData(img, 0, 0),
  };
  return K;
};
// a line of pixels, calling fn(i, j, t) once per pixel
const pixLine = (x0, y0, x1, y1, fn) => {
  const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let q = 0; q <= n; q++) fn(Math.round(x0 + ((x1 - x0) * q) / n), Math.round(y0 + ((y1 - y0) * q) / n), q / n);
};
// An ellipse whose edge wanders, as a pixel mask round its centre: its
// outline is traced at 48 angles and filled a row at a time. at(i, j) is 1
// inside, for pixel offsets (i, j) from the centre.
const blobMask = (RX, RY, seed, wob = 0.18) => {
  const p1 = hash(seed, 1) * 6.283, p2 = hash(seed, 2) * 6.283, p3 = hash(seed, 3) * 6.283;
  const a1 = 0.6 + hash(seed, 4) * 0.4, a2 = 0.3 + hash(seed, 5) * 0.5, N = 48, xs = [], ys = [];
  for (let q = 0; q < N; q++) {
    const th = (q / N) * Math.PI * 2, r = 1 + (wob * (a1 * Math.sin(2 * th + p1) + a2 * Math.sin(3 * th + p2) + 0.35 * Math.sin(5 * th + p3))) / 1.5;
    xs.push(Math.cos(th) * RX * r); ys.push(Math.sin(th) * RY * r);
  }
  const X = Math.ceil(RX * 1.4) + 1, Y = Math.ceil(RY * 1.4) + 1, w = X * 2 + 1, h = Y * 2 + 1, m = new Uint8Array(w * h);
  for (let j = -Y; j <= Y; j++) {
    let lo = Infinity, hi = -Infinity;
    for (let q = 0; q < N; q++) {
      const ay = ys[q], by = ys[(q + 1) % N];
      if ((ay <= j && by > j) || (by <= j && ay > j)) {
        const x = xs[q] + ((j - ay) / (by - ay)) * (xs[(q + 1) % N] - xs[q]);
        if (x < lo) lo = x;
        if (x > hi) hi = x;
      }
    }
    for (let i = Math.max(-X, Math.ceil(lo)); i <= Math.min(X, Math.floor(hi)); i++) m[(j + Y) * w + i + X] = 1;
  }
  return { X, Y, at: (i, j) => (i < -X || j < -Y || i > X || j > Y ? 0 : m[(j + Y) * w + i + X]) };
};
// a tiny sprite from rows of letters looked up in `map` ("." is empty), its
// shadow stepped into the ground down-right; `sink` cuts it off at a row, as
// if the moss had swallowed the rest
const stampPx = (K, px, py, rows, map, shade = -0.3, sink = 99) => {
  const h = Math.min(rows.length, sink);
  const on = (i, j) => j >= 0 && j < h && i >= 0 && i < rows[j].length && rows[j][i] !== ".";
  if (shade) for (let j = 0; j <= h; j++) for (let i = 0; i <= rows[0].length; i++) if (!on(i, j) && on(i - 1, j - 1)) K.shift(px + i, py + j, shade);
  for (let j = 0; j < h; j++) for (let i = 0; i < rows[j].length; i++) { const c = map[rows[j][i]]; if (c) K.set(px + i, py + j, c); }
  if (sink < rows.length) for (let i = 0; i < rows[sink].length; i++) if (rows[sink][i] !== ".") K.shift(px + i, py + sink, -0.28);
};

// standing water: dark, with the drowned moon's grey-blue sky lying in it
// (a puddle in the pale road's ruts is shallower, and lighter)
const PUD_DK = {
  face: hexC("#2e2a20"), dk: hexC("#172120"), body: hexC("#223230"), sky: hexC("#34474a"),
  lap: hexC("#4d6462"), glint: hexC("#9ab4b2"), star: hexC("#e0ebe6"),
};
// A puddle, seen from above and a little south: the wet peat round it
// darkens, deepest along its far (north-west) rim; the far rim's cut face is
// a line of peat, its shadow lies across the top of the water, the sky's
// reflection fills the lower half and a pale lap meets the near rim, which
// catches the sun as a lit lip. A glint streak of sky, a star at its end.
const PUD_PALE = {
  face: hexC("#5a5240"), dk: hexC("#34423f"), body: hexC("#4a5a58"), sky: hexC("#5c6c6a"),
  lap: hexC("#7a8c86"), glint: hexC("#b8c8c2"), star: hexC("#eef4ee"),
};
// water standing in the causeway's empty beds and between its old boards:
// shallow over pale stone, greyer still
const PUD_BED = {
  face: hexC("#5a5240"), dk: hexC("#3a4542"), body: hexC("#4c5754"), sky: hexC("#5e6a66"),
  lap: hexC("#7c8882"), glint: hexC("#b4c2bc"), star: hexC("#eef4ee"),
};
const pixPuddle = (K, x, y, rx, ry, seed, o = {}) => {
  const PUD = o.pale ? PUD_PALE : PUD_DK;
  const cx = K.P(x), cy = K.P(y), RX = Math.max(2.4, rx * K.k), RY = Math.max(2.4, ry * K.k);
  const B = blobMask(RX, RY, seed, o.wob ?? 0.2);
  const X = B.X + 2, Y = B.Y + 2, w = X * 2 + 1, h = Y * 2 + 1;
  const M = (i, j) => B.at(i - X, j - Y);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      if (M(i, j)) continue;
      const n1 = M(i + 1, j) || M(i - 1, j) || M(i, j + 1) || M(i, j - 1);
      const n2 = n1 || M(i + 1, j + 1) || M(i - 1, j - 1) || M(i + 1, j - 1) || M(i - 1, j + 1) || M(i - 2, j) || M(i, j - 2);
      if (!n2) continue;
      const s = ((i - X) / RX) * 0.5 + ((j - Y) / RY) * 0.9, px = cx + i - X, py = cy + j - Y;
      // the near rim, lit; the wet peat round the rest, darkest to the north-west
      if (n1 && M(i, j - 1) && s > 0.25) K.shift(px, py, o.lip ?? 0.2);
      else if (n1) K.set(px, py, PEAT_C, s > 0.25 ? 0.18 : 0.42);
      else if (s < 0.4) K.set(px, py, PEAT_C, 0.16);
    }
  }
  for (let i = 0; i < w; i++) {
    let top = -1, bot = -1;
    for (let j = 0; j < h; j++) if (M(i, j)) { if (top < 0) top = j; bot = j; }
    if (top < 0) continue;
    const span = bot - top + 1, band = Math.max(1, Math.round(span * 0.2)), skyAt = top + Math.max(band + 1, Math.round(span * 0.5));
    for (let j = top; j <= bot; j++) {
      let c;
      if (j === top && span > (o.pale ? 7 : 4)) c = PUD.face;
      else if (j - top <= band) c = PUD.dk;
      else if (j === bot && span > 3) c = PUD.lap;
      else if (j > skyAt || (j === skyAt && (i + j) & 1)) c = PUD.sky;
      else c = PUD.body;
      K.set(cx + i - X, cy + j - Y, c);
    }
  }
  // the sky's glint: a short pale streak in the reflection, and a shorter one
  const gy = cy + Math.max(1, Math.round(RY * 0.3)), gx = cx - Math.round(RX * 0.45), gl = Math.max(2, Math.round(RX * 0.45));
  for (let q = 0; q < gl; q++) if (M(gx + q - cx + X, gy - cy + Y) && M(gx + q - cx + X, gy - cy + Y + 1)) K.set(gx + q, gy, q === 0 && RX > 6 ? PUD.star : PUD.glint);
  if (RX > 6) {
    const g2 = cx + Math.round(RX * 0.25), l2 = Math.max(1, Math.round(RX * 0.16));
    for (let q = 0; q < l2; q++) if (M(g2 + q - cx + X, gy + 1 - cy + Y) && M(g2 + q - cx + X, gy + 2 - cy + Y)) K.set(g2 + q, gy + 1, PUD.lap);
  }
  if (o.pad) padPx((i, j, c) => K.set(i, j, c, c[3] == null ? 1 : c[3] / 255), cx + Math.round(RX * 0.35), cy + 1, Math.min(2.2, rx * 0.34), seed, K.k);
};

// A cushion of sphagnum: a low dome of knobs, lit up-left, its shadow
// stepped in down-right. Mostly green; now and then ochre or rust.
const MOSS_T = ["#58703a", "#617840", "#6e7642", "#6c5a40", "#5c4840", "#4c6236"].map((h) => tone3(h, 0.22, 0.32));
const pixMoss = (K, x, y, r, seed) => {
  const cx = K.P(x), cy = K.P(y), RX = Math.max(1.5, r * K.k * 1.05), RY = Math.max(1.2, r * K.k * 0.62);
  const T = MOSS_T[hash(seed, 1) < 0.72 ? Math.floor(hash(seed, 2) * 3) : 3 + Math.floor(hash(seed, 3) * 3)];
  const X = Math.ceil(RX) + 1, Y = Math.ceil(RY) + 1;
  const inside = (i, j) => { const u = i / RX, v = j / RY, q = u * u + v * v; return q <= 1 && !(q > 0.66 && hash(seed * 31 + i, j + 50) < 0.42); };
  for (let j = -Y; j <= Y + 1; j++) for (let i = -X; i <= X + 1; i++) if (!inside(i, j) && inside(i - 1, j - 1)) K.shift(cx + i, cy + j, -0.28);
  // the dome: lit up-left, falling into shade down-right
  for (let j = -Y; j <= Y; j++) {
    for (let i = -X; i <= X; i++) {
      if (!inside(i, j)) continue;
      const u = i / RX, v = j / RY, lit = -(u * 0.55 + v * 0.85);
      K.set(cx + i, cy + j, T[lit > 0.45 ? 0 : lit > -0.4 ? 1 : 2]);
    }
  }
  // and its knobs: a lit pixel each with its own shade under it, in
  // staggered rows — the bobbly head of the sphagnum
  const ph = Math.floor(hash(seed, 4) * 3);
  for (let j = -Y; j <= Y; j += 2) {
    for (let i = -X + ((j >> 1) & 1 ? 1 : 0) + ph; i <= X; i += 3) {
      if (!inside(i, j) || hash(seed + i, j + 7) < 0.25) continue;
      const u = i / RX, v = j / RY, lit = -(u * 0.55 + v * 0.85);
      K.set(cx + i, cy + j, lit > -0.5 ? T[0] : T[1]);
      if (inside(i + 1, j + 1)) K.set(cx + i + 1, cy + j + 1, T[2]);
    }
  }
};

// sedge: fans of single-pixel blades, dark at the root, straw at the tip;
// the sun-side blades carry the light, the far ones stay dark
const SEDGE = [hexC("#30382a"), hexC("#525c36"), hexC("#7c7e48"), hexC("#a49c62")];
const SEDGE_PALE = [hexC("#30382a"), hexC("#5a6238"), hexC("#908a56"), hexC("#bcae76")];
const pixSedge = (K, x, y, s, seed, n = 5, cols = SEDGE) => {
  const bx = K.P(x), by = K.P(y);
  const half = Math.round(n * 0.45 * s) + 1;
  for (let i = -half; i <= half + 2; i++) K.shift(bx + i, by + 1, -0.2);
  const far = [cols[0], cols[0], cols[1], cols[2]];
  for (let b = n - 1; b >= 0; b--) {
    const side = n > 1 ? b / (n - 1) : 0.5, h1 = hash(seed, b + 2), h2 = hash(seed, b + 40);
    const lean = (side - 0.5) * 2.6 + (h1 - 0.5) * 0.8 + 0.3;
    const mid = 1 - Math.abs(side - 0.5) * 1.2;
    const len = Math.max(3, Math.round((6 + h2 * 6 + mid * 6) * s));
    const ox = Math.round((b - (n - 1) / 2) * 0.8 * s);
    const c = side <= 0.5 ? cols : far;
    for (let q = 0; q < len; q++) {
      const f = q / (len - 1);
      K.set(bx + ox + Math.round(lean * (0.3 * f + 0.7 * f * f) * len * 0.42), by - q, c[f < 0.2 ? 0 : f < 0.5 ? 1 : f < 0.86 ? 2 : 3]);
    }
  }
};
// bog-cotton: white seed-heads nodding on thin stalks, the fen's flowers
const COT = [hexC("#f8f2e4"), hexC("#ddd6c4"), hexC("#a49e8e")];
const pixCotton = (K, x, y, seed, s = 1) => {
  const bx = K.P(x), by = K.P(y), n = 1 + Math.floor(hash(seed, 1) * 3);
  for (let q = 0; q < n; q++) {
    const hx = bx + Math.round((q - (n - 1) / 2) * 3 * s) + (hash(seed, q + 5) < 0.5 ? 0 : 1);
    const hh = Math.round((7 + hash(seed, q + 2) * 7) * s), lean = hash(seed, q + 8) < 0.45 ? 0 : 1;
    K.shift(hx + 1, by + 1, -0.22); K.shift(hx + 2, by + 1, -0.14);
    for (let k = 0; k < hh; k++) K.set(hx + (k > hh * 0.6 ? lean : 0), by - k, k < hh * 0.4 ? SEDGE[1] : SEDGE[2]);
    const tx = hx + lean, ty = by - hh - 1;
    K.set(tx, ty, COT[0]); K.set(tx + 1, ty, COT[1]); K.set(tx, ty + 1, COT[1]); K.set(tx + 1, ty + 1, COT[2]);
    if (hash(seed, q + 11) < 0.5) K.set(tx, ty - 1, COT[1]);
  }
};
// a lone bulrush: a stalk, two leaves, a velvet head lit on its sun side
const RUSH = [hexC("#9a7050"), hexC("#6a4830"), hexC("#402c1e")];
const pixBulrush = (K, x, y, s, seed) => {
  const bx = K.P(x), by = K.P(y), hh = Math.round((22 + hash(seed, 1) * 12) * s), lean = hash(seed, 2) < 0.5 ? 0 : 1;
  for (let i = -1; i <= 3; i++) K.shift(bx + i, by + 1, -0.2);
  for (let q = 0; q < hh; q++) K.set(bx + (q > hh * 0.55 ? lean : 0), by - q, q < hh * 0.3 ? SEDGE[1] : SEDGE[2]);
  for (const [dx, l] of [[-1, 0.45], [1, 0.3]]) {
    const len = Math.round(hh * l);
    for (let q = 0; q < len; q++) K.set(bx + Math.round(dx * (q / len) ** 2 * 3), by - q, q > len * 0.7 ? SEDGE[3] : SEDGE[1]);
  }
  const hx = bx + lean, hy = by - hh + 3;
  for (let q = 0; q < 6; q++) { K.set(hx, hy + q, q < 2 ? RUSH[0] : RUSH[1]); K.set(hx + 1, hy + q, RUSH[2]); }
  K.set(hx, hy - 1, SEDGE[3]); K.set(hx, hy - 2, SEDGE[2]);
};
// a fallen pale branch, forked; now and then foxfire on the rot
const WOOD = [hexC("#c2bca6"), hexC("#98927e"), hexC("#6a6656")];
const TEAL_C = hexC(TEAL);
const pixStick = (K, x, y, len, ang, seed) => {
  const k = K.k, x0 = x * k, y0 = y * k, x1 = (x + Math.cos(ang) * len) * k, y1 = (y + Math.sin(ang) * len * 0.5) * k;
  const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  const fx = x0 + (x1 - x0) * 0.6, fy = y0 + (y1 - y0) * 0.6, a2 = ang + (hash(seed, 1) < 0.5 ? 0.7 : -0.7);
  const pts = [];
  pixLine(x0, y0, x1, y1, (i, j, t) => pts.push([i, j, t, 0]));
  pixLine(fx, fy, fx + Math.cos(a2) * len * 0.35 * k, fy + Math.sin(a2) * len * 0.18 * k, (i, j, t) => pts.push([i, j, t, 1]));
  const on = new Set();
  for (const [i, j, , br] of pts) { on.add(i * 8192 + j); if (!br) on.add(steep ? (i + 1) * 8192 + j : i * 8192 + j + 1); }
  for (const key of on) { const i = Math.floor(key / 8192), j = key % 8192; if (!on.has((i + 1) * 8192 + j + 1)) K.shift(i + 1, j + 1, -0.3); }
  for (const [i, j, t, br] of pts) {
    if (br) { K.set(i, j, WOOD[1]); continue; }
    K.set(i, j, t > 0.94 ? WOOD[2] : WOOD[0]);
    if (steep) K.set(i + 1, j, WOOD[t > 0.94 ? 2 : 1]); else K.set(i, j + 1, WOOD[t > 0.94 ? 2 : 1]);
  }
  if (hash(seed, 9) < 0.2) { const [i, j] = pts[Math.floor(pts.length * 0.3)]; K.set(i, j, TEAL_C); K.set(i + 2, j + (steep ? 2 : 0), mixC(TEAL_C, WOOD[1], 0.5)); }
};
// the bones of the drowned
const BONES = { L: hexC("#f0e9d6"), B: hexC("#d0c8b2"), S: hexC("#968d78"), K: hexC("#2b2430"), N: hexC("#5a4e4a"), T: hexC("#b4ac96") };
const SKULL = ["..LLB..", ".LLBBB.", "LBBBBBS", "BKKBKKS", ".BBNBS.", "..STS.."];
const pixSkull = (K, x, y, seed) => stampPx(K, K.P(x) - 3, K.P(y) - 4, SKULL, BONES, -0.3, hash(seed, 7) < 0.3 ? 4 : 99);
const pixBone = (K, x0, y0, x1, y1) => {
  const a = [K.P(x0), K.P(y0)], b = [K.P(x1), K.P(y1)];
  pixLine(a[0] + 1, a[1] + 2, b[0] + 1, b[1] + 2, (i, j) => K.shift(i, j, -0.28));
  pixLine(a[0], a[1], b[0], b[1], (i, j, t) => { K.set(i, j, t < 0.45 ? BONES.L : BONES.B); K.set(i, j + 1, BONES.S); });
  for (const [e, s] of [[a, -1], [b, 1]]) {
    const [i, j] = e;
    K.set(i + s, j - 1, s < 0 ? BONES.L : BONES.B); K.set(i + s, j, s < 0 ? BONES.L : BONES.B); K.set(i + s, j + 1, BONES.B); K.set(i + s, j + 2, BONES.S);
    K.set(i, j - 1, BONES.B); K.set(i, j + 2, BONES.S); K.shift(i + s + 1, j + 3, -0.25);
  }
};
// a rusted helm trodden into the verge
const HELM = [".hHHM..", "hHMMMD.", "HMMRMDd", "MMMMDDd", ".rrrrr."];
const HELM_C = { h: hexC("#a29282"), H: hexC("#86786a"), M: hexC("#66584c"), D: hexC("#483e36"), d: hexC("#302a26"), R: hexC("#8e5c38"), r: hexC("#3a302a") };
// a flat stone sunk in the turf, moss on its crown
const pixStone = (K, x, y, rx, ry, col, seed) => {
  const cx = K.P(x), cy = K.P(y), RX = Math.max(1.5, rx * K.k), RY = Math.max(1, ry * K.k), T = tone3(col, 0.26, 0.34);
  const B = blobMask(RX, RY, seed, 0.14), inside = B.at;
  for (let j = -Math.ceil(RY) - 1; j <= Math.ceil(RY) + 1; j++) {
    for (let i = -Math.ceil(RX) - 1; i <= Math.ceil(RX) + 1; i++) {
      if (!inside(i, j)) { if (inside(i - 1, j - 1)) K.shift(cx + i, cy + j, -0.3); continue; }
      const lit = !inside(i, j - 1) || !inside(i - 1, j) ? 0 : !inside(i, j + 1) || !inside(i + 1, j) ? 2 : 1;
      K.set(cx + i, cy + j, T[lit]);
    }
  }
  const mc = MOSS_T[0];
  K.set(cx - 1, cy - Math.round(RY) + 1, mc[1]); K.set(cx, cy - Math.round(RY) + 1, mc[0]);
  if (hash(seed, 4) < 0.5) K.set(cx + 1, cy - Math.round(RY) + 2, mc[1]);
};

// A lawn of sphagnum: a drift of the bog's own colour over the turf —
// green, ochre, or a rust-and-green mosaic — made of knob-sized heads (a
// lit pixel, two mid, a shaded one), packed in its heart and thinning out
// through its ragged rim, so it never ends in a line. Flat: no shadow.
const LAWN_T = [["#76844a", "#5e6c36", "#4a562c"], ["#8e7e46", "#746838", "#5a522e"], ["#84503e", "#6a4034", "#4c5a2e"]].map((t) => t.map(hexC));
// (a head's shape: pixel offsets and tone — 2x2, 2x1, 1x2, a little L)
const KNOB = [[[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 2]], [[0, 0, 0], [1, 0, 1]], [[0, 0, 0], [0, 1, 2]], [[0, 0, 0], [1, 0, 1], [0, 1, 2]], [[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 2]]];
const pixLawn = (K, x, y, rx, ry, seed, T, a) => {
  const cx = K.P(x), cy = K.P(y), RX = rx * K.k, RY = ry * K.k;
  // heads on a loose, jostled step of two or three pixels, gathered by a
  // fine noise into little clumps with gaps between
  for (let j = -Math.ceil(RY * 1.3); j <= RY * 1.3; j += hash(j, seed + 7) < 0.3 ? 3 : 2) {
    for (let i = -Math.ceil(RX * 1.3) + ((hash(j, seed + 8) * 3) | 0); i <= RX * 1.3; i += hash(i * 7 + j, seed + 9) < 0.35 ? 3 : 2) {
      const wx = (cx + i) / K.k, wy = (cy + j) / K.k;
      // distance out, warped by a slow noise so the rim wanders
      const d = Math.hypot(i / RX, j / RY) + (vnoise(wx, wy, 5, seed) - 0.5) * 0.7;
      if (hash(seed + i * 3, j + 101) > 1.25 - d * 1.1 + (vnoise(wx, wy, 2.2, seed + 3) - 0.5) * 0.7) continue;
      const m = T === LAWN_T[2] && hash(i, j + seed) < 0.35 ? LAWN_T[0] : T;
      const pi = cx + i + ((hash(i, j + seed) * 3) | 0) - 1, pj = cy + j + ((hash(j + 3, i + seed) * 3) | 0) - 1;
      for (const [ox, oy, t] of KNOB[(hash(i + 5, j * 3 + seed) * KNOB.length) | 0]) K.set(pi + ox, pj + oy, m[t], a);
    }
  }
};

const nearPond = (x, y, m) => PONDS.some((p) => Math.abs(x - p.x) < p.w / 2 + m && Math.abs(y - p.y) < p.h / 2 + m);
const MIST = hexC("#b4c4bc"), PEAT_C = hexC("#1c221a");

// (this and paintFenRoad in steps, steps.js)
function* paintFenTurf(ctx, kit) {

  const { clear, SW } = kit;
  const H0 = (i, k) => hash(i + 7919, k);
  const R = REALM, K = pixKit(ctx), seed = (R.seed | 0) % 9973;
  yield;
  // fenPools: false (a dry board, the Barrowdowns): no standing water in the
  // turf at all — the hollows stay dry dips and the wood's floor is moss
  const wet = R.fenPools !== false;
  yield;
  // a blob of ground stepped darker (a hollow, a meadow's wet floor): the
  // upper-left rim a step deeper, the lower-right lip a step lighter
  const hollow = (x, y, rx, ry, sd, t, rim = true) => {
    const cx = K.P(x), cy = K.P(y), B = blobMask(rx * K.k, ry * K.k, sd, 0.35);
    for (let j = -B.Y; j <= B.Y; j++) {
      for (let i = -B.X; i <= B.X; i++) {
        if (!B.at(i, j)) continue;
        // (the rim eaten into by the turf, a pixel here and there)
        if ((!B.at(i - 1, j) || !B.at(i + 1, j) || !B.at(i, j - 1) || !B.at(i, j + 1)) && hash(cx + i, cy + j + sd) < 0.4) continue;
        K.set(cx + i, cy + j, PEAT_C, rim && j < 0 && (!B.at(i, j - 1) || !B.at(i - 1, j)) ? t + 0.04 : t);
        if (rim && j > 0 && !B.at(i, j + 1)) K.shift(cx + i, cy + j + 1, 0.04);
      }
    }
  };

  yield;
  // the wood's floor: dark peat, fallen pale limbs, moss and black pools,
  // and a low mist lying along the treeline
  if (FOREST) {
    const span = FOREST.edge === "left" ? H : W;
    const inWood = (x, y) => forestDepthAt(x, y) > 2 && nearestOnPath(x, y).d > PATH_HALF + 3 && !nearPond(x, y, 6) && !inRiver(x, y, 6);
    const items = [];
    for (let i = 0; i < 160; i++) {
      const u = H0(i, 1) * span, d = H0(i, 2) * 150;
      const x = FOREST.edge === "left" ? d : u, y = FOREST.edge === "left" ? u : d;
      if (inWood(x, y)) items.push([x, y, i]);
    }
    items.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of items) {
      const k = H0(i, 3);
      if (k < 0.3) pixMoss(K, x, y, 2 + H0(i, 4) * 2.6, i);
      else if (k < 0.5) pixStick(K, x, y, 5 + H0(i, 5) * 7, H0(i, 6) * Math.PI, i);
      else if (k < 0.62) { if (wet) pixPuddle(K, x, y, 3 + H0(i, 7) * 5, 1.5 + H0(i, 8) * 1.4, i, { pad: H0(i, 9) < 0.3 }); else pixMoss(K, x, y, 2 + H0(i, 4) * 2.6, i); }
      else if (k < 0.85) pixSedge(K, x, y, 0.7 + H0(i, 10) * 0.4, i, 5);
      else hollow(x, y, 6, 2.5, i, 0.22, false);
    }

    // the mist: two flat steps of pale, in long banks along the trees
    for (let u = 0; u < span; u += 18) {
      const b = FOREST.edge === "left" ? forestDepthAt(0, u) : forestDepthAt(u, 0);
      const x = FOREST.edge === "left" ? b - 6 + H0(u, 11) * 10 : u + H0(u, 12) * 8;
      const y = FOREST.edge === "left" ? u + H0(u, 13) * 8 : b - 6 + H0(u, 11) * 10;
      const rx = (22 + H0(u, 14) * 14) * K.k, ry = (6 + H0(u, 15) * 4) * K.k, cx = K.P(x), cy = K.P(y);
      const B = blobMask(rx, ry, u + 5, 0.25), Bi = blobMask(rx * 0.55, ry * 0.55, u + 5, 0.25);
      for (let j = -B.Y; j <= B.Y; j++) for (let i = -B.X; i <= B.X; i++) if (B.at(i, j)) K.set(cx + i, cy + j, MIST, Bi.at(i, j) ? 0.07 : 0.04);
    }
  }

  yield;
  // wet hollows: the ground sinks darker round a few black pools, moss
  // crowding their rims and sedge at their ends — the fen's texture,
  // gathered, with open turf between
  const hollows = [];
  for (let i = 0; i < 40 && hollows.length < (R.fenHollows ?? 9); i++) {
    yield;
    const x = 30 + H0(i, 20) * (SW - 60), y = 24 + H0(i, 21) * (H - 48);
    const rx = 14 + H0(i, 22) * 12, ry = 6 + H0(i, 23) * 5;
    if (!clear(x, y, ry + 6) || !clear(x - rx, y, 4) || !clear(x + rx, y, 4) || x > W - WALL_W - 24) continue;
    if (hollows.some(([hx, hy]) => Math.hypot(hx - x, (hy - y) * 1.6) < 70)) continue;
    hollows.push([x, y, rx, ry, i]);
  }
  yield;
  // sphagnum lawns: round most hollows, and a few loose on the open turf
  const lawns = [];
  for (const [x, y, rx, ry, i] of hollows) lawns.push([x + (H0(i, 141) - 0.5) * rx, y + (H0(i, 142) - 0.5) * ry, rx * (1.1 + H0(i, 143) * 0.5), ry * (1.3 + H0(i, 144) * 0.5), i]);
  for (let i = 0; i < 16 && lawns.length < hollows.length + 6; i++) {
    yield;
    const x = 20 + H0(i, 145) * (SW - 40), y = 16 + H0(i, 146) * (H - 32);
    if (x > W - WALL_W - 20 || !clear(x, y, 2)) continue;
    lawns.push([x, y, 12 + H0(i, 147) * 16, 5 + H0(i, 148) * 6, i + 60]);
  }
  for (const [x, y, rx, ry, i] of lawns) {
    yield;
    const t = H0(i, 149);
    pixLawn(K, x, y, rx, ry, i + 1300, LAWN_T[t < 0.55 ? 0 : t < 0.8 ? 1 : 2], 0.34);
  }
  for (const [x, y, rx, ry, i] of hollows) hollow(x, y, rx, ry, i + 400, 0.14);
  const pools = [];
  for (const [x, y, rx, ry, i] of hollows) {
    yield;
    // one pool the biggest; the others a half its size or so, stepped off
    // it on a slant — never a matched pair side by side
    const n = 1 + Math.floor(H0(i, 24) * 2.6), side = H0(i, 31) < 0.5 ? -1 : 1;
    const x0 = x + (H0(i, 25) - 0.5) * rx * 0.3 - side * rx * (n > 1 ? 0.18 : 0), y0 = y + (H0(i, 26) - 0.5) * ry * 0.3;
    const rx0 = 5 + H0(i, 27) * 5, ry0 = 1.8 + H0(i, 28) * 1.4;
    for (let q = 0; q < n; q++) {
      const f = q ? 0.4 + H0(i * 5 + q, 27) * 0.2 : 1, hq = (m) => H0(i * 5 + q, m);
      const prx = rx0 * f * (q ? 0.85 + hq(32) * 0.3 : 1), pry = Math.max(1.3, ry0 * f * (q ? 0.9 + hq(28) * 0.5 : 1));
      const sx = q ? side * (q === 1 ? 1 : -0.4) : 0;
      const px = x0 + sx * (rx0 + prx) * 0.8 + (hq(25) - 0.5) * 2, py = y0 + (q ? (q & 1 ? 1 : -1) * ry * 0.5 * (0.7 + hq(26) * 0.3) : 0);
      if (wet && clear(px, py, prx + 3)) pools.push([px, py, prx, pry, i * 5 + q, q === 0 && prx > 7 && H0(i, 29) < 0.6]);
    }
  }
  yield;
  // standing water loose in the turf, a few
  for (let i = 0; i < (wet ? 12 : 0); i++) {
    yield;
    const x = H0(i, 40) * SW, y = H0(i, 41) * H;
    const rx = 2.6 + H0(i, 42) * 4, ry = 1.3 + H0(i, 43) * 1.4;
    if (!clear(x, y, rx + 6) || x > W - WALL_W - 20 || hollows.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 34)) continue;
    pools.push([x, y, rx, ry, i + 50, false]);
  }
  for (const [x, y, rx, ry, sd, pad] of pools) pixPuddle(K, x, y, rx, ry, sd, { pad });
  yield;
  // round the hollows' rims: cushions of moss, sedge at the ends, cotton
  const rims = [];
  for (const [x, y, rx, ry, i] of hollows) {
    yield;
    const n = 5 + Math.floor(H0(i, 30) * 5);
    for (let q = 0; q < n; q++) {
      const a = H0(i * 11 + q, 31) * Math.PI * 2, d = 0.75 + H0(i * 11 + q, 32) * 0.4;
      const mx = x + Math.cos(a) * rx * d, my = y + Math.sin(a) * ry * d;
      if (!clear(mx, my, 3) || pools.some(([px, py, prx, pry]) => ((mx - px) / (prx + 2.5)) ** 2 + ((my - py) / (pry + 2.5)) ** 2 < 1)) continue;
      const k = H0(i * 11 + q, 33);
      rims.push([mx, my, k < 0.5 ? "moss" : k < 0.88 ? "sedge" : "cotton", i * 11 + q]);
    }
  }

  yield;
  // look B, peat patches: wet dark ground in blotches on the open turf
  for (let i = 0; i < 24; i++) {
    yield;
    const x = 24 + H0(i, 170) * (SW - 48), y = 20 + H0(i, 171) * (H - 40), rx = 9 + H0(i, 172) * 11, ry = 4 + H0(i, 173) * 3.5;
    if (x > W - WALL_W - 24 || !clear(x, y, ry + 4) || !clear(x - rx, y, 3) || !clear(x + rx, y, 3)) continue;
    hollow(x, y, rx, ry, i + 1700, 0.3, false);
  }

  yield;
  // sphagnum in colonies over the open turf, fewer
  for (let i = 0; i < 26; i++) {
    yield;
    const cx = H0(i, 34) * SW, cy = H0(i, 35) * H, n = 1 + Math.floor(H0(i, 36) * 3);
    for (let k = 0; k < n; k++) {
      const x = cx + (H0(i * 5 + k, 37) - 0.5) * 16, y = cy + (H0(i * 5 + k, 38) - 0.5) * 7;
      if (clear(x, y, 4)) rims.push([x, y, "moss", i * 7 + k + 3000]);
    }
  }
  rims.sort((a, b) => a[1] - b[1]);
  for (const [x, y, kind, sd] of rims) {
    yield;
    if (kind === "moss") pixMoss(K, x, y, 1.6 + hash(sd, 1) * 2.2, sd);
    else if (kind === "sedge") pixSedge(K, x, y, 0.6 + hash(sd, 2) * 0.35, sd, 4 + Math.floor(hash(sd, 3) * 3));
    else pixCotton(K, x, y, sd, 0.9);
  }

  yield;
  // sedge meadows: wide soft stands of it where the ground is wettest,
  // straw-pale at the tips, the odd bog-cotton head over them
  const reedy = !!R.fenReeds;
  for (let i = 0; i < (R.fenMeadows ?? 11); i++) {
    yield;
    const cx = 30 + H0(i, 120) * (SW - 60), cy = 20 + H0(i, 121) * (H - 40);
    const rx = 18 + H0(i, 122) * 22, ry = 7 + H0(i, 123) * 7;
    if (!clear(cx, cy, 10)) continue;
    // its wet floor, a step darker (only where the turf is open)
    const fx = K.P(cx + 1), fy = K.P(cy + 1.5), B = blobMask(rx * K.k, ry * K.k * 0.85, i + 900, 0.25);
    const open = new Map(), openAt = (px, py) => {
      const key = (px >> 2) * 4096 + (py >> 2);
      if (!open.has(key)) open.set(key, clear(((px >> 2) * 4 + 2) / K.k, ((py >> 2) * 4 + 2) / K.k, 1));
      return open.get(key);
    };
    for (let j = -B.Y; j <= B.Y; j++) {
      for (let q = -B.X; q <= B.X; q++) {
        if (!B.at(q, j) || !openAt(fx + q, fy + j)) continue;
        K.set(fx + q, fy + j, PEAT_C, 0.1);
      }
    }
    const n = Math.round((rx * ry) / 8);
    const tufts = [];
    for (let k = 0; k < n; k++) {
      const a = H0(i * 61 + k, 124) * Math.PI * 2, d = Math.sqrt(H0(i * 61 + k, 125));
      const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      if (clear(x, y, 4)) tufts.push([x, y, k]);
    }
    tufts.sort((p, q) => p[1] - q[1]);
    for (const [x, y, k] of tufts) {
      const edge = 1 - Math.hypot((x - cx) / rx, (y - cy) / ry);
      pixSedge(K, x, y, 0.55 + edge * 0.6 + H0(k, 126) * 0.2, i * 97 + k, 4 + Math.floor(H0(k, 132) * 2), H0(k, 128) < 0.42 ? SEDGE_PALE : SEDGE);
      if (H0(k + i * 3, 129) < 0.05) pixCotton(K, x + 1, y, i * 13 + k, 0.8);
      else if (reedy && H0(k, 130) < 0.12) pixBulrush(K, x, y, 0.8 + H0(k, 131) * 0.4, k);
    }
  }

  yield;
  // lone sedge, gathered into loose drifts by a slow noise
  for (let i = 0; i < 185; i++) {
    yield;
    const x = H0(i, 50) * SW, y = H0(i, 51) * H;
    if (vnoise(x, y, 90, seed + 3) < 0.52 || !clear(x, y, 4)) continue;
    pixSedge(K, x, y, 0.55 + H0(i, 52) * 0.45, i + 700, 3 + Math.floor(H0(i, 53) * 3), H0(i, 54) < 0.25 ? SEDGE_PALE : SEDGE);
  }
  yield;
  // bog-cotton in drifts, the fen's white flowers
  for (let i = 0; i < 32; i++) {
    yield;
    const cx = H0(i, 60) * SW, cy = H0(i, 61) * H, n = 3 + Math.floor(H0(i, 62) * 4);
    for (let k = 0; k < n; k++) {
      const x = cx + (H0(i * 7 + k, 63) - 0.5) * 28, y = cy + (H0(i * 7 + k, 64) - 0.5) * 12;
      if (clear(x, y, 5)) pixCotton(K, x, y, i * 11 + k, 0.8 + H0(i * 7 + k, 65) * 0.3);
    }
  }

  yield;
  // the banks of the meres and rivers: moss and sedge crowding the water,
  // just back from the bank the water itself paints
  const bank = [];
  for (const p of PONDS) {
    yield;
    const rx = p.w / 2, ry = p.h / 2, n = Math.round((rx + ry) / 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + H0(i, p.x) * 0.3, j = H0(i, p.y) * 5;
      const x = p.x + Math.cos(a) * (rx + 12 + j), y = p.y + Math.sin(a) * (ry + 10 + j * 0.6);
      if (nearestOnPath(x, y).d < PATH_HALF + 3 || x > W - WALL_W - 8 || inRiver(x, y, 10)) continue;
      bank.push([x, y, H0(i, 70) < 0.5 ? "sedge" : "moss", i + p.x * 3]);
    }
  }
  for (const rv of RIVERS) {
    yield;
    let acc = 0;
    for (const sg of rv.segs) {
      for (let d = 0; d < sg.len; d += 8) {
        const k = (acc + d) | 0, t = d / sg.len;
        const x0 = sg.x1 + (sg.x2 - sg.x1) * t, y0 = sg.y1 + (sg.y2 - sg.y1) * t;
        const nx = -(sg.y2 - sg.y1) / sg.len, ny = (sg.x2 - sg.x1) / sg.len;
        for (const side of [-1, 1]) {
          if (H0(k, side + 80) < 0.45) continue;
          const off = rv.w / 2 + 12 + H0(k, side + 83) * 5;
          const x = x0 + nx * off * side, y = y0 + ny * off * side;
          if (nearestOnPath(x, y).d < PATH_HALF + 4 || x > W - WALL_W - 8 || x < 2 || y < 2 || y > H - 2 || inRiver(x, y, 9)) continue;
          bank.push([x, y, H0(k, side + 86) < 0.6 ? "sedge" : "moss", k * 3 + side]);
        }
      }
      acc += sg.len;
    }
  }
  bank.sort((a, b) => a[1] - b[1]);
  for (const [x, y, kind, sd] of bank) {
    yield;
    if (kind === "moss") pixMoss(K, x, y, 1.5 + hash(sd, 1) * 1.8, sd);
    else pixSedge(K, x, y, 0.7 + hash(sd, 2) * 0.4, sd, 5, hash(sd, 3) < 0.3 ? SEDGE_PALE : SEDGE);
  }

  yield;
  // the bones of the drowned, and pale sticks, lying in the grass
  for (let i = 0; i < 18; i++) {
    yield;
    const x = H0(i, 90) * SW, y = H0(i, 91) * H;
    if (!clear(x, y, 5)) continue;
    const k = H0(i, 92);
    if (k < 0.35) pixSkull(K, x, y, i);
    else if (k < 0.62) pixBone(K, x - 2.4, y, x + 2.4, y + (H0(i, 94) - 0.5) * 2);
    else pixStick(K, x, y, 6 + H0(i, 95) * 6, H0(i, 96) * Math.PI, i);
  }
  yield;
  // the odd flat stone sunk in the turf
  const stoneCol = mix(STONE, R.GRASS_DK, 0.3);
  for (let i = 0; i < 12; i++) {
    yield;
    const x = H0(i, 100) * SW, y = H0(i, 101) * H;
    if (!clear(x, y, 6)) continue;
    pixStone(K, x, y, 2.4 + H0(i, 102) * 2, 1.2 + H0(i, 103), stoneCol, i);
  }

  K.flush();

}

// ---- the causeway: sunken flagstones, old planks, bones in the verge ---
// The old paving is laid in COURSES across the road, each cut into slabs of
// mixed widths; round a bend the courses fan like a wheel's spokes, so the
// slabs turn wedge-shaped instead of breaking apart. Stretches of it
// surface through the bone-dust (most by the bridges, whose approaches were
// paved), half-buried at their ends; the stones are the fen's drowned
// grey-green, a lit top edge, a shaded foot, dark joints with moss in them.
const SLAB = ["#7d7f70", "#858370", "#76796b", "#8a8674", "#72766a"].map(hexC), ALGAE = hexC("#5c6a4c");
const LICHEN_C = hexC("#a8a66e"), MOSS_J = [hexC("#4c6434"), hexC("#5e783e")];
// drowned boards, bleached nearly to the dust's own grey
const PLANK = { lit: hexC("#9a927e"), a: hexC("#7a7262"), b: hexC("#827a68"), c: hexC("#76705e"), dk: hexC("#5a5244"), grain: hexC("#6c6556"), nail: hexC("#3e3834"), rust: hexC("#7a5c44") };
const BG_WET = hexC("#22302c");
const MUD = [hexC("#4a4436"), hexC("#544c3c"), hexC("#2c3a34")];

function* paintFenRoad(ctx) {

  const R = REALM, K = pixKit(ctx), k = K.k, seed = (R.seed | 0) % 9973;
  const main = hexC(R.PATH_MAIN);
  const H0 = (i, q) => hash(i + 104729, q);
  const ok = (x, y, m = 4) => x > m && x < W - WALL_W - 16 && y > m && y < H - m && !inRiver(x, y, 10);
  const onBridge = (d, m) => BRIDGES.some((b) => d > b.d0 - m && d < b.d1 + m);
  yield;
  // the road's frame at d: where it is, and its normal (a tangent smoothed
  // over a few units, so the courses fan evenly round a bend)
  const frame = (d) => {
    const [x, y] = posAt(d), [ax, ay] = posAt(Math.max(0, d - 8)), [bx, by] = posAt(Math.min(TOTAL_LEN, d + 8));
    const L = Math.hypot(bx - ax, by - ay) || 1;
    return [x, y, -(by - ay) / L, (bx - ax) / L];
  };
  yield;
  // how wet the road is at a point: by a mere or a river
  const wetAt = (x, y) => {
    let w = 0;
    for (const p of PONDS) w = Math.max(w, 1 - Math.hypot((x - p.x) / (p.w / 2 + 50), (y - p.y) / (p.h / 2 + 50)));
    if (RIVERS.length && inRiver(x, y, 40)) w = Math.max(w, inRiver(x, y, 20) ? 0.8 : 0.5);
    return w;
  };

  yield;
  // bone-dust: pale flecks over the whole causeway
  for (let d = 0; d < TOTAL_LEN; d += 1.6) {
    yield;
    const [x, y] = posAt(d), a = angleAt(d) + Math.PI / 2, hd = (d * 10) | 0;
    const off = (H0(hd, 1) - 0.5) * PATH_HALF * 1.8;
    const px = x + Math.cos(a) * off, py = y + Math.sin(a) * off;
    if (!ok(px, py)) continue;
    const pale = H0(hd, 2) < 0.6;
    K.set(K.P(px), K.P(py), pale ? hexC("#d8d0bc") : mixC(main, DUSK, 0.3), 0.5);
    if (H0(hd, 3) < 0.3) K.set(K.P(px) + 1, K.P(py), pale ? hexC("#d8d0bc") : mixC(main, DUSK, 0.3), 0.4);
  }

  yield;
  // ---- where the old planks lie: across the wettest straight stretch ----
  let best = -1, bestD = 0;
  for (let dd = 150; dd < TOTAL_LEN - 120; dd += 10) {
    yield;
    const [x, y] = posAt(dd);
    if (!ok(x, y, 10) || onBridge(dd, 110)) continue;
    if (Math.abs(angleAt(dd - 24) - angleAt(dd + 24)) > 0.02) continue;
    // (the raft's corners well clear of a mere's bank, which would cut it)
    const an = angleAt(dd) + Math.PI / 2, cs = Math.cos(an) * (PATH_HALF - 1), sn = Math.sin(an) * (PATH_HALF - 1);
    const mere = (x2, y2) => PONDS.some((p) => ((x2 - p.x) / (p.w / 2 + 6)) ** 2 + ((y2 - p.y) / (p.h / 2 + 6)) ** 2 < 1) || inRiver(x2, y2, 8);
    if ([dd - 18, dd, dd + 18].some((e) => { const [ex, ey] = posAt(e); return mere(ex + cs, ey + sn) || mere(ex - cs, ey - sn); })) continue;
    const wet = wetAt(x, y) + H0(dd, 9) * 0.2;
    if (wet > best) { best = wet; bestD = dd; }
  }
  const planks = best > 0.22;


  yield;
  // ---- the paving ----
  // where the old causeway surfaces: a slow wave along the road, and the
  // bridges' approaches; never under the planks
  const wave = (d) => { const t = d / 64 + seed * 0.37, i = Math.floor(t), u = smooth01(t - i); return hash(i, seed + 5) * (1 - u) + hash(i + 1, seed + 5) * u; };
  const expo = (d) => {
    let e = smooth01((wave(d) - 0.56) / 0.2);
    for (const b of BRIDGES) { const g = Math.min(Math.abs(d - b.d0), Math.abs(d - b.d1)); if (g < 46) e = Math.max(e, smooth01(1 - g / 46)); }
    if (planks) e *= smooth01((Math.abs(d - bestD) - 22) / 14);
    return e * smooth01((d - 40) / 30) * smooth01((TOTAL_LEN - 40 - d) / 30);
  };
  yield;
  // which way a stretch's front leans across the road: its ends advance
  // stone by stone on a slant, never in a straight line (the lean turns now
  // and then along the road)
  const lean = (d) => (hash(Math.floor(d / 120 + seed * 0.13), seed + 9) < 0.5 ? -1 : 1);
  const slabs = [];
  const INNER = PATH_HALF - 4;
  for (let d = 24 + H0(1, 4) * 6, row = 0; d < TOTAL_LEN - 36; row++) {
    yield;
    const depth = 7.5 + H0(row, 5) * 4.5, d1 = d + depth, dm = (d + d1) / 2;
    if (Math.max(expo(dm - 18), expo(dm), expo(dm + 18)) > 0.04 && !onBridge(dm, depth / 2 + 3)) {
      // each course reaches its own way out toward the verges, and one in
      // three holds a long stone
      const inner = INNER + (H0(row, 40) - 0.5) * 6;
      const long = H0(row, 41) < 0.33 ? Math.floor(H0(row, 42) * 4) : -1;
      let a = -inner - H0(row, 6) * 7;
      for (let c = 0; a < inner; c++) {
        const sd = row * 31 + c;
        const b = Math.min(inner + 2, a + (c === long ? 14 + H0(sd, 43) * 5 : 7.5 + H0(sd, 7) * 6.5));
        const a0 = Math.max(a, -inner), mid = (a0 + b) / 2;
        a = b;
        if (b - a0 < 3.5) continue;
        // how far this stone has surfaced: the stretch at its own (slanted,
        // jostled) place along the road, less toward the verges, where the
        // dust eats the edge in runs; never under the planks
        const dS = dm + lean(dm) * (mid / INNER) * 10 + (H0(sd, 40) - 0.5) * 14;
        const [dm0x, dm0y] = posAt(dm);
        const vg = smooth01((Math.abs(mid) - (INNER - 12)) / 8) * (0.25 + 0.5 * vnoise(dm, mid > 0 ? 300 : 0, 40, seed + 23));
        let v = expo(dS) * (1 - (mid / PATH_HALF) ** 2 * 0.6) - vg + (H0(sd, 8) - 0.5) * 0.4;
        if (planks) v *= smooth01((Math.abs(dm - bestD) - 20) / 12);
        if (v <= 0.28) continue;
        const edge = Math.abs(mid) > INNER - 9;
        // (now and then a stone is gone: its bed holds dust, or rainwater)
        const gone = H0(sd, 30) < (edge ? 0.15 : 0.05);
        const pool = gone && v > 0.5 && !edge && H0(sd, 32) < 0.2 + wetAt(dm0x, dm0y) * 0.6;
        if (gone && !pool) continue;
        // corners: the front and back of each stone shoved a little along
        // the road and jostled, so no joint runs on like a ruler line
        const [x0, y0, nx0, ny0] = frame(d + H0(sd, 44) * 0.7), [x1, y1, nx1, ny1] = frame(d1 - H0(sd, 45) * 0.7);
        const J = (q) => (H0(sd, q) - 0.5) * 1.4;
        const q = [
          [x0 + nx0 * a0 + J(10), y0 + ny0 * a0 + J(11)], [x0 + nx0 * b + J(12), y0 + ny0 * b + J(13)],
          [x1 + nx1 * b + J(14), y1 + ny1 * b + J(15)], [x1 + nx1 * a0 + J(16), y1 + ny1 * a0 + J(17)],
        ];
        const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
        for (const p of q) { p[0] += (cx - p[0]) * 0.07; p[1] += (cy - p[1]) * 0.07; }
        // only a true four-sided stone, and none a sliver at a bend's hub
        if (Math.hypot(q[1][0] - q[2][0], q[1][1] - q[2][1]) < 3 || Math.hypot(q[0][0] - q[3][0], q[0][1] - q[3][1]) < 3) continue;
        let sgn = 0, good = true;
        for (let s2 = 0; s2 < 4 && good; s2++) {
          const [ax, ay] = q[s2], [bx2, by2] = q[(s2 + 1) % 4], [cx2, cy2] = q[(s2 + 2) % 4];
          const cr = (bx2 - ax) * (cy2 - by2) - (by2 - ay) * (cx2 - bx2);
          if (Math.abs(cr) < 4) good = false;
          else if (!sgn) sgn = Math.sign(cr);
          else if (Math.sign(cr) !== sgn) good = false;
        }
        if (!good || !ok(cx, cy, 6)) continue;
        const wet = wetAt(cx, cy), look = H0(sd, 31);
        let col = mixC(SLAB[Math.floor(H0(sd, 9) * SLAB.length)], main, 0.3);
        // some sunk and darker, some green with the wet, some browned, the odd pale one
        if (look < 0.2) col = mixC(col, DUSK, 0.12);
        else if (look < 0.3) col = mixC(col, ALGAE, 0.26);
        else if (look < 0.4) col = mixC(col, hexC("#645a4e"), 0.3);
        else if (look > 0.93) col = mixC(col, SUNL, 0.05);
        if (wet > 0) col = mixC(col, ALGAE, wet * 0.3);
        // a stone at full exposure may still lie half under a drift; a drift
        // comes in from one side — the verge, or where the stretch sinks
        // again — with a softly wandering edge
        let cover = null;
        if (!pool && (v < 0.55 || H0(sd, 46) < 0.2)) {
          const [, , fnx, fny] = frame(dm), f = v < 0.55 ? 0.15 + smooth01((0.55 - v) / 0.27) * 0.45 : 0.18 + H0(sd, 47) * 0.25;
          let ux, uy;
          if (edge && H0(sd, 48) < 0.6) { ux = fnx * Math.sign(mid); uy = fny * Math.sign(mid); }
          else if (v < 0.55) { const sg = expo(dS + 6) < expo(dS - 6) ? 1 : -1; ux = fny * sg; uy = -fnx * sg; }
          else { const an = H0(sd, 49) * 6.283; ux = Math.cos(an); uy = Math.sin(an); }
          const tw = (H0(sd, 50) - 0.5) * 0.8, cu = Math.cos(tw), su = Math.sin(tw);
          [ux, uy] = [ux * cu - uy * su, ux * su + uy * cu];
          const hx = Math.max(...q.map(([x, y]) => (x - cx) * ux + (y - cy) * uy));
          cover = { ux, uy, cx, cy, c: hx * (1 - 2 * f) };
        }
        slabs.push({ q, v, sd, wet, sgn, pool, cover, T: tone3(col, 0.27, 0.34), crack: H0(sd, 19) < 0.22, lichen: H0(sd, 20) < 0.14, edge });
      }
    }
    d = d1;
  }

  yield;
  // rasterise, a row at a time: which slab each pixel belongs to (pixel
  // centres inside all four edges), and whether the dust has buried it; a
  // stone that shows less than two-fifths of itself is left to the dust
  const PW = K.PW, PH = K.PH, SID = new Uint16Array(PW * PH), VIS = new Uint8Array(PW * PH), done = new Uint8Array(PW * PH);
  slabs.forEach((s, si) => {
    const P = s.q.map(([x, y]) => [x * k, y * k]);
    s.i0 = Math.max(1, Math.floor(Math.min(P[0][0], P[1][0], P[2][0], P[3][0])) - 1); s.i1 = Math.min(PW - 2, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0], P[3][0])) + 1);
    s.j0 = Math.max(1, Math.floor(Math.min(P[0][1], P[1][1], P[2][1], P[3][1])) - 1); s.j1 = Math.min(PH - 2, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1], P[3][1])) + 1);
    const C = s.cover;
    let tot = 0, vis = 0;
    for (let j = s.j0; j <= s.j1; j++) {
      const py = j + 0.5;
      let lo = -Infinity, hi = Infinity;
      for (let e = 0; e < 4; e++) {
        const ax = P[e][0], ay = P[e][1], bx = P[(e + 1) % 4][0], by = P[(e + 1) % 4][1];
        // (bx-ax)(py-ay) - (by-ay)(px-ax) has the quad's own sign inside
        const ca = -(by - ay) * s.sgn, cb = ((bx - ax) * (py - ay) + (by - ay) * ax) * s.sgn;
        if (ca > 1e-9) lo = Math.max(lo, -cb / ca);
        else if (ca < -1e-9) hi = Math.min(hi, -cb / ca);
        else if (cb < 0) { lo = Infinity; break; }
      }
      for (let i = Math.max(s.i0, Math.ceil(lo - 0.5)); i <= Math.min(s.i1, Math.floor(hi - 0.5)); i++) {
        const p = j * PW + i;
        SID[p] = si + 1;
        VIS[p] = !C || ((i + 0.5) / k - C.cx) * C.ux + ((j + 0.5) / k - C.cy) * C.uy <= C.c + (vnoise(i / k, j / k, 2.5, seed + 17) - 0.5) * 2.2 ? 1 : 0;
        tot++; vis += VIS[p];
      }
    }
    if (vis < tot * 0.4) {
      s.cut = true;
      for (let j = s.j0; j <= s.j1; j++) for (let i = s.i0; i <= s.i1; i++) if (SID[j * PW + i] === si + 1) VIS[j * PW + i] = 0;
    }
  });

  const isPool = (p) => SID[p] && VIS[p] && slabs[SID[p] - 1].pool;
  slabs.forEach((s, si) => {
    if (s.cut) return;
    const id = si + 1, T = s.T;
    // a crack: a dark line wandering down across the stone
    const crack = new Set();
    if (s.crack && !s.pool) {
      let ci = Math.round((s.i0 + s.i1) / 2 + (H0(s.sd, 21) - 0.5) * (s.i1 - s.i0) * 0.5), cj = s.j0;
      while (cj <= s.j1) { crack.add(cj * PW + ci); cj++; if (H0(s.sd * 7 + cj, 22) < 0.45) ci += H0(s.sd + cj, 23) < 0.5 ? -1 : 1; }
    }
    // a spot or two of lichen
    const lx = s.lichen ? Math.round(s.i0 + 2 + H0(s.sd, 24) * (s.i1 - s.i0 - 4)) : -99, ly = Math.round(s.j0 + 2 + H0(s.sd, 25) * (s.j1 - s.j0 - 4));
    const midJ = (s.j0 + s.j1) / 2;
    for (let j = s.j0; j <= s.j1; j++) {
      for (let i = s.i0; i <= s.i1; i++) {
        const p = j * PW + i;
        if (done[p]) continue;
        const own = SID[p];
        if (own === id && VIS[p]) {
          done[p] = 1;
          const up = SID[p - PW] === id, dn = SID[p + PW] === id, lf = SID[p - 1] === id, rt = SID[p + 1] === id;
          // worn corners: the stone's corner pixel is gone, a chip of dust
          if ((!up || !dn) && (!lf || !rt)) { K.shift(i, j, !up ? -0.06 : -0.16); continue; }
          if (s.pool) {
            // rain standing in an empty bed: the far rim's cut face and its
            // shadow, the dark water, the sky lying in its lower half, a
            // pale lap at the near rim
            const up2 = SID[p - PW * 2] === id;
            const c = !up ? PUD_BED.face : !up2 ? PUD_BED.dk : !dn ? PUD_BED.lap : j > midJ + 0.5 || (j > midJ - 0.5 && (i + j) & 1) ? PUD_BED.sky : PUD_BED.body;
            K.set(i, j, c);
            continue;
          }
          let c = T[1];
          const hh = hash(i * 3 + s.sd, j);
          if (!up) c = mixC(T[0], SUNL, 0.14);             // the pale lip
          else if (!dn || !rt) c = T[2];
          else if (!lf) c = mixC(T[0], T[1], 0.5);
          else {
            // the face mottled: worn-smooth sheen and stained hollows in
            // soft clumps, a pit or a fleck here and there
            const st = vnoise(i / k + s.sd * 7, j / k, 2.2, seed + 41);
            if (st > 0.68) c = mixC(T[1], T[2], 0.32);
            else if (st < 0.26) c = mixC(T[0], T[1], 0.7);
            if (hh < 0.03) c = mixC(T[1], T[2], 0.75);
            else if (hh > 0.978) c = T[0];
          }
          if (crack.has(p) && up && dn) c = mixC(T[2], DUSK, 0.15);
          if (up && dn && lf && rt && Math.abs(i - lx) + Math.abs(j - ly) * 1.5 < 2.2 + hash(i, j + 3)) c = mixC(T[1], LICHEN_C, 0.6);
          if (s.wet > 0.3 && !dn && hash(i, j + 7) < s.wet * 0.5) c = MOSS_J[0];
          // look B, the wet sheen: a drowned flag is darker where the water
          // lies in its worn hollows, with a short pale glint on one of them
          if (s.wet > 0.22 && up && dn && lf && rt) {
            const sh = vnoise(i / k + s.sd * 3, j / k, 1.8, seed + 63);
            if (sh > 0.78 - s.wet * 0.2) c = mixC(c, BG_WET, 0.36);
            if (sh > 0.82 && hash(i, j + 91) < 0.18) c = mixC(c, TEAL_C, 0.32);
          }
          // the drift lying over the rest of it throws a little shade
          if ((up && !VIS[p - PW]) || (lf && !VIS[p - 1])) c = mixC(c, T[2], 0.5);
          K.set(i, j, c);
        } else if (!VIS[p]) {
          // dust drifted over part of this same stone: the drift's edge
          // catches the sun where the stone lies up-left of it, and turns
          // into shade where it lies down-right
          const bare = (q) => own && SID[q] === own && VIS[q];
          if (bare(p - PW) || bare(p - 1)) { done[p] = 1; K.shift(i, j, 0.08); continue; }
          if (bare(p + PW) || bare(p + 1)) { done[p] = 1; K.shift(i, j, -0.07); continue; }
          // a joint: the gap beside a stone — deep on its shaded side (but
          // never where the dust runs on over the same stone); below a
          // water-filled bed, the near rim's lit lip
          const nb = (q) => VIS[q] && SID[q] !== own;
          const below = nb(p - PW) || nb(p - 1), above = nb(p + PW) || nb(p + 1);
          if (!below && !above) continue;
          done[p] = 1;
          if (isPool(p - PW)) { K.shift(i, j, 0.16); continue; }
          const src = slabs[SID[below ? (nb(p - PW) ? p - PW : p - 1) : (nb(p + PW) ? p + PW : p + 1)] - 1];
          if (hash(i + src.sd, j * 3) < 0.15 + src.wet * 0.4 + (src.edge ? 0.14 : 0)) K.set(i, j, MOSS_J[hash(i, j) < 0.5 ? 0 : 1]);
          else if (hash(i * 5, j + src.sd) < 0.12) continue;      // a broken joint: dust has filled it
          else K.shift(i, j, below ? -0.3 : -0.1);
        }
      }
    }
    // the sky's glint on a pool
    if (s.pool) {
      const gj = Math.round(midJ + (s.j1 - midJ) * 0.35), gi = Math.round(s.i0 + (s.i1 - s.i0) * 0.3);
      for (let q = 0; q < 3; q++) if (SID[gj * PW + gi + q] === id && SID[(gj + 1) * PW + gi + q] === id) K.set(gi + q, gj, q ? PUD_BED.glint : PUD_BED.star);
    }
  });


  yield;
  // ---- the old planks: a raft of bleached boards laid across the road,
  // sunk in the wet — each shoved its own way, one or two broken off short,
  // one or two gone (their gap standing with water), the ends and one
  // corner drifted over with dust, so the raft has no straight outline ----
  if (planks) {
    const [bx, by] = posAt(bestD), ang = angleAt(bestD), tx = Math.cos(ang), ty = Math.sin(ang), nx = -ty, ny = tx;
    const HALF = PATH_HALF - 8;
    const loc = (i, j) => { const x = (i + 0.5) / k - bx, y = (j + 0.5) / k - by; return [x * tx + y * ty, x * nx + y * ny]; };
    const nB = 6 + (H0(3, 50) < 0.5 ? 1 : 0), pitch = [];
    let span = 0;
    for (let q = 0; q < nB; q++) { pitch.push(3.5 + H0(q, 54) * 1.6); span += pitch[q]; }
    const g1 = 1 + Math.floor(H0(3, 51) * (nB - 2)), g2 = H0(3, 52) < 0.3 ? 1 + Math.floor(H0(3, 53) * (nB - 2)) : -1;
    const boards = [], holes = [];
    for (let q = 0, u = -span / 2; q < nB; q++) {
      const h = (n) => H0(q + 9, n), c0 = u + pitch[q] / 2 + (h(13) - 0.5) * 0.3, w2 = pitch[q] / 2 - 0.25 - h(15) * 0.3;
      u += pitch[q];
      const slide = (h(18) - 0.5) * 4;
      let e0 = -HALF + (h(11) - 0.5) * 12 + slide, e1 = HALF + (h(12) - 0.5) * 12 + slide;
      if (q === g1 || q === g2) { holes.push({ c0, w2: pitch[q] / 2 + 0.4, e0: e0 * 0.75, e1: e1 * 0.75, tilt: 0, q: -1 }); continue; }
      // broken off short: one half of it gone
      if (h(19) < 0.3) { if (h(20) < 0.5) e1 = (e0 + e1) / 2 + (h(21) - 0.5) * 6; else e0 = (e0 + e1) / 2 + (h(21) - 0.5) * 6; }
      boards.push({ q, c0, w2, e0, e1, tilt: (h(17) - 0.5) * 0.12, base: [PLANK.a, PLANK.b, PLANK.c][Math.floor(h(22) * 3)] });
    }
    const rot = (B, uu, e) => hash(Math.floor((uu + 5) * k) + B.q * 17, e) * (B.q < 0 ? 0 : 1.6);
    const inB = (B, u, v) => { const uu = u - B.c0 - v * B.tilt; return uu > -B.w2 && uu < B.w2 && v > B.e0 + rot(B, uu, 1) && v < B.e1 - rot(B, uu, 2); };
    const boxOut = (B, u, v) => Math.max(Math.abs(u - B.c0 - v * B.tilt) - B.w2, v - B.e1, B.e0 - v);
    // the dust drifted over the ends and one corner
    const su = H0(3, 55) < 0.5 ? -1 : 1, sv = H0(3, 56) < 0.5 ? -1 : 1;
    const buried = (u, v) => vnoise(u, v, 2.4, seed + 51) + smooth01((Math.abs(v) - HALF + 7) / 8) * 0.5
      + smooth01(1 - Math.hypot(u - (su * span) / 2, v - sv * HALF) / 13) * 0.75 > 1.02;
    const R0 = Math.ceil((HALF + 10) * k), ci = K.P(bx), cj = K.P(by);
    const at = new Map();
    const what = (i, j) => {
      const key = i * 8192 + j;
      let w = at.get(key);
      if (w !== undefined) return w;
      const [u, v] = loc(i, j);
      w = 0;
      for (let b = 0; b < boards.length; b++) if (inB(boards[b], u, v)) { w = b + 1; break; }
      if (w && buried(u, v)) w = -1;
      at.set(key, w);
      return w;
    };
    for (let j = cj - R0; j <= cj + R0; j++) {
      for (let i = ci - R0; i <= ci + R0; i++) {
        const [u, v] = loc(i, j), w = what(i, j);
        if (w > 0) {
          const B = boards[w - 1], up = what(i, j - 1) === w, lf = what(i - 1, j) === w, dn = what(i, j + 1) === w, rt = what(i + 1, j) === w;
          // lit on its sun sides (north, west), shaded on the others
          let c = !up || !lf ? PLANK.lit : !dn || !rt ? PLANK.dk : B.base;
          // grain along the board, broken; nails over the stringers; the
          // ends gone soft; moss where it stays wet
          const row = Math.floor((u - B.c0 + B.w2) * k);
          if (c === B.base && hash(row + B.q * 7, 30) < 0.5 && hash(row * 13 + B.q, Math.floor(v * 0.8)) < 0.5) c = PLANK.grain;
          if (Math.abs(Math.abs(v) - (HALF - 5)) < 0.5 && Math.abs(u - B.c0) < 0.5) c = hash(B.q, v > 0 ? 1 : 2) < 0.4 ? PLANK.rust : PLANK.nail;
          if ((v > B.e1 - 1 || v < B.e0 + 1) && hash(i, j) < 0.5) c = PLANK.dk;
          if (c === B.base && vnoise(u * 2, v, 3, seed + B.q) > 0.8) c = MOSS_J[1];
          // (the drift over its end throws a little shade on it)
          if ((what(i, j - 1) === -1 || what(i - 1, j) === -1) && c !== PLANK.lit) c = mixC(c, PLANK.dk, 0.5);
          K.set(i, j, c);
          continue;
        }
        if (w === -1) {
          // dust over a board: a lit lip where the bare board lies up-left
          if (what(i, j - 1) > 0 || what(i - 1, j) > 0) K.shift(i, j, 0.08);
          continue;
        }
        // a board's shadow down-right, the wet between two boards, water in a gap
        const n1 = what(i - 1, j - 1) > 0 || what(i, j - 1) > 0 || what(i - 1, j) > 0;
        let near = 99, near2 = 99;
        for (const B of boards) { const o = boxOut(B, u, v); if (o < near) { near2 = near; near = o; } else if (o < near2) near2 = o; }
        const hole = holes.find((Hh) => Math.abs(u - Hh.c0) < Hh.w2 && Math.abs(v - (Hh.e0 + Hh.e1) / 2) < (Hh.e1 - Hh.e0) / 2 - (vnoise(u, v + 20, 2, seed + 57) - 0.3) * 3);
        if (hole && !buried(u, v)) {
          const inH = (i2, j2) => { const [u2, v2] = loc(i2, j2); return what(i2, j2) === 0 && Math.abs(u2 - hole.c0) < hole.w2 && Math.abs(v2 - (hole.e0 + hole.e1) / 2) < (hole.e1 - hole.e0) / 2 - (vnoise(u2, v2 + 20, 2, seed + 57) - 0.3) * 3; };
          const top = !inH(i, j - 1), bot = !inH(i, j + 1);
          // (the sky lies in its lower half on screen)
          const dy = (u - hole.c0) * ty + (v - (hole.e0 + hole.e1) / 2) * ny;
          K.set(i, j, top ? PUD_BED.face : bot ? PUD_BED.lap : !inH(i, j + 2) || (!inH(i, j + 3) && (i + j) & 1) ? PUD_BED.sky : !inH(i, j - 2) ? PUD_BED.dk : PUD_BED.body);
          continue;
        }
        if (near < 0.9 && near2 < 1.3 && !buried(u, v)) K.set(i, j, MUD[hash(i * 3, j) < 0.3 ? 1 : 0]);
        else if (n1) K.shift(i, j, -0.3);
        else if (near < 1.2 && vnoise(u + 40, v, 2.5, seed + 31) > 0.45) K.set(i, j, PEAT_C, 0.12);
      }
    }
  }
  yield;
  // a few puddles standing in the causeway's hollows, round-ended and
  // shallow, never over a stone (the paving keeps its water in its beds)
  const slabNear = (x, y, rx, ry) => {
    for (let j = K.P(y - ry) - 3; j <= K.P(y + ry) + 3; j++) for (let i = K.P(x - rx) - 3; i <= K.P(x + rx) + 3; i++) if (i >= 0 && j >= 0 && i < PW && j < PH && VIS[j * PW + i]) return true;
    return false;
  };
  for (let i = 0, got = 0; i < (R.fenPools === false ? 0 : 14) && got < 4; i++) {
    yield;
    const dd = 80 + H0(i, 14) * (TOTAL_LEN - 160), [x, y] = posAt(dd), a = angleAt(dd) + Math.PI / 2;
    const off = (H0(i, 15) - 0.5) * PATH_HALF * 1.1;
    const px = x + Math.cos(a) * off, py = y + Math.sin(a) * off;
    const rx = 3.2 + H0(i, 16) * 3.8, ry = Math.max(rx * 0.45, 1.6 + H0(i, 17) * 1.2);
    if (!ok(px, py, 12) || onBridge(dd, 20) || (planks && Math.abs(dd - bestD) < 34) || slabNear(px, py, rx, ry)) continue;
    pixPuddle(K, px, py, rx, ry, i + 300, { lip: 0.16, pale: true, wob: 0.3 });
    got++;
  }

  yield;
  // the verge: skulls, long bones and a rusted helm trodden into the edge
  for (let dd = 40 + H0(2, 18) * 30, i = 0; dd < TOTAL_LEN - 20; dd += 34 + H0(i, 19) * 44, i++) {
    yield;
    const [x, y] = posAt(dd), a = angleAt(dd) + Math.PI / 2, side = H0(i, 20) < 0.5 ? -1 : 1;
    const off = side * (PATH_HALF - 1 + H0(i, 21) * 6);
    const px = x + Math.cos(a) * off, py = y + Math.sin(a) * off;
    if (!ok(px, py, 8) || nearPond(px, py, 6) || onBridge(dd, 14)) continue;
    const kk = H0(i, 22);
    if (kk < 0.4) pixSkull(K, px, py, i + 77);
    else if (kk < 0.75) pixBone(K, px - 2.6, py - 0.6, px + 2.6, py + 0.6 * side);
    else if (kk < 0.87) stampPx(K, K.P(px) - 3, K.P(py) - 3, HELM, HELM_C, -0.3, H0(i, 23) < 0.5 ? 4 : 99);
    else pixSedge(K, px, py + 1, 0.7, i + 40, 4);
  }

  K.flush();

}

HOLLOW_ART.turf.fen = paintFenTurf;
HOLLOW_ART.road.fen = paintFenRoad;

// ---- the water's dressing: lily pads and duckweed on meres and rivers ---
// Baked once per realm in pixels, in a few small pieces (one per cluster,
// so a frame never blits a board-sized sheet of nothing), laid flat over the
// water with the gate — after the ponds and rivers, before anything that
// stands. The pads keep well in from the banks the water paints.
const PAD_T = [[hexC("#6e9050"), hexC("#4e6e3a"), hexC("#34502e")], [hexC("#86824a"), hexC("#666238"), hexC("#48482c")]];
const PAD_SH = [10, 16, 14, 200], WEED_C = [hexC("#4a6630"), hexC("#62803a"), hexC("#7e9a4a")];
const BLOOM = { W: hexC("#fbf6ee"), w: hexC("#d6cec4"), Y: hexC("#e8c050") };
// one pad at pixel (ci, cj): a flat disc with its notch cut to the middle,
// lit along its upper rim, a vein of shade across it, its shadow a pixel
// down-right on the water; now and then a white flower on it.
// put(i, j, [r, g, b, a?])
const padPx = (put, ci, cj, r, seed, k = PX) => {
  const RX = Math.max(2.4, r * k * 1.1), RY = Math.max(2, r * k * 0.55), notch = hash(seed, 2) * Math.PI * 2;
  const T = PAD_T[hash(seed, 20) < 0.18 ? 1 : 0], small = RX < 4.5;
  const ncx = Math.cos(notch) * RX, ncy = Math.sin(notch) * RY, nl = Math.hypot(ncx, ncy);
  const inP = (i, j) => {
    const u = i / RX, v = j / RY, q = u * u + v * v;
    if (q > 1) return false;
    // (a small pad's corner pixels go, so it reads round, not a brick)
    if (small && Math.abs(i) >= Math.floor(RX) && Math.abs(j) >= Math.floor(RY) - 0.5) return false;
    const an = Math.atan2(v, u);
    if (q > 0.04 && Math.abs(((an - notch + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.42) return false;
    // the notch always cuts at least a pixel's slit in toward the middle
    const along = (i * ncx + j * ncy) / nl;
    return !(along > nl * 0.3 && Math.abs(i * ncy - j * ncx) / nl < 0.55);
  };
  const X = Math.ceil(RX) + 1, Y = Math.ceil(RY) + 1;
  for (let j = -Y; j <= Y + 1; j++) for (let i = -X; i <= X + 1; i++) if (!inP(i, j) && inP(i - 1, j - 1)) put(ci + i, cj + j, PAD_SH);
  for (let j = -Y; j <= Y; j++) {
    for (let i = -X; i <= X; i++) {
      if (!inP(i, j)) continue;
      const u = i / RX, v = j / RY;
      const rim = !inP(i, j - 1) || !inP(i - 1, j), foot = !inP(i, j + 1) || !inP(i + 1, j);
      put(ci + i, cj + j, rim && u + v < 0.3 ? T[0] : foot && u + v > -0.3 ? T[2] : u * 0.4 + v > 0.45 ? T[2] : T[1]);
    }
  }
  if (hash(seed, 21) < 0.12) {
    const fx = ci + Math.round((hash(seed, 22) - 0.5) * RX * 0.6), fy = cj - 1;
    put(fx, fy - 1, BLOOM.W); put(fx - 1, fy, BLOOM.W); put(fx, fy, BLOOM.Y); put(fx + 1, fy, BLOOM.w); put(fx, fy + 1, BLOOM.w);
  }
};
const WATERS = { key: "", chunks: [] };
const bakeWaters = () => {
  const key = `${REALM.id}|${PONDS.length}|${RIVERS.length}|${PTS[0]}`;
  if (WATERS.key === key) return WATERS;
  WATERS.key = key;
  WATERS.chunks = [];
  const pads = [], weed = [];
  const road = (x, y, m) => nearestOnPath(x, y).d < PATH_HALF + m;
  // a pad may not lie over another (its disc is 1.1r by 0.55r)
  const free = (x, y, r) => pads.every(([px, py, pr]) => (x - px) ** 2 + ((y - py) * 2) ** 2 > ((r + pr) * 1.08) ** 2);
  // meres: beds of pads out in the shallows, loose at their edges, and a
  // drift of duckweed round each; the open middle stays black
  PONDS.forEach((p, pi) => {
    const rx = p.w / 2, ry = p.h / 2, big = p.w > 150, nb = Math.min(big ? 8 : 4, 1 + Math.floor((p.w * p.h) / 2600));
    const inset = 7 + Math.min(4, Math.min(rx, ry) * 0.08);
    for (let b = 0; b < nb; b++) {
      const hb = pi * 31 + b, a = (b / nb) * Math.PI * 2 + hash(hb, 1) * 1.6, d = 0.5 + hash(hb, 2) * 0.4;
      const cx = p.x + Math.cos(a) * (rx - inset) * d, cy = p.y + Math.sin(a) * (ry - inset) * d;
      const m = 3 + Math.floor(hash(hb, 3) * (big ? 9 : 5)), sx = 6 + m * 1.3, sy = 2.6 + m * 0.5;
      for (let q = 0, got = 0; q < m * 4 && got < m; q++) {
        const u = hash(hb * 7 + q, pi + 4) * Math.PI * 2, v = Math.sqrt(hash(hb * 7 + q, pi + 5));
        const x = cx + Math.cos(u) * sx * v, y = cy + Math.sin(u) * sy * v, r = (1.6 + hash(hb * 7 + q, pi + 6) * 1.3) * (1 - v * 0.3) * (big ? 1.3 : 1);
        if (((x - p.x) / (rx - inset)) ** 2 + ((y - p.y) / (ry - inset)) ** 2 > 1 || road(x, y, 4) || !free(x, y, r)) continue;
        pads.push([x, y, r, pi * 100 + b * 13 + q]);
        got++;
      }
      for (let q = 0; q < 6 + m * 2; q++) {
        const u = hash(hb, q + 50) * Math.PI * 2, v = Math.sqrt(hash(hb, q + 90)) * 1.25;
        const x = cx + Math.cos(u) * sx * v, y = cy + Math.sin(u) * sy * v;
        if (((x - p.x) / (rx - inset + 2)) ** 2 + ((y - p.y) / (ry - inset + 2)) ** 2 < 1) weed.push([x, y, hb * 50 + q]);
      }
    }
  });
  // rivers: duckweed drifting in the slack water on the inside of the
  // bends (along either bank on a straight reach, fewer), and on a bend now
  // and then a raft of pads a little further out; clear of the bridges.
  // (water.js's bank wobbles up to ~5.9 into the stream, so the scum keeps
  // 6 in from the edge and the pads 9)
  RIVERS.forEach((rv, ri) => {
    const segs = rv.segs, cum = [0];
    for (const sg of segs) cum.push(cum[cum.length - 1] + sg.len);
    const L = cum[cum.length - 1], hw = rv.w / 2;
    const at = (s) => {
      s = Math.max(0, Math.min(L - 1e-6, s));
      let i = 0;
      while (i < segs.length - 1 && cum[i + 1] < s) i++;
      const sg = segs[i], t = (s - cum[i]) / sg.len;
      return [sg.x1 + (sg.x2 - sg.x1) * t, sg.y1 + (sg.y2 - sg.y1) * t, (sg.x2 - sg.x1) / sg.len, (sg.y2 - sg.y1) / sg.len];
    };
    for (let s = 10 + hash(ri, 47) * 10; s < L - 10; s += 20) {
      const k = (s * 7 + ri * 1000) | 0;
      const [x, y, tx, ty] = at(s), [, , ax, ay] = at(s - 24), [, , bx, by] = at(s + 24);
      const turn = ax * by - ay * bx, bend = Math.abs(turn) > 0.08;
      if (hash(k, ri + 40) > (bend ? 0.9 : 0.4)) continue;
      const side = bend ? Math.sign(turn) : hash(k, ri + 41) < 0.5 ? -1 : 1, nx = -ty * side, ny = tx * side;
      const wx = x + nx * (hw - 7.5), wy = y + ny * (hw - 7.5);
      if (road(wx, wy, 12) || wx > W - WALL_W - 8 || wx < 4 || wy < 4 || wy > H - 4) continue;
      // a drift of scum hugging the bank, thickest in its middle
      const len = 8 + hash(k, 48) * 12, n = 14 + ((len * 2.4) | 0);
      for (let q = 0; q < n; q++) {
        const u = (hash(k + q, 49) - 0.5) * len, v = (hash(k + q, 50) - 0.5) * 3.2 * (1 - Math.abs(u) / len);
        const px = wx + tx * u + nx * v, py = wy + ty * u + ny * v;
        if (!road(px, py, 12)) weed.push([px, py, k * 60 + q]);
      }
      if (bend && hash(k, 51) < 0.65) {
        const po = Math.max(2, hw - 9), m = 2 + Math.floor(hash(k, 43) * 3);
        for (let q = 0; q < m; q++) {
          const u = (hash(k + q, 44) - 0.5) * 10, o = po - hash(k + q, 45) * 1.5, r = 1.6 + hash(k + q, 46) * 0.9;
          const px = x + nx * o + tx * u, py = y + ny * o + ty * u;
          if (!road(px, py, 20) && free(px, py, r)) pads.push([px, py, r, k * 5 + q]);
        }
      }
    }
  });
  // and a few specks of duckweed round every pad
  for (const [x, y, r, sd] of pads) {
    for (let q = 0; q < 4; q++) weed.push([x + (hash(sd, q) - 0.5) * r * 4.2, y + (hash(sd, q + 9) - 0.5) * r * 1.8, sd + q]);
  }
  if (!pads.length && !weed.length) return WATERS;
  // bake them in clusters
  // (each speck of weed goes with the pads of its own cell, and every
  // chunk is sized to hold all of both, so no drift is ever cut straight)
  const CELL = 110, cells = new Map();
  const cellOf = (x, y) => { const key2 = `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`; if (!cells.has(key2)) cells.set(key2, { list: [], specks: [] }); return cells.get(key2); };
  for (const pd of pads) cellOf(pd[0], pd[1]).list.push(pd);
  for (const wd of weed) cellOf(wd[0], wd[1]).specks.push(wd);
  for (const { list, specks } of cells.values()) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y, r] of list) { x0 = Math.min(x0, x - r * 3); y0 = Math.min(y0, y - r * 2); x1 = Math.max(x1, x + r * 3); y1 = Math.max(y1, y + r * 2); }
    for (const [x, y] of specks) { x0 = Math.min(x0, x - 1); y0 = Math.min(y0, y - 1); x1 = Math.max(x1, x + 2); y1 = Math.max(y1, y + 1); }
    x0 = Math.floor(x0 - 2); y0 = Math.floor(y0 - 3); x1 = Math.ceil(x1 + 2); y1 = Math.ceil(y1 + 2);
    const pw = Math.round((x1 - x0) * PX), ph = Math.round((y1 - y0) * PX);
    const img = new ImageData(pw, ph), dd = img.data;
    const put = (i, j, c) => {
      if (i < 0 || j < 0 || i >= pw || j >= ph) return;
      const o = (j * pw + i) * 4, a = c[3] ?? 255;
      if (a < 255 && dd[o + 3] === 255) { const t = a / 255; dd[o] += (c[0] - dd[o]) * t; dd[o + 1] += (c[1] - dd[o + 1]) * t; dd[o + 2] += (c[2] - dd[o + 2]) * t; return; }
      dd[o] = c[0]; dd[o + 1] = c[1]; dd[o + 2] = c[2]; dd[o + 3] = a;
    };
    for (const [x, y, sd] of specks) {
      const i = Math.round((x - x0) * PX), j = Math.round((y - y0) * PX), h = hash(sd, 3);
      put(i, j, WEED_C[h < 0.55 ? 0 : h < 0.9 ? 1 : 2]);
      if (hash(sd, 4) < 0.4) put(i + 1, j, WEED_C[0]);
    }
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r, sd] of list) padPx(put, Math.round((x - x0) * PX), Math.round((y - y0) * PX), r, sd);
    const cv = document.createElement("canvas");
    cv.width = pw; cv.height = ph;
    cv.getContext("2d").putImageData(img, 0, 0);
    WATERS.chunks.push({ cv, x: x0, y: y0, w: pw / PX, h: ph / PX });
  }
  return WATERS;
};
const drawWaters = (ctx) => { for (const c of bakeWaters().chunks) ctx.drawImage(c.cv, c.x, c.y, c.w, c.h); };

// ---- the drowned relics: what stands IN the water ------------------------
// A decor piece is walked out of the water by the grounding pass, so pieces
// that stand in a mere or a channel are listed apart, in grid pixels like
// the decor: REALM.fenRelics = [{ x, y, t, s, v }], (x, y) on the waterline.
//   belltower  the drowned abbey's bell-tower: its belfry and a broken spire
//   arcade     a run of cloister arcade, two round arches on three columns
//   column     a lone column: capital and springer, stump, leaning, a drum
//   sunkking   a king of the drowned kingdom, sunk to the chest, sword held
//   weir       a weir's masonry and its sluice gates (w: its length; gaps:
//              each channel's x; gw: a channel's width) — stands on its foot
//   wisp       a corpse-light hovering over open water (h: its height)
//   lanternpost  a corpse-lantern hung from a black post in the creek
// Each is baked once with its waterline: the stone cut flat at the water,
// a wet band of algae above it, a broken pale lap, and its reflection
// below in stripes of the water's own dark. Drawn flat over the water with
// its dressing, before anything stands — so keep them clear of the road
// and of the halls' ground behind them (a pond already keeps halls 14 off).
// The ripples, the bell's toll, the sluices' spill and the lights are live.

// (2026-11-22) the water's own look (waterlook.js): the reflection is mixed toward
// the water's mid-deep step, so it reads as a darker double on the lighter water
const relicPal = () => {
  const L = waterLook();
  return { deep: L.ramp[4], edge: L.ramp[2], shine: L.foam, lee: L.lee };
};
// cut a baked sprite at its waterline (art px `wl`) and lay its reflection
// `R` art px down under it
const waterCut = (src, wl, R, seed, wx0 = null, wy0 = 0) => {
  // (the reflection and the lap only where there is water under them)
  const wetPx = (x, y) => wx0 === null || wetAt(wx0 + (x + 0.5) / PX, wy0 + (y + 0.5) / PX);
  const w = src.width, H0 = src.height, P = relicPal();
  const sd = src.getContext("2d").getImageData(0, 0, w, H0).data;
  const out = document.createElement("canvas");
  out.width = w; out.height = wl + R;
  const img = new ImageData(w, wl + R), d = img.data;
  const at = (x, y) => (y * w + x) * 4;
  const solid = (x, y) => x >= 0 && x < w && y >= 0 && y < H0 && sd[at(x, y) + 3] > 110;
  for (let y = 0; y < wl; y++) for (let x = 0; x < w; x++) { const o = at(x, y); d[o] = sd[o]; d[o + 1] = sd[o + 1]; d[o + 2] = sd[o + 2]; d[o + 3] = sd[o + 3]; }
  // (upgrade 2026-11-22) the fen's mist rims every top edge and, fainter, the
  // western edges: the stone stands out of the murk instead of on it
  const MISTR = [180, 196, 188];
  for (let y = 1; y < wl - 6; y++) for (let x = 1; x < w; x++) {
    const o = at(x, y);
    if (sd[o + 3] < 110) continue;
    const k = !solid(x, y - 1) ? 0.42 : !solid(x - 1, y) ? 0.22 : !solid(x, y - 2) ? 0.16 : 0;
    if (!k) continue;
    d[o] += (MISTR[0] - d[o]) * k; d[o + 1] += (MISTR[1] - d[o + 1]) * k; d[o + 2] += (MISTR[2] - d[o + 2]) * k;
  }
  // the wet band: darker toward the water, streaked with algae
  const ALG = [58, 78, 52];
  for (let k = 1; k <= 6; k++) {
    const y = wl - k;
    for (let x = 0; x < w; x++) {
      const o = at(x, y);
      if (d[o + 3] < 110) continue;
      const streak = hash(x + seed, 41) < 0.34 && k <= 3 + hash(x + seed, 42) * 4;
      const t = streak ? 0.5 : Math.max(0, 0.46 - k * 0.07);
      const tgt = streak ? ALG : P.deep;
      d[o] += (tgt[0] - d[o]) * t; d[o + 1] += (tgt[1] - d[o + 1]) * t; d[o + 2] += (tgt[2] - d[o + 2]) * t;
    }
  }
  // the reflection, row for row, in stripes; it wavers a pixel side to side
  let x0 = w, x1 = -1;
  for (let x = 0; x < w; x++) if (solid(x, wl - 1)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  for (let r = 1; r < R; r++) {
    if (r % 3 === 2) continue;
    const sy = wl - r, f = r / R, sh = ((r >> 1) & 1) ? 1 : (r % 5 === 4 ? -1 : 0);
    for (let x = 0; x < w; x++) {
      const sx = x - sh;
      if (!solid(sx, sy) || !wetPx(x, wl + r)) continue;
      if (r > 2 && hash(Math.floor(x / 3) + r * 13, seed + 47) < 0.12 + f * 0.3) continue;   // ripples break it up
      const o = at(x, wl + r), so = at(sx, sy), m = 0.42 + 0.4 * f;
      d[o] = sd[so] + (P.deep[0] - sd[so]) * m; d[o + 1] = sd[so + 1] + (P.deep[1] - sd[so + 1]) * m; d[o + 2] = sd[so + 2] + (P.deep[2] - sd[so + 2]) * m;
      d[o + 3] = Math.round(190 * Math.pow(1 - f, 0.8));
    }
  }
  // the lap: a broken pale line where the water meets the stone, running a
  // little past it either side
  if (x1 >= 0) {
    const L = [P.shine[0] + 10, P.shine[1] + 12, P.shine[2] + 10];
    for (let x = x0 - 3; x <= x1 + 3; x++) {
      if (x < 0 || x >= w || hash(x + seed, 43) < 0.22 || !wetPx(x, wl)) continue;
      const o = at(x, wl);
      d[o] = Math.min(255, L[0]); d[o + 1] = Math.min(255, L[1]); d[o + 2] = Math.min(255, L[2]); d[o + 3] = 235;
      if (hash(x + seed, 44) < 0.35 && wl + 1 < wl + R) { const o2 = at(x, wl + 1); d[o2] = P.shine[0]; d[o2 + 1] = P.shine[1]; d[o2 + 2] = P.shine[2]; d[o2 + 3] = 150; }
    }
  }
  out.getContext("2d").putImageData(img, 0, 0);
  return out;
};

// The bell-tower's top, the abbey drowned to it: the belfry stage over its
// string course, two lancets (the bell glimpsed in one), a broken parapet
// and the spire behind it, its point snapped and its slates holed on the
// shaded side so the rafters show; the whole of it leaning a little as the
// mere takes it.
const belltowerRelic = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#8e8a7e", 0.35), dark = "#0f1113";
  const hw = 11 * s, top = wl - 26 * s;
  c.save(); c.translate(x, wl); c.rotate(0.035); c.translate(-x, -wl);
  // the spire, behind the parapet
  const snap = top - 24 * s;
  part(c, (cc) => {
    // its south face, the snapped point ragged
    poly(cc, [[x - hw + 1, top + 1], [x - 2.4 * s, snap], [x - 1 * s, snap - 1.6 * s], [x + 0.4 * s, snap + 0.4 * s], [x + 2 * s, snap - 0.8 * s], [x + 3 * s, snap + 1 * s], [x + hw - 1, top + 1]]);
    litFill(cc, x - hw, x + hw, mix("#5a6068", STONE, 0.3), 0.18, 0.36);
    // the west face's lit sliver
    cc.fillStyle = "#98a0aa";
    poly(cc, [[x - hw + 1, top + 1], [x - 2.4 * s, snap], [x - 2.2 * s, snap + 3 * s], [x - hw + 4 * s, top + 1]]); cc.fill();
    cc.fillStyle = "#3e434c";
    poly(cc, [[x + hw - 1, top + 1], [x + 3 * s, snap + 1 * s], [x + 3.4 * s, snap + 4 * s], [x + hw - 3.6 * s, top + 1]]); cc.fill();
    // slate courses
    cc.fillStyle = "#3a3e46";
    for (let k = 1; k < 9; k++) {
      const yy = top + 1 - k * 2.6 * s, f = (yy - snap) / (top + 1 - snap), half = (hw - 1) * Math.max(0, f);
      if (half < 2) continue;
      cc.fillRect(ap(x - half + 2), ap(yy), ap(half * 2 - 3), 0.5);
      for (let q = 0; q < 4; q++) px1(cc, x - half + 3 + hash(seed, k * 7 + q) * (half * 2 - 5), yy + 0.5, 0.5, 2);
    }
    // the hole in its shaded side: dark, rafters across it
    poly(cc, [[x + 1.4 * s, top - 3 * s], [x + 2.6 * s, top - 14 * s], [x + 4.6 * s, top - 10 * s], [x + 7.6 * s, top - 5.4 * s], [x + 7 * s, top - 1.6 * s]]);
    cc.fillStyle = dark; cc.fill();
    // the rafters across the hole, lit on their tops
    for (const [a, b] of [[[x + 1.8 * s, top - 2.4 * s], [x + 3.4 * s, top - 13 * s]], [[x + 4.6 * s, top - 2 * s], [x + 5.4 * s, top - 9 * s]]]) {
      const n = 10; for (let q = 0; q <= n; q++) { const px = a[0] + (b[0] - a[0]) * q / n, py = a[1] + (b[1] - a[1]) * q / n; cc.fillStyle = "#4a3e32"; px1(cc, px, py, 1, 1); cc.fillStyle = "#8a7458"; px1(cc, px, py, 0.5, 0.5); }
    }
    cc.fillStyle = "#6e5c46"; cc.fillRect(ap(x + 2 * s), ap(top - 7 * s), ap(5.4 * s), 0.5);
    cc.fillStyle = MOSS; px1(cc, x - hw + 3, top - 1.5 * s, 2, 0.5); px1(cc, x - 5 * s, top - 6 * s, 1.5, 0.5);
  });
  // an iron cross, bent, still stuck in the snapped point
  part(c, (cc) => {
    cc.save(); cc.translate(x - 0.6 * s, snap); cc.rotate(-0.36);
    cc.fillStyle = "#4a3c38"; cc.fillRect(-0.5, -10 * s, 1, 10 * s); cc.fillRect(-3.4 * s, -7.6 * s, 6.8 * s, 1);
    cc.fillStyle = "#9a6a44"; cc.fillRect(-0.5, -10 * s, 0.5, 4 * s); cc.fillRect(-3.4 * s, -7.6 * s, 2.6 * s, 0.5);
    cc.restore();
  });
  // the roof's square seen from above, behind the parapet: just its back rim
  part(c, (cc) => { cc.fillStyle = darken(col, 0.2); cc.fillRect(x - hw, top - 3 * s, hw * 2, 3 * s); cc.fillStyle = lighten(col, 0.3); cc.fillRect(x - hw, top - 3 * s, hw * 2, 0.5); });
  // the south face
  part(c, (cc) => {
    cc.beginPath(); cc.rect(x - hw, top, hw * 2, wl - top + 4);
    litFill(cc, x - hw, x + hw, col, 0.2, 0.36);
    // ashlar courses, the joints staggered
    cc.fillStyle = darken(col, 0.3);
    for (let r = 0; r * 2.8 * s < wl - top + 4; r++) {
      const yy = top + 2 + r * 2.8 * s;
      cc.fillRect(x - hw, ap(yy), hw * 2, 0.5);
      for (let q = 0; q < 5; q++) px1(cc, x - hw + ((q * 5.2 + (r % 2) * 2.6 + hash(seed, r * 5 + q) * 1.2) % (hw * 2 / s)) * s, yy - 2.3 * s, 0.5, 2.3 * s);
    }
    // the corner pilasters
    cc.fillStyle = lighten(col, 0.22); cc.fillRect(x - hw, top, 2.6 * s, wl - top + 4);
    cc.fillStyle = darken(col, 0.32); cc.fillRect(x + hw - 2.6 * s, top, 2.6 * s, wl - top + 4);
    // the string course under the belfry
    cc.fillStyle = lighten(col, 0.36); cc.fillRect(x - hw - 0.5, wl - 7.5 * s, hw * 2 + 1, 1);
    cc.fillStyle = darken(col, 0.48); cc.fillRect(x - hw - 0.5, wl - 7.5 * s + 1, hw * 2 + 1, 0.5);
    // the head of the window below, the mere standing inside it
    cc.beginPath(); cc.moveTo(x - 3 * s, wl + 1); cc.lineTo(x - 3 * s, wl - 2.4 * s); cc.quadraticCurveTo(x - 3 * s, wl - 4.6 * s, x, wl - 5.6 * s); cc.quadraticCurveTo(x + 3 * s, wl - 4.6 * s, x + 3 * s, wl - 2.4 * s); cc.lineTo(x + 3 * s, wl + 1); cc.closePath();
    cc.fillStyle = "#14201e"; cc.fill();
    cc.fillStyle = lighten(col, 0.28); cc.fillRect(x + 2.6 * s, wl - 3 * s, 0.5, 3 * s);
    weather(cc, x, wl - 8 * s, hw * 2, 16 * s, seed, 1);
  });
  // the lancets: pointed heads, the dark of the belfry behind them
  for (const lx of [-4.4, 4.4]) part(c, (cc) => {
    const cx = x + lx * s, w2 = 2.3 * s, y0 = wl - 21.5 * s, y1 = wl - 10 * s;
    cc.beginPath(); cc.moveTo(cx - w2, y1); cc.lineTo(cx - w2, y0 + 2 * s); cc.quadraticCurveTo(cx - w2, y0 - 0.6 * s, cx, y0 - 2 * s); cc.quadraticCurveTo(cx + w2, y0 - 0.6 * s, cx + w2, y0 + 2 * s); cc.lineTo(cx + w2, y1); cc.closePath();
    cc.fillStyle = dark; cc.fill();
    // a lit reveal down its left jamb, a sill
    cc.fillStyle = lighten(col, 0.3); cc.fillRect(cx + w2 - 0.5, y0 + 1.5 * s, 0.5, y1 - y0 - 1.5 * s);
    cc.fillStyle = lighten(col, 0.34); cc.fillRect(cx - w2 - 0.5, y1, w2 * 2 + 1, 1);
    if (lx < 0) {
      // the bell, glimpsed: its green shoulder and lip
      cc.fillStyle = "#3e6a5a";
      cc.beginPath(); cc.moveTo(cx - 1.6 * s, y0 + 7.4 * s); cc.quadraticCurveTo(cx - 1.4 * s, y0 + 2.6 * s, cx + 0.4 * s, y0 + 2.4 * s); cc.quadraticCurveTo(cx + 2 * s, y0 + 3 * s, cx + 2.2 * s, y0 + 7.4 * s); cc.closePath(); cc.fill();
      cc.fillStyle = "#7ab49c"; cc.fillRect(cx - 1.2 * s, y0 + 3.4 * s, 0.5, 2.4 * s);
      cc.fillStyle = BRONZE; cc.fillRect(cx - 1.8 * s, y0 + 7.2 * s, 4.2 * s, 0.8);
    }
  });
  // the parapet: merlons along the front, the east corner broken away
  part(c, (cc) => {
    for (let k = 0; k < 5; k++) {
      if (k === 4) continue;
      const mx = x - hw + k * 4.6 * s, h = (k === 3 ? 1.8 : 3) * s;
      standing(cc, [[mx, top + 0.5], [mx, top - h], [mx + 3 * s, top - h], [mx + 3 * s, top + 0.5]], lighten(col, 0.04), 1 * s);
    }
    standing(cc, [[x + hw - 3 * s, top + 0.5], [x + hw - 2.6 * s, top - 1 * s], [x + hw, top - 0.4 * s], [x + hw, top + 0.5]], col, 0.8);
  });
  // weed trailing from the sills and the string course
  for (const [wx, wy, wl2] of [[-6.6, -10, 5], [2.4, -10, 7], [7.6, -7, 4], [-9.6, -7, 6]]) blade(c, x + wx * s, wl + wy * s, x + (wx + 0.3) * s, wl + (wy + wl2) * s, 0.9 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
  c.restore();
};

// a run of the cloister arcade: three columns, two round arches and the
// wall over them. v 0: the east arch broken, its column snapped and a drum
// down; v 1: whole, the wall over them crumbled ragged and weeded.
const arcadeRelic = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#9a9486", 0.4);
  const cols = [-14, 0, 14], capY = wl - 13 * s, topY = wl - 22 * s;
  const broken = v % 2 === 0;
  // the wall over the arches, its top seen as a strip (ragged where it fell)
  part(c, (cc) => {
    const xr = broken ? x + 4 * s : x + 17 * s;
    const pts = [[x - 17 * s, capY], [x - 17 * s, topY]];
    for (let k = 1; k <= 8; k++) { const px = x - 17 * s + (xr - (x - 17 * s)) * k / 8; pts.push([px, topY + (v % 2 || k > 5 ? hash(seed, k) * 4 * s : 0) + (broken && k > 5 ? (k - 5) * 2.4 * s : 0)]); }
    pts.push([xr, capY - 2 * s]);
    poly(cc, pts);
    litFill(cc, x - 17 * s, xr, col, 0.24, 0.38);
    cc.fillStyle = lighten(col, 0.36); cc.fillRect(x - 17 * s, topY - 1.6 * s, (broken ? 12 : 26) * s, 1.6 * s);
    cc.fillStyle = darken(col, 0.3);
    for (let r = 0; r < 3; r++) cc.fillRect(x - 17 * s, ap(topY + 2 * s + r * 2.6 * s), xr - (x - 17 * s), 0.5);
  });
  // the arches: dark under each, a ring of voussoirs round it
  const archAt = (ax, half, whole) => part(c, (cc) => {
    cc.beginPath(); cc.moveTo(ax - half, capY + 0.5); cc.arc(ax, capY, half, Math.PI, whole ? 0 : -Math.PI * 0.42); if (!whole) cc.lineTo(ax + 1.4 * s, capY + 1); else cc.lineTo(ax + half, capY + 0.5);
    cc.lineTo(ax + (whole ? half : 1.4 * s), wl + 4); cc.lineTo(ax - half, wl + 4); cc.closePath();
    cc.fillStyle = "#121416"; cc.fill();
    cc.strokeStyle = lighten(col, 0.14); cc.lineWidth = 2.4 * s;
    cc.beginPath(); cc.arc(ax, capY, half + 1.2 * s, Math.PI, whole ? 0 : -Math.PI * 0.42); cc.stroke();
    cc.strokeStyle = darken(col, 0.4); cc.lineWidth = 0.5;
    for (let k = 1; k < 7; k++) { const a = Math.PI + (k / 7) * Math.PI; if (!whole && a > Math.PI * 1.58) break; cc.beginPath(); cc.moveTo(ax + Math.cos(a) * half, capY + Math.sin(a) * half); cc.lineTo(ax + Math.cos(a) * (half + 2.4 * s), capY + Math.sin(a) * (half + 2.4 * s)); cc.stroke(); }
  });
  archAt(x - 7 * s, 5.2 * s, true);
  archAt(x + 7 * s, 5.2 * s, !broken);
  // the columns: shafts with a lit side, cushion capitals, bases under water
  cols.forEach((dx, i) => part(c, (cc) => {
    const cx = x + dx * s, snapped = broken && i === 2, cy = snapped ? wl - 7 * s : capY;
    cc.beginPath(); cc.rect(cx - 1.4 * s, cy, 2.8 * s, wl - cy + 4); litFill(cc, cx - 1.4 * s, cx + 1.4 * s, col, 0.32, 0.4);
    if (snapped) { poly(cc, [[cx - 1.4 * s, cy + 0.5], [cx - 0.6 * s, cy - 1.2 * s], [cx + 0.4 * s, cy - 0.2 * s], [cx + 1.4 * s, cy - 1.6 * s], [cx + 1.4 * s, cy + 0.5]]); cc.fillStyle = lighten(col, 0.36); cc.fill(); return; }
    poly(cc, [[cx - 2.6 * s, cy - 2.2 * s], [cx + 2.6 * s, cy - 2.2 * s], [cx + 1.6 * s, cy + 0.4], [cx - 1.6 * s, cy + 0.4]]); litFill(cc, cx - 2.6 * s, cx + 2.6 * s, lighten(col, 0.06), 0.34, 0.4);
    cc.fillStyle = lighten(col, 0.4); cc.fillRect(cx - 2.6 * s, cy - 2.6 * s, 5.2 * s, 0.6);
    cc.fillStyle = darken(col, 0.3); cc.fillRect(cx - 1.4 * s, ap(wl - 5 * s), 2.8 * s, 0.5);
  }));
  if (broken) {
    // the fallen drum, half sunk beside the snapped column, and the arch's
    // last voussoirs hanging
    part(c, (cc) => { ellipse(cc, x + 19 * s, wl + 1, 3.4 * s, 2.2 * s); litFill(cc, x + 15.6 * s, x + 22.4 * s, col, 0.3, 0.4); ellipse(cc, x + 16.4 * s, wl, 1.2 * s, 2 * s); cc.fillStyle = lighten(col, 0.3); cc.fill(); });
  }
  weather(c, x, wl - 6 * s, 30 * s, 14 * s, seed, 1);
  for (const [wx, wy, ln] of [[-7, -13, 6], [6, -14, 5], [-15, -18, 7]]) blade(c, x + wx * s, wl + wy * s, x + (wx + 0.3) * s, wl + (wy + ln) * s, 0.9 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
};

// a lone column. v 0: tall, its capital and the springing of an arch; v 1:
// a stump, snapped jagged; v 2: leaning hard, nearly gone; v 3: a fallen
// drum, only its back above the water.
const columnRelic = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#9a9486", 0.4);
  if (v === 3) {
    part(c, (cc) => { ellipse(cc, x, wl + 1, 5.4 * s, 2.6 * s); litFill(cc, x - 5.4 * s, x + 5.4 * s, col, 0.3, 0.42); ellipse(cc, x - 4.6 * s, wl + 0.5, 1.2 * s, 2.2 * s); cc.fillStyle = lighten(col, 0.3); cc.fill(); });
    return;
  }
  const h = [20, 8, 15][v];
  part(c, (cc) => {
    cc.save(); cc.translate(x, wl); cc.rotate(v === 2 ? 0.3 : 0.02);
    cc.beginPath(); cc.rect(-1.6 * s, -h * s, 3.2 * s, h * s + 4); litFill(cc, -1.6 * s, 1.6 * s, col, 0.32, 0.42);
    cc.fillStyle = darken(col, 0.3); for (let k = 1; k * 4.4 < h; k++) cc.fillRect(-1.6 * s, ap(-k * 4.4 * s), 3.2 * s, 0.5);
    if (v === 0) {
      poly(cc, [[-3 * s, -h * s - 2.4 * s], [3 * s, -h * s - 2.4 * s], [1.8 * s, -h * s + 0.4], [-1.8 * s, -h * s + 0.4]]); litFill(cc, -3 * s, 3 * s, lighten(col, 0.06), 0.34, 0.4);
      // the springer: the first stones of the arch it held, reaching east
      poly(cc, [[-3 * s, -h * s - 2.4 * s], [-3 * s, -h * s - 5 * s], [2 * s, -h * s - 6 * s], [6.4 * s, -h * s - 8.6 * s], [7.4 * s, -h * s - 6.4 * s], [3 * s, -h * s - 2.4 * s]]); litFill(cc, -3 * s, 7.4 * s, col, 0.3, 0.4);
      cc.fillStyle = darken(col, 0.4); px1(cc, 2.2 * s, -h * s - 5.6 * s, 0.5, 3 * s); px1(cc, 4.6 * s, -h * s - 7.4 * s, 0.5, 3 * s);
    } else {
      poly(cc, [[-1.6 * s, -h * s + 0.5], [-0.8 * s, -h * s - 1.6 * s], [0.2 * s, -h * s - 0.4 * s], [1.6 * s, -h * s - 2 * s], [1.6 * s, -h * s + 0.5]]); cc.fillStyle = lighten(col, 0.36); cc.fill();
    }
    weather(cc, 0, 0, 3 * s, h * s, seed, 1);
    cc.restore();
  });
  blade(c, x - 1 * s, wl - h * s * 0.7, x - 0.8 * s, wl - h * s * 0.7 + 5 * s, 0.9 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
};

// A king of the drowned kingdom, sunk to the chest: his crown gone green,
// his beard and mantle weeded, both hands on the hilt of a sword whose blade
// runs down into the water. v odd: head bowed, his crown broken.
const sunkkingRelic = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#62665e", 0.5), bowed = v % 2 === 1;
  const hy = wl - (bowed ? 19 : 21) * s;
  // shoulders and mantle
  part(c, (cc) => {
    cc.beginPath();
    cc.moveTo(x - 12 * s, wl + 4); cc.lineTo(x - 12 * s, wl - 6 * s); cc.quadraticCurveTo(x - 11 * s, wl - 12 * s, x - 5 * s, wl - 13 * s);
    cc.lineTo(x + 5 * s, wl - 13 * s); cc.quadraticCurveTo(x + 11 * s, wl - 12 * s, x + 12 * s, wl - 6 * s); cc.lineTo(x + 12 * s, wl + 4); cc.closePath();
    litFill(cc, x - 12 * s, x + 12 * s, col, 0.3, 0.42);
    // the mantle's folds and its clasp
    cc.fillStyle = darken(col, 0.36);
    for (const fx of [-8, -5, 5, 8]) px1(cc, x + fx * s, wl - 9 * s, 0.5, 9 * s);
    cc.fillStyle = BRONZE; px1(cc, x - 1 * s, wl - 12.4 * s, 2 * s, 1);
    weather(cc, x, wl, 22 * s, 12 * s, seed, 1);
  });
  // the sword: blade down into the water, the guard across his chest
  part(c, (cc) => {
    cc.fillStyle = lin(cc, x - 1 * s, 0, x + 1 * s, 0, [[0, lighten(col, 0.3)], [1, darken(col, 0.3)]]);
    cc.fillRect(x - 0.9 * s, wl - 6 * s, 1.8 * s, 6 * s + 4);
    poly(cc, [[x - 6 * s, wl - 7.4 * s], [x + 6 * s, wl - 7.4 * s], [x + 6.6 * s, wl - 6.2 * s], [x - 6.6 * s, wl - 6.2 * s]]); litFill(cc, x - 6.6 * s, x + 6.6 * s, VERDI, 0.4, 0.4);
  });
  // his hands on the grip
  part(c, (cc) => {
    for (const [hx, hy2] of [[-1.6, -10], [1.4, -8.6]]) ball(cc, x + hx * s, wl + hy2 * s, 2.4 * s, 1.8 * s, col, { hi: 0.36, lo: 0.42 });
    ball(cc, x, wl - 12.4 * s, 1.2 * s, 1.2 * s, VERDI, { hi: 0.4, lo: 0.4 });
  });
  // the head: a long face, the beard over the mantle, the crown
  part(c, (cc) => {
    poly(cc, [[x - 3 * s, wl - 13 * s], [x - 3.6 * s, hy + 4 * s], [x - 3 * s, hy - 1 * s], [x + 3 * s, hy - 1 * s], [x + 3.6 * s, hy + 4 * s], [x + 3 * s, wl - 13 * s], [x + 1.6 * s, wl - 10.6 * s], [x, wl - 11 * s], [x - 1.6 * s, wl - 10.6 * s]]);
    litFill(cc, x - 3.6 * s, x + 3.6 * s, lighten(col, 0.04), 0.34, 0.42);
    cc.fillStyle = "#16141a";
    px1(cc, x - 2.2 * s, hy + 2.4 * s, 1.5 * s, bowed ? 0.5 : 1); px1(cc, x + 0.8 * s, hy + 2.4 * s, 1.5 * s, bowed ? 0.5 : 1);
    cc.fillStyle = darken(col, 0.4); px1(cc, x - 0.25, hy + 3.4 * s, 0.5, 1.5 * s); px1(cc, x - 1.4 * s, hy + 6 * s, 2.8 * s, 0.5);
    for (let k = 0; k < 4; k++) px1(cc, x + (-1.6 + k) * s, wl - 12.6 * s + (k % 2), 0.5, 2);
  });
  part(c, (cc) => {
    const cy = hy - 0.6 * s;
    const pts = bowed
      ? [[x - 3.8 * s, cy + 1.6 * s], [x - 4 * s, cy - 1.6 * s], [x - 2.6 * s, cy - 0.2 * s], [x - 1.4 * s, cy - 2.6 * s], [x - 0.2 * s, cy - 0.4 * s], [x + 1.2 * s, cy - 1 * s], [x + 2.2 * s, cy + 0.2 * s], [x + 3.8 * s, cy - 0.4 * s], [x + 3.8 * s, cy + 1.6 * s]]
      : [[x - 3.8 * s, cy + 1.6 * s], [x - 4 * s, cy - 1.8 * s], [x - 2.6 * s, cy - 0.2 * s], [x - 1.3 * s, cy - 2.8 * s], [x, cy - 0.4 * s], [x + 1.3 * s, cy - 2.8 * s], [x + 2.6 * s, cy - 0.2 * s], [x + 4 * s, cy - 1.8 * s], [x + 3.8 * s, cy + 1.6 * s]];
    poly(cc, pts); litFill(cc, x - 4 * s, x + 4 * s, VERDI, 0.45, 0.4);
    cc.fillStyle = "#b8e8d0"; px1(cc, x - 3 * s, cy, 1, 0.5);
  });
  for (const [wx, wy, ln] of [[-10, -9, 6], [9, -10, 7], [-3, -11, 5], [2.6, -12, 6]]) blade(c, x + wx * s, wl + wy * s, x + (wx + 0.3) * s, wl + (wy + ln) * s, 0.9 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
};

// A corpse-lantern on a black post driven into the creek bed: a crooked arm,
// a chain, an iron cage. Its witch-fire flame is live (LANTERN_AT).
const LANTERN_AT = [6.4, -16.6];
const lanternpostRelic = (c, x, wl, s, v, seed) => {
  const wood = "#6a6050";
  part(c, (cc) => {
    limb(cc, x + 0.4 * s, wl + 4, x - 0.8 * s, wl - 24 * s, 2.8 * s, 1.8 * s, wood, 0.5 * s, { hi: 0.4 });
    limb(cc, x - 0.6 * s, wl - 21 * s, x + 7.6 * s, wl - 23.4 * s, 1.4 * s, 1 * s, wood, -0.5 * s, { hi: 0.4 });
    cc.fillStyle = darken(wood, 0.4); px1(cc, x, wl - 16 * s, 0.5, 9 * s);
    // a band of iron round the post, and a rag of weed caught on it
    cc.fillStyle = "#4a4448"; cc.fillRect(x - 1.4 * s, wl - 9 * s, 2.8 * s, 0.8);
  });
  const [lx0, ly0] = LANTERN_AT, lx = x + lx0 * s, ly = wl + ly0 * s;
  c.fillStyle = "#2e2a30";
  for (let k = 0; k < 3; k++) px1(c, lx, wl - 23 * s + k * 1.1, 0.5, 0.6);
  part(c, (cc) => {
    cc.fillStyle = "#1a2420"; roundRect(cc, lx - 2.2 * s, ly - 3 * s, 4.4 * s, 5.4 * s, 0.8); cc.fill();
    cc.fillStyle = "#3a3438";
    poly(cc, [[lx - 2.8 * s, ly - 2.8 * s], [lx, ly - 4.8 * s], [lx + 2.8 * s, ly - 2.8 * s]]); cc.fill();
    cc.fillRect(lx - 2.6 * s, ly + 2.2 * s, 5.2 * s, 1);
    cc.fillStyle = "#4a4448";
    px1(cc, lx - 2.2 * s, ly - 2.8 * s, 0.5, 5.2 * s); px1(cc, lx + 1.8 * s, ly - 2.8 * s, 0.5, 5.2 * s); px1(cc, lx - 0.25, ly - 2.8 * s, 0.5, 5.2 * s);
    cc.fillStyle = "#6a5a4c"; px1(cc, lx - 2.6 * s, ly - 3 * s, 1, 0.5);
  });
  blade(c, x - 1.2 * s, wl - 9 * s, x - 1 * s, wl - 4 * s, 0.9 * s, WEED, mix(WEED, "#8a9a6a", 0.4), 0.3);
};

// [paint, half-width, height above the water, reflection depth] at s = 1
// (and how wide it stands at the waterline, for its ripples)
const RELIC_KIT = {
  belltower: [belltowerRelic, 14, 56, 20, 11.5],
  arcade: [arcadeRelic, 24, 26, 14, 16],
  column: [columnRelic, 9, 30, 14, 2.5],
  sunkking: [sunkkingRelic, 14, 26, 14, 12],
  lanternpost: [lanternpostRelic, 12, 30, 14, 1.8],
};
const RELIC_SPR = new Map();
const relicSprite = (r) => {
  const s = r.s || 1, v = r.v || 0, seed = Math.round(r.x * 3 + r.y * 7);
  const key = `${r.t}|${s}|${v}|${seed}|${REALM.id}|${relicPal().shine.join()}`;
  let sp = RELIC_SPR.get(key);
  if (sp) return sp;
  const [paint, bw0, up0, R0] = RELIC_KIT[r.t];
  const hw = Math.ceil(bw0 * s) + 4, top = Math.ceil(up0 * s) + 4, R = Math.ceil(R0 * s);
  const cv = bakeSprite(hw * 2, top + 6, (c) => paint(c, hw, top, s, v, seed), false);
  sp = { cv: waterCut(cv, Math.round(top * PX), Math.round(R * PX), seed, r.x - hw, r.y - top), hw, top, h: top + R };
  RELIC_SPR.set(key, sp);
  return sp;
};

// The weir: its masonry across the head of the sluices, a timber gate in
// each between two piers, a beam over them carrying the windlass. The first
// gate stands half raised, the second hangs askew off one chain, the third
// is all but shut. Stands on its own foot (the wall's base at y).
const weirBake = (r) => {
  const s = r.s || 1, gw = r.gw || 18, gaps = (r.gaps || []).map((g) => g + MX);
  const half = (r.w || 160) / 2, x0 = r.x + MX - half, x1 = r.x + MX + half, y = r.y + MY;
  const col = mix(STONE, "#585a52", 0.62), wood = "#5a5042", seed = Math.round(x0 * 3 + y * 7);
  const pad = 6, top = 24 * s, bot = 10;
  const cv = bakeSprite(x1 - x0 + pad * 2, top + bot, (c) => {
    const ox = pad - x0, oy = top - y;
    c.translate(ox, oy);
    const fh = 7 * s, ch = 3 * s;
    // the wall in runs between the channels
    const runs = []; let a = x0;
    for (const g of gaps) { runs.push([a, g - gw / 2 - 4.5 * s]); a = g + gw / 2 + 4.5 * s; }
    runs.push([a, x1]);
    for (const [ra, rb] of runs) if (rb - ra > 1) part(c, (cc) => {
      standing(cc, [[ra, y + 0.5], [ra, y - fh], [rb, y - fh], [rb, y + 0.5]], col, ch);
      cc.fillStyle = darken(col, 0.34);
      for (let row = 0; row < 3; row++) {
        const yy = y - fh + 2.4 * s + row * 2.3 * s;
        cc.fillRect(ra, ap(yy), rb - ra, 0.5);
        for (let q = ra + ((row * 3.1 + hash(seed, row + ra) * 3) % 6) * s; q < rb - 1; q += (5 + hash(seed, q) * 3) * s) px1(cc, q, yy - 2.3 * s, 0.5, 2.3 * s);
      }
      // the coping's joints, and the weather on it
      cc.fillStyle = darken(col, 0.18);
      for (let q = ra + 3 * s; q < rb - 1; q += 6 * s) px1(cc, q, y - fh - ch, 0.5, ch);
      weather(cc, (ra + rb) / 2, y, rb - ra, fh, seed + ra, 1);
      // water-stain runs down the face, darkest at its foot
      cc.fillStyle = rgba("#1c2624", 0.35); cc.fillRect(ra, y - 2.2 * s, rb - ra, 2.2 * s + 0.5);
      for (let q = ra + 1; q < rb - 1; q += 2.5) if (hash(q, seed + 7) < 0.45) { cc.fillStyle = rgba("#24302a", 0.5); cc.fillRect(ap(q), y - fh + hash(q, 9) * 3, 0.5, fh * (0.4 + hash(q, 10) * 0.6)); }
      cc.fillStyle = "#3a4a3a"; for (let q = ra; q < rb - 1; q += 1.5) if (hash(q, seed) < 0.4) px1(cc, q, y - 1 - hash(q, seed + 1) * 2.4 * s, 0.5, 1 + hash(q, 3) * 1.5);
    });
    // squat abutments where the weir runs into the banks
    for (const ex of [x0 + 3 * s, x1 - 3 * s]) part(c, (cc) => {
      standing(cc, [[ex - 3.4 * s, y + 0.5], [ex - 3.4 * s, y - 10 * s], [ex + 3.4 * s, y - 10.6 * s], [ex + 3.4 * s, y + 0.5]], col, 3 * s);
      cc.fillStyle = darken(col, 0.36); for (let k = 1; k < 4; k++) cc.fillRect(ex - 3.4 * s, ap(y - 10 * s + k * 2.8 * s), 6.8 * s, 0.5);
      weather(cc, ex, y, 6 * s, 10 * s, seed + ex, 1);
    });
    gaps.forEach((g, i) => {
      const pl = g - gw / 2 - 2.6 * s, pr = g + gw / 2 + 2.6 * s, ph = 13 * s;
      // the gate between the piers' grooves
      const lift = [4, 2.4, 1.2][i % 3] * s, skew = i % 3 === 1 ? 0.2 : 0;
      part(c, (cc) => {
        cc.save(); cc.translate(g, y - 3 * s - lift); cc.rotate(skew);
        const gw2 = gw / 2 + 0.5;
        cc.fillStyle = lin(cc, 0, -8 * s, 0, 0, [[0, lighten(wood, 0.28)], [1, darken(wood, 0.3)]]);
        cc.fillRect(-gw2, -8 * s, gw2 * 2, 8 * s);
        cc.fillStyle = darken(wood, 0.45);
        for (let k = 1; k < 4; k++) cc.fillRect(-gw2, ap(-k * 2.1 * s), gw2 * 2, 0.5);
        cc.fillStyle = "#2c282c"; cc.fillRect(-gw2, -6.8 * s, gw2 * 2, 0.8); cc.fillRect(-gw2, -1.8 * s, gw2 * 2, 0.8);
        cc.fillStyle = "#7a5038"; px1(cc, -gw2 + 2, -6.8 * s, 1.5, 0.5); px1(cc, gw2 - 4, -1.8 * s, 1, 0.5);
        // its foot dark with the wet
        cc.fillStyle = "#1e2624"; cc.fillRect(-gw2, -0.8, gw2 * 2, 0.8);
        // the rack-rod up to the windlass
        cc.fillStyle = "#3a3438"; cc.fillRect(-0.5, -8 * s - (ph - 8 * s + 4 * s - lift), 1, ph - 8 * s + 4 * s - lift);
        cc.restore();
      });
      // the piers: square, a chamfered cap, iron cramps in the cap
      for (const px of [pl, pr]) part(c, (cc) => {
        standing(cc, [[px - 2.6 * s, y + 0.5], [px - 2.6 * s, y - ph], [px + 2.6 * s, y - ph], [px + 2.6 * s, y + 0.5]], lighten(col, 0.03), 2.6 * s);
        cc.fillStyle = darken(col, 0.36);
        for (let k = 1; k < 5; k++) cc.fillRect(px - 2.6 * s, ap(y - ph + k * 2.8 * s), 5.2 * s, 0.5);
        cc.fillStyle = "#3a3438"; px1(cc, px - 0.5, y - ph - 2 * s, 1, 0.5);
        weather(cc, px, y, 5 * s, ph, seed + px, 1);
      });
      // the beam over the piers, and the windlass drum on it
      part(c, (cc) => {
        const by = y - ph - 2.4 * s;
        cc.fillStyle = lin(cc, 0, by - 1.8 * s, 0, by + 0.6, [[0, lighten(wood, 0.3)], [1, darken(wood, 0.35)]]);
        cc.fillRect(pl - 2.4 * s, by - 1.8 * s, pr - pl + 4.8 * s, 2.4 * s);
        ball(cc, g, by - 2.6 * s, 2.4 * s, 2 * s, wood, { hi: 0.3, lo: 0.4 });
        cc.fillStyle = "#2c282c"; cc.fillRect(g - 2.4 * s, by - 2.8 * s, 4.8 * s, 0.6);
        // its spoked wheel, side on: a spoke or two sticking out
        cc.fillStyle = darken(wood, 0.2); cc.fillRect(g + 2.4 * s, by - 5.4 * s, 0.8, 5.4 * s); cc.fillRect(g + 1 * s, by - 3 * s, 3.4 * s, 0.6);
      });
    });
  });
  return { cv, x: x0 - pad, y: y - top, w: x1 - x0 + pad * 2, h: top + bot, gaps, gw, wy: y, s };
};

// the live water by the relics: rings spreading from their waterlines,
// kept to the water, and broken behind the stone
const wetAt = (x, y) => PONDS.some((p) => p.t !== "lava" && ((x - p.x) / (p.w / 2 - 4)) ** 2 + ((y - p.y) / (p.h / 2 - 3)) ** 2 < 1) || inRiver(x, y, -4);
const ripples = (ctx, x, y, hw, t, ph, n = 2, big = 0) => {
  for (let q = 0; q < n; q++) {
    const life = (t * 0.22 + ph + q / n) % 1, rx = hw + 2 + life * (10 + big), ry = rx * 0.3;
    const a = 0.55 * (1 - life) * Math.min(1, life * 6);
    if (a < 0.03) continue;
    ctx.fillStyle = rgba("#9ab4b2", a);
    const N = Math.round(10 + rx * 0.9);
    for (let k = 0; k < N; k++) {
      if ((k + q) % 3 === 0) continue;
      const an = (k / N) * Math.PI * 2, px = x + Math.cos(an) * rx, py = y + 1 + Math.sin(an) * ry;
      if (py < y + 0.5 && Math.abs(px - x) < hw) continue;
      if (!wetAt(px, py)) continue;
      ctx.fillRect(ap(px), ap(py), 1.5, 0.5);
    }
  }
};
const RELICS = { key: "", list: [], weirs: [] };
const relicSet = () => {
  const list = REALM.fenRelics || [];
  const key = `${REALM.id}|${list.length}|${PONDS.length}`;
  if (RELICS.key === key) return RELICS;
  RELICS.key = key;
  RELICS.list = list.filter((r) => r.t !== "weir").map((r) => ({ ...r, x: r.x + MX, y: r.y + MY })).sort((a, b) => a.y - b.y);
  for (const w of RELICS.weirs) release(w.cv);
  RELICS.weirs = typeof document === "undefined" ? [] : list.filter((r) => r.t === "weir").map((r) => weirBakeS(r));
  return RELICS;
};
const drawRelics = (ctx, time) => {
  if (!REALM.fenRelics) return;
  const R = relicSet();
  const t = time || 0;
  for (const wr of R.weirs) {
    // the spill under each gate: the sheet, then foam where it lands
    wr.gaps.forEach((g, i) => {
      const lift = [4, 2.4, 1.2][i % 3] * wr.s, y0 = wr.wy - 3 * wr.s, hw = wr.gw / 2;
      ctx.fillStyle = rgba("#2c3e38", 1); ctx.fillRect(g - hw, y0 - lift, hw * 2, lift + 3 * wr.s);
      // the sheet pouring under the gate, pale where it breaks over the sill
      ctx.fillStyle = rgba("#7e9a92", 0.85); ctx.fillRect(g - hw, ap(y0 - lift), hw * 2, 0.5);
      ctx.fillStyle = rgba("#a8c4bc", 0.6 + 0.2 * Math.sin(t * 7 + i)); ctx.fillRect(g - hw + 0.5, ap(wr.wy - 0.5), hw * 2 - 1, 1);
      for (let k = 0; k < 6; k++) {
        const ph = (t * 1.6 + k * 0.37 + i * 0.21) % 1, px = g - hw + 1 + (k + 0.5) * (hw * 2 - 2) / 6;
        ctx.fillStyle = rgba("#b8ccc4", 0.7 * (1 - ph));
        ctx.fillRect(ap(px), ap(y0 - lift + ph * (lift + 6)), 0.5, 1.5);
      }
      for (let k = 0; k < 10; k++) {
        const ph = (t * 0.9 + k * 0.23 + i * 0.5) % 1, px = g + (hash(k, i + 3) - 0.5) * (hw * 2 - 3) * (0.6 + ph * 0.4);
        ctx.fillStyle = rgba("#e4f2ec", 0.85 * (1 - ph));
        ctx.fillRect(ap(px), ap(wr.wy + 0.5 + ph * 9), ph < 0.35 ? 2 : 1, 0.5);
      }
    });
    ctx.drawImage(wr.cv, wr.x, wr.y, wr.w, wr.h);
  }
  for (const r of R.list) {
    const ph = hash(Math.round(r.x), Math.round(r.y));
    if (r.t === "wisp") { wispLight(ctx, r.x, r.y - (r.h || 14), r.s || 1, t, ph * 9, r.y, true); continue; }
    if (!RELIC_KIT[r.t]) continue;
    const sp = relicSprite(r), s = r.s || 1;
    const hw = (r.t === "column" && r.v === 3 ? 5.4 : RELIC_KIT[r.t][4]) * s;
    ripples(ctx, r.x, r.y, hw, t, ph, 2);
    ctx.drawImage(sp.cv, r.x - sp.hw, r.y - sp.top, sp.hw * 2, sp.h);
    if (r.t === "belltower") {
      // the drowned bell tolls by itself, silent: a light in the belfry,
      // then a ring going out over the whole mere
      const toll = (t * 0.09 + ph) % 1, k = toll < 0.12 ? Math.sin((toll / 0.12) * Math.PI) : 0;
      const lx = r.x - 4.4 * s + 0.035 * 16 * s, ly = r.y - 16 * s;
      stepGlow(ctx, lx, ly, 6 * s, 0.15 + 0.6 * k);
      stepGlow(ctx, lx + 8.8 * s, ly, 5 * s, 0.1 + 0.4 * k);
      if (toll < 0.5) {
        const life = toll / 0.5, rx = 14 * s + life * 60, ry = rx * 0.32, a = 0.75 * (1 - life);
        ctx.fillStyle = rgba(TEAL, a);
        const N = Math.round(rx * 1.4);
        for (let q = 0; q < N; q++) {
          if (q % 4 === 0) continue;
          const an = (q / N) * Math.PI * 2, px = r.x + Math.cos(an) * rx, py = r.y + 1 + Math.sin(an) * ry;
          if (py < r.y && Math.abs(px - r.x) < 13 * s) continue;
          if (wetAt(px, py)) ctx.fillRect(ap(px), ap(py), 1.5, 0.5);
        }
      }
    } else if (r.t === "lanternpost") {
      const fx = r.x + LANTERN_AT[0] * s, fy = r.y + LANTERN_AT[1] * s + 1.4 * s;
      witchFlame(ctx, fx, fy, 1.1 * s, t, ph * 9);
      // its light on the water under it, wavering
      const f = 0.7 + 0.3 * Math.sin(t * 9 + ph * 5);
      soft(ctx, fx, r.y + 2, 9 * s, 2.6 * s, [[0, rgba(TEAL, 0.16 * f)], [1, rgba(TEAL, 0)]]);
      for (let q = 0; q < 3; q++) { ctx.fillStyle = rgba(TEAL, (0.5 - q * 0.13) * f); ctx.fillRect(ap(fx - 2 + q * 0.5 + Math.sin(t * 2 + q) * 0.6), ap(r.y + 2 + q * 1.5), ap(4 - q), 0.5); }
    } else if (r.t === "sunkking") {
      // the king's eyes kindle now and then
      const k = Math.max(0, Math.sin(t * 0.5 + ph * 7) - 0.7) / 0.3;
      if (k > 0) {
        const ey = r.y - ((r.v || 0) % 2 ? 19 : 21) * s + 2.6 * s;
        ctx.fillStyle = rgba(TEAL, k);
        ctx.fillRect(ap(r.x - 2 * s), ap(ey), 1, 0.5); ctx.fillRect(ap(r.x + 1 * s), ap(ey), 1, 0.5);
        stepGlow(ctx, r.x, ey, 4 * s, 0.4 * k);
      }
    }
  }
};

// ---- the gate: the great barrow of the drowned kings ---------------------
// The dead come out of the ground. The road runs into a long turf-roofed
// barrow built into the board's edge — a heightfield, like the Greenwood's
// crag, drawn column by column the way the camera sees it — its front cut
// square into a forecourt walled with great standing slabs and drystone
// between them. The passage's portal stands in the middle: two jambs and a
// cracked lintel cut with spirals, its dark lit far back by witch-fire.
// Kerbstones ring the mound's foot, two tall stones mark the forecourt's
// horns, the causeway's sunken flags run out of the passage into the road,
// and bones and grave-goods lie spilled on the threshold. The portal faces
// down the road, turned toward the camera as the crag's mouth is, so a road
// from the left edge, on a slant or from the top all come out of it.
// The drowned wood stands round and over the mound: HOLLOW_ART.gateTree
// (read by scenery.js drawTree) lifts the trees whose feet stand on it up
// onto its turf, and drops those whose crowns would hide the portal.
// Baked once per realm; live: the witch-light's breath, the eyes, the fog
// creeping out of the passage, the corpse-candles at the jambs.
const INK = "#241a26", BG_INK = hexC(INK), BG_SHADE = [28, 20, 30];
// The wood round the barrow (scenery.js drawTree asks, per tree of the
// edge wood): -1 drops it, a height lifts it onto the mound, 0 leaves it.
const barrowTree = (d) => {
  const G = gateGeom();
  if (!G) return 0;
  let m = G.trees.get(d);
  if (m !== undefined) return m;
  m = 0;
  const z = G.hillAt(d.x, d.y), s = d.s || 1;
  const slope = Math.abs(G.hillAt(d.x, d.y + 3) - G.hillAt(d.x, d.y - 3)) / 6 + Math.abs(G.hillAt(d.x + 3, d.y) - G.hillAt(d.x - 3, d.y)) / 6;
  const rx = d.x - G.mx, ry = d.y - G.my, u = rx * G.nx + ry * G.ny, v = rx * G.tx + ry * G.ty;
  const front = u > G.uF(v) - 3;
  // a crown hanging over the portal or its wall, from in front of it; a
  // trunk that would rise out of the stones, from behind
  const cx0 = d.x - 15 * s, cx1 = d.x + 15 * s, cy0 = d.y - 54 * s - z, cy1 = d.y + 9 - z;
  let hides = false;
  for (const [cx, top, bot] of G.cols) {
    if (cx < cx0 - 2 || cx > cx1 + 2) continue;
    if (front ? cy1 > top && cy0 < bot : d.y - z > top - 2 && d.y - z < bot + 4) { hides = true; break; }
  }
  if (hides) m = -1;
  // the forecourt stays open, and so does the threshold
  else if (front && u < G.uF(v) + 46 && Math.abs(v) < G.FW + 12) m = -1;
  // (on the turf a tree may stand on a slope; on the cut banks it can't)
  else if (z > 2.5 && slope > 2.4) m = -1;
  else if (z > 0.8) m = d.t === "reedbed" || d.t === "bogpool" ? -1 : z;
  G.trees.set(d, m);
  return m;
};
HOLLOW_ART.gateTree = { barrowgate: barrowTree };
HOLLOW_ART.gateGeom = gateGeom;   // (for the lab pages and probes; the shape lives in data/barrowgate.js)

// A great slab standing at (x, y) with its broad face turned to (fx, fy):
// its face a rough outline in (across, up), pushed back by its thickness
// so its top and one edge show, lit from the left; lichen and moss on it,
// its foot wet and dark. `o.z0` raises it (a lintel on its jambs).
const bgSlab = (c, x, y, fx, fy, w, h, dep, col, seed, o = {}) => {
  const ax = -fy, ay = fx;                    // along the face
  const z0 = o.z0 || 0, lean = o.lean || 0;
  const j = (k) => (hash(seed, k) - 0.5);
  const outline = o.flat
    ? [[-w, 0], [-w - 0.4, h * 0.5 + j(1)], [-w * 0.92, h + j(2) * 0.8], [-w * 0.55, h + 0.4 + j(3) * 0.8], [-w * 0.3, h - 0.6 + j(14)], [-w * 0.05, h + 0.3 + j(15) * 0.6], [w * 0.3, h + j(16) * 0.8], [w * 0.62, h - 0.5 + j(4) * 0.8], [w * 0.85, h + 0.2], [w + 0.4, h * 0.55 + j(5)], [w, 0]]
    : [[-w, 0], [-w * (1.05 + j(1) * 0.1), h * (0.55 + j(2) * 0.12)], [-w * (0.75 + j(3) * 0.2), h * (0.93 + j(4) * 0.06)], [w * (-0.15 + j(5) * 0.3), h], [w * (0.5 + j(6) * 0.2), h * (0.95 + j(7) * 0.05)], [w * (1.0 + j(8) * 0.08), h * (0.62 + j(9) * 0.14)], [w, 0]];
  const P = outline.map(([a, z]) => [x + ax * (a + lean * z), y + ay * (a + lean * z) - z - z0]);
  const ox = -fx * dep, oy = -fy * dep;
  const B = P.map(([px, py]) => [px + ox, py + oy]);
  const xs = P.concat(B).map((p) => p[0]), ys = P.concat(B).map((p) => p[1]);
  const box = [Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2];
  const top = lighten(col, 0.32), sideC = darken(col, 0.22);
  inkPart(c, (cc) => {
    poly(cc, B); cc.fillStyle = top; cc.fill();
    for (let i = 0; i < P.length - 1; i++) {
      const [p0, p1] = [P[i], P[i + 1]];
      poly(cc, [p0, p1, [p1[0] + ox, p1[1] + oy], [p0[0] + ox, p0[1] + oy]]);
      // edges along the top take the light; the ends are its sides
      const ex = p1[0] - p0[0], ey = p1[1] - p0[1];
      cc.fillStyle = Math.abs(ey) < Math.abs(ex) * 1.2 ? top : sideC;
      cc.fill();
    }
    poly(cc, P);
    if (o.even) { cc.fillStyle = lin(cc, 0, Math.min(...P.map((p) => p[1])), 0, Math.max(...P.map((p) => p[1])), [[0, lighten(col, 0.1)], [0.6, col], [1, darken(col, 0.24)]]); cc.fill(); }
    else litFill(cc, Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0])), col, 0.2, 0.36);
    // weathering: the foot wet and dark, a crack, lichen, moss on the top
    cc.save(); poly(cc, P); cc.clip();
    cc.fillStyle = rgba(darken(col, 0.5), 0.55);
    cc.fillRect(Math.min(...xs) - 1, Math.max(...P.map((p) => p[1])) - 1.6 - (o.z0 ? 99 : 0), w * 3 + 4, 2.2);
    if (!o.noCrack && h > 7) {
      cc.fillStyle = darken(col, 0.48);
      let ca = j(11) * w * 1.1, cz = h * (0.35 + hash(seed, 12) * 0.4);
      for (let k = 0; k < 5; k++) {
        px1(cc, x + ax * ca, y + ay * ca - cz - z0, 0.5, 1);
        ca += j(13 + k) * 1.4; cz -= 1;
      }
    }
    cc.fillStyle = LICHEN;
    for (let k = 0; k < Math.round(2 + w * h / 40); k++) {
      const a = j(20 + k) * w * 1.5, z = h * (0.15 + hash(seed, 40 + k) * 0.7);
      px1(cc, x + ax * a, y + ay * a - z - z0, hash(seed, 60 + k) < 0.5 ? 1 : 0.5, 0.5);
    }
    cc.restore();
    if (o.moss !== false) {
      cc.fillStyle = MOSS;
      for (let k = 0; k < Math.round(w * 0.8); k++) {
        const t = hash(seed, 80 + k) * (B.length - 1), i = Math.floor(t), f = t - i;
        const px = B[i][0] + (B[i + 1][0] - B[i][0]) * f, py = B[i][1] + (B[i + 1][1] - B[i][1]) * f;
        if (py > Math.min(...ys) + (h > 6 ? h * 0.5 : 99)) continue;
        px1(cc, px, py + 0.5, 1, 0.5);
        if (hash(seed, 90 + k) < 0.35) { cc.fillStyle = MOSS_LT; px1(cc, px, py, 0.5, 0.5); cc.fillStyle = MOSS; }
      }
    }
    if (o.after) o.after(cc, P, ax, ay);
  }, INK, box, null);
  return P;
};

// The bake: a pixel buffer for the mound (heightfield), then the stones,
// the flags, the bones laid on as inked pieces.
const GATE = { key: "", cv: null };
// (in steps, steps.js: begun, or gone on with from where the board's getting ready left it, ahead.js)
let gateGoing = null;   // { key, it }
function* gateSteps() {
  const key = `${REALM.id}|${PTS[0]}|${PTS.length}|${TOTAL_LEN}|${REALM.GRASS}|${fullMound()}`;
  if (GATE.key === key) return GATE;
  if (gateGoing?.key !== key) { gateGoing?.it.return(); release(GATE.cv); GATE.key = ""; GATE.cv = null; gateGoing = { key, it: buildGate() }; }
  const me = gateGoing;
  while (gateGoing === me && !me.it.next().done) yield;
  if (gateGoing === me) { GATE.key = key; gateGoing = null; }
  return GATE;
}
const bakeGate = () => finish(gateSteps());
function* buildGate() {
  const G = gateGeom();
  if (!G || typeof document === "undefined") return GATE;
  const { seed, mx, my, nx, ny, tx, ty, HW, ZA, LT, HM, FW, uF, cutAt, face, hillAt, roadD, wallH } = G;
  // ---- what the bake covers ----
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const grow = (x, y, pad = 4) => { x0 = Math.min(x0, x - pad); y0 = Math.min(y0, y - pad); x1 = Math.max(x1, x + pad); y1 = Math.max(y1, y + pad); };
  for (let y = my - 200; y <= my + 200; y += 4) for (let x = mx - 200; x <= mx + 200; x += 4) {
    if (x < -10 || y < -10 || x > W - WALL_W || y > H + 10) continue;
    const z = hillAt(x, y);
    if (z > 0.2) { grow(x, y, 6); grow(x, y - z, 6); }
  }
  for (let s = -FW - 30; s <= FW + 30; s += 6) for (const du of [0, 50]) { const [fx, fy] = face(s, 0, du); grow(fx, fy, 8); const [gx, gy] = face(s, 34, 0); grow(gx, gy, 6); }
  x0 = Math.floor(Math.max(0, x0)); y0 = Math.floor(Math.max(0, y0));
  x1 = Math.ceil(Math.min(W - WALL_W, x1)); y1 = Math.ceil(Math.min(H, y1));
  const w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return GATE;
  const toFace = (x, y) => { const rx = x - mx, ry = y - my; return [rx * tx + ry * ty, rx * nx + ry * ny]; };   // [s, u] on the ground
  const onGround = (s, u) => [mx + tx * s + nx * u, my + ty * s + ny * u];
  // colours
  // (a shade greener and paler than the fen, the moon on its lit flank)
  // (2026-11-22 upgrade: a little paler and more lit, so the mound reads as a
  // mound against the dark wood, its moonlit flank misted)
  const turf = mix(REALM.GRASS, "#6e8250", 0.6);
  const TURF = [mix(lighten(turf, 0.34), "#b4c4bc", 0.24), mix(lighten(turf, 0.17), "#b4c4bc", 0.1), turf, darken(turf, 0.2), darken(turf, 0.4)].map(hexC);
  const HEATH = [mix(turf, "#7a5c74", 0.45), mix(turf, "#5c4660", 0.45), mix(darken(turf, 0.3), "#3e3446", 0.5)].map(hexC), RUST = [mix(turf, "#7a5a40", 0.5), mix(darken(turf, 0.2), "#5e4434", 0.5)].map(hexC);
  const DRY = ["#6e6c60", "#64645a", "#5a5a52", "#4a4a44", "#34342f"].map(hexC);
  const scol = mix(STONE, "#596056", 0.52);

  GATE.cv = yield* bakeSpriteSteps(w, h, function* (c) {
    c.translate(-x0, -y0);
    yield;
    // ---- the causeway's sunken flags, running out of the passage ----
    const SL = SLAB.map((q) => lighten(`#${q.map((v) => v.toString(16).padStart(2, "0")).join("")}`, 0.12));
    const rows = [[0.6, 6.4], [7.4, 13.6], [14.8, 20.4], [21.8, 26.6]];
    rows.forEach(([ua, ub], r) => {
      const lim = HW - 3 - r * 3;
      let s = -lim + hash(r, seed + 1) * 4;
      let k = 0;
      while (s < lim - 3) {
        const sw = 8 + hash(k, seed + r * 17) * 9, s1 = Math.min(lim, s + sw);
        const keep = hash(k + 5, seed + r * 31) < 0.92 - r * 0.2;
        if (keep && s1 - s > 3) {
          const jj = (q) => (hash(k * 7 + q, seed + r * 13) - 0.5) * 1.2;
          const Q = [onGround(s + 0.6 + jj(1), ua + jj(2) * 0.6), onGround(s1 - 0.6 + jj(3), ua + jj(4) * 0.6), onGround(s1 - 0.6 + jj(5), ub + jj(6) * 0.6), onGround(s + 0.6 + jj(7), ub + jj(8) * 0.6)];
          const col = SL[Math.floor(hash(k, seed + r * 7 + 3) * SL.length)];
          // a bed of black mud round it, then the stone, lit along its far
          // edge and shaded along its near one
          poly(c, Q.map(([qx, qy]) => [qx + 0.6, qy + 0.8])); c.fillStyle = mix(REALM.PATH_DK, "#2c3a34", 0.5); c.fill();
          poly(c, Q); c.fillStyle = darken(col, 0.06 + r * 0.04); c.fill();
          c.save(); poly(c, Q); c.clip();
          const lit = Q.reduce((a, b) => (a[1] + a[0] * 0.6 < b[1] + b[0] * 0.6 ? a : b));
          c.fillStyle = lighten(col, 0.18);
          poly(c, [Q[0], Q[1], [Q[1][0] - nx * 1, Q[1][1] - ny * 1 + 1], [Q[0][0] - nx * 1, Q[0][1] - ny * 1 + 1]]); c.fill();
          c.fillStyle = darken(col, 0.3);
          poly(c, [Q[2], Q[3], [Q[3][0] - nx * 0.9, Q[3][1] - ny * 0.9 - 0.5], [Q[2][0] - nx * 0.9, Q[2][1] - ny * 0.9 - 0.5]]); c.fill();
          if (hash(k, seed + r + 50) < 0.5) { c.fillStyle = "rgb(76,100,52)"; px1(c, lit[0] + 1.5, lit[1] + 1.5, 1.5, 0.5); }
          if (hash(k, seed + r + 60) < 0.4) { c.fillStyle = darken(col, 0.4); const [qx, qy] = onGround((s + s1) / 2, (ua + ub) / 2); px1(c, qx - 1, qy, 2, 0.5); px1(c, qx + 0.5, qy + 0.5, 1.5, 0.5); }
          c.restore();
        }
        s = s1 + 0.4 + hash(k, seed + 9) * 1.2; k++;
      }
    });

    const cv = c.canvas, PW = cv.width, PH = cv.height;
    const img = c.getImageData(0, 0, PW, PH), dd = img.data;
    const put = (i, col, a = 255) => { const o = i * 4; dd[o] = col[0]; dd[o + 1] = col[1]; dd[o + 2] = col[2]; dd[o + 3] = a; };
    const blend = (i, col, a) => {
      const o = i * 4, a0 = dd[o + 3] / 255, k = a / 255, ao = k + a0 * (1 - k);
      if (ao <= 0) return;
      for (let q = 0; q < 3; q++) dd[o + q] = Math.round((col[q] * k + dd[o + q] * a0 * (1 - k)) / ao);
      dd[o + 3] = Math.round(ao * 255);
    };
    const wx = (px) => x0 + (px + 0.5) / PX, wy = (py) => y0 + (py + 0.5) / PX;

    yield;
    // ---- the heightfield, an art pixel apart (sampled every 2 units) ----
    const GX = PW, GYn = Math.ceil((h + HM + 14) * PX);
    const Hg = new Float32Array(GX * GYn);
    const STEP = 2, CX = Math.ceil(GX / PX / STEP) + 2, CY = Math.ceil(GYn / PX / STEP) + 2;
    const Hc = new Float32Array(CX * CY);
    for (let cy = 0; cy < CY; cy++) for (let cx = 0; cx < CX; cx++) Hc[cy * CX + cx] = hillAt(x0 + cx * STEP, y0 + cy * STEP);
    let hmax = 0;
    for (let gy = 0; gy < GYn; gy++) {
      const fy = (gy + 0.5) / PX / STEP, cy = Math.floor(fy), ty2 = fy - cy;
      for (let gx = 0; gx < GX; gx++) {
        const fx = (gx + 0.5) / PX / STEP, cx = Math.floor(fx), tx2 = fx - cx;
        const a = Hc[cy * CX + cx], b = Hc[cy * CX + cx + 1], c2 = Hc[(cy + 1) * CX + cx], d2 = Hc[(cy + 1) * CX + cx + 1];
        // (the forecourt's cut stays sharp: no blur across it)
        let z = (a * (1 - tx2) + b * tx2) * (1 - ty2) + (c2 * (1 - tx2) + d2 * tx2) * ty2;
        if ((a === 0) + (b === 0) + (c2 === 0) + (d2 === 0) >= 1 && Math.max(a, b, c2, d2) > 6) z = hillAt(wx(gx), wy(gy));
        Hg[gy * GX + gx] = z; if (z > hmax) hmax = z;
      }
    }
    const Hs = (gx, gy) => Hg[Math.max(0, Math.min(GYn - 1, gy)) * GX + Math.max(0, Math.min(GX - 1, gx))];
    const Lx = -0.391, Ly = -0.485, Lz = 0.782;
    let LG = 0;
    const litAt = (gx, gy) => {
      const hx = (Hs(gx + 2, gy) - Hs(gx - 2, gy)) * PX / 4, hy = (Hs(gx, gy + 2) - Hs(gx, gy - 2)) * PX / 4;
      LG = Math.hypot(hx, hy);
      const ex = hx * 2.3, ey = hy * 2.3;
      return (-Lx * ex - Ly * ey + Lz) / Math.sqrt(ex * ex + ey * ey + 1);
    };
    const shaded = (gx, gy, z) => {
      for (let k = 1; k <= 16; k += 2) {
        const qx = gx - Math.round(0.586 * k * PX), qy = gy - Math.round(0.81 * k * PX);
        if (Hs(qx, qy) > z + k * 2.4) return true;
      }
      return false;
    };
    // the shadow the mound throws on the ground, down-right
    if (hmax > 0) for (let py = 0; py < PH; py += PX) for (let px = 0; px < PW; px += PX) {
      if (!shaded(px, py, 0)) continue;
      for (let q = 0; q < PX; q++) for (let r = 0; r < PX; r++) if (py + q < PH && px + r < PW && Hs(px + r, py + q) <= 0.3) blend((py + q) * PW + px + r, BG_SHADE, 74);
    }
    // the dark spilling out of the passage across the threshold, in hard
    // steps whose edges break into clumps
    for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
      const [s, u] = toFace(wx(px), wy(py));
      if (u < -2 || u > 20 || Math.abs(s) > HW + 6) continue;
      const a = (1 - Math.max(0, u) / 20) * (1 - (s / (HW + 6)) ** 2);
      const lvl = Math.min(3, Math.floor(a * 3.3 + (cnoise(px / 5, py / 5, seed + 23) - 0.5) * 0.9));
      if (lvl > 0) blend(py * PW + px, [12, 18, 16], [0, 22, 40, 58][lvl]);
      const gl = (1 - Math.max(0, u) / 11) * (1 - (s / (HW * 0.7)) ** 2) + (cnoise(px / 4, py / 4, seed + 29) - 0.5) * 0.5;
      if (gl > 0.45 && u > -1) blend(py * PW + px, [96, 200, 168], gl > 0.75 ? 34 : 18);
    }

    yield;
    // ---- the mound, front to back per column ----
    const kindPx = new Uint8Array(PW * PH);   // 1 forecourt wall, 2 turf, 4 the low foot left to the field
    const zPx = new Float32Array(PW * PH), gyPx = new Int32Array(PW * PH), lPx = new Float32Array(PW * PH);
    const castPx = new Uint8Array(PW * PH), sPx = new Float32Array(PW * PH);
    if (hmax > 0) for (let px = 0; px < PW; px++) {
      let front = PH;
      for (let gy = GYn - 1; gy >= 0; gy--) {
        const z = Hg[gy * GX + px];
        if (z <= 0.35) { if (gy < front) front = gy; continue; }
        const sp = Math.floor(gy - z * PX);
        if (sp >= front) continue;
        const l = litAt(px, gy), gr = LG;
        const cast = shaded(px, gy, z);
        const [s, u] = toFace(wx(px), wy(gy));
        const wall = u > cutAt(s) - 7 && Math.abs(s) < FW + 8;
        for (let q = Math.max(0, sp); q < Math.min(front, PH); q++) {
          const i = q * PW + px;
          const steep = q > sp + 1 || gr > 1.6;
          kindPx[i] = steep && wall ? 1 : 2;
          zPx[i] = z - (q - sp) / PX; gyPx[i] = gy; lPx[i] = steep && !wall ? Math.min(l, -0.1) : l; castPx[i] = cast ? 1 : 0; sPx[i] = s;
        }
        front = Math.max(0, sp);
        if (front <= 0) break;
      }
    }
    for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
      const i = py * PW + px, k = kindPx[i];
      if (!k) continue;
      const z = zPx[i];
      if (k === 1) {
        // drystone: low courses of flat fen stone, a tone each, dark joints
        const course = Math.floor(z / 2.6 + hash(Math.floor(sPx[i] / 9), seed) * 0.4);
        const off = course * 2.7 + hash(course, seed + 3) * 5;
        const bw = 3.4 + hash(course, seed + 4) * 2.6 + hash(Math.floor((sPx[i] + off) / 7), course + seed) * 3;
        const blk = Math.floor((sPx[i] + off) / bw);
        const fz = z / 2.6 + hash(Math.floor(sPx[i] / 9), seed) * 0.4 - course;
        const fs = ((sPx[i] + off) / bw) - blk;
        let t = 1 + Math.floor(hash(blk * 31 + course, seed + 5) * 2.2) + castPx[i];
        if (fz < 0.24) t = 4; else if (fs < 0.12) t = 3; else if (fz > 0.8) t = Math.max(0, t - 1);
        let col = DRY[Math.min(4, t)];
        if (t < 3 && cnoise(px / 9, py / 9, seed + 6) > 0.68) col = TURF[Math.min(4, t + 1)];
        put(i, col);
        continue;
      }
      // the low foot melts into the field along a ragged line
      if (z < 3.2 + (cnoise(px / 5, py / 5, seed + 19) - 0.5) * 2.6) {
        kindPx[i] = 4;
        if (castPx[i]) blend(i, BG_SHADE, 74);
        continue;
      }
      const l = lPx[i];
      let t = (l > 0.985 ? 0 : l > 0.8 ? 1 : l > 0.55 ? 2 : l > 0.22 ? 3 : 4) + castPx[i];
      t = Math.max(0, Math.min(4, t + (t === 1 && cnoise(px / 4, py / 4, seed + 8) > 0.78 ? -1 : 0) + (cnoise(px / 9, py / 9, seed + 3) < 0.15 ? 1 : 0)));
      let col = TURF[t];
      // heather and rusty moss in drifts over the crown; grass blades lying
      // over the curve, a tone up or down
      const hz = cnoise(px / 13, py / 13, seed + 31);
      if (hz > 0.76 && t >= 1 && t <= 3 && hash(px >> 1, (py >> 1) + seed) < 0.55) col = HEATH[Math.min(2, t - 1)];
      else if (hz < 0.14 && t >= 2 && t <= 3 && hash(px >> 1, (py >> 1) + seed) < 0.5) col = RUST[t >= 3 ? 1 : 0];
      // tussocks: a lit cap over a shaded foot, in clumps
      const tu = cnoise(px / 2.2, py / 2.2, seed + 33);
      if (col === TURF[t] && cnoise(px / 14, py / 14, seed + 34) > 0.45) {
        if (tu > 0.8) col = TURF[Math.max(0, t - 1)];
        else if (py > 1 && cnoise(px / 2.2, (py - 2) / 2.2, seed + 33) > 0.8 && tu < 0.7) col = TURF[Math.min(4, t + 1)];
      }
      // blades of grass standing off the slope: a lit tip over its own shade
      if (t <= 3 && py > 2 && hash(px * 3 + 1, py * 5 + seed) < 0.05 && kindPx[i - PW] === 2 && kindPx[i - 2 * PW] === 2) {
        put(i - PW, TURF[Math.max(0, t - 1)]); put(i - 2 * PW, TURF[Math.max(0, t - 2)]); col = TURF[Math.min(4, t + 1)];
      }
      put(i, col);
    }
    // the turf's lip where it breaks over the wall: a lit rim, the first
    // course under it in the turf's shade, strands of it hanging down
    for (let py = 1; py < PH - 4; py++) for (let px = 0; px < PW; px++) {
      const i = py * PW + px;
      if (kindPx[i] === 2 && kindPx[i + PW] === 1) {
        if (kindPx[i + 2 * PW] !== 1 || kindPx[i + 3 * PW] !== 1) continue;
        put(i, TURF[0]); put(i + PW, TURF[3]); kindPx[i + PW] = 3;
        const hang = hash(px, py + seed) < 0.34 ? 1 + Math.floor(hash(px + 1, py + seed) * 4) : 0;
        for (let q = 2; q < 2 + hang; q++) if (kindPx[i + q * PW] === 1) put(i + q * PW, TURF[q === 1 + hang ? 4 : 3]);
      }
    }

    yield;
    // ---- the passage: the dark between the jambs ----
    const Z = (px, py) => { const s = (wx(px) - mx) / tx; return [s, my + ty * s - wy(py)]; };   // on the portal's face
    const mouth = new Uint8Array(PW * PH);
    const LIP = (s) => (cnoise(s / 2.4 + 9, 0.5, seed) - 0.55) * 2;
    const FJ = (s) => (cnoise(s / 1.7 + 30, 2.5, seed + 21) - 0.5) * 1.6;
    const floorC = hexC(REALM.PATH_DK), dark = [10, 13, 12];
    const floorDk = mixC(floorC, dark, 0.6).map(Math.round), glowC = [22, 46, 40], glowC2 = [16, 30, 27];
    for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
      const [s, z] = Z(px, py);
      if (Math.abs(s) >= HW + 0.5 || z < LIP(s) || z > ZA + 0.5) continue;
      const i = py * PW + px;
      mouth[i] = 1;
      const r = z + FJ(s);
      let col = r < 3.4 ? floorC : r < 7.4 ? floorDk : dark;
      // the flags run on in: a joint across each course, and between slabs
      if (r < 7.4) {
        const row = r < 3.4 ? 0 : 1, rz = r < 3.4 ? r : r - 3.4;
        const sj = (s + row * 4.3 + hash(row, seed + 7) * 6) / (6.5 + row * 1.5);
        if (rz > (row ? 3.2 : 2.8) || (sj - Math.floor(sj) < 0.08 && hash(Math.floor(sj), row + seed) < 0.6)) col = row ? dark : floorDk;
        else if (rz < 0.6 && !row) col = mixC(floorC, [255, 243, 210], 0.12).map(Math.round);
      }
      // the witch-fire far back down the passage: a green dark, in steps
      if (col === dark) {
        const e = Math.hypot(s / (HW * 0.34), (z - ZA * 0.62) / (ZA * 0.22)) + (cnoise(px / 4, py / 4, seed + 41) - 0.5) * 0.25;
        if (e < 0.5) col = glowC; else if (e < 1) col = glowC2;
      }
      put(i, col);
    }
    // the lintel's underside shows in the first rows of the dark
    for (let py = 1; py < PH; py++) for (let px = 0; px < PW; px++) {
      const i = py * PW + px;
      if (!mouth[i] || mouth[i - PW] && py > 1 && mouth[i - 2 * PW]) continue;
      const [, z] = Z(px, py);
      if (z < ZA * 0.5) continue;
      put(i, mouth[i - PW] ? [40, 42, 38] : [62, 64, 58]);
    }

    yield;
    // ---- ink round the mound where it stands up off the ground ----
    const solidK = (j) => kindPx[j] > 0 && kindPx[j] < 4;
    const out = new Uint8Array(PW * PH);
    for (let py = 1; py < PH - 1; py++) for (let px = 1; px < PW - 1; px++) {
      const i = py * PW + px;
      if (solidK(i) || mouth[i]) continue;
      const z0 = kindPx[i] === 4 ? zPx[i] : 0;
      if ((solidK(i - 1) && zPx[i - 1] - z0 > 2.2) || (solidK(i + 1) && zPx[i + 1] - z0 > 2.2) || (solidK(i - PW) && zPx[i - PW] - z0 > 2.2) || (solidK(i + PW) && kindPx[i + PW] !== 2 && zPx[i + PW] - z0 > 2.2)) out[i] = 1;
    }
    for (let i = 0; i < PW * PH; i++) if (out[i]) put(i, BG_INK, 235);
    // the foot of the mound in its own shade
    for (let py = 0; py < PH - 2; py++) for (let px = 0; px < PW; px++) {
      const i = py * PW + px;
      if (!solidK(i) || solidK(i + PW) || mouth[i + PW] || out[i + PW]) continue;
      if (zPx[i] < 3.5) { blend(i + PW, BG_SHADE, 110); blend(i + 2 * PW, BG_SHADE, 55); }
    }
    c.putImageData(img, 0, 0);

    // is the ground at (x, y) seen, or does the mound stand in front of it?
    const seen = (x, y, hh = 0) => {
      const px = Math.round((x - x0) * PX), py = Math.round((y - hh - y0) * PX);
      if (px < 0 || py < 0 || px >= PW || py >= PH) return false;
      const i = py * PW + px;
      return !solidK(i) || Math.abs(gyPx[i] - Math.round((y - y0) * PX)) <= 3;
    };

    yield;
    // ---- the kerb: low stones round the mound's foot ----
    const kerb = [];
    const { RV, CB, CV } = G, ccx = mx - nx * CB - tx * CV, ccy = my - ny * CB - ty * CV;
    // a ring round the mound's foot...
    for (let th = 0; th < Math.PI * 2; th += 0.02) {
      const ox = Math.cos(th), oy = Math.sin(th);
      if (oy < -0.5) continue;
      let rr = RV;
      for (let it = 0; it < 3; it++) rr = (RV + (cnoise((ccx + ox * rr) / 15, (ccy + oy * rr) / 15, seed + 3) - 0.5) * 12) * 0.985;
      const x = ccx + ox * rr, y = ccy + oy * rr;
      const [s, u] = toFace(x, y);
      if (u > cutAt(s) - 5 && Math.abs(s) < FW + 6) continue;
      if (roadD(x, y) < PATH_HALF + 3 || hillAt(x - ox * 3, y - oy * 3) < 1.5) continue;
      kerb.push([x, y, ox, oy]);
    }
    // ...and along the turf bank where it stops at the road
    for (let dd = G.d0 + 4; dd < G.d0 + 260; dd += 2) {
      const [px, py] = posAt(dd), a = angleAt(dd), qx = -Math.sin(a), qy = Math.cos(a);
      for (const sg of [-1, 1]) {
        const x = px + qx * sg * (PATH_HALF + 3.2), y = py + qy * sg * (PATH_HALF + 3.2);
        if (roadD(x, y) < PATH_HALF + 2.5 || hillAt(x + qx * sg * 4, y + qy * sg * 4) < 4) continue;
        const [s, u] = toFace(x, y);
        if (u > cutAt(s) - 5 && Math.abs(s) < HW + 8) continue;
        kerb.push([x, y, -qx * sg, -qy * sg]);
      }
    }
    const kept = [];
    for (const k of kerb) if (kept.every((q) => Math.hypot(q[0] - k[0], q[1] - k[1]) > 7.4)) kept.push(k);
    kept.sort((a, b) => a[1] - b[1]);
    kept.forEach(([x, y, ox, oy], k) => {
      if (x < x0 + 4 || x > x1 - 4 || y > y1 - 2 || y < y0 + 8 || !seen(x, y + 1, 1) || (!fullMound() && G.footD(x, y) < 3)) return;
      // (a stone on the mound's flank shows its end: kept short, and thick)
      const hh = 2.6 + hash(k, seed + 70) * 2, ww = (3 + hash(k, seed + 71) * 1.6) * (0.5 + 0.5 * Math.abs(oy));
      shadow(c, x + 2.5, y + 1, ww + 1.5, 1.3, 0.3);
      bgSlab(c, x, y, ox, oy, ww, hh, 1.8 + 1.4 * Math.abs(ox), darken(scol, 0.04 + hash(k, seed + 72) * 0.12), seed + 300 + k, { moss: hash(k, seed + 73) < 0.7 });
    });

    yield;
    // ---- the forecourt wall's slabs, the portal, the lintel ----
    const parts = [];
    const normAt = (s) => {   // the wall's own facing where it curves
      const e = 0.5, du = (uF(s + e) - uF(s - e)) / (2 * e);
      const fx = nx - tx * du, fy = ny - ty * du, l = Math.hypot(fx, fy);
      return [fx / l, fy / l];
    };
    for (const sg of [-1, 1]) {
      // the jamb: a great orthostat each side
      const sj = sg * (HW + 3.4);
      const [jx, jy] = face(sj, 0, 0.6);
      parts.push({ y: jy, fn: () => bgSlab(c, jx, jy, nx, ny, 5.2, ZA + 1.5, 5.5, scol, seed + (sg > 0 ? 11 : 12), { lean: sg * -0.03, flat: true }) });
      // the wing: slabs stepping down the curving wall into the horns
      let s = HW + 10 + hash(sg, seed + 2) * 2, k = 0;
      while (s < FW + 2) {
        const ss = sg * s, [fx, fy] = face(ss, 0, 1.4), [ox, oy] = normAt(ss);
        const wh = wallH(ss);
        const hh = Math.max(7, Math.min(ZA - 2, wh * (0.82 + hash(k, seed + sg * 7) * 0.3) + 2));
        const ww = 3.6 + hash(k, seed + sg * 9) * 1.6;
        if (fx > x0 + 2 && fx < x1 - 2 && fy < y1 - 1 && roadD(fx, fy) > PATH_HALF - (k ? 1 : 9) && (fullMound() || G.footD(fx, fy) > 4)) {
          const kk = k;
          parts.push({ y: fy, fn: () => bgSlab(c, fx, fy, ox, oy, ww, hh, 3.6, darken(scol, hash(kk, seed + 5) * 0.1), seed + 40 + kk * 7 + (sg > 0 ? 0 : 3), { lean: (hash(kk, seed + 6) - 0.5) * 0.12 }) });
        }
        s += ww * 2 + 1.2 + hash(k, seed + 8) * 2.4; k++;
      }
    }
    // the lintel: one great slab across both jambs, cracked through, three
    // spirals cut in its face
    const [lx, ly] = face(0, 0, 1.2);
    const lintelY = Math.max(face(HW + 3, 0)[1], face(-HW - 3, 0)[1]) + 0.1;
    GATE.spirals = [];
    parts.push({ y: lintelY, fn: () => bgSlab(c, lx, ly, nx, ny, HW + 8, LT, 4.2, lighten(scol, 0.02), seed + 7, {
      z0: ZA, flat: true, noCrack: true, even: true,
      after: (cc, P, ax, ay) => {
        const at = (a, z) => [lx + ax * a, ly + ay * a - z - ZA];
        // the crack, a zigzag down through it, moss in it
        cc.fillStyle = darken(scol, 0.55);
        let a = HW * 0.18;
        for (let z = LT; z > 0; z -= 0.5) { const [px, py] = at(a, z); px1(cc, px, py, 0.5, 0.5); a += (hash(Math.round(z * 2), seed + 90) - 0.45) * 0.9; }
        cc.fillStyle = MOSS; { const [px, py] = at(HW * 0.18, LT); px1(cc, px - 1, py, 2.5, 0.5); }
        // turf and weed draping over its top edge from the mound above
        for (let q = 0; q < 16; q++) {
          const a2 = (hash(q, seed + 120) - 0.5) * 2 * (HW + 4), len = 1 + Math.floor(hash(q, seed + 121) * 4);
          const [px, py] = at(a2, LT + 0.3);
          for (let r = 0; r < len; r++) { cc.fillStyle = r === len - 1 ? "#3a4a30" : hash(q, seed + 122) < 0.5 ? MOSS : "#4e6238"; px1(cc, px + (r > 1 ? 0.5 : 0), py + r * 0.5, 0.5 + (r ? 0 : 0.5), 0.5); }
        }
        // spirals: cut lines, the witch-light sits in their eyes (live)
        cc.strokeStyle = darken(scol, 0.42); cc.lineWidth = 0.5;
        for (const sa of [-HW * 0.52, -HW * 0.02, HW * 0.5]) {
          cc.beginPath();
          for (let q = 0; q < 11; q += 0.3) { const r = 0.3 * q; const [px, py] = at(sa + Math.cos(q) * r * 1.1, LT * 0.5 + Math.sin(q) * r * 0.62); q ? cc.lineTo(px, py) : cc.moveTo(px, py); }
          cc.stroke();
          GATE.spirals.push(at(sa, LT * 0.5));
        }
      },
    }) });
    parts.sort((a, b) => a.y - b.y).forEach((p) => p.fn());

    // roots and weed hanging off the lintel into the dark
    for (let k = 0; k < 12; k++) {
      const s = -HW + 3 + (k + hash(k, seed + 95)) * ((HW * 2 - 6) / 12);
      const [hx, hy] = face(s, ZA - 0.6, 0);
      const len = 2 + Math.round(hash(k, seed + 96) * 8);
      for (let q = 0; q < len; q++) {
        c.fillStyle = q > len - 2 ? "#2c3428" : hash(k, seed + 97) < 0.5 ? "#4e5e44" : "#5a4a38";
        px1(c, hx + Math.round(Math.sin(q * 0.8 + k) * 0.6) * 0.5, hy + q * 0.5, 0.5, 0.5);
      }
    }

    yield;
    // ---- the horns: a tall stone each side, one leaning ----
    for (const sg of [-1, 1]) {
      const ss = sg * (FW + 8), [fx, fy] = face(ss, 0, 12);
      if (fx < x0 + 6 || fx > x1 - 6 || fy > y1 - 3 || fy < y0 + 30 || roadD(fx, fy) < PATH_HALF + 6 || G.wet(fx, fy) || (!fullMound() && G.footD(fx, fy) < 5)) continue;
      const [ox, oy] = normAt(sg * FW);
      const hh = 22 + hash(sg, seed + 30) * 6;
      shadow(c, fx + 7, fy + 1, 9, 2.4, 0.3);
      bgSlab(c, fx, fy, ox, oy, 4.4, hh, 3.6, scol, seed + 200 + sg, { lean: sg > 0 ? 0.1 : -0.02 });
    }

    yield;
    // ---- the threshold: bones and grave-goods spilled out of the passage ----
    const goods = [];
    for (let k = 0; k < 11; k++) {
      const sg = hash(k, seed + 100) < 0.5 ? -1 : 1;
      const s = sg * (HW * 0.42 + hash(k, seed + 101) * (HW * 0.7)), u = 2 + hash(k, seed + 102) * 22;
      const [gx, gy] = onGround(s, uF(s) + u);
      if (gx < x0 + 4 || gx > x1 - 4 || gy < y0 + 4 || gy > y1 - 4) continue;
      goods.push([gx, gy, k]);
    }
    goods.sort((a, b) => a[1] - b[1]);
    for (const [gx, gy, k] of goods) {
      const what = k % 6;
      part(c, (cc) => {
        if (what === 0) skull(cc, gx, gy, 1.9);
        else if (what === 1 || what === 4) longBone(cc, gx - 3, gy, gx + 3, gy + (hash(k, seed + 103) - 0.5) * 3, 1);
        else if (what === 2) {
          // a rusted helm on its side
          ball(cc, gx, gy - 1, 2.6, 2.1, "#6a5848", { hi: 0.3, lo: 0.45 });
          cc.fillStyle = "#2b2430"; cc.fillRect(ap(gx - 1.5), ap(gy - 1), 3, 0.5);
          cc.fillStyle = "#8e5c38"; px1(cc, gx + 1, gy - 2.5, 1, 0.5);
        } else if (what === 3) {
          // a sword in the mud, verdigris on its guard
          cc.fillStyle = "#8c8e88"; cc.fillRect(ap(gx - 4), ap(gy), 7, 0.5);
          cc.fillStyle = "#5c5e5a"; cc.fillRect(ap(gx - 4), ap(gy + 0.5), 7, 0.5);
          cc.fillStyle = VERDI; cc.fillRect(ap(gx + 3), ap(gy - 1), 0.5, 2.5);
          cc.fillStyle = "#4a3a2c"; cc.fillRect(ap(gx + 3.5), ap(gy - 0.2), 2, 1);
        } else {
          // a broken urn, its grave-coins spilled
          ball(cc, gx, gy - 1.6, 2.2, 2.4, "#8a6448", { hi: 0.32, lo: 0.42 });
          cc.fillStyle = "#2b2420"; cc.fillRect(ap(gx - 1), ap(gy - 3.6), 2, 0.5);
          cc.fillStyle = "#d8b34a"; px1(cc, gx + 3, gy, 0.5, 0.5); px1(cc, gx + 4.5, gy + 0.5, 0.5, 0.5); px1(cc, gx + 2.5, gy + 1.5, 0.5, 0.5);
          cc.fillStyle = VERDI; px1(cc, gx + 3.5, gy + 1, 0.5, 0.5);
        }
      });
    }

    yield;
    // ---- sedge, bog-cotton and a few grave-markers on the mound ----
    for (let k = 0; k < 46; k++) {
      const x = x0 + hash(k, seed + 110) * w, y = y0 + hash(k, seed + 111) * (h + HM * 0.6);
      const z = hillAt(x, y);
      if (z < 6) continue;
      const [s, u] = toFace(x, y);
      if (u > uF(s) - 5 && Math.abs(s) < FW + 4) continue;
      if (!seen(x, y, z)) continue;
      if (hash(k, seed + 112) < 0.8) sedge(c, x, y - z, 0.6 + hash(k, seed + 113) * 0.35, k + seed, 4, "#5e6a42", "#9a9460");
      else { c.fillStyle = "#e8e2d2"; px1(c, x, y - z - 2, 1, 1); px1(c, x + 1.5, y - z - 3, 0.5, 0.5); c.fillStyle = "#6c6e44"; px1(c, x + 0.25, y - z - 1, 0.5, 1); }
    }
    // (2026-11-22) old stones breaking the turf on the mound's flank: a lit top,
    // a dark foot, lichen; and a long fallen kerb slab on its front slope
    for (let k = 0; k < 30; k++) {
      const x = x0 + hash(k, seed + 140) * w, y = y0 + hash(k, seed + 141) * (h + HM * 0.6);
      const z = hillAt(x, y);
      if (z < 5) continue;
      const [s, u] = toFace(x, y);
      if (u > uF(s) - 6 && Math.abs(s) < FW + 6) continue;
      if (!seen(x, y, z)) continue;
      const r = 1.6 + hash(k, seed + 142) * 1.8, yy = y - z;
      c.fillStyle = "rgba(20,22,18,0.55)"; c.fillRect(ap(x - r + 0.5), ap(yy + 0.5), ap(r * 2 + 0.5), 1);
      c.fillStyle = mix(scol, "#3e4038", 0.3); c.fillRect(ap(x - r), ap(yy - 1), ap(r * 2), 1.5);
      c.fillStyle = lighten(scol, 0.22); c.fillRect(ap(x - r + 0.5), ap(yy - 1.5), ap(r * 2 - 1), 0.5);
      if (hash(k, seed + 143) < 0.5) { c.fillStyle = LICHEN; px1(c, x - r + 1, yy - 1, 0.5, 0.5); }
    }
  }, false);
  GATE.x = x0; GATE.y = y0; GATE.w = w; GATE.h = h;
  // live: the witch-light, the eyes, the candles, the fog's way out
  GATE.light = face(0, ZA * 0.42, -1);
  GATE.eyes = [[-HW * 0.36, 0.36, 0], [HW * 0.3, 0.5, 2.7], [HW * 0.02, 0.66, 5.1]].map(([s, k, ph]) => [...face(s, ZA * k, -0.5), ph]);
  GATE.candles = [-1, 1].map((sg) => face(sg * (HW + 2), 0, 7.5)).filter(([x, y]) => x > 4 && y < H - 4 && roadD(x, y) > PATH_HALF - 6);
  GATE.mouth = face(0, 0, 2);
  GATE.HW = HW; GATE.nx = nx; GATE.ny = ny; GATE.tx = tx; GATE.ty = ty;
  return GATE;
}

const drawBarrowGate = (ctx, time) => {
  if (!PTS.length) return;
  drawWaters(ctx);
  drawRelics(ctx, time);
  const G = bakeGate();
  if (!G.cv) return;
  ctx.drawImage(G.cv, G.x, G.y, G.w, G.h);
  // the witch-light breathing far down the passage, and in the spirals
  const breathe = 0.5 + 0.5 * Math.sin(time * 1.3);
  glow(ctx, G.light[0], G.light[1], G.HW * 0.55, TEAL, 0.07 + breathe * 0.08);
  ctx.fillStyle = rgba(TEAL, 0.2 + breathe * 0.5);
  for (const [sx, sy] of G.spirals || []) ctx.fillRect(ap(sx - 0.25), ap(sy - 0.25), 0.5, 0.5);
  // eyes in the dark, blinking out of step
  G.eyes.forEach(([ex, ey, ph], i) => {
    const t = time * 0.8 + ph;
    if (Math.sin(t) < -0.3 || Math.sin(t * 6.3) > 0.95) return;
    const X = ap(ex), Y = ap(ey);
    ctx.fillStyle = rgba(TEAL, 0.25);
    ctx.fillRect(X - 3, Y - 0.5, 2.5, 1.5); ctx.fillRect(X + 0.5, Y - 0.5, 2.5, 1.5);
    ctx.fillStyle = i === 1 ? "#d8fff0" : TEAL;
    ctx.fillRect(X - 2.5, Y, 1.5, 0.5); ctx.fillRect(X + 1, Y, 1.5, 0.5);
  });
  // fog creeping out of the passage and down the road
  for (let i = 0; i < 6; i++) {
    const life = ((time * 0.13 + i / 6) % 1);
    const along = 4 + life * 60, side = Math.sin(i * 2.4 + time * 0.3) * G.HW * 0.4;
    const fx = G.mouth[0] + G.nx * along + G.tx * side, fy = G.mouth[1] + G.ny * along + G.ty * side;
    const a = Math.sin(life * Math.PI) * 0.15;
    soft(ctx, fx, fy, 12 + life * 16, 4 + life * 4, [[0, rgba("#b8ccc4", a)], [1, rgba("#b8ccc4", 0)]]);
  }
  // corpse-candles at the jambs' feet
  for (const [cx, cy] of G.candles) {
    ctx.fillStyle = "#d8ceb0"; ctx.fillRect(ap(cx - 1), ap(cy - 5), 2, 5);
    ctx.fillStyle = "#241a26"; ctx.fillRect(ap(cx - 1.5), ap(cy), 3, 0.5);
    witchFlame(ctx, cx, cy - 5, 1.1, time, cx);
  }
};
HOLLOW_ART.spawn.barrowgate = drawBarrowGate;
// bake the gate ahead of the board's first frame (scenery.js warmScenery may call it)
HOLLOW_ART.warmGate = () => { if (PTS.length && REALM.spawn === "barrowgate") bakeGate(); };
HOLLOW_ART.ready = { barrowgate: gateSteps };   // (a level being made ready before it opens, ahead.js)

// ======================================================================
// LOOK B, sculpted (2026-11-15, the props pass). The fen's trees, graves,
// fences, barrows and standing stones re-drawn with the pixel sculptor
// (pix/pix.js), as the Iron's spruce and crag are: baked into the decor
// sprite with no 2-px ring (`flat`), a tinted one-pixel line, one sun from
// the upper left, a hard dappled shadow to the lower right. Footprints, boxes
// and dress are the old pieces' own. Coordinates inside a sculpt are ART
// pixels (RES per unit) from the foot, y down; `u` below is one unit.
// The old painters above still stand in the file for reference but the
// registry below replaces them (no "New sprites" switch: a decor bake
// is shared by the whole board, as the Iron's).
// ======================================================================
const hq = (a, b = 0, c = 0) => hash(Math.floor(a * 97) + Math.floor(c * 31) * 7919, Math.floor(b * 89));
const pxShade = (ctx, x, gy, cx, cy, rx, ry, a, holes, seed = 1) => {
  if (longShade()) return;   // (a low sun lays the piece's long shadow instead: sceneryday.js; never both)
  const q = 1 / RES;
  ctx.fillStyle = rgba("#1c1a26", a);
  for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) {
    const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry;
    if (u * u + v * v > 1) continue;
    if (holes && hq(i, j, seed) > 0.86 && Math.hypot(u, v) > 0.35) continue;
    ctx.fillRect(x + i * q, gy + j * q, q, q);
  }
};
const pxSculpt = (ctx, x, gy, w, h, build) => {
  const obj = new Pix(w, h, w >> 1, h - 12);
  build(obj);
  const img = obj.resolve({ line: "tint", sun: decorSun() }), cv = toCanvas(img), q = 1 / RES;   // (decorSun: the piece may be drawn mirrored)
  ctx.drawImage(cv, x - img.ox * q, gy - img.oy * q, img.w * q, img.h * q);
};
const fenMat = (c, k = 0.7) => mat(c, { contrast: k });
// an irregular standing slab: front face points (x, y up-negative), a lit top
// edge `t` art px deep, a one-pixel lean; returns nothing
const slab = (obj, pts, m, z, t = 2, lean = 0, o = {}) => {
  const P = pts.map(([px, py]) => [px + lean * -py, py]);
  obj.part(); obj.poly(P.map(([px, py]) => [px + 0.5, py - t]), m, z, { n: [-0.25, -0.8, 0.55], ...o });
  obj.poly(P, m, z + 0.1, { ny: 0.1, ...o });
  return P;
};

// ---- the drowned dead tree ------------------------------------------------
const fenDeadS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, u = 2 * s, H = (i) => hash(seed, i);
  const col = o.forest ? ["#a19c8c", "#8a877b", "#737168"][o.band] : ["#aaa392", "#b2ac9a", "#a29d8e", "#aea694"][v % 4];
  const kind = o.forest ? (v % 2 ? 3 : 0) : v % 4;
  const WD = fenMat(col, 0.75), BK = fenMat(darken(col, 0.4), 0.5), WV = fenMat(WEED, 0.8), LI = fenMat(mix(LICHEN, col, 0.3), 0.6);
  pxShade(ctx, x, gy, 11 * s, 0.6, 20 * s, 3.6 * s, o.forest ? 0.3 : 0.34, true, seed);
  const tall = (kind === 1 ? 17 : kind === 3 ? 25 : 22) * u;
  const lean = (kind === 2 ? 5 : (H(1) - 0.5) * 4) * u;
  pxSculpt(ctx, x, gy, Math.ceil(70 * s) + 24, Math.ceil(tall + 40 * s) + 24, (obj) => {
    const tips = [], limbs = [];
    const fork = (x0, y0, ang, len, w, depth, sd, z) => {
      const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len, bend = (hash(sd, 1) - 0.5) * len * 0.3;
      const mx = (x0 + x1) / 2 + bend * 0.6, my = (y0 + y1) / 2;
      limbs.push([mx, my]);
      obj.part(); obj.capsule(x0, y0, w, mx, my, w * 0.78, WD, z, { round: 0.95 }); obj.capsule(mx, my, w * 0.78, x1, y1, Math.max(0.8, w * 0.55), WD, z, { round: 0.95 });
      if (depth <= 0) { tips.push([x1, y1]); return; }
      fork(x1, y1, ang - 0.38 - hash(sd, 2) * 0.35, len * (0.58 + hash(sd, 3) * 0.18), w * 0.62, depth - 1, sd * 3 + 1, z + 0.2);
      fork(x1, y1, ang + 0.34 + hash(sd, 4) * 0.35, len * (0.52 + hash(sd, 5) * 0.2), w * 0.6, depth - 1, sd * 3 + 2, z + 0.2);
    };
    const up = -Math.PI / 2, topX = lean, topY = -tall;
    // the wet hollow it drowned in
    obj.part(); obj.ellipse(1, 1, 8 * u * 0.95, 2.4 * u * 0.9, pixFlat(PEAT), -5, { cast: 0, floor: 2 });
    // roots and trunk
    for (const [rx, rl] of [[-1, 6], [1, 5.5], [-0.4, 3.5]]) { obj.part(); obj.capsule(rx * 2.4 * s, -6 * s, 2.4 * s, rx * rl * u, 1, 1, WD, 0, { round: 0.95 }); }
    obj.part(); obj.capsule(0, 0, 4.6 * s, lean * 0.6 + (H(8) - 0.5) * 3 * s, -tall * 0.55, 3.6 * s, WD, 0.3, { round: 0.95 });
    obj.capsule(lean * 0.6 + (H(8) - 0.5) * 3 * s, -tall * 0.55, 3.6 * s, topX, topY, 2.6 * s, WD, 0.3, { round: 0.95 });
    if (kind === 1) {
      fork(lean * 0.5, -11 * u, up - 0.9, 9 * u, 2.1 * s, 1, seed + 5, 0.6);
      obj.part(); obj.poly([[topX - 3 * s, topY + 2], [topX - 2 * s, topY - 5 * s], [topX, topY - 0.6], [topX + 1.2 * s, topY - 7 * s], [topX + 2.6 * s, topY + 2]], WD, 0.5, { n: [-0.3, -0.5, 0.8] });
    } else {
      fork(topX, topY, up - 0.5 - H(2) * 0.3, (9 + H(3) * 3) * u, 2.4 * s, kind === 3 ? 2 : 1, seed + 7, 0.7);
      fork(topX, topY, up + 0.45 + H(4) * 0.3, (8 + H(5) * 3) * u, 2.2 * s, 1, seed + 9, 0.6);
      fork(lean * 0.55, -tall * 0.55, kind === 2 ? up - 1.1 : up + 1.0, (7 + H(6) * 2) * u, 1.8 * s, 1, seed + 11, 0.8);
      if (kind === 0) fork(topX, topY, up + (H(7) - 0.5) * 0.3, 7 * u, 1.8 * s, 1, seed + 13, 0.5);
    }
    // bark seam and a knot on the shaded side, lichen on the lit
    obj.part(); obj.ellipse(lean * 0.4 + 1.2 * s, -tall * 0.4, 1.4 * s, 2 * s, BK, 1, { round: 0.6 });
    for (let k = 0; k < 4; k++) { obj.part(); obj.ellipse(lean * 0.25 - 2.4 * s + hq(k, seed) * 2, -6 * s - hq(k, seed, 5) * tall * 0.6, 1.3, 0.9, LI, 1.2, { round: 0.8, bias: 1 }); }
    // drowned weed hanging in strands
    const hang = tips.concat(limbs);
    hang.forEach(([hx, hy], i) => {
      if (hash(seed, i + 30) > (o.forest ? 0.45 : 0.62)) return;
      const n = 1 + Math.floor(hash(seed, i + 40) * 3);
      for (let k = 0; k < n; k++) {
        const len = (4 + hash(seed, i * 5 + k) * 7) * u, sx = hx + (k - n / 2) * 2.2, sw = (hash(seed, i + k + 60) - 0.5) * 4;
        obj.part();
        let px = sx, py = hy;
        for (let seg = 1; seg <= 3; seg++) {
          const nx = sx + sw * seg / 3 + (seg % 2 ? 0.8 : -0.5), ny = hy + len * seg / 3;
          obj.capsule(px, py, 1.1 - seg * 0.18, nx, ny, 1.1 - (seg + 1) * 0.18 + 0.1, WV, 2, { round: 0.8 });
          px = nx; py = ny;
        }
      }
    });
    // (2026-11-22) a crow or two on the highest limbs, now and then
    if (!o.forest && tips.length && H(70) < 0.4) {
      const CR = { K: { m: fenMat("#2a2630", 0.9) }, k: { m: fenMat("#3c3844", 0.9) }, b: { m: pixFlat("#5a5048") }, e: { m: pixFlat("#c8c0a0") } };
      const ROWS = [["..kk..", ".kKKb.", "KKKe..", "KKKK..", ".KK...", "..k..."], ["...kk.", "..kKKb", ".kKKe.", "KKKK..", "KKK...", ".k.k.."]];
      const byTop = tips.slice().sort((a, b) => a[1] - b[1]);
      for (let n = 0; n < (H(71) < 0.3 ? 2 : 1) && n < byTop.length; n++) {
        const [cx, cy] = byTop[n];
        obj.stamp(ROWS[(H(72 + n) * 2) | 0], cx - 3, cy - 6, CR, 3, { ball: [2.5, 3, 3, 3] });
      }
    }
  });
};

// ---- the weeping willow ---------------------------------------------------
const fenWillowS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, u = 2 * s, H = (i) => hash(seed, i);
  const leaf = o.forest ? ["#4b6454", "#42594b", "#394e43"][o.band] : ["#4d6858", "#536e5c", "#48625a", "#506a54"][v % 4];
  const LF = fenMat(leaf, 1.05), LFD = fenMat(darken(leaf, 0.42), 0.8), BK = fenMat("#4d4238", 0.8);
  const R = (13 + H(1) * 3) * u, Ry = R * 0.7, cx = (H(2) - 0.5) * 3 * u, cy = -30 * u;
  pxShade(ctx, x, gy, 16 * s, 1, 30 * s, 5.5 * s, 0.3, true, seed);
  pxSculpt(ctx, x, gy, Math.ceil(R * 3.4) + 24, Math.ceil(-cy + Ry * 1.4) + 30, (obj) => {
    // the back of the fountain, in its own shade
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, ox = (t - 0.5) * 2, x0 = cx + ox * R * 0.7, y0 = cy - Ry * 0.3 + Math.abs(ox) * Ry * 0.4;
      const x1 = cx + ox * R * 1.28, y1 = -6 - H(i + 10) * 16 * s;
      obj.part(); let px = x0, py = y0;
      for (let k = 1; k <= 4; k++) { const f = k / 4, nx = x0 + (x1 - x0) * Math.pow(f, 0.8) + ox * R * 0.4 * Math.sin(f * 2.2) * (1 - f), ny = y0 + (y1 - y0) * f; obj.capsule(px, py, 1.5 - f * 0.5, nx, ny, 1.3 - f * 0.5, LFD, -2 + t * 0.1, { round: 0.8 }); px = nx; py = ny; }
    }
    // roots, trunk, the limbs into the crown
    for (const [rx, rl] of [[-1, 7], [1, 6.5]]) { obj.part(); obj.capsule(rx * 3 * s, -6 * s, 2.6 * s, rx * rl * u, 1, 1, BK, 0, { round: 0.95 }); }
    obj.part(); obj.capsule(0, 0, 6 * s, -1.6 * s, -26 * s, 4.4 * s, BK, 0.2, { round: 0.95 });
    obj.capsule(-1.6 * s, -24 * s, 3.2 * s, cx - 12 * s, cy + 4 * s, 1.6 * s, BK, 0.2, { round: 0.95 });
    obj.capsule(-0.8 * s, -24 * s, 3 * s, cx + 10 * s, cy + 2 * s, 1.5 * s, BK, 0.2, { round: 0.95 });
    // the crown's dark heart and its leaf masses
    obj.part(); obj.ellipse(cx + 2, cy + Ry * 0.1, R * 0.95, Ry * 0.95, LFD, 0.5, { round: 0.7 });
    [[-0.4, -0.2, 0.5], [0.4, -0.15, 0.46], [-0.05, -0.55, 0.46]].forEach(([px, py, r], i) => {
      obj.part(); obj.ellipse(cx + px * R, cy + py * Ry, r * R, r * R * 0.85, LF, 1 + i * 0.1, { round: 0.95, bias: px < 0 || py < -0.4 ? 1 : 0 });
      for (let k = 0; k < 3; k++) obj.ellipse(cx + px * R + (hq(k, seed, i) - 0.5) * r * R * 1.1, cy + py * Ry + (hq(k, seed, i + 7) - 0.6) * r * R * 0.9, 2.4, 1.6, LF, 1.5 + i * 0.1, { round: 0.9, bias: 1 });
    });
    // the fountain: strands from the whole crown top, arching out and falling
    const list = [];
    for (let i = 0; i < 34; i++) {
      const a = Math.PI * (1.02 + H(i + 40) * 0.96), k = 0.25 + H(i + 41) * 0.75;
      list.push([cx + Math.cos(a) * R * k * 0.9, cy + Math.sin(a) * Ry * k * 0.9 + Ry * 0.15, i]);
    }
    for (let i = 0; i < 10; i++) list.push([cx + (H(i + 90) - 0.5) * R * 1.8, cy + Ry * (0.3 + H(i + 91) * 0.4), i + 50]);
    list.sort((p, q) => q[1] - p[1]);
    list.forEach(([x0, y0, i], idx) => {
      const ox = (x0 - cx) / R, x1 = x0 + ox * R * 0.5 + (H(i + 60) - 0.5) * 4;
      const low = Math.abs(x1) < 8 * s ? 0.4 : 1;
      const y1 = Math.min(-6, y0 + (-y0) * (0.5 + H(i + 61) * 0.5) * low);
      const sun = ox * SUN.x + ((y0 - cy) / Ry) * SUN.y;
      const m = sun < -0.25 ? LFD : LF, bias = sun > 0.3 ? 1 : sun < -0.1 ? -0.5 : 0;
      obj.part(); let px = x0, py = y0;
      for (let k = 1; k <= 4; k++) {
        const f = k / 4, nx = x0 + (x1 - x0) * Math.pow(f, 0.8) + ox * R * 0.35 * Math.sin(f * 2.2) * (1 - f), ny = y0 + (y1 - y0) * f;
        obj.capsule(px, py, 1.5 - f * 0.55, nx, ny, 1.35 - f * 0.5, m, 3 + idx * 0.02, { round: 0.85, bias });
        px = nx; py = ny;
      }
    });
  });
};

// ---- the broken pale stump ------------------------------------------------
const fenSnagS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, u = 2 * s;
  const col = o.forest ? ["#9a9585", "#838075", "#6e6c64"][o.band] : DRIFT;
  const WD = fenMat(col, 0.75), BK = fenMat(darken(col, 0.4), 0.5), WV = fenMat(WEED, 0.8);
  const hh = (8 + hash(seed, 1) * 4) * u;
  pxShade(ctx, x, gy, 7 * s, 0.6, 13 * s, 2.8 * s, 0.32, true, seed);
  pxSculpt(ctx, x, gy, Math.ceil(30 * s) + 16, Math.ceil(hh + 12 * s) + 16, (obj) => {
    for (const rx of [-1, 1]) { obj.part(); obj.capsule(rx * 2 * s, -4 * s, 2 * s, rx * 5 * u * 0.9, 1, 0.8, WD, 0, { round: 0.95 }); }
    obj.part(); obj.capsule(0, 0, 5 * s, 1 * s, -hh, 4 * s, WD, 0.3, { round: 0.95 });
    obj.part(); obj.poly([[-3.4 * s, -hh + 2], [-2.2 * s, -hh - 5 * s], [-0.4 * s, -hh], [1.6 * s, -hh - 3.4 * s], [4.4 * s, -hh + 2]], WD, 0.5, { n: [-0.3, -0.55, 0.78] });
    obj.part(); obj.ellipse(2.4 * s, -hh * 0.5, 0.9, hh * 0.3, BK, 0.9, { round: 0.5 });
    const fcol = v % 2 ? "#b0703e" : "#c8b890";
    for (let k = 0; k < 3; k++) { obj.part(); obj.ellipse((k % 2 ? 4.4 : -3.6) * s, -(6 + k * 4.8) * s, 4.4 * s - k * 0.6, 1.9 * s, fenMat(fcol, 0.9), 1 + k * 0.1, { round: 0.95, bias: k % 2 ? 0 : 1 }); }
    if (v > 1) { obj.part(); obj.capsule(-3 * s, -hh + 2, 1, -4 * s, -hh + 14 * s, 0.6, WV, 1.5, { round: 0.8 }); }
  });
};

// ---- headstones -----------------------------------------------------------
const fenGraveS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, kind = v % 4;
  const col = mix(STONE, ["#8a8c80", "#90887a", "#7e8480", "#888a7c"][hash(seed, 3) * 4 | 0], 0.5);
  const ST = fenMat(col, 0.65), ST2 = fenMat(darken(col, 0.12), 0.65), CV = fenMat(darken(col, 0.5), 0.4), MS = fenMat(MOSS, 0.9), LC = fenMat(LICHEN, 0.6);
  const lean = (hash(seed, 1) - 0.5) * 0.26;
  pxShade(ctx, x, gy, 9 * s, 0.4, 17 * s, 3 * s, 0.32, false, seed);
  const round = (obj, cx, k, ln, sd, wd = 5, ht = 14) => {
    const w = wd * k, h = ht * k, pts = [[-w, 0]];
    for (let a = Math.PI; a <= Math.PI * 2 + 0.01; a += Math.PI / 8) pts.push([Math.cos(a) * w, -h + w + Math.sin(a) * w]);
    pts.push([w, 0]);
    const P = pts.map(([px, py]) => [cx + px + ln * -py * 1, py]);
    obj.part(); obj.poly(P.map(([px, py]) => [px + 0.5, py - 2]), ST, 1, { n: [-0.25, -0.8, 0.55] }); obj.poly(P, ST, 1.1, { round: 0.18 });
    if (hash(sd, 5) < 0.5) { // ring cross carved
      obj.rect(cx - 0.5 + ln * h * 0.65, -h + w * 0.5 + 2, 1, 7 * k, CV, 1.5, { cast: 0 }); obj.rect(cx - 3 * k + ln * h * 0.7, -h + w * 0.9 + 3, 6 * k, 1, CV, 1.5, { cast: 0 });
    } else for (let r = 0; r < 3; r++) obj.rect(cx - (4 - r) * k * 0.9 + ln * h * 0.6, -h + w + 3 + r * 4.4, (8 - r * 2.2) * k, 1, CV, 1.5, { cast: 0 });
    obj.ellipse(cx - w * 0.6, -h * 0.8, 1.6, 1, LC, 1.6, { bias: 1 });
    obj.ellipse(cx + w * 0.3, -h * 0.35, 1.2, 0.9, LC, 1.6, {});
    for (let k2 = 0; k2 < 4; k2++) obj.ellipse(cx - w + k2 * w * 0.55, -1, 2.2, 1.3, MS, 1.7, { round: 0.9 });
  };
  pxSculpt(ctx, x, gy, Math.ceil(60 * s) + 24, Math.ceil(46 * s) + 28, (obj) => {
    if (kind === 0) round(obj, 0, s, lean, seed);
    else if (kind === 1) {
      // ring cross standing in its socket stone
      const k = s, top = -42 * k, rx = lean * 0.5;
      obj.part(); obj.poly([[-9 * k, 1], [-8 * k, -5 * k], [8 * k, -5 * k], [9 * k, 1]], ST2, 0.5, { n: [-0.2, -0.7, 0.6] });
      obj.part(); obj.rect(-4 * k + rx * 20, top + 6 * k, 8 * k, -top - 5 * k - 5 * k, ST, 1, { round: 0 });
      obj.part(); obj.rect(-13 * k + rx * 20, top + 13 * k, 26 * k, 7 * k, ST, 1.1);
      obj.part(); for (let a = 0; a < 20; a++) { const an = a / 20 * 6.283; obj.ellipse(Math.cos(an) * 9.2 * k + rx * 20, top + 16.4 * k + Math.sin(an) * 9.2 * k, 2.2 * k, 2.2 * k, ST, 1.2, { round: 0.9 }); }
      obj.part(); obj.ellipse(rx * 20, top + 16.4 * k, 4 * k, 4 * k, CV, 1.6, { round: 0.2, cast: 0 });
      obj.ellipse(-5 * k, top + 20 * k, 2, 1.2, LC, 1.5, {});
      for (let k2 = 0; k2 < 3; k2++) obj.ellipse(-6 * k + k2 * 6 * k, -2, 2.6, 1.4, MS, 1.7, { round: 0.9 });
    } else if (kind === 2) {
      const w = 5 * s * 2 * 0.5 * 2;
      slab(obj, [[-w, 0], [-w, -16 * s], [-6 * s, -19 * s], [-2 * s, -14.4 * s], [3 * s, -19.6 * s], [6 * s, -16 * s], [w, -17 * s], [w, 0]], ST, 1, 2);
      obj.part(); for (let k2 = 0; k2 < 4; k2++) obj.ellipse(-w + k2 * w * 0.6, -1, 2.4, 1.4, MS, 1.7, { round: 0.9 });
      obj.ellipse(-w * 0.5, -10 * s, 1.5, 1, LC, 1.6, {});
      // the top lying in the grass, face up
      obj.part(); obj.poly([[12 * s, 3], [30 * s, -3 * s], [34 * s, 4 * s], [16 * s, 9 * s]], ST, 0.4, { n: [-0.15, -0.9, 0.4] });
      obj.part(); obj.poly([[16 * s, 9 * s], [34 * s, 4 * s], [34 * s, 7 * s], [16 * s, 12 * s]], ST2, 0.5, {});
      for (let r = 0; r < 2; r++) obj.rect(18 * s + r * 2, 3 * s - r * 1.8 * s, 9 * s, 1, CV, 0.8, { cast: 0 });
      obj.ellipse(31 * s, -1 * s, 2, 1.2, MS, 0.9, {});
    } else {
      round(obj, -10 * s, s * 0.78, lean - 0.08, seed + 1, 5, 14);
      round(obj, 10 * s, s * 0.64, lean + 0.14, seed + 2);
      obj.part(); obj.poly([[-3 * s, 7], [-3 * s, 2], [4 * s, 1.5], [4 * s, 7]], ST2, 0.6, { n: [-0.2, -0.7, 0.6] });
    }
    // (2026-11-22) what the living left: a guttered candle, a wilted posy, a
    // crack down the stone; the grave's mound of earth in front of it
    const gf = hash(seed, 9);
    if (kind !== 2) {
      obj.part(); obj.ellipse(1 * s, 3 * s, 8 * s, 2.2 * s, fenMat(mix(lighten(REALM.GRASS, 0.12), "#7a6c50", 0.3), 0.5), 0.3, { round: 0.9, cast: 0, noLine: true });
      if (gf < 0.4) {
        obj.part(); obj.rect(5 * s, 1, 2, 4, fenMat("#d8ceb0", 0.6), 2, { round: 0.6 });
        obj.dot(5 * s + 0.5, 0.5, pixFlat("#2a2228"), 2.1); obj.ellipse(5 * s + 1, 5, 2.4, 0.8, fenMat("#c8bea0", 0.5), 1.9, { cast: 0 });
      } else if (gf < 0.75) {
        for (let k = 0; k < 4; k++) {
          const fx = -5 * s + k * 1.6, fy = 3 + (k % 2);
          obj.part(); obj.capsule(fx, fy, 0.5, fx + (k - 1.5) * 1.2, fy - 4 - (k % 2), 0.4, fenMat("#6a5a3a", 0.5), 2, { limb: false, noLine: true });
          obj.dot(fx + (k - 1.5) * 1.2, fy - 5 - (k % 2), pixFlat(k % 2 ? "#7a3a48" : "#6a4a70"), 2.1, { noLine: true });
        }
      }
    }
  });
};

// ---- the lychyard fence ---------------------------------------------------
const fenFenceS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, hw = 26 * s;
  pxShade(ctx, x, gy, 8 * s, 0.6, 36 * s, 2.4 * s, 0.3, false, seed);
  const ST = fenMat(STONE, 0.65), CAP = fenMat(lighten(STONE, 0.05), 0.6), MS = fenMat(MOSS, 0.9), LC = fenMat(LICHEN, 0.6);
  pxSculpt(ctx, x, gy, Math.ceil(hw * 2) + 40 * s, Math.ceil(46 * s) + 24, (obj) => {
    if (v < 2) {
      const IR = fenMat("#4a4652", 0.9), RUST = fenMat("#8a5030", 0.6);
      obj.part(); obj.rect(-hw, -22 * s, hw * 2, 2, IR, 0.5); obj.rect(-hw, -7 * s, hw * 2, 2, IR, 0.5);
      const n = 5;
      for (let i = 0; i < n; i++) {
        const px = -hw + 8 * s + i * ((hw * 2 - 16 * s) / (n - 1)), bent = i === 3 && v === 1 ? 0.25 : 0, tx = px - Math.sin(bent) * 28 * s;
        obj.part(); obj.capsule(px, 0, 1.4, tx, -28 * s, 1.2, IR, 1, { round: 0.9 });
        obj.poly([[tx - 2.4, -28 * s], [tx, -33 * s], [tx + 2.4, -28 * s]], IR, 1, { n: [-0.2, -0.3, 0.9] });
        if (hash(seed, i) < 0.6) obj.ellipse(px + 0.4, -12 * s - hash(seed, i + 9) * 8, 1, 1.2, RUST, 1.3, {});
        // (2026-11-22) rust weeping down from the rails
        for (const ry of [-22 * s + 2, -7 * s + 2]) if (hash(seed, i + 30 + ry) < 0.55) obj.capsule(px + 1.6, ry, 0.5, px + 1.8, ry + 3 + hash(seed, i + 40) * 5, 0.4, RUST, 1.2, { limb: false, noLine: true, cast: 0 });
      }
    } else {
      const WOOD = fenMat("#7c7466", 0.8), WD = fenMat(darken("#7c7466", 0.4), 0.5);
      const n = 6;
      for (let i = 0; i < n; i++) {
        const px = -hw + i * (hw * 2 / (n - 1)), fallen = v === 3 && i === 2, hh = (11 + hash(seed, i) * 3) * 2 * s, lean = fallen ? 1.1 : (hash(seed, i + 5) - 0.5) * 0.16;
        const tx = px + Math.sin(lean) * hh;
        obj.part();
        if (fallen) { obj.capsule(px, -2, 2.6 * s, px + hh * 0.9, -2 + hh * 0.35, 2.4 * s, WOOD, 0.4, { round: 0.9 }); continue; }
        obj.poly([[px - 2.8 * s, 0], [tx - 2.8 * s, -hh + 3 * s], [tx, -hh], [tx + 2.8 * s, -hh + 3 * s], [px + 2.8 * s, 0]], WOOD, 1, { round: 0.6 });
        obj.rect(tx + 0.4, -hh + 6, 1, hh - 8, WD, 1.1, { cast: 0 });
      }
      obj.part(); obj.capsule(-hw - 2, -16 * s, 1.8, hw + 2, -17 * s, 1.8, WOOD, 1.5, { round: 0.9 });
    }
    for (const [sx, top] of [[-hw, true], [hw, false]]) {
      obj.part(); obj.rect(sx - 5.2 * s, -26 * s, 10.4 * s, 26 * s + 1, ST, 2, { round: 0.25 });
      obj.part(); obj.poly([[sx - 6.4 * s, -25 * s], [sx - 5.6 * s, -29 * s - 2], [sx + 6 * s, -29 * s - 2], [sx + 6.4 * s, -25 * s]], CAP, 2.2, { n: [-0.2, -0.7, 0.6] });
      obj.part(); obj.rect(sx - 6.4 * s, -25 * s, 12.8 * s, 3.6 * s, CAP, 2.2, { round: 0.2 });
      for (let k = 0; k < 3; k++) obj.ellipse(sx - 4 * s + k * 4 * s, -1, 2.2, 1.3, MS, 2.3, { round: 0.9 });
      obj.ellipse(sx - 3 * s, -14 * s, 1.6, 1, LC, 2.3, { bias: 1 });
      if (top) {
        const B = fenMat(BONE, 0.7), EY = pixFlat("#1c1a22");
        obj.part(); obj.ellipse(sx, -34 * s, 4.6 * s, 4.2 * s, B, 2.5, { round: 0.95 });
        obj.rect(sx - 2.4 * s, -31.4 * s, 4.8 * s, 3.4 * s, B, 2.5, { round: 0.3 });
        obj.part(); obj.ellipse(sx - 2 * s, -34 * s, 1.4 * s, 1.5 * s, EY, 2.8, { cast: 0 }); obj.ellipse(sx + 2 * s, -34 * s, 1.4 * s, 1.5 * s, EY, 2.8, { cast: 0 });
        obj.rect(sx - 1.2 * s, -31.2 * s, 2.4 * s, 1.6 * s, EY, 2.8, { cast: 0 });
      } else { obj.part(); obj.ellipse(sx, -31.6 * s, 4.4 * s, 4 * s, ST, 2.5, { round: 0.95, bias: 0.3 }); }
    }
  });
};

Object.assign(HOLLOW_ART.decor, { fendead: fenDeadS, fenwillow: fenWillowS, fensnag: fenSnagS, fengrave: fenGraveS, lichfence: fenFenceS });
HOLLOW_ART.flat = [...(HOLLOW_ART.flat || []), "fendead", "fenwillow", "fensnag", "fengrave", "lichfence"];

// ---- standing stones, the monks' crosses, the barrows -----------------------
const rotPts = (pts, a, cx = 0, cy = 0) => pts.map(([px, py]) => [cx + (px - cx) * Math.cos(a) - (py - cy) * Math.sin(a), cy + (px - cx) * Math.sin(a) + (py - cy) * Math.cos(a)]);
// grass flecks on a turf mound: lit toward the upper left, dark away
const moundFlecks = (obj, cx, cy, rx, ry, T, TL, TD, seed, n = 46) => {
  for (let i = 0; i < n; i++) {
    const a = hash(seed, i + 5) * 6.283, d = Math.sqrt(hash(seed, i + 6)) * 0.9, lit = -Math.cos(a) * d * 0.6 - Math.sin(a) * d * 0.8;
    obj.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 1.4, 0.9, lit > 0.15 ? TL : lit > -0.3 ? T : TD, 0.1, { cast: 0, round: 0.2 });
  }
};
const fenStoneS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const col = mix(STONE, ["#8e8c80", "#868a82", "#948e80", "#8a8a7c"][v], 0.45);
  const ST = fenMat(col, 0.7), CV = fenMat(darken(col, 0.5), 0.4), LC = fenMat(LICHEN, 0.6), MS = fenMat(MOSS, 0.9);
  pxShade(ctx, x, gy, 6 * s, 0.5, 12 * s, 2.8 * s, 0.32, false, seed);
  const stone1 = (obj, sx, h, w, lean, sd) => {
    const P = [[-w, 1], [-w * 1.08, -h * 0.55], [-w * 0.7, -h * 0.92], [-w * 0.1, -h], [w * 0.62, -h * 0.9], [w, -h * 0.5], [w * 0.95, 1]].map(([px, py]) => [sx + px + lean * -py, py]);
    obj.part(); obj.poly(P.map(([px, py]) => [px + 0.5, py - 2.2]), ST, 1, { n: [-0.25, -0.8, 0.55] }); obj.poly(P, ST, 1.1, { round: 0.3 });
    for (let k = 0; k < 4; k++) obj.rect(sx + w * 0.25 + Math.sin(k * 1.9 + sd) * 1 + lean * h * 0.5, -h * (0.3 + k * 0.13), 1, 3, CV, 1.5, { cast: 0 });
    obj.ellipse(sx - w * 0.6, -h * 0.7, 1.8, 1.1, LC, 1.6, { bias: 1 }); obj.ellipse(sx - w * 0.3, -h * 0.4, 1.3, 1, LC, 1.6, {});
    for (let k = 0; k < 3; k++) obj.ellipse(sx - w + k * w * 0.9, -0.5, 2.2, 1.3, MS, 1.7, { round: 0.9 });
  };
  pxSculpt(ctx, x, gy, Math.ceil(44 * s) + 24, Math.ceil(46 * s) + 24, (obj) => {
    if (v === 0) stone1(obj, 0, 40 * s, 6 * s, 0.03, seed);
    else if (v === 1) {
      const P = [[-12, 1], [-12.8, -12], [-9.2, -24], [-2, -28], [5.2, -30.8], [10.8, -22], [12, -8], [11.2, 1]].map(([a, b]) => [a * s, b * s]);
      obj.part(); obj.poly(P.map(([a, b]) => [a + 0.5, b - 2.2]), ST, 1, { n: [-0.25, -0.8, 0.55] }); obj.poly(P, ST, 1.1, { round: 0.3 });
      obj.part(); obj.ellipse(-0.8 * s, -16.8 * s, 3.8 * s, 3.4 * s, pixFlat("#121216"), 2, { cast: 0 });
      obj.ellipse(-2.4 * s, -18.4 * s, 1.2, 0.8, ST, 2.1, { bias: 1 });
      obj.ellipse(-8 * s, -18 * s, 1.8, 1.1, LC, 1.6, { bias: 1 });
    } else if (v === 2) stone1(obj, -2 * s, 36 * s, 6.8 * s, 0.28, seed);
    else {
      stone1(obj, -8 * s, 32 * s, 5.6 * s, -0.04, seed);
      obj.part(); obj.poly([[2 * s, 5.4], [3.2 * s, -2.8 * s], [26 * s, -1.6 * s], [25 * s, 5.6]], ST, 0.5, { n: [-0.2, -0.85, 0.5] });
      obj.part(); obj.poly([[2 * s, 5.4], [25 * s, 5.6], [25 * s, 8], [2.4 * s, 8]], fenMat(darken(col, 0.2), 0.6), 0.6, {});
      obj.ellipse(8 * s, -0.5, 2, 1.1, LC, 1, {});
    }
  });
};

const fenMonksS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, turf = barrowTurf();
  const col = mix(STONE, "#94907e", 0.45), ST = fenMat(col, 0.7), MS = fenMat(MOSS, 0.9), LC = fenMat(LICHEN, 0.6);
  const T = fenMat(turf, 0.8), TL = fenMat(lighten(turf, 0.2), 0.8), TD = fenMat(darken(turf, 0.2), 0.8);
  pxShade(ctx, x, gy, 8 * s, 2, 36 * s, 4.4 * s, 0.26, false, seed);
  pxSculpt(ctx, x, gy, Math.ceil(70 * s) + 24, Math.ceil(30 * s) + 24, (obj) => {
    for (let i = 0; i < 4; i++) {
      const cx = (-12 + i * 8) * 2 * s, cy = -(i % 2) * 1.6 * s;
      obj.part(); obj.ellipse(cx, cy + 2.4 * s, 6.4 * s, 2.8 * s, T, 0.2, { round: 0.9 });
      obj.ellipse(cx - 3 * s, cy + 1 * s, 1.4, 0.8, TL, 0.3, { cast: 0 });
      const fallen = v % 2 === 1 && i === 2, ang = fallen ? 1.35 : i === 1 ? -0.22 : (hash(seed, i) - 0.5) * 0.12;
      const h = 18 * s, w = 2.2 * s, a = 6.4 * s;
      const base = [[-w, 0], [-w, -h + a], [-a, -h + a], [-a, -h + a * 0.5], [-w, -h + a * 0.5], [-w, -h], [w, -h], [w, -h + a * 0.5], [a, -h + a * 0.5], [a, -h + a], [w, -h + a], [w, 0]];
      const P = rotPts(base, ang).map(([px, py]) => fallen ? [cx + 2 * s + px, cy + 2 * s + py] : [cx + px, cy + py]);
      obj.part(); obj.poly(P, ST, 1, { round: 0.45 });
      if (hash(seed, i + 10) < 0.6) obj.ellipse(cx - w, cy - 2, 1.6, 1.1, MS, 1.2, {});
      if (!fallen) obj.ellipse(cx - 4.4 * s, cy - h + a * 0.75, 1.3, 0.8, LC, 1.2, { bias: 1 });
    }
  });
};

// the door barrow (v even sealed, v odd broken open)
const fenBarrowS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const turf = mix(REALM.GRASS, "#56664a", 0.55), col = mix(STONE, "#96948a", 0.3);
  const ST = fenMat(col, 0.7), STD = fenMat(darken(col, 0.1), 0.7), CV = fenMat(darken(col, 0.5), 0.4), LC = fenMat(LICHEN, 0.6), MS = fenMat(MOSS, 0.9);
  const T = fenMat(turf, 0.9), TL = fenMat(lighten(turf, 0.2), 0.8), TD = fenMat(darken(turf, 0.25), 0.8);
  pxShade(ctx, x, gy, 10 * s, 1, 40 * s, 7 * s, 0.32, false, seed);
  pxSculpt(ctx, x, gy, Math.ceil(80 * s) + 24, Math.ceil(60 * s) + 24, (obj) => {
    obj.part(); obj.ellipse(0, -14 * s, 36 * s, 22 * s, T, 0, { round: 0.95 });
    moundFlecks(obj, 0, -16 * s, 32 * s, 17 * s, TL, TL, TD, seed);
    obj.part(); obj.rect(-8 * s, -20 * s, 16 * s, 20 * s, pixFlat("#0e1010"), 1, { cast: 0 });
    obj.part(); obj.rect(-14 * s, -20 * s, 6 * s, 21 * s, ST, 1.2, { round: 0.3 });
    obj.part(); obj.rect(8 * s, -20 * s, 6 * s, 21 * s, STD, 1.2, { round: 0.3 });
    obj.part(); obj.poly([[-17 * s, -19.2 * s], [-16 * s, -26 * s - 2], [16 * s, -26.4 * s - 2], [17 * s, -19.2 * s]], ST, 1.4, { n: [-0.2, -0.7, 0.6] });
    obj.part(); obj.rect(-17 * s, -19.2 * s, 34 * s, 3.4 * s, ST, 1.5, { round: 0.2 });
    for (let a = 0; a < 9; a += 0.5) obj.ellipse(Math.cos(a) * 0.5 * a * s * 1.1, -22.8 * s + Math.sin(a) * 0.4 * a * s, 0.9, 0.7, CV, 1.8, { cast: 0 });
    if (v % 2 === 0) { obj.part(); obj.poly([[-8.8 * s, 1], [-8.4 * s, -17.2 * s], [8.4 * s, -18 * s], [8.8 * s, 1]], STD, 1.6, { round: 0.2 }); obj.ellipse(0, -9 * s, 2, 1.4, CV, 1.7, { cast: 0 }); }
    else {
      obj.part(); obj.poly([[14 * s, 6], [16 * s, -2 * s], [30 * s, 0], [29 * s, 7]], STD, 0.8, { n: [-0.2, -0.8, 0.5] });
      obj.part(); obj.ellipse(-1 * s, -7 * s, 3.4 * s, 3.2 * s, fenMat(BONE, 0.7), 1.2, { round: 0.95 }); obj.ellipse(-2 * s, -7.4 * s, 1.1, 1.1, pixFlat("#1c1a22"), 1.4, { cast: 0 });
    }
    for (let k = 0; k < 4; k++) obj.ellipse((-12 + k * 8) * s, -1, 2.4, 1.4, MS, 2, { round: 0.9 });
    obj.ellipse(-12 * s, -10 * s, 1.8, 1, LC, 1.8, { bias: 1 });
  });
};

const fenLongBarrowS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const turf = barrowTurf(), col = mix(STONE, "#96948a", 0.3);
  const side = v % 2 ? -1 : 1, robbed = v >= 2;
  const ST = fenMat(col, 0.7), STD = fenMat(darken(col, 0.08), 0.7), CV = fenMat(darken(col, 0.5), 0.4), LC = fenMat(LICHEN, 0.6), MS = fenMat(MOSS, 0.9);
  const T = fenMat(turf, 0.9), TL = fenMat(lighten(turf, 0.2), 0.8), TD = fenMat(darken(turf, 0.25), 0.8);
  pxShade(ctx, x, gy, 12 * s, 1, 66 * s, 8 * s, 0.32, false, seed);
  const rx = 60 * s, fx = side * rx * 0.5;
  pxSculpt(ctx, x, gy, Math.ceil(150 * s) + 24, Math.ceil(66 * s) + 24, (obj) => {
    obj.part(); obj.ellipse(0, -13 * s, rx, 20 * s, T, 0, { round: 0.95 });
    obj.ellipse(side * 18 * s, -17 * s, 36 * s, 17 * s, T, 0.3, { round: 0.95 });   // the high end
    moundFlecks(obj, 0, -16 * s, rx * 0.9, 16 * s, TL, TL, TD, seed, 90);
    if (robbed) {
      const xa = -side * rx * 0.5, xb = side * rx * 0.12, ty = -26 * s;
      obj.ellipse((xa + xb) / 2, ty, Math.abs(xb - xa) / 2, 3.4 * s, fenMat(darken(turf, 0.5), 0.6), 9.5, { round: 0.6, cast: 0 });
      obj.ellipse((xa + xb) / 2, ty + 1.6 * s, Math.abs(xb - xa) / 2 - 2, 1.8 * s, fenMat("#4e4838", 0.6), 9.6, { round: 0.5, cast: 0 });
      const dx = -side * rx * 0.74;
      obj.part(); obj.rect(dx - 8 * s, -8 * s, 16 * s, 10 * s, pixFlat("#0e1010"), 10, { cast: 0 });
      obj.part(); obj.rect(dx - 10 * s, -9 * s, 4 * s, 13 * s, ST, 10.5, { round: 0.3 }); obj.rect(dx + 6 * s, -9 * s, 4 * s, 13 * s, STD, 10.5, { round: 0.3 });
      obj.part(); obj.poly([[dx - 14 * s, -8 * s], [dx - 12 * s, -14.8 * s - 2], [dx + 13 * s, -16 * s - 2], [dx + 15 * s, -8.8 * s]], ST, 11, { n: [-0.2, -0.7, 0.6] }); obj.rect(dx - 14 * s, -8.4 * s, 29 * s, 4.4 * s, ST, 11.1, { round: 0.2 });
    }
    // the forecourt slabs, the horns lower; the blocking stone in the middle
    const fy = -2 * s, slabs = [[-18, 11, 4.8], [-10, 17, 4.4], [10, 17, 4.4], [18, 11, 4.8]];
    obj.part(); obj.rect(fx - 6 * s, fy - 18 * s, 12 * s, 18 * s, pixFlat("#0e1010"), 9, { cast: 0 });
    for (const [dx, h, w] of slabs) {
      const sx = fx + dx * s, sy = fy + Math.abs(dx) * 0.32 * s, hh = h * s, ww = w * s;
      const P = [[sx - ww, sy + 1], [sx - ww * 0.9, sy - hh], [sx, sy - hh - 2 * s], [sx + ww * 0.9, sy - hh * 0.94], [sx + ww, sy + 1]];
      obj.part(); obj.poly(P.map(([a, b]) => [a + 0.5, b - 2]), ST, 12, { n: [-0.25, -0.8, 0.55] }); obj.poly(P, ST, 12.1, { round: 0.3 });
      obj.ellipse(sx - ww * 0.4, sy - hh * 0.6, 1.4, 1, LC, 12.2, { bias: 1 });
    }
    if (!robbed) {
      const P = [[fx - 6.8 * s, fy + 2], [fx - 6.4 * s, fy - 20 * s], [fx - s, fy - 24 * s], [fx + 6.4 * s, fy - 21.2 * s], [fx + 6.8 * s, fy + 2]];
      obj.part(); obj.poly(P.map(([a, b]) => [a + 0.5, b - 2]), STD, 12.5, { n: [-0.25, -0.8, 0.55] }); obj.poly(P, STD, 12.6, { round: 0.2 });
      for (let a = 0; a < 8; a += 0.5) obj.ellipse(fx + Math.cos(a) * 0.5 * a * s, fy - 13 * s + Math.sin(a) * 0.4 * a * s, 0.8, 0.7, CV, 12.8, { cast: 0 });
    } else {
      obj.part(); obj.poly([[fx + 4 * s, fy + 7], [fx + 6 * s, fy + 1.2], [fx + 24 * s, fy + 2], [fx + 23 * s, fy + 7.6]], STD, 12.5, { n: [-0.2, -0.8, 0.5] });
      obj.part(); obj.ellipse(fx - 1 * s, fy - 5 * s, 3.4 * s, 3.2 * s, fenMat(BONE, 0.7), 12.5, { round: 0.95 });
    }
    for (let i = 0; i < 9; i++) {
      const u = -0.92 + i * 0.23, kx = u * rx;
      if (Math.abs(kx - fx) < 24 * s || hash(seed, i + 60) < 0.25) continue;
      obj.part(); obj.ellipse(kx, 2 + 0.4 * s * (1 - Math.abs(u)) , 3.2 * s, 2.6 * s, STD, 5, { round: 0.9 });
    }
  });
};

const fenRoundBarrowS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8;
  const turf = barrowTurf(), col = mix(STONE, "#96948a", 0.3);
  const ST = fenMat(col, 0.7), STD = fenMat(darken(col, 0.08), 0.7), LC = fenMat(LICHEN, 0.6);
  const T = fenMat(turf, 0.9), TL = fenMat(lighten(turf, 0.2), 0.8), TD = fenMat(darken(turf, 0.25), 0.8), WD = fenMat("#8c8676", 0.75);
  // the ditch round it and the bank outside (translucent: a ditch is no object)
  blobPath(ctx, x + 1, gy - 1.5 * s, 23 * s, 9 * s, seed + 5, 0.05, 16); ctx.fillStyle = rgba(lighten(REALM.GRASS, 0.3), 0.28); ctx.fill();
  blobPath(ctx, x + 0.5, gy - 1.8 * s, 21 * s, 7.6 * s, seed + 6, 0.05, 16); ctx.fillStyle = "rgba(18,20,16,0.4)"; ctx.fill();
  blobPath(ctx, x + 0.5, gy - 1.2 * s, 19.5 * s, 6.4 * s, seed + 7, 0.05, 16); ctx.fillStyle = rgba(lighten(REALM.GRASS, 0.2), 0.3); ctx.fill();
  pxShade(ctx, x, gy, 10 * s, 1, 32 * s, 6.4 * s, 0.32, false, seed);
  const cy = -9 * s, topY = cy - 5 * s;
  pxSculpt(ctx, x, gy, Math.ceil(70 * s) + 24, Math.ceil(80 * s) + 24, (obj) => {
    obj.part(); obj.ellipse(0, cy, 30 * s, 17 * s, T, 0, { round: 0.95 });
    moundFlecks(obj, 0, cy - 2 * s, 26 * s, 13 * s, TL, TL, TD, seed, 50);
    if (v === 0) {
      const P = [[-5.2 * s, topY + 3 * s], [-5.6 * s, topY - 18 * s], [-2 * s, topY - 26 * s], [3.6 * s, topY - 24 * s], [5.6 * s, topY - 14 * s], [5.2 * s, topY + 3 * s]];
      obj.part(); obj.poly(P.map(([a, b]) => [a + 0.5, b - 2]), ST, 10, { n: [-0.25, -0.8, 0.55] }); obj.poly(P, ST, 10.1, { round: 0.3 });
      obj.ellipse(-3 * s, topY - 14 * s, 1.5, 1, LC, 10.3, { bias: 1 });
    } else if (v === 1) {
      obj.ellipse(-1 * s, topY + 1, 12 * s, 5.2 * s, pixFlat("#16181a"), 9.5, { cast: 0 });
      obj.ellipse(-1 * s, topY + 2.4, 12 * s - 2, 3.2 * s, fenMat("#3e3a30", 0.6), 9.6, { cast: 0 });
      for (let k = 0; k < 6; k++) obj.ellipse((hash(seed, k + 30) - 0.5) * 28 * s, topY + 6 * s + hash(seed, k + 31) * 3, 1.4, 0.8, fenMat("#6a6250", 0.6), 9.7, { cast: 0 });
      obj.part(); obj.capsule(10 * s, topY + 6.4 * s, 1.6 * s, 18 * s, topY + 8 * s, 1.6 * s, fenMat(BONE, 0.7), 10, { round: 0.9 });
      obj.part(); obj.ellipse(-13 * s, topY + 6.8 * s, 3 * s, 2.8 * s, fenMat(BONE, 0.7), 10, { round: 0.95 });
    } else if (v === 2) {
      const lb = (x0, y0, w0, x1, y1, w1, z) => { obj.part(); obj.capsule(x0, y0, w0, x1, y1, w1, WD, z, { round: 0.95 }); };
      lb(2 * s, topY + 2, 4.4 * s, -2 * s, topY - 20 * s, 2.6 * s, 10);
      lb(-1.2 * s, topY - 14 * s, 2.4 * s, -14 * s, topY - 26 * s, 1.1 * s, 10.5);
      lb(-1.6 * s, topY - 18 * s, 2.2 * s, 10 * s, topY - 32 * s, 1.1 * s, 10.5);
      lb(-8 * s, topY - 21 * s, 1.3 * s, -10 * s, topY - 30 * s, 0.8 * s, 10.8);
      lb(5.2 * s, topY - 24 * s, 1.3 * s, 15 * s, topY - 25 * s, 0.8 * s, 10.8);
      obj.part(); obj.capsule(-12 * s, topY - 25 * s, 1, -11.6 * s, topY - 16 * s, 0.6, fenMat(WEED, 0.8), 11, { round: 0.8 });
    } else {
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * (0.06 + i * 0.125), kx = -Math.cos(a) * 30.6 * s, ky = cy + Math.sin(a) * 10.6 * s + 4;
        if (hash(seed, i + 70) < 0.2) continue;
        obj.part(); obj.ellipse(kx, ky, 3 * s, 2.6 * s, STD, 8, { round: 0.9 });
      }
      obj.part(); obj.rect(-6.8 * s, topY - 2.8 * s, 13.6 * s, 6 * s, pixFlat("#121414"), 9.5, { cast: 0 });
      obj.part(); obj.poly([[6 * s, topY + 5.2 * s], [7.2 * s, topY - 0.8 * s], [22 * s, topY + 1.2 * s], [20.8 * s, topY + 6.8 * s]], ST, 10, { n: [-0.2, -0.85, 0.5] });
    }
  });
};

Object.assign(HOLLOW_ART.decor, { fenstone: fenStoneS, fenmonks: fenMonksS, fenbarrow: fenBarrowS, fenlongbarrow: fenLongBarrowS, fenroundbarrow: fenRoundBarrowS });
HOLLOW_ART.flat.push("fenstone", "fenmonks", "fenbarrow", "fenlongbarrow", "fenroundbarrow");

// ---- the drowned relics, sculpted ---------------------------------------------
// Same signature and footprints as the old painters (c, x, wl, s, v, seed):
// the sculpt's foot is the waterline; waterCut then cuts, stains and reflects it.
const bellDark = () => pixFlat("#0f1113");
const belltowerRelicS = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#8e8a7e", 0.35), K = 2 * s, lean = 0.035;
  const ST = fenMat(col, 0.7), PIL = fenMat(lighten(col, 0.18), 0.6), SL = fenMat("#5a6068", 0.8), CV = fenMat(darken(col, 0.32), 0.4), MS = fenMat(MOSS, 0.9), BR = fenMat(BRONZE, 0.8), GRN = fenMat("#3e6a5a", 0.9);
  const hw = 11 * K, top = -26 * K, snap = top - 24 * K, D = bellDark();
  const sh = (pts) => pts.map(([a, b]) => [a + lean * -b, b]);
  pxSculpt(c, x, wl, Math.ceil(hw * 3) + 24, Math.ceil(-snap + 30 * K) + 24, (obj) => {
    // the spire behind the parapet, its point snapped, a hole in the shaded side
    obj.part(); obj.poly(sh([[-hw + 2, top + 2], [-2.4 * K, snap], [-1 * K, snap - 1.6 * K], [0.4 * K, snap + 0.4 * K], [2 * K, snap - 0.8 * K], [3 * K, snap + 1 * K], [hw - 2, top + 2]]), SL, 0.5, { round: 0.55 });
    for (let k = 1; k < 9; k++) { const yy = top + 2 - k * 2.6 * K * 0.5 * 2, f = (yy - snap) / (top + 2 - snap), half = (hw - 2) * Math.max(0, f); if (half > 3) obj.rect(-half + 3 + lean * -yy, yy, half * 2 - 5, 1, CV, 0.6, { cast: 0 }); }
    obj.poly(sh([[1.4 * K, top - 3 * K], [2.6 * K, top - 14 * K], [4.6 * K, top - 10 * K], [7.6 * K, top - 5.4 * K], [7 * K, top - 1.6 * K]]), D, 0.7, { cast: 0 });
    obj.capsule(1.8 * K + lean * -(top - 2.4 * K), top - 2.4 * K, 0.9, 3.4 * K + lean * -(top - 13 * K), top - 13 * K, 0.9, fenMat("#8a7458", 0.7), 0.8, {});
    obj.capsule(4.6 * K + lean * -(top - 2 * K), top - 2 * K, 0.9, 5.4 * K + lean * -(top - 9 * K), top - 9 * K, 0.9, fenMat("#8a7458", 0.7), 0.8, {});
    // the bent iron cross in the snapped point
    obj.part(); obj.capsule(-0.6 * K, snap, 1, -4 * K, snap - 10 * K, 1, fenMat("#4a3c38", 0.8), 1, { round: 0.8 }); obj.capsule(-6 * K, snap - 8 * K, 0.9, -1.6 * K, snap - 7 * K, 0.9, fenMat("#4a3c38", 0.8), 1, {});
    // the south face: ashlar courses, pilasters, the string course
    obj.part(); obj.poly(sh([[-hw, top], [hw, top], [hw, 6], [-hw, 6]]), ST, 1, { round: 0.25 });
    for (let r = 0; r * 2.8 * K < -top + 6; r++) {
      const yy = top + 3 + r * 2.8 * K; obj.rect(-hw + lean * -yy, yy, hw * 2, 1, CV, 1.1, { cast: 0 });
      for (let q = 0; q < 5; q++) obj.rect(-hw + lean * -yy + ((q * 5.2 + (r % 2) * 2.6) % (hw * 2 / K)) * K + hash(seed, r * 5 + q) * 2, yy - 2.3 * K * 0.5 * 2 + 1.5, 1, 4.4 * K * 0.5 * 2 / 2, CV, 1.1, { cast: 0 });
    }
    obj.rect(-hw + lean * -top, top, 2.6 * K, -top + 6, PIL, 1.2, { cast: 0, bias: 1 });
    obj.rect(hw - 2.6 * K + lean * -top, top, 2.6 * K, -top + 6, ST, 1.2, { cast: 0, bias: -1 });
    obj.rect(-hw - 1, -7.5 * K, hw * 2 + 2, 2, PIL, 1.3, { cast: 0, bias: 1 });
    obj.ellipse(-4 * K, -5 * K, 3 * K, 4 * K, D, 1.4, { cast: 0, round: 0 });
    obj.ellipse(-hw + 5, top + 6, 2.4, 1.1, MS, 1.5, {});
    // the lancets, the bell glimpsed in the left one
    for (const lx of [-4.4, 4.4]) {
      const cx = lx * K, w2 = 2.3 * K, y0 = -21.5 * K, y1 = -10 * K;
      obj.part(); obj.poly(sh([[cx - w2, y1], [cx - w2, y0 + 2 * K], [cx - w2 * 0.6, y0 - 0.6 * K], [cx, y0 - 2.4 * K], [cx + w2 * 0.6, y0 - 0.6 * K], [cx + w2, y0 + 2 * K], [cx + w2, y1]]), D, 2, { cast: 0 });
      obj.rect(cx + w2 - 1 + lean * -y0, y0 + 2 * K, 1, y1 - y0 - 2 * K, PIL, 2.1, { cast: 0 });
      if (lx < 0) { obj.ellipse(cx + lean * -(y0 + 5 * K), y0 + 5.6 * K, 2 * K, 3 * K, GRN, 2.2, { round: 0.9 }); obj.rect(cx - 2 * K + lean * -(y0 + 7.6 * K), y0 + 7.6 * K * 1, 4 * K, 1.6, BR, 2.3, { cast: 0 }); }
    }
    // the parapet, the east corner broken away
    obj.part(); for (let k = 0; k < 4; k++) { const mx = -hw + k * 4.6 * K, h = (k === 3 ? 1.8 : 3) * K; obj.poly(sh([[mx, top + 1], [mx, top - h], [mx + 3 * K, top - h], [mx + 3 * K, top + 1]]), ST, 3, { round: 0.2 }); }
    obj.poly(sh([[hw - 3 * K, top + 1], [hw - 2.6 * K, top - 1 * K], [hw, top - 0.4 * K], [hw, top + 1]]), ST, 3, {});
    // weed trailing from the sills
    for (const [wx, wy, wl2] of [[-6.6, -10, 5], [2.4, -10, 7], [7.6, -7, 4], [-9.6, -7, 6]]) { obj.part(); obj.capsule(wx * K + lean * -(wy * K), wy * K, 1.1, (wx + 0.4) * K + lean * -((wy + wl2) * K), (wy + wl2) * K, 0.6, fenMat(WEED, 0.8), 4, { round: 0.8 }); }
  });
};

const arcadeRelicS = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#9a9486", 0.4), K = 2 * s, broken = v % 2 === 0;
  const ST = fenMat(col, 0.7), PIL = fenMat(lighten(col, 0.12), 0.7), CV = fenMat(darken(col, 0.32), 0.4), D = pixFlat("#121416"), MS = fenMat(MOSS, 0.9);
  const capY = -13 * K, topY = -22 * K;
  pxSculpt(c, x, wl, Math.ceil(80 * K) + 24, Math.ceil(30 * K) + 24, (obj) => {
    // the wall over the arches, ragged where it fell
    const xr = broken ? 4 * K : 17 * K, pts = [[-17 * K, capY], [-17 * K, topY]];
    for (let k = 1; k <= 8; k++) pts.push([-17 * K + (xr + 17 * K) * k / 8, topY + (v % 2 || k > 5 ? hash(seed, k) * 4 * K : 0) + (broken && k > 5 ? (k - 5) * 2.4 * K : 0)]);
    pts.push([xr, capY - 2 * K]);
    obj.part(); obj.poly(pts, ST, 0.5, { round: 0.2 });
    obj.poly([[-17 * K, topY - 2], [xr, topY - 2], [xr, topY + 1], [-17 * K, topY + 1]].filter((_, i) => !broken || true), PIL, 0.6, { n: [-0.2, -0.8, 0.5] });
    for (let r = 0; r < 3; r++) obj.rect(-17 * K, topY + 4 * K * 0.5 * 2 / 2 + r * 2.6 * K, xr + 17 * K, 1, CV, 0.7, { cast: 0 });
    // the arches, a ring of voussoirs round each
    const arch = (ax, half, whole) => {
      const ap2 = []; const n = 12, end = whole ? Math.PI : Math.PI * 0.58;
      ap2.push([ax - half, 4]);
      for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * end; ap2.push([ax + Math.cos(a) * half, capY + Math.sin(a) * half]); }
      ap2.push(whole ? [ax + half, 4] : [ax + 1.4 * K, capY + 2], whole ? [ax + half, 4] : [ax + 1.4 * K, 4]);
      obj.part(); obj.poly(ap2, D, 1, { cast: 0 });
      obj.part(); for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * end; obj.ellipse(ax + Math.cos(a) * (half + 2 * K * 0.5), capY + Math.sin(a) * (half + K), 2.2, 2.2, PIL, 1.5, { round: 0.8, bias: Math.cos(a) < 0 ? 1 : 0 }); }
    };
    arch(-7 * K, 5.2 * K, true); arch(7 * K, 5.2 * K, !broken);
    // the columns and their cushion capitals
    [-14, 0, 14].forEach((dx, i) => {
      const cx = dx * K, snapped = broken && i === 2, cy = snapped ? -7 * K : capY;
      obj.part(); obj.rect(cx - 1.4 * K, cy, 2.8 * K, -cy + 6, ST, 2, { round: 0.9 });
      if (snapped) { obj.poly([[cx - 1.4 * K, cy + 1], [cx - 0.6 * K, cy - 2.4 * K], [cx + 0.4 * K, cy - 0.4 * K], [cx + 1.4 * K, cy - 3.2 * K], [cx + 1.4 * K, cy + 1]], PIL, 2.1, { n: [-0.2, -0.7, 0.6] }); return; }
      obj.part(); obj.poly([[cx - 2.6 * K, cy - 2.2 * K], [cx + 2.6 * K, cy - 2.2 * K], [cx + 1.6 * K, cy + 1], [cx - 1.6 * K, cy + 1]], PIL, 2.5, { round: 0.4 });
      obj.rect(cx - 1.4 * K, -5 * K, 2.8 * K, 1, CV, 2.1, { cast: 0 });
    });
    if (broken) { obj.part(); obj.ellipse(19 * K, 2, 3.4 * K, 2.2 * K, ST, 2, { round: 0.9 }); obj.ellipse(16.4 * K, 0, 1.2 * K, 2 * K, PIL, 2.1, { round: 0.6 }); }
    obj.ellipse(-12 * K, -17 * K, 2.4, 1.1, MS, 1, {});
    for (const [wx, wy, ln] of [[-7, -13, 6], [6, -14, 5], [-15, -18, 7]]) { obj.part(); obj.capsule(wx * K, wy * K, 1.1, (wx + 0.4) * K, (wy + ln) * K, 0.6, fenMat(WEED, 0.8), 4, { round: 0.8 }); }
  });
};

const columnRelicS = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#9a9486", 0.4), K = 2 * s, ST = fenMat(col, 0.7), PIL = fenMat(lighten(col, 0.12), 0.7), CV = fenMat(darken(col, 0.32), 0.4);
  pxSculpt(c, x, wl, Math.ceil(40 * K) + 24, Math.ceil(34 * K) + 24, (obj) => {
    if (v === 3) { obj.part(); obj.ellipse(0, 2, 5.4 * K, 2.6 * K, ST, 1, { round: 0.9 }); obj.ellipse(-4.6 * K, 1, 1.2 * K, 2.2 * K, PIL, 1.1, { round: 0.6 }); return; }
    const h = [20, 8, 15][v] * K, lean = v === 2 ? 0.3 : 0.02, L = (a, b) => [a + lean * -b, b];
    obj.part(); obj.poly([[-1.6 * K, 6], [-1.6 * K, -h], [1.6 * K, -h], [1.6 * K, 6]].map(([a, b]) => L(a, b)), ST, 1, { round: 0.9 });
    for (let k = 1; k * 4.4 * K < h; k++) obj.rect(L(-1.6 * K, -k * 4.4 * K)[0], -k * 4.4 * K, 3.2 * K, 1, CV, 1.1, { cast: 0 });
    if (v === 0) {
      obj.part(); obj.poly([[-3 * K, -h - 2.4 * K], [3 * K, -h - 2.4 * K], [1.8 * K, -h + 1], [-1.8 * K, -h + 1]].map(([a, b]) => L(a, b)), PIL, 2, { round: 0.4 });
      obj.part(); obj.poly([[-3 * K, -h - 2.4 * K], [-3 * K, -h - 5 * K], [2 * K, -h - 6 * K], [6.4 * K, -h - 8.6 * K], [7.4 * K, -h - 6.4 * K], [3 * K, -h - 2.4 * K]].map(([a, b]) => L(a, b)), ST, 2.1, { round: 0.3 });
    } else { obj.part(); obj.poly([[-1.6 * K, -h + 1], [-0.8 * K, -h - 2 * K], [0.2 * K, -h - 0.4 * K], [1.6 * K, -h - 3 * K], [1.6 * K, -h + 1]].map(([a, b]) => L(a, b)), PIL, 2, { n: [-0.2, -0.7, 0.6] }); }
    obj.part(); obj.capsule(-1 * K, -h * 0.7, 1.1, -0.8 * K, -h * 0.7 + 10 * s, 0.6, fenMat(WEED, 0.8), 3, { round: 0.8 });
  });
};

const sunkkingRelicS = (c, x, wl, s, v, seed) => {
  const col = mix(STONE, "#62665e", 0.5), K = 2 * s, bowed = v % 2 === 1, hy = -(bowed ? 19 : 21) * K;
  const ST = fenMat(col, 0.75), CV = fenMat(darken(col, 0.4), 0.4), VR = fenMat(VERDI, 0.8), BR = fenMat(BRONZE, 0.8), EY = pixFlat("#16141a");
  pxSculpt(c, x, wl, Math.ceil(36 * K) + 24, Math.ceil(30 * K) + 24, (obj) => {
    obj.part(); obj.poly([[-12 * K, 6], [-12 * K, -6 * K], [-10 * K, -11 * K], [-5 * K, -13 * K], [5 * K, -13 * K], [10 * K, -11 * K], [12 * K, -6 * K], [12 * K, 6]], ST, 1, { round: 0.5 });
    for (const fx of [-8, -5, 5, 8]) obj.rect(fx * K, -9 * K, 1, 9 * K, CV, 1.1, { cast: 0 });
    obj.rect(-1 * K, -12.4 * K, 2 * K, 2, BR, 1.2, { cast: 0 });
    // the sword, the guard across his chest, his hands
    obj.part(); obj.rect(-0.9 * K, -6 * K, 1.8 * K, 6 * K + 6, fenMat(lighten(col, 0.25), 0.6), 2, { round: 0.8 });
    obj.part(); obj.poly([[-6 * K, -7.4 * K], [6 * K, -7.4 * K], [6.6 * K, -6.2 * K], [-6.6 * K, -6.2 * K]], VR, 2.2, { round: 0.6 });
    for (const [hx, hy2] of [[-1.6, -10], [1.4, -8.6]]) { obj.part(); obj.ellipse(hx * K, hy2 * K, 2.4 * K, 1.8 * K, ST, 2.5, { round: 0.95, bias: 1 }); }
    obj.part(); obj.ellipse(0, -12.4 * K, 1.2 * K, 1.2 * K, VR, 2.6, { round: 0.9 });
    // the long face, the beard, the crown
    obj.part(); obj.poly([[-3 * K, -13 * K], [-3.6 * K, hy + 4 * K], [-3 * K, hy - 1 * K], [3 * K, hy - 1 * K], [3.6 * K, hy + 4 * K], [3 * K, -13 * K], [1.6 * K, -10.6 * K], [0, -11 * K], [-1.6 * K, -10.6 * K]], ST, 3, { round: 0.6, bias: 0.3 });
    obj.rect(-2.2 * K, hy + 2.4 * K, 1.5 * K, bowed ? 1 : 2, EY, 3.1, { cast: 0 }); obj.rect(0.8 * K, hy + 2.4 * K, 1.5 * K, bowed ? 1 : 2, EY, 3.1, { cast: 0 });
    obj.rect(-0.5, hy + 3.4 * K, 1, 3 * K, CV, 3.1, { cast: 0 });
    const cy = hy - 1.2 * K, cp = bowed
      ? [[-3.8 * K, cy + 3 * K], [-4 * K, cy - 3 * K], [-2.6 * K, cy - 0.4 * K], [-1.4 * K, cy - 5 * K], [-0.2 * K, cy - 0.8 * K], [1.2 * K, cy - 2 * K], [2.2 * K, cy + 0.4 * K], [3.8 * K, cy - 0.8 * K], [3.8 * K, cy + 3 * K]]
      : [[-3.8 * K, cy + 3 * K], [-4 * K, cy - 3.6 * K], [-2.6 * K, cy - 0.4 * K], [-1.3 * K, cy - 5.6 * K], [0, cy - 0.8 * K], [1.3 * K, cy - 5.6 * K], [2.6 * K, cy - 0.4 * K], [4 * K, cy - 3.6 * K], [3.8 * K, cy + 3 * K]];
    obj.part(); obj.poly(cp, VR, 3.4, { round: 0.5, bias: 0.4 });
    for (const [wx, wy, ln] of [[-10, -9, 6], [9, -10, 7], [-3, -11, 5], [2.6, -12, 6]]) { obj.part(); obj.capsule(wx * K, wy * K, 1.1, (wx + 0.4) * K, (wy + ln) * K, 0.6, fenMat(WEED, 0.8), 4, { round: 0.8 }); }
  });
};

const lanternpostRelicS = (c, x, wl, s, v, seed) => {
  const K = 2 * s, wood = "#6a6050", WD = fenMat(wood, 0.8), IR = fenMat("#4a4448", 0.8), CG = fenMat("#3a3438", 0.8), GL = pixFlat("#1a2420");
  const [lx0, ly0] = LANTERN_AT, lx = lx0 * K, ly = ly0 * K;
  pxSculpt(c, x, wl, Math.ceil(30 * K) + 24, Math.ceil(34 * K) + 24, (obj) => {
    obj.part(); obj.capsule(0.8 * s, 6, 2.8 * K * 0.7, -1.6 * s, -24 * K, 1.8 * K * 0.7, WD, 1, { round: 0.95 });
    obj.capsule(-1.2 * s, -21 * K, 1.4 * K * 0.7, 7.6 * K, -23.4 * K, 1 * K * 0.7, WD, 1.1, { round: 0.95 });
    obj.rect(-1.4 * K, -9 * K, 2.8 * K, 2, IR, 1.2, { cast: 0 });
    for (let k = 0; k < 3; k++) obj.rect(lx - 0.5, -23 * K + k * 2.2, 1, 1.2, IR, 1.2, { cast: 0 });
    obj.part(); obj.poly([[lx - 2.8 * K, ly - 2.8 * K], [lx, ly - 4.8 * K], [lx + 2.8 * K, ly - 2.8 * K]], CG, 2, { round: 0.3 });
    obj.part(); obj.rect(lx - 2.2 * K, ly - 3 * K, 4.4 * K, 5.4 * K, GL, 2, { cast: 0 });
    obj.part(); obj.rect(lx - 2.6 * K, ly + 2.2 * K, 5.2 * K, 2, CG, 2.3, {});
    for (const bx of [-2.2, 1.8, -0.25]) obj.rect(lx + bx * K, ly - 2.8 * K, 1, 5.2 * K, IR, 2.4, { cast: 0 });
    obj.part(); obj.capsule(-1.2 * K, -9 * K, 1.1, -1 * K, -4 * K, 0.6, fenMat(WEED, 0.8), 3, { round: 0.8 });
  });
};
Object.assign(RELIC_KIT, {
  belltower: [belltowerRelicS, ...RELIC_KIT.belltower.slice(1)], arcade: [arcadeRelicS, ...RELIC_KIT.arcade.slice(1)],
  column: [columnRelicS, ...RELIC_KIT.column.slice(1)], sunkking: [sunkkingRelicS, ...RELIC_KIT.sunkking.slice(1)],
  lanternpost: [lanternpostRelicS, ...RELIC_KIT.lanternpost.slice(1)],
});

// ---- cairns and bones -----------------------------------------------------
const fenCairnS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, K = 2 * s;
  pxShade(ctx, x, gy, 9 * s, 0.5, 24 * s, 3.8 * s, 0.32, true, seed);
  const MS = fenMat(MOSS, 0.9), LC = fenMat(LICHEN, 0.6);
  pxSculpt(ctx, x, gy, Math.ceil(50 * s) + 24, Math.ceil(46 * s) + 24, (obj) => {
    const tiers = [[0, 9.5, 3.4], [-0.6, 8, 3.1], [0.9, 6.4, 2.9], [-0.4, 5, 2.6], [0.4, 3.6, 2.2]];
    let yy = -2.6 * K;
    tiers.forEach(([dx, wr, hr], i) => {
      const cx = dx * K + (hash(seed, i) - 0.5) * 2.4 * s, col = mix(STONE, i % 2 ? "#9a9484" : "#7e8478", 0.4);
      const M = fenMat(col, 0.8);
      obj.part(); obj.ellipse(cx, yy, wr * K, hr * K * 1.15, M, i * 0.5, { round: 0.95, bias: i % 2 ? 0.3 : 0 });
      obj.ellipse(cx - wr * 0.3 * K, yy - hr * K * 0.35, wr * K * 0.5, hr * K * 0.5, M, i * 0.5 + 0.1, { round: 0.9, bias: 1 });
      if (i < 2) { obj.ellipse(cx - wr * 0.5 * K, yy + hr * K * 0.5, 2.4, 1.2, MS, i * 0.5 + 0.2, {}); obj.ellipse(cx + wr * 0.3 * K, yy + hr * K * 0.6, 1.8, 1, MS, i * 0.5 + 0.2, {}); }
      obj.ellipse(cx - wr * 0.3 * K, yy - hr * K * 0.5, 1.4, 0.9, LC, i * 0.5 + 0.3, {});
      yy -= hr * K * 1.25;
    });
    if (v % 2) { obj.part(); obj.ellipse(0.4 * K, yy - 1 * K, 2.6 * K, 2.4 * K, fenMat(BONE, 0.7), 5, { round: 0.95 }); obj.ellipse(-0.8 * K, yy - 1.2 * K, 1, 1, pixFlat("#1c1a22"), 5.2, { cast: 0 }); obj.ellipse(1.6 * K, yy - 1.2 * K, 1, 1, pixFlat("#1c1a22"), 5.2, { cast: 0 }); }
    else { obj.part(); obj.poly([[-1.8 * K, yy + 3], [-2 * K, yy - 5 * K], [-0.4 * K, yy - 7 * K], [1.8 * K, yy - 5.5 * K], [2 * K, yy + 3]], fenMat(STONE, 0.7), 5, { round: 0.5 }); }
  });
};

const fenBonesS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 7, K = 2 * s, flip = v % 2 ? -1 : 1;
  ctx.fillStyle = rgba(PEAT, 0.55); blobPath(ctx, x + 1, gy + 1, 12 * s, 4 * s, seed, 0.2, 10); ctx.fill();
  pxShade(ctx, x, gy, 4 * s, 3, 18 * s, 3 * s, 0.22, false, seed);
  const B = fenMat(BONE, 0.75), BD = fenMat(darken(BONE, 0.25), 0.75), EY = pixFlat("#1c1a22");
  const skull = (obj, cx, cy, r) => { obj.part(); obj.ellipse(cx, cy, r, r * 0.92, B, 3, { round: 0.95 }); obj.rect(cx - r * 0.5, cy + r * 0.5, r, r * 0.7, B, 3, { round: 0.3 }); obj.ellipse(cx - r * 0.4, cy - 0.2, 1, 1.1, EY, 3.2, { cast: 0 }); obj.ellipse(cx + r * 0.4, cy - 0.2, 1, 1.1, EY, 3.2, { cast: 0 }); };
  pxSculpt(ctx, x, gy, Math.ceil(56 * s) + 24, Math.ceil(46 * s) + 24, (obj) => {
    obj.part(); obj.capsule(flip * -6 * K, 1, 1 * K, flip * 5 * K, 0.4, 1 * K, BD, 0, { round: 0.9 });
    for (let i = 0; i < 4; i++) {
      const bx = flip * (-4.5 + i * 3) * K, h = (6.5 - Math.abs(i - 1.2) * 1.1) * K;
      for (const sd of [1, -1]) { obj.part(); obj.capsule(bx, 1, 0.8, bx + sd * 3.4 * K, -h * 0.55, 0.8, sd > 0 ? BD : B, 1 + i * 0.05, { round: 0.9 }); obj.capsule(bx + sd * 3.4 * K, -h * 0.55, 0.8, bx + sd * 1.2 * K, -h, 0.6, sd > 0 ? BD : B, 1 + i * 0.05, { round: 0.9 }); }
    }
    const lb = (x0, y0, x1, y1) => { obj.part(); obj.capsule(x0, y0, 1.3 * s, x1, y1, 1.3 * s, B, 1, { round: 0.9 }); obj.ellipse(x0, y0, 2 * s, 1.8 * s, B, 1.1, { round: 0.9 }); obj.ellipse(x1, y1, 2 * s, 1.8 * s, B, 1.1, { round: 0.9 }); };
    lb(flip * -7 * K, 2.4, flip * 5 * K, 3.6); lb(flip * 2 * K, 8 * s, flip * 10 * K, 5 * s);
    if (v === 1 || v === 2) {
      const hx = flip * 8 * K, hy = -2.4 * s;
      obj.part(); obj.ellipse(hx, hy, 3.6 * K, 3 * K, fenMat("#6a5a4c", 0.9), 2, { round: 0.95, bias: 0.5 });
      obj.rect(hx - 2.2 * K, hy, 4.4 * K, 2, pixFlat("#2a2226"), 2.2, { cast: 0 });
      obj.ellipse(hx - 2 * K, hy - 2.4 * K, 1.4, 0.8, fenMat("#8a5a36", 0.7), 2.3, {});
    } else if (v === 3) {
      const sx = flip * 9 * K, RUST = fenMat("#8a5a36", 0.7);
      obj.part(); obj.poly([[sx - 1.8 * s, 2], [sx - 1.6 * s, -22 * s], [sx, -24.4 * s], [sx + 1.6 * s, -22 * s], [sx + 1.8 * s, 2]], fenMat("#8a8a88", 0.8), 2, { round: 0.9 });
      obj.ellipse(sx, -10 * s, 1, 1.4, RUST, 2.1, {});
      obj.part(); obj.rect(sx - 6.4 * s, -27.2 * s, 12.8 * s, 2.6 * s, fenMat(BRONZE, 0.8), 2.2, { round: 0.8 });
      obj.part(); obj.rect(sx - 1.4 * s, -34 * s, 2.8 * s, 7.2 * s, fenMat("#5a4030", 0.8), 2.2, { round: 0.9 });
      obj.part(); obj.ellipse(sx, -34.8 * s, 2.2 * s, 2 * s, fenMat(BRONZE, 0.8), 2.4, { round: 0.95 });
    }
    skull(obj, flip * -9.5 * K, -1.4 * K, 3.1 * K * 0.8);
  });
};
Object.assign(HOLLOW_ART.decor, { fencairn: fenCairnS, fenbones: fenBonesS });
HOLLOW_ART.flat.push("fencairn", "fenbones");

// ---- the drowned king ------------------------------------------------------
const fenStatueS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, K = 2 * s;
  const col = mix(STONE, "#a09c8c", 0.45);
  const ST = fenMat(col, 0.75), CV = fenMat(darken(col, 0.5), 0.4), VR = fenMat(VERDI, 0.8), BR = fenMat(BRONZE, 0.8), MS = fenMat(MOSS, 0.9), EY = pixFlat("#16141a");
  // the pool he stands in
  pxShade(ctx, x, gy, 12 * s, 2, 30 * s, 5 * s, 0.26, false, seed);
  ctx.fillStyle = mix(PEAT, MOSS, 0.3); blobPath(ctx, x, gy, 15 * s, 5.2 * s, seed, 0.12, 12); ctx.fill();
  ctx.fillStyle = BOGW; blobPath(ctx, x + 0.5, gy, 13 * s, 4.2 * s, seed + 1, 0.12, 12); ctx.fill();
  ctx.fillStyle = rgba(BOGW_LT, 0.9); px1(ctx, x - 10 * s, gy - 1.5, 5, 0.5); px1(ctx, x + 6 * s, gy + 2, 3, 0.5);
  pxSculpt(ctx, x, gy, Math.ceil(44 * s) + 24, Math.ceil(52 * s) + 24, (obj) => {
    if (v % 2 === 0) {
      const lean = (hash(seed, 1) - 0.5) * 0.2 + (v === 2 ? -0.14 : 0.1), L = (pts) => pts.map(([a, b]) => [a + lean * -b, b]);
      obj.part(); obj.poly(L([[-8.4 * K, 1], [-9 * K, -8 * K], [-7.6 * K, -12 * K], [-3 * K, -13.6 * K], [3 * K, -13.6 * K], [7.6 * K, -12 * K], [9 * K, -8 * K], [8.4 * K, 1]]), ST, 1, { round: 0.5 });
      for (const fx of [-6.5, -4.5, 5, 7]) obj.rect(fx * K + lean * 7 * K, -7 * K, 1, 7 * K, CV, 1.1, {});
      // the sword point-down and his hands on the pommel
      obj.part(); obj.poly(L([[-0.9 * K, -7 * K], [0.9 * K, -7 * K], [0.7 * K, 1], [-0.7 * K, 1]]), fenMat(lighten(col, 0.12), 0.7), 2, { round: 0.8 });
      obj.part(); obj.poly(L([[-3.8 * K, -8.2 * K], [3.8 * K, -8.2 * K], [3.8 * K, -6.7 * K], [-3.8 * K, -6.7 * K]]), ST, 2.1, { round: 0.6 });
      for (const sd of [-1, 1]) { obj.part(); obj.capsule(sd * 6.8 * K + lean * 11 * K, -11.5 * K, 3 * s, sd * 1.4 * K + lean * 9 * K, -9.4 * K, 2.4 * s, ST, 2.3, { round: 0.95 }); obj.ellipse(sd * 1.1 * K + lean * 9.6 * K, -9.6 * K, 1.6 * K, 1.4 * K, ST, 2.5, { round: 0.95, bias: 0.5 }); }
      // the head, square beard and the crown gone green
      const hx = lean * 17 * K;
      obj.part(); obj.ellipse(hx, -17.2 * K, 4 * K, 4.3 * K, ST, 3, { round: 0.95, bias: 0.3 });
      obj.poly(L([[-3 * K, -16 * K], [3 * K, -16 * K], [2.6 * K, -12.6 * K], [-2.6 * K, -12.6 * K]]), ST, 3.1, { round: 0.4 });
      for (const bx of [-1.6, 0, 1.6]) obj.rect(hx + bx * K, -15 * K, 1, 2 * K, CV, 3.2, {});
      obj.rect(hx - 2.6 * K, -18.6 * K, 2 * K, 1, CV, 3.2, {}); obj.rect(hx + 0.8 * K, -18.6 * K, 2 * K, 1, CV, 3.2, {});
      obj.rect(hx - 2 * K, -18 * K, 2, 2, EY, 3.3, {}); obj.rect(hx + 1.2 * K, -18 * K, 2, 2, EY, 3.3, {});
      const cy = -21.2 * K;
      obj.part(); obj.poly(L([[-3.9 * K, cy + 3], [-4 * K, cy - 1.8 * K], [-2.6 * K, cy - 0.3 * K], [-1.3 * K, cy - 2.8 * K], [0, cy - 0.5 * K], [1.3 * K, cy - 2.8 * K], [2.6 * K, cy - 0.3 * K], [4 * K, cy - 1.8 * K], [3.9 * K, cy + 3]]), VR, 3.5, { round: 0.5, bias: 0.4 });
      obj.rect(hx - 1, cy + 1, 2, 2, BR, 3.6, {});
      for (let k = 0; k < 5; k++) obj.ellipse((-7 + k * 3.2) * K, -2 * K - hash(seed, k) * 4 * K, 1.8, 1, MS, 1.5, {});
      for (let k = 0; k < 4; k++) { obj.part(); obj.capsule((-8 + k * 5) * K, 0, 1, (-8 + k * 5) * K + 2, -5 * K, 0.5, fenMat(WEED, 0.8), 4, { round: 0.8 }); }
    } else {
      // the fallen head, crown slipping off, one eye above the water
      obj.part(); obj.ellipse(0, -7 * K, 11 * K, 9 * K, ST, 1, { round: 0.95 });
      obj.poly([[-6 * K, -9.5 * K], [-1 * K, -11 * K], [-1 * K, -10 * K], [-6 * K, -8.6 * K]], CV, 1.5, {}); obj.poly([[1.5 * K, -11.2 * K], [6 * K, -10.6 * K], [6 * K, -9.6 * K], [1.5 * K, -10.4 * K]], CV, 1.5, {});
      obj.poly([[-0.4 * K, -9.5 * K], [1.4 * K, -5 * K], [-1.2 * K, -4.6 * K]], fenMat(darken(col, 0.25), 0.7), 1.5, {});
      obj.rect(-2.5 * K, -2.6 * K, 5 * K, 1, CV, 1.5, {});
      for (let k = 0; k < 6; k++) obj.ellipse((-8 + k * 2.6) * K, -15 * K + Math.abs(k - 2.5) * 1.6, 1.8, 1, MS, 1.6, {});
      const cx = 7 * K, cy = -14 * K, rot = 0.55, rp = (a, b) => [cx + a * Math.cos(rot) - b * Math.sin(rot), cy + a * Math.sin(rot) + b * Math.cos(rot)];
      obj.part(); obj.poly([[-5, 2], [-5.2, -2], [-3.4, -0.4], [-1.7, -3], [0, -0.6], [1.7, -3], [3.4, -0.4], [5.2, -2], [5, 2]].map(([a, b]) => rp(a * K, b * K)), VR, 3, { round: 0.5, bias: 0.4 });
      for (let k = 0; k < 3; k++) { obj.part(); obj.capsule((-11 + k) * K, 1, 1, (-12 + k * 1.2) * K, -7 * K, 0.5, fenMat("#5c6a44", 0.8), 4, { round: 0.8 }); }
    }
  });
};
Object.assign(HOLLOW_ART.decor, { fenstatue: fenStatueS });
HOLLOW_ART.flat.push("fenstatue");

// ======================================================================
// LOOK B, second round (2026-11-15, the props pass): the lights (shrine,
// bell-stones, corpse-candles: baked bodies, flames and the bell's swing
// stay LIVE), the drowned throne, the weir-keeper's hut and the weir's
// masonry. Same kit and palette as the block above: no 2-px ring, a tinted
// one-pixel line, one sun from the upper left. Footprints, the flame and
// bell positions, the weir's gaps and its water clipping are the old ones.
// The old painters stay above, unused (no "New sprites" switch: a decor bake
// is shared by the whole board, and the live bodies are baked once per size).
// Rule from pix.js: engraved or painted details are NOT `noLine`.
// ======================================================================
// a live piece's body baked through the sculptor (same box as body())
const bodyS = (key, bw, bh, ox, oy, build) => {
  const k = "S|" + key;
  let b = BODIES.get(k);
  if (!b) {
    const cv = document.createElement("canvas");
    cv.width = Math.ceil(bw * PX); cv.height = Math.ceil(bh * PX);
    const c = cv.getContext("2d");
    c.imageSmoothingEnabled = false; c.scale(PX, PX);
    build(c, ox, oy);
    b = { cv, bw, bh, ox, oy };
    BODIES.set(k, b);
  }
  return b;
};
const pxSkull = (obj, cx, cy, r, z = 3) => {
  const B = fenMat(BONE, 0.7), EY = pixFlat("#1c1a22");
  obj.part(); obj.ellipse(cx, cy, r, r * 0.92, B, z, { round: 0.95 });
  obj.rect(cx - r * 0.5, cy + r * 0.5, r, r * 0.65, B, z, { round: 0.3 });
  obj.ellipse(cx - r * 0.4, cy - 0.1, Math.max(1, r * 0.24), Math.max(1, r * 0.28), EY, z + 0.2, { cast: 0 });
  obj.ellipse(cx + r * 0.4, cy - 0.1, Math.max(1, r * 0.24), Math.max(1, r * 0.28), EY, z + 0.2, { cast: 0 });
};
// stone courses: lines and staggered joints over a face
const pxCourses = (obj, x0, x1, yTop, yBot, rowH, CV, seed, z, jw = 9) => {
  let r = 0;
  for (let yy = yTop + rowH; yy < yBot - 1; yy += rowH, r++) {
    obj.rect(x0, yy, x1 - x0, 1, CV, z, { cast: 0 });
    for (let xx = x0 + ((r % 2) * jw / 2) + hash(seed, r) * jw * 0.6; xx < x1 - 2; xx += jw + hash(seed, r * 7 + Math.floor(xx)) * 4) obj.rect(xx, yy - rowH + 1, 1, rowH - 1, CV, z, { cast: 0 });
  }
};
const pxTufts = (obj, xs, K, seed, z = 4) => {
  const G = fenMat("#6a7a48", 0.8), G2 = fenMat("#8a8e56", 0.7);
  xs.forEach((tx, i) => {
    for (let b = -1; b <= 1; b++) { obj.part(); obj.capsule(tx + b * 1.6, 1, 0.8, tx + b * 2.8 + (hash(seed, i * 3 + b) - 0.5) * 2, -(5 + hash(seed, i * 5 + b + 4) * 3) * K * 0.5 * 2 / 2, 0.45, b === 0 ? G2 : G, z, { round: 0.8 }); }
  });
};

// ---- corpse-candles ---------------------------------------------------------
const candleBodyS = (c, ox, oy, v, s) => {
  const K = 2 * s, seed = 17 + v;
  pxShade(c, ox, oy, 5 * s, 0.5, 14 * s, 3 * s, 0.3, false, seed);
  pxSculpt(c, ox, oy, Math.ceil(44 * s) + 24, Math.ceil(54 * s) + 24, (obj) => {
    if (v === 0) {
      const W = fenMat("#4d4238", 0.9), IR = fenMat("#3a3438", 0.9), IR2 = fenMat("#4a4448", 0.8), GL = pixFlat("#1a2420"), RUST = fenMat("#8a5a36", 0.7);
      obj.part(); obj.capsule(0, 1, 2.4 * s, 0.8 * K, -24 * K, 1.8 * s, W, 1, { round: 0.95 });
      obj.capsule(0.6 * K, -22 * K, 1.4 * s, 8 * K, -24.5 * K, 1 * s, W, 1.1, { round: 0.95 });
      obj.rect(0.8 * K - 1, -16 * K, 1, 8 * K, fenMat("#2a2218", 0.6), 1.2, { cast: 0 });
      // the chain and the cage
      const lx = 7.7 * K, ly = -17.5 * K;
      for (let k = 0; k < 3; k++) obj.rect(7.5 * K - 1, -24 * K + k * 2.2, 1, 1.6, IR, 1.2, { cast: 0 });
      obj.part(); obj.poly([[lx - 2.8 * K, ly - 3 * K], [lx, ly - 5.2 * K], [lx + 2.8 * K, ly - 3 * K]], IR2, 2, { round: 0.3 });
      obj.part(); obj.rect(lx - 2.2 * K, ly - 3 * K, 4.4 * K, 5.4 * K, GL, 2, { cast: 0 });
      obj.part(); obj.rect(lx - 2.7 * K, ly + 2.2 * K, 5.4 * K, 2, IR, 2.3, {});
      for (const bx of [-2.2, 1.8, -0.25]) obj.rect(lx + bx * K, ly - 3 * K, 1, 5.4 * K, IR2, 2.4, { cast: 0 });
      obj.ellipse(lx - 2.2 * K, ly - 2.4 * K, 1, 1, RUST, 2.5, { cast: 0 });
      pxSkull(obj, 0.6 * K, -14 * K, 1.9 * K, 3);
      pxTufts(obj, [-3 * K, 3 * K], K, seed, 4);
    } else {
      const ST = fenMat(mix(STONE, "#a09c8c", 0.3), 0.75), STD = fenMat(darken(STONE, 0.3), 0.7), WAX = fenMat("#d8ceb0", 0.6), WAXD = fenMat("#b8ae90", 0.6);
      obj.part(); obj.ellipse(0, -1.4 * K, 9 * K, 3.4 * K, STD, 0.5, { round: 0.6 });
      obj.part(); obj.ellipse(-0.3, -2.4 * K, 8.4 * K, 2.7 * K, ST, 0.6, { round: 0.85, bias: 0.4 });
      obj.ellipse(-3 * K, -2.8 * K, 1.6 * K, 0.5 * K, fenMat(MOSS, 0.9), 0.7, {});
      for (const [cx, hh] of [[-5.2, 6], [5, 8.5], [2.6, 4.5]]) {
        obj.part(); obj.rect(cx * K - 1 * K, -2.6 * K - hh * K, 2 * K, hh * K, WAX, 1, { round: 0.9 });
        obj.rect(cx * K + 0.2 * K, -2.6 * K - hh * K + 3, 1.6, hh * K - 3, WAXD, 1.1, { cast: 0 });
        obj.rect(cx * K - 0.4 * K, -2.6 * K - hh * K + 3, 1, 4, fenMat("#efe6cc", 0.5), 1.2, { cast: 0 });
      }
      pxSkull(obj, -0.8 * K, -5.4 * K, 2.9 * K, 2);
      obj.part(); obj.rect(3 * K, -2.6 * K, 4 * K, 1, WAX, 1.5, { cast: 0 }); obj.rect(-6.4 * K, -2.5 * K, 3 * K, 1, WAX, 1.5, { cast: 0 });
    }
  });
};
const fenCandleS = (ctx, x, y, s, o) => {
  const v = (o.v || 0) % 2, gy = y + 8, t = o.time || 0;
  const b = bodyS(`candle|${v}|${s}`, 30 * s + 8, 34 * s + 12, 12 * s + 4, 30 * s + 6, (c, ox, oy) => candleBodyS(c, ox, oy, v, s));
  stampBody(ctx, b, x, gy);
  soft(ctx, x + (v ? 0 : 7 * s), gy + 1, 11 * s, 3.4 * s, [[0, rgba(TEAL, 0.14)], [1, rgba(TEAL, 0)]]);
  CANDLE_FLAMES[v].forEach(([fx, fy], i) => witchFlame(ctx, x + fx * s, gy + fy * s, v ? 0.9 * s : 1.2 * s, t, x * 0.3 + i * 2.1));
};

// ---- the wayside shrine -----------------------------------------------------
const shrineBodyS = (c, ox, oy, s) => {
  const K = 2 * s, col = mix(STONE, "#9c968a", 0.4), seed = 31;
  pxShade(c, ox, oy, 6 * s, 0.6, 18 * s, 3.4 * s, 0.3, false, seed);
  const ST = fenMat(col, 0.75), STD = fenMat(darken(col, 0.08), 0.75), CV = fenMat(darken(col, 0.5), 0.4), MS = fenMat(MOSS, 0.9), LC = fenMat(LICHEN, 0.6), D = pixFlat("#16141a"), D2 = pixFlat("#22202a");
  const BR = fenMat(BRONZE, 0.8), VR = fenMat(VERDI, 0.8);
  pxSculpt(c, ox, oy, Math.ceil(60 * s) + 28, Math.ceil(58 * s) + 28, (obj) => {
    // the pediment piece fallen in the grass
    slab(obj, [[11 * K, 1], [12 * K, -2.5 * K], [18 * K, -1 * K], [18.5 * K, 1]], ST, 0.4, 3);
    obj.rect(13.4 * K, -1.6 * K, 3.4 * K, 1, CV, 0.6, { cast: 0 });
    // the steps
    obj.part(); obj.rect(-11 * K, -2.4 * K, 22 * K, 2.4 * K + 1, STD, 1, { round: 0.2 });
    obj.poly([[-11 * K, -2.4 * K], [-10.4 * K, -2.4 * K - 3], [10.4 * K, -2.4 * K - 3], [11 * K, -2.4 * K]], ST, 1.1, { n: [-0.2, -0.8, 0.5] });
    obj.rect(-11 * K, -1.2 * K, 22 * K, 1, CV, 1.1, { cast: 0 });
    obj.part(); obj.rect(-9 * K, -4.8 * K, 18 * K, 2.2 * K, ST, 1.4, { round: 0.2 });
    obj.poly([[-9 * K, -4.8 * K], [-8.4 * K, -4.8 * K - 3], [8.4 * K, -4.8 * K - 3], [9 * K, -4.8 * K]], fenMat(lighten(col, 0.1), 0.7), 1.5, { n: [-0.2, -0.8, 0.5] });
    for (const jx of [-5, 2, 7]) obj.rect(jx * K, -4.6 * K, 1, 2 * K, CV, 1.6, { cast: 0 });
    // the niche
    obj.part(); obj.rect(-5.5 * K, -18 * K, 11 * K, 13.4 * K, D, 1.7, { cast: 0 });
    obj.rect(-5.5 * K, -18 * K, 11 * K, 2, D2, 1.8, { cast: 0 });
    // the idol, a small hooded figure in tarnished bronze
    obj.part(); obj.poly([[-2.4 * K, -4.6 * K], [-1.8 * K, -11 * K], [0, -13.8 * K], [1.8 * K, -11 * K], [2.4 * K, -4.6 * K]], BR, 2, { round: 0.85 });
    obj.rect(-1.4 * K, -10 * K, 1.4, 3 * K, VR, 2.2, { cast: 0 }); obj.rect(0.6 * K, -8 * K, 1, 2.5 * K, VR, 2.2, { cast: 0 });
    obj.rect(-0.9 * K, -11.8 * K, 1.8 * K, 2, pixFlat("#1a1418"), 2.4, { cast: 0 });
    // the pillars
    for (const px of [-8, 5]) {
      obj.part(); obj.rect(px * K, -19 * K, 3 * K, 14.4 * K, ST, 3, { round: 0.55 });
      obj.rect((px + 1.9) * K, -17 * K, 1, 11 * K, CV, 3.1, { cast: 0 });
      obj.rect((px - 0.4) * K, -20.2 * K, 3.8 * K, 1.4 * K, fenMat(lighten(col, 0.12), 0.7), 3.2, { round: 0.2 });
      obj.ellipse((px + 0.6) * K, -7 * K, 1.4, 1, MS, 3.3, {});
    }
    // the pediment, whole at the left, snapped away at the right
    obj.part(); obj.poly([[-10 * K, -18.6 * K], [-10 * K, -20.6 * K], [-0.5 * K, -27 * K], [2.4 * K, -25 * K], [1.2 * K, -23.4 * K], [4 * K, -22.4 * K], [3.4 * K, -20.6 * K], [7.5 * K, -20.4 * K], [7.5 * K, -18.6 * K]], ST, 4, { round: 0.3 });
    obj.poly([[-10 * K, -20.6 * K], [-0.5 * K, -27 * K], [-0.5 * K, -25.6 * K], [-9 * K, -20 * K]], fenMat(lighten(col, 0.2), 0.7), 4.1, { n: [-0.3, -0.8, 0.4] });
    obj.rect(-8.6 * K, -19.4 * K, 15 * K, 1, CV, 4.2, { cast: 0 });
    obj.ellipse(-3 * K, -21.8 * K, 1.1 * K, 1.1 * K, CV, 4.2, { round: 0.9, cast: 0 });
    obj.ellipse(-8.4 * K, -20 * K, 2.4, 1.2, MS, 4.3, {}); obj.ellipse(-4.6 * K, -23.2 * K, 1.8, 1, LC, 4.3, {});
    // a candle stub on the step
    obj.part(); obj.rect(6 * K, -7.8 * K, 1.6 * K, 3 * K, fenMat("#d8ceb0", 0.6), 2.6, { round: 0.7 });
    pxTufts(obj, [-12 * K, -1 * K, 10 * K], K, seed, 5);
  });
};
const fenShrineS = (ctx, x, y, s, o) => {
  const gy = y + 8, t = o.time || 0;
  const b = bodyS(`shrine2|${s}`, 44 * s + 8, 36 * s + 12, 16 * s + 4, 32 * s + 6, (c, ox, oy) => {
    shrineBodyS(c, ox, oy, s);
    // (2026-11-22) offerings on its step: two clay bowls, one with a coin, and a bone
    const CL = fenMat("#8a6448", 0.8), IN = pixFlat("#2b2420"), K = 2 * s;
    pxSculpt(c, ox, oy, Math.ceil(44 * s) + 20, Math.ceil(20 * s) + 20, (obj) => {
      for (const [bx, by] of [[-9 * K, 1.5], [-5.5 * K, 3]]) { obj.part(); obj.ellipse(bx, by, 2.6, 1.6, CL, 3, { round: 0.9 }); obj.ellipse(bx, by - 0.8, 1.6, 0.6, IN, 3.1, { cast: 0 }); }
      obj.dot(-9 * K, 0.7, pixFlat("#d8b34a"), 3.2);
      obj.part(); obj.capsule(-13 * K, 3.5, 0.8, -10.5 * K, 4.2, 0.8, fenMat(BONE, 0.6), 3, { limb: false });
    });
  });
  stampBody(ctx, b, x, gy);
  stepGlow(ctx, x, gy - 9 * s, 7 * s, 0.3 + 0.12 * Math.sin(t * 1.7 + x));
  witchFlame(ctx, x + 6.8 * s, gy - 7.8 * s, 0.8 * s, t, x * 0.2);
};

// ---- the bell-stones ----------------------------------------------------------
const bellBodyS = (c, ox, oy, v, s) => {
  const K = 2 * s, col = mix(STONE, "#7c7e7a", 0.5), seed = 41 + v;
  pxShade(c, ox, oy, 6 * s, 0.6, 18 * s, 3.2 * s, 0.3, false, seed);
  const ST = fenMat(col, 0.75), CAP = fenMat(lighten(col, 0.05), 0.7), CV = fenMat(darken(col, 0.5), 0.4), MS = fenMat(MOSS, 0.9), LC = fenMat(LICHEN, 0.6), IR = fenMat("#3a3438", 0.9);
  pxSculpt(c, ox, oy, Math.ceil(54 * s) + 28, Math.ceil(60 * s) + 28, (obj) => {
    if (v === 0) {
      for (const [sx, ln] of [[-8.5, 0.06], [8.5, -0.06]]) {
        const L = (pts) => pts.map(([a, b]) => [a + ln * -b + sx * K, b]);
        obj.part(); obj.poly(L([[-3.2 * K, 1], [-3.4 * K, -18 * K], [-2 * K, -21.4 * K], [2.2 * K, -21.4 * K], [3.4 * K, -18.4 * K], [3.2 * K, 1]]), ST, sx < 0 ? 1 : 1.1, { round: 0.5 });
        // the runes cut in the stone (the live piece lights them)
        for (let k = 0; k < 3; k++) { const yy = -15 * K + k * 4 * K, xx = sx * K + ln * -yy; obj.rect(xx - 1 * K, yy, 2 * K, 1, CV, 1.5, { cast: 0 }); obj.rect(xx, yy - 1 * K, 1, 2 * K, CV, 1.5, { cast: 0 }); }
        obj.ellipse(sx * K - 1.6 * K, -4 * K, 1.8, 1.2, MS, 1.6, {}); obj.ellipse(sx * K + 0.6 * K, -17 * K, 1.5, 1, LC, 1.6, { bias: 1 });
        obj.rect(sx * K - 2.8 * K + ln * 40, -9 * K, 1, 7 * K, CV, 1.5, { cast: 0 });
      }
      // the lintel
      obj.part(); obj.poly([[-13 * K, -20 * K], [-12.5 * K, -24.6 * K], [12.5 * K, -25 * K], [13 * K, -20.4 * K]], CAP, 2, { round: 0.3 });
      obj.poly([[-12.5 * K, -24.6 * K], [-11.8 * K, -24.6 * K - 3], [11.8 * K, -25 * K - 3], [12.5 * K, -25 * K]], fenMat(lighten(col, 0.18), 0.7), 2.1, { n: [-0.2, -0.8, 0.5] });
      obj.rect(-13 * K, -21.6 * K, 26 * K, 1, CV, 2.1, { cast: 0 });
      obj.ellipse(-11 * K, -25.6 * K, 3, 1.2, MS, 2.3, {}); obj.ellipse(6 * K, -26 * K, 2.4, 1, MS, 2.3, {});
    } else {
      const P = [[-5 * K, 1], [-5.6 * K, -20 * K], [-3 * K, -27 * K], [1.6 * K, -28 * K], [4.6 * K, -22 * K], [5 * K, 1]];
      obj.part(); obj.poly(P, ST, 1, { round: 0.5 });
      obj.poly([[-5.6 * K, -20 * K], [-3 * K, -27 * K], [1.6 * K, -28 * K], [1.6 * K, -26.6 * K], [-2.4 * K, -25.6 * K], [-4.6 * K, -20 * K]], fenMat(lighten(col, 0.18), 0.7), 1.1, { n: [-0.4, -0.7, 0.5] });
      // the spiral cut in its face, as a run of lit-away pixels
      let lx = null, ly = null;
      for (let a = 0; a < 12; a += 0.25) { const r = 0.3 * a * K, px = -0.5 * K + Math.cos(a) * r, py = -14 * K + Math.sin(a) * r * 0.9; if (lx !== null) obj.line(lx, ly, px, py, CV, 1.5, { cast: 0 }); lx = px; ly = py; }
      obj.ellipse(-3.4 * K, -3 * K, 2.6, 1.4, MS, 1.6, {}); obj.ellipse(0, -24 * K, 1.8, 1, LC, 1.6, { bias: 1 });
      // the iron arm
      obj.part(); obj.rect(3.6 * K, -21 * K, 8.4 * K, 1.4 * K, IR, 2, { round: 0.6 });
      obj.rect(3.6 * K, -21 * K, 1.4 * K, 5 * K, IR, 2, { round: 0.6 });
      obj.rect(7 * K, -21 * K, 1, 1, fenMat("#8a5a36", 0.7), 2.1, { cast: 0 });
    }
    pxTufts(obj, [-10 * K, -1 * K, 8 * K], K, seed, 5);
  });
};
let BELL_S = null;
const bellSpriteS = () => {
  if (BELL_S) return BELL_S;
  // hung from (6, 0.5) in a 12 x 13 box, as the old one was
  const cv = document.createElement("canvas");
  cv.width = 12 * PX; cv.height = 13 * PX;
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = false; c.scale(PX, PX);
  const GR = fenMat("#4e8a74", 0.9), BR = fenMat(BRONZE, 0.8), IR = fenMat("#2e2a30", 0.8);
  pxSculpt(c, 6, 0.5, 26, 34, (obj) => {
    obj.part(); obj.rect(-0.5, -1, 1, 3, IR, 0.5, { cast: 0 });
    obj.part(); obj.poly([[-1.8, 0.2], [1.8, 0.2], [4.4, 3], [5.2, 6.4], [5.8, 10], [7, 14], [8.8, 17.4], [-8.8, 17.4], [-7, 14], [-5.8, 10], [-5.2, 6.4], [-4.4, 3]], GR, 1, { round: 0.95 });
    obj.rect(-8.8, 16.2, 17.6, 1.8, BR, 1.2, { round: 0.6 });
    obj.rect(-3, 8, 1, 6, fenMat("#a8d8c0", 0.7), 1.2, { cast: 0 });
    obj.ellipse(0, 19.6, 1.8, 1.7, fenMat("#4a4040", 0.8), 1.3, { round: 0.95 });
  });
  BELL_S = cv;
  return cv;
};
const bellStoneS = (ctx, x, y, s, o) => {
  const v = (o.v || 0) % 2, gy = y + 8, t = o.time || 0;
  const b = bodyS(`bell|${v}|${s}`, 40 * s + 8, 38 * s + 12, 18 * s + 4, 34 * s + 6, (c, ox, oy) => bellBodyS(c, ox, oy, v, s));
  stampBody(ctx, b, x, gy);
  const hx = v ? x + 11.4 * s : x, hy = v ? gy - 20 * s : gy - 20.6 * s;
  const ph = x * 0.37 + y * 0.11;
  const swing = Math.sin(t * 2.2 + ph) * 0.18 * Math.max(0, Math.sin(t * 0.35 + ph));
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(swing); ctx.scale(s, s);
  ctx.drawImage(bellSpriteS(), -6, -0.5, 12, 13);
  ctx.restore();
  const lit = Math.max(0, Math.sin(t * 0.35 + ph));
  if (lit > 0.05) {
    ctx.fillStyle = rgba(TEAL, 0.25 + lit * 0.65);
    if (v) { glow(ctx, x - 0.5 * s, gy - 14 * s, 5 * s, TEAL, 0.25 * lit); px1(ctx, x - 0.8 * s, gy - 14.2 * s, 1, 1); }
    else for (const sx of [-8.5, 8.5]) for (let k = 0; k < 3; k++) px1(ctx, x + sx * s - 0.25, gy - 15 * s + k * 4 * s, 1, 1);
    glow(ctx, hx, hy + 8 * s, 9 * s, TEAL, 0.12 * lit);
  }
};

// ---- the drowned throne -------------------------------------------------------
const fenThroneS = (ctx, x, y, s, o) => {
  const { seed } = o, gy = y + 8, K = 2 * s;
  const col = mix(STONE, "#8a8a80", 0.35);
  pxShade(ctx, x, gy, 12 * s, 2, 34 * s, 5.4 * s, 0.3, false, seed);
  // (2026-11-22) the black water it stands in, in the fen's pixel water
  fenWater(pxPut(ctx, x, gy), 4, 3, 46 * s, 10 * s, seed, { cut: 2, glints: 5 });
  const ST = fenMat(col, 0.75), STL = fenMat(lighten(col, 0.06), 0.75), STD = fenMat(darken(col, 0.08), 0.75), CV = fenMat(darken(col, 0.5), 0.4), MS = fenMat(MOSS, 0.9), VR = fenMat(VERDI, 0.8), BR = fenMat(BRONZE, 0.8), WD = fenMat(WEED, 0.8);
  const D = pixFlat("#141216"), EYE = pixFlat(TEAL, { emis: true });
  pxSculpt(ctx, x, gy, Math.ceil(46 * s) + 40, Math.ceil(52 * s) + 36, (obj) => {
    // the dais, two steps
    obj.part(); obj.rect(-17 * K, -3 * K, 34 * K, 3 * K + 2, STD, 1, { round: 0.2 });
    obj.poly([[-17 * K, -3 * K], [-16 * K, -3 * K - 3], [16 * K, -3 * K - 3], [17 * K, -3 * K]], ST, 1.1, { n: [-0.2, -0.8, 0.5] });
    pxCourses(obj, -17 * K, 17 * K, -3 * K, 2, 3 * K, CV, seed, 1.2, 12 * K);
    obj.part(); obj.rect(-13 * K, -6 * K, 26 * K, 2.6 * K, ST, 1.4, { round: 0.2 });
    obj.poly([[-13 * K, -6 * K], [-12 * K, -6 * K - 3], [12 * K, -6 * K - 3], [13 * K, -6 * K]], STL, 1.5, { n: [-0.2, -0.8, 0.5] });
    for (const jx of [-6, 1, 9]) obj.rect(jx * K, -5.8 * K, 1, 2.4 * K, CV, 1.6, { cast: 0 });
    obj.ellipse(-15.4 * K, -3.8 * K, 3, 1.2, MS, 1.7, {}); obj.ellipse(8.6 * K, -6.6 * K, 2.4, 1, MS, 1.7, {});
    // the high back, pointed, cracked, a crown cut above the eyes
    const BP = [[-9 * K, -12 * K], [-9.5 * K, -31 * K], [-5 * K, -36 * K], [0, -42 * K], [5 * K, -36 * K], [9.5 * K, -31 * K], [9 * K, -12 * K]];
    obj.part(); obj.poly(BP, ST, 2, { round: 0.3 });
    obj.poly([[-9.5 * K, -31 * K], [-5 * K, -36 * K], [0, -42 * K], [0, -40.4 * K], [-5 * K, -34.8 * K], [-8.4 * K, -30.4 * K]], fenMat(lighten(col, 0.28), 0.7), 2.1, { n: [-0.4, -0.7, 0.5] });
    obj.rect(-7 * K, -30 * K, 1, 17 * K, CV, 2.2, { cast: 0 }); obj.rect(6.5 * K, -30 * K, 1, 17 * K, CV, 2.2, { cast: 0 });
    obj.poly([[-3.2 * K, -30 * K], [-3.2 * K, -33 * K], [-1.6 * K, -31.4 * K], [0, -34 * K], [1.6 * K, -31.4 * K], [3.2 * K, -33 * K], [3.2 * K, -30 * K]], CV, 2.3, { cast: 0 });
    for (let t = 0; t < 8; t++) obj.rect(4 * K + Math.round(Math.sin(t * 1.7) * 1.2), -38 * K + t * 2.4 * K, 1, 2.6, CV, 2.3, { cast: 0 });
    obj.ellipse(-6 * K, -16 * K, 2, 1.2, MS, 2.4, {}); obj.ellipse(7.4 * K, -24 * K, 1.6, 1, MS, 2.4, {});
    obj.rect(-3.6 * K, -27.6 * K, 2.4 * K, 1.8 * K, D, 2.5, { cast: 0 }); obj.rect(1.2 * K, -27.6 * K, 2.4 * K, 1.8 * K, D, 2.5, { cast: 0 });
    obj.rect(-3 * K, -27 * K, 1.5 * K, 1.1 * K, EYE, 2.7, { cast: 0 }); obj.rect(1.8 * K, -27 * K, 1.5 * K, 1.1 * K, EYE, 2.7, { cast: 0 });
    // the seat and the arms, lions' heads worn to lumps
    obj.part(); obj.rect(-9 * K, -12.5 * K, 18 * K, 6.6 * K, STL, 3, { round: 0.25 });
    obj.poly([[-9 * K, -12.5 * K], [-8 * K, -12.5 * K - 3], [8 * K, -12.5 * K - 3], [9 * K, -12.5 * K]], fenMat(lighten(col, 0.16), 0.7), 3.1, { n: [-0.2, -0.8, 0.5] });
    for (const sd of [-1, 1]) {
      const ax = sd * 10.5 * K;
      obj.part(); obj.rect(ax - 2.4 * K, -16 * K, 4.8 * K, 10 * K, ST, 3.5, { round: 0.5 });
      obj.ellipse(ax, -17.4 * K, 2.8 * K, 2.4 * K, ST, 3.7, { round: 0.95, bias: sd < 0 ? 0.4 : 0 });
      obj.rect(ax - 1 * sd * K, -12 * K, 1, 5 * K, CV, 3.8, { cast: 0 });
      obj.ellipse(ax - sd * 1.4 * K, -6.8 * K, 2.2, 1, MS, 3.8, {});
    }
    // the crown, left on the seat
    const cx = 1.5 * K, cy = -14.6 * K;
    obj.part(); obj.poly([[cx - 4 * K, cy + 1.4 * K], [cx - 4.2 * K, cy - 1.6 * K], [cx - 2.6 * K, cy - 0.2 * K], [cx - 1.3 * K, cy - 2.4 * K], [cx, cy - 0.4 * K], [cx + 1.3 * K, cy - 2.4 * K], [cx + 2.6 * K, cy - 0.2 * K], [cx + 4.2 * K, cy - 1.6 * K], [cx + 4 * K, cy + 1.4 * K]], VR, 4, { round: 0.5, bias: 0.4 });
    obj.rect(cx - 0.5 * K, cy + 0.4 * K, 1, 1, BR, 4.1, { cast: 0 });
    // weed hanging off the arms and the back
    for (const [wx, wy, wl] of [[-12.5, -16, 7], [11, -16, 9], [-8.5, -31, 8], [8.5, -29, 10]]) { obj.part(); obj.capsule(wx * K, wy * K, 1, (wx + 0.4) * K, (wy + wl) * K, 0.5, WD, 5, { round: 0.8 }); }
  });
  // the eyes' faint glow, baked
  glow(ctx, x - 2.4 * s, gy - 26.7 * s, 3 * s, TEAL, 0.4);
  glow(ctx, x + 2.4 * s, gy - 26.7 * s, 3 * s, TEAL, 0.4);
};

// ---- the weir-keeper's hut ------------------------------------------------------
const fenHutS = (ctx, x, y, s, o) => {
  const { seed } = o, gy = y + 8, K = 2 * s;
  const col = mix(STONE, "#64625a", 0.55), wood = "#5e5446";
  const ST = fenMat(col, 0.75), STL = fenMat(lighten(col, 0.08), 0.75), CV = fenMat(darken(col, 0.4), 0.4), MS = fenMat(MOSS, 0.9), LC = fenMat(LICHEN, 0.6);
  const D = pixFlat("#121214"), INN = fenMat(darken(col, 0.3), 0.6), WD = fenMat(wood, 0.8), WD2 = fenMat("#6a5e4c", 0.8), IR = fenMat("#2e2a2c", 0.8), TH = fenMat("#6a5a3e", 0.8), THD = fenMat("#4a4030", 0.8);
  pxShade(ctx, x, gy, 7 * s, 0.6, 26 * s, 4.6 * s, 0.3, false, seed);
  const x0 = -15 * K, x1 = 15 * K, eave = -11 * K, back = -20 * K;
  pxSculpt(ctx, x, gy, Math.ceil(64 * s) + 30, Math.ceil(56 * s) + 30, (obj) => {
    // the shell: the dark inside, the back wall's inner face, the fallen thatch
    obj.part(); obj.rect(x0, back, x1 - x0, eave - back + 1, D, 0.5, { cast: 0 });
    obj.rect(x0, back + 1.4 * K, x1 - x0, 4.2 * K, INN, 0.6, { cast: 0 });
    for (let k = 0; k < 6; k++) obj.rect(x0 + (2 + k * 5 + hash(seed, k + 20) * 2) * K, back + 1.4 * K, 1, 4 * K, CV, 0.7, { cast: 0 });
    obj.rect(x0, back + 3.4 * K, x1 - x0, 1, CV, 0.7, { cast: 0 });
    obj.part(); obj.ellipse(-2 * K, eave - 2.4 * K, 9 * K, 2.6 * K, THD, 0.8, { round: 0.8 });
    obj.ellipse(-3 * K, eave - 3.2 * K, 6 * K, 1.6 * K, TH, 0.9, { round: 0.8 });
    for (let k = 0; k < 5; k++) obj.rect((-8 + k * 3.4) * K, eave - 3.6 * K + hash(seed, k) * 3, 3, 1, fenMat("#8a7650", 0.6), 0.95, { cast: 0 });
    obj.part(); obj.poly([[x0, back + 2 * K], [x0, back], [x1, back], [x1, back + 2 * K]], STL, 1, { n: [-0.2, -0.8, 0.5] });
    // the south wall, coursed
    obj.part(); obj.poly([[x0, 1], [x0, eave], [x1, eave + 1.5 * K], [x1, 1]], ST, 2, { round: 0.2 });
    obj.poly([[x0, eave], [x0 + 1, eave - 3], [x1, eave + 1.5 * K - 3], [x1, eave + 1.5 * K]], STL, 2.05, { n: [-0.2, -0.8, 0.5] });
    pxCourses(obj, x0 + 1, x1 - 1, eave + 3, 0, 2.6 * K, CV, seed + 3, 2.1, 5 * K);
    obj.ellipse(x0 + 4 * K, -2, 3.6, 1.2, MS, 2.2, {}); obj.ellipse(x1 - 6 * K, eave + 5 * K, 2.6, 1, LC, 2.2, {}); obj.ellipse(-8 * K, eave + 2.6 * K, 2.2, 1, MS, 2.2, {});
    // the doorway, a window slit
    obj.rect(-2 * K, -9 * K, 5 * K, 9 * K + 1, D, 2.4, { cast: 0 });
    obj.rect(8 * K, -8 * K, 1.6 * K, 3 * K, D, 2.4, { cast: 0 });
    obj.rect(-2.4 * K, -9.6 * K, 5.8 * K, 1.4, STL, 2.45, { cast: 0 });
    // the door, hanging off its top hinge
    const hx = 3 * K, hy = -9 * K, rot = (p) => rotPts(p, 0.32, hx, hy);
    obj.part(); obj.poly(rot([[hx - 4.6 * K, hy], [hx, hy], [hx, hy + 8.4 * K], [hx - 4.6 * K, hy + 8.4 * K]]), WD, 3, { round: 0.4 });
    obj.poly(rot([[hx - 2.5 * K, hy + 1], [hx - 2.5 * K + 1, hy + 1], [hx - 2.5 * K + 1, hy + 8 * K], [hx - 2.5 * K, hy + 8 * K]]), fenMat(darken(wood, 0.4), 0.5), 3.1, { cast: 0 });
    obj.poly(rot([[hx - 4.6 * K, hy + 1.4 * K], [hx, hy + 1.4 * K], [hx, hy + 1.4 * K + 1.4], [hx - 4.6 * K, hy + 1.4 * K + 1.4]]), IR, 3.1, { cast: 0 });
    obj.poly(rot([[hx - 4.6 * K, hy + 6 * K], [hx, hy + 6 * K], [hx, hy + 6 * K + 1.4], [hx - 4.6 * K, hy + 6 * K + 1.4]]), IR, 3.1, { cast: 0 });
    // the west gable and its chimney stack
    obj.part(); obj.poly([[x0 - 1 * K, eave + 1], [x0 - 1 * K, back + 2 * K], [x0 + 2.4 * K, back - 5 * K], [x0 + 5 * K, back + 2 * K], [x0 + 5 * K, eave + 1]], ST, 4, { round: 0.4 });
    obj.poly([[x0 - 1 * K, back + 2 * K], [x0 + 2.4 * K, back - 5 * K], [x0 + 2.4 * K, back - 3.8 * K], [x0 - 0.2 * K, back + 2 * K]], STL, 4.1, { n: [-0.4, -0.7, 0.5] });
    obj.rect(x0 + 1 * K, back - 1 * K, 1, 8 * K, CV, 4.2, { cast: 0 });
    obj.part(); obj.rect(x0 - 0.6 * K, back - 11 * K, 4.6 * K, 8 * K, ST, 4.4, { round: 0.5 });
    obj.rect(x0 - 1 * K, back - 11.8 * K, 5.4 * K, 1.4 * K, STL, 4.5, { round: 0.2 });
    obj.rect(x0 + 0.6 * K, back - 11.4 * K, 2.2 * K, 1.2 * K, D, 4.6, { cast: 0 });
    pxCourses(obj, x0 - 0.6 * K, x0 + 4 * K, back - 11 * K, back - 3 * K, 2.6 * K, CV, seed + 8, 4.6, 3 * K);
    // the ridge beam and the rafters left
    obj.part(); obj.capsule(x0 + 2.4 * K, back - 4.6 * K, 1.6 * s, x1 - 4 * K, back - 3 * K, 1.3 * s, WD2, 5, { round: 0.9 });
    for (const [rx0, dy, br] of [[6, 0, 0], [12, 0.2, 1], [19, 0.4, 0], [24, 0.6, 1]]) {
      const ax = x0 + rx0 * K, ay = back - 4.4 * K + dy * K;
      obj.part(); obj.capsule(ax, ay, 1 * s, ax - 1 * K, br ? eave - 4 * K : eave + 1, 0.9 * s, WD2, 5.1, { round: 0.9 });
    }
    // a spare sluice board against the east end, a coil of rope
    const bx = x1 + 2.4 * K, br2 = (p) => rotPts(p, 0.22, bx, 1);
    obj.part(); obj.poly(br2([[bx - 1.8 * K, 1], [bx + 1.8 * K, 1], [bx + 1.8 * K, -13 * K], [bx - 1.8 * K, -13 * K]]), WD, 6, { round: 0.4 });
    obj.poly(br2([[bx - 1.8 * K, -10 * K], [bx + 1.8 * K, -10 * K], [bx + 1.8 * K, -10 * K + 1.4], [bx - 1.8 * K, -10 * K + 1.4]]), IR, 6.1, { cast: 0 });
    obj.poly(br2([[bx - 1.8 * K, -3.4 * K], [bx + 1.8 * K, -3.4 * K], [bx + 1.8 * K, -3.4 * K + 1.4], [bx - 1.8 * K, -3.4 * K + 1.4]]), IR, 6.1, { cast: 0 });
    obj.part(); obj.ellipse(-9 * K, 3.2 * s + 1, 2.6 * K, 1.2 * K, fenMat("#6a5c44", 0.7), 6, { round: 0.9 });
    obj.ellipse(-9 * K, 3 * s + 1, 1.2 * K, 0.5 * K, pixFlat("#2e2a24"), 6.1, { cast: 0 });
    pxTufts(obj, [-17 * K, -6 * K, 5 * K, 16 * K], K, seed, 7);
  });
};

Object.assign(HOLLOW_ART.decor, { fenshrine: fenShrineS, bellstone: bellStoneS, fencandle: fenCandleS, fenthrone: fenThroneS, fenhut: fenHutS });
HOLLOW_ART.flat.push("fenthrone", "fenhut");

// ---- the weir's masonry, sculpted ---------------------------------------------
// Same return shape and geometry as weirBake (the live spill under each gate
// and the foam read `gaps`, `gw`, `wy`, `s`); only the stone and timber are
// re-drawn. Art px from the weir's centre and its base line.
const weirBakeS = (r) => {
  const s = r.s || 1, gw = r.gw || 18, gaps = (r.gaps || []).map((g) => g + MX);
  const half = (r.w || 160) / 2, x0 = r.x + MX - half, x1 = r.x + MX + half, y = r.y + MY, cxw = r.x + MX;
  const seed = Math.round(x0 * 3 + y * 7), pad = 6, top = 24 * s, bot = 10, K = 2 * s;
  const W = x1 - x0 + pad * 2, H = top + bot;
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(W * PX); cv.height = Math.ceil(H * PX);
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = false; c.scale(PX, PX);
  const col = mix(STONE, "#585a52", 0.62), wood = "#5a5042";
  const ST = fenMat(col, 0.75), STL = fenMat(lighten(col, 0.04), 0.75), CAPM = fenMat(lighten(col, 0.16), 0.7), CV = fenMat(darken(col, 0.4), 0.4);
  const WET = fenMat("#2c3a38", 0.6), STAIN = fenMat("#24302a", 0.5), MS = fenMat("#3a4a3a", 0.8), LC = fenMat(LICHEN, 0.6);
  const WD = fenMat(wood, 0.8), WDD = fenMat(darken(wood, 0.45), 0.5), IR = fenMat("#2c282c", 0.8), RUST = fenMat("#7a5038", 0.7);
  const rel = (g) => (g - cxw) * 2;
  const A = (x0 - cxw) * 2, B = (x1 - cxw) * 2;
  const fh = 7 * K, ch = 3 * K;
  pxSculpt(c, W / 2, top, Math.ceil((x1 - x0) * 2) + 40, Math.ceil(top * 2) + 40, (obj) => {
    // the wall in runs between the channels
    const runs = []; let a = A;
    for (const g of gaps) { runs.push([a, rel(g) - (gw / 2 + 4.5 * s) * 2]); a = rel(g) + (gw / 2 + 4.5 * s) * 2; }
    runs.push([a, B]);
    for (const [ra, rb] of runs) {
      if (rb - ra < 2) continue;
      obj.part(); obj.rect(ra, -fh, rb - ra, fh + 1, ST, 1, { round: 0.15 });
      obj.poly([[ra, -fh], [ra + 1, -fh - ch], [rb - 1, -fh - ch], [rb, -fh]], CAPM, 1.1, { n: [-0.15, -0.85, 0.5] });
      pxCourses(obj, ra, rb, -fh, 0, 2.3 * K, CV, seed + Math.floor(ra), 1.2, 6 * K);
      for (let q = ra + 3 * K; q < rb - 2; q += 6 * K) obj.rect(q, -fh - ch + 1, 1, ch - 1, CV, 1.2, { cast: 0 });
      // the wet at its foot, water-stain runs down the face
      obj.rect(ra, -2.2 * K, rb - ra, 2.2 * K + 1, WET, 1.3, { cast: 0 });
      for (let q = ra + 2; q < rb - 2; q += 5) if (hash(q, seed + 7) < 0.5) obj.rect(q, -fh + hash(q, 9) * 4, 1, fh * (0.4 + hash(q, 10) * 0.5), STAIN, 1.25, { cast: 0 });
      for (let q = ra; q < rb - 2; q += 4) if (hash(q, seed) < 0.35) obj.ellipse(q, -2 - hash(q, seed + 1) * 3 * K, 2 + hash(q, 4) * 2, 1, MS, 1.35, {});
      for (let q = ra + 6; q < rb - 6; q += 22 * K) if (hash(q, seed + 5) < 0.7) obj.ellipse(q, -fh - ch + 1, 3, 1, fenMat(MOSS, 0.9), 1.4, {});
    }
    // squat abutments where the weir runs into the banks
    for (const ex of [A + 6 * s, B - 6 * s]) {
      obj.part(); obj.rect(ex - 3.4 * K, -10 * K, 6.8 * K, 10 * K + 1, STL, 2, { round: 0.2 });
      obj.poly([[ex - 3.4 * K, -10 * K], [ex - 3 * K, -10 * K - 3 * K], [ex + 3 * K, -10.6 * K - 3 * K], [ex + 3.4 * K, -10.6 * K]], CAPM, 2.1, { n: [-0.15, -0.85, 0.5] });
      pxCourses(obj, ex - 3.4 * K, ex + 3.4 * K, -10 * K, 0, 2.8 * K, CV, seed + Math.floor(ex), 2.2, 4 * K);
      obj.ellipse(ex - 1 * K, -9 * K, 2.4, 1, LC, 2.3, {});
    }
    gaps.forEach((gg, i) => {
      const g = rel(gg), pl = g - (gw / 2 + 2.6 * s) * 2, pr = g + (gw / 2 + 2.6 * s) * 2, ph = 13 * K;
      const lift = [4, 2.4, 1.2][i % 3] * K, skew = i % 3 === 1 ? 0.2 : 0, gw2 = (gw / 2 + 0.5) * 2;
      // the gate between the piers' grooves, planks with iron straps
      const gb = -3 * K - lift, rot = (p) => rotPts(p, skew, g, gb);
      obj.part(); obj.poly(rot([[g - gw2, gb - 8 * K], [g + gw2, gb - 8 * K], [g + gw2, gb], [g - gw2, gb]]), WD, 3, { round: 0.3 });
      for (let k = 1; k < 4; k++) obj.poly(rot([[g - gw2, gb - k * 2.1 * K], [g + gw2, gb - k * 2.1 * K], [g + gw2, gb - k * 2.1 * K + 1], [g - gw2, gb - k * 2.1 * K + 1]]), WDD, 3.1, { cast: 0 });
      for (const sy of [6.8, 1.8]) obj.poly(rot([[g - gw2, gb - sy * K], [g + gw2, gb - sy * K], [g + gw2, gb - sy * K + 1.6], [g - gw2, gb - sy * K + 1.6]]), IR, 3.2, { cast: 0 });
      obj.poly(rot([[g - gw2 + 2, gb - 6.8 * K], [g - gw2 + 5, gb - 6.8 * K], [g - gw2 + 5, gb - 6.8 * K + 1], [g - gw2 + 2, gb - 6.8 * K + 1]]), RUST, 3.3, { cast: 0 });
      obj.poly(rot([[g - gw2, gb - 1], [g + gw2, gb - 1], [g + gw2, gb], [g - gw2, gb]]), WET, 3.3, { cast: 0 });
      // the rack-rod up to the windlass
      obj.rect(g - 1, gb - 8 * K - (ph - 8 * K + 4 * K - lift), 1, ph - 8 * K + 4 * K - lift, IR, 2.5, { cast: 0 });
      // the piers: square, a chamfered cap, an iron cramp
      for (const px of [pl, pr]) {
        obj.part(); obj.rect(px - 2.6 * K, -ph, 5.2 * K, ph + 1, STL, 4, { round: 0.3 });
        obj.poly([[px - 2.6 * K, -ph], [px - 2.2 * K, -ph - 3], [px + 2.2 * K, -ph - 3], [px + 2.6 * K, -ph]], CAPM, 4.1, { n: [-0.15, -0.85, 0.5] });
        pxCourses(obj, px - 2.6 * K, px + 2.6 * K, -ph, 0, 2.8 * K, CV, seed + Math.floor(px), 4.2, 3 * K);
        obj.rect(px - 1, -ph - 2, 2, 1, IR, 4.3, { cast: 0 });
        obj.ellipse(px - 1.2 * K, -ph * 0.55, 2, 1, LC, 4.3, {});
      }
      // the beam over the piers, the windlass drum and its wheel
      const by = -ph - 2.4 * K;
      obj.part(); obj.rect(pl - 2.4 * K, by - 1.8 * K, pr - pl + 4.8 * K, 2.4 * K, WD, 5, { round: 0.8 });
      obj.rect(pl - 2.4 * K, by - 1.8 * K + 1, pr - pl + 4.8 * K, 1, fenMat(lighten(wood, 0.3), 0.6), 5.1, { cast: 0 });
      obj.part(); obj.ellipse(g, by - 2.6 * K, 2.4 * K, 2 * K, WD, 5.3, { round: 0.95, bias: 0.3 });
      obj.rect(g - 2.4 * K, by - 2.8 * K, 4.8 * K, 1, IR, 5.4, { cast: 0 });
      obj.part(); obj.rect(g + 2.4 * K, by - 5.4 * K, 1.6, 5.4 * K, fenMat(darken(wood, 0.2), 0.7), 5.4, { cast: 0 });
      obj.rect(g + 1 * K, by - 3 * K, 3.4 * K, 1, fenMat(darken(wood, 0.2), 0.7), 5.4, { cast: 0 });
    });
  });
  return { cv, x: x0 - pad, y: y - top, w: W, h: H, gaps, gw, wy: y, s };
};

// ======================================================================
// THE SCENERY UPGRADE (2026-11-22): the reed bed and the bog pool, the last
// two fen pieces still on the old soft painter, re-made in art pixels. Both
// keep their old box, foot and place (footprints untouched). The water is
// painted pixel by pixel at bake time: a peat cut face under the far bank,
// stepped depth from a murky shallow rim to a black middle, the cold sky in
// the near half (Bayer-dithered), the far bank's shade, broken glints on the
// sun's side, ripple rings round every stem, and the reeds' own reflections.
// No ring (`flat`): the sculptor's tinted line does the reeds.
// ======================================================================
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (i, j) => (BAYER4[(j & 3) * 4 + (i & 3)] + 0.5) / 16;
const FEN_W = {
  cut: "#2e2a1e", cut2: "#3a3424", cutLit: "#57523a", lip: "#6c6a46", lipLit: "#8a8656", wetMud: "#1e2018",
  rim: "#34463c", mid: "#22302c", deep: "#161f1d", sky: "#3c5450", sky2: "#52706a", glint: "#a6c4ba", glint2: "#e0f0e8",
  refl: "#2c3a2e", ring: "#6e8a80",
};
// paint art pixels into a decor bake: put(i, j, hex, a?) at art px (i, j) from (x, gy)
const pxPut = (ctx, x, gy) => {
  const q = 1 / RES;
  return (i, j, col, a = 1) => { ctx.fillStyle = a < 1 ? rgba(col, a) : col; ctx.fillRect(x + i * q, gy + j * q, q, q); };
};
// a fen water pocket: an irregular ellipse (art px), its peat cut under the far
// bank and its lit lip on the near; returns inside(i, j) for the stems above it
const fenWater = (put, cx, cy, RX, RY, seed, o = {}) => {
  const C = FEN_W, harm = [hash(seed, 1) * 6.28, hash(seed, 2) * 6.28, hash(seed, 3) * 6.28];
  const edge = (a) => 1 + 0.09 * Math.sin(a * 2 + harm[0]) + 0.06 * Math.sin(a * 3 + harm[1]) + 0.04 * Math.sin(a * 5 + harm[2]);
  const rN = (i, j) => { const u = (i + 0.5 - cx) / RX, v = (j + 0.5 - cy) / RY; return Math.hypot(u, v) / edge(Math.atan2(v, u)); };
  const inside = (i, j) => rN(i, j) < 1;
  const X0 = Math.floor(cx - RX * 1.25) - 3, X1 = Math.ceil(cx + RX * 1.25) + 3, Y0 = Math.floor(cy - RY * 1.25) - 3, Y1 = Math.ceil(cy + RY * 1.25) + 3;
  const cutH = o.cut ?? Math.max(2, Math.round(RY * 0.3));
  for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) {
    const r = rN(i, j);
    if (r >= 1) {
      // the bank: a lit lip round the near (south) and west rims, wet dark mud right at the water
      if (r < 1 + 1.6 / Math.min(RX, RY) && inside(i, j - 1)) put(i, j, C.wetMud);
      else if (r < 1 + 2.6 / Math.min(RX, RY)) {
        const v = (j + 0.5 - cy) / RY, u = (i + 0.5 - cx) / RX;
        if (v > 0.1 && inside(i, j - 2)) put(i, j, (u < 0.2 && bay(i, j) < 0.6) ? C.lipLit : C.lip);
        else if (v <= 0.1 && u < -0.3 && bay(i, j) < 0.35) put(i, j, C.lip, 0.7);
      }
      continue;
    }
    // the peat cut: the far bank's face, seen across the water
    let k = 0; while (k < cutH + 1 && inside(i, j - k - 1)) k++;
    if (k < cutH) { put(i, j, k === 0 ? C.cutLit : (k === 1 && hash(i, seed + 5) < 0.4) || hash(i * 3 + k, seed) < 0.15 ? C.cut2 : C.cut); continue; }
    // depth from the bank (in px) and the cold sky in the near half
    let d = 99; for (const [di, dj] of [[3, 0], [-3, 0], [0, 2], [0, -2], [2, 1], [-2, 1], [2, -1], [-2, -1]]) if (!inside(i + di, j + dj)) d = Math.min(d, Math.max(Math.abs(di), Math.abs(dj) * 1.5));
    const v = (j + 0.5 - cy) / RY;
    let col = d <= 1.5 ? C.rim : r < 0.55 ? C.deep : C.mid;
    if (k === cutH || (k === cutH + 1 && bay(i, j) < 0.5)) col = C.deep;          // the far bank's shade
    else if (v > 0.05 && d > 1.5) {
      // the cold sky lies in broken horizontal streaks, thicker toward the near bank
      const s = (v - 0.05) / 0.95, run = Math.floor((i + 40) / (3 + (j & 1) * 2)), h = hash(run * 7 + j, seed);
      if (h < 0.18 + s * 0.6) col = s > 0.55 && h < 0.12 + s * 0.2 ? C.sky2 : C.sky;
    }
    put(i, j, col);
  }
  // broken glints on the sun's side, and one bright spark
  for (let q = 0; q < (o.glints ?? 5); q++) {
    const gi = Math.round(cx - RX * 0.75 + hash(seed, q + 60) * RX * 1.0), gj = Math.round(cy - RY * 0.3 + hash(seed, q + 66) * RY * 0.9);
    const len = q === 0 ? 5 : 2 + Math.floor(hash(seed, q + 72) * 3);
    for (let t = 0; t < len; t++) if (inside(gi + t, gj) && inside(gi + t, gj - cutH - 1)) put(gi + t, gj, q === 0 && t < 2 ? C.glint2 : C.glint, 0.9 - t / len * 0.55);
  }
  return inside;
};
// one reed blade, a bulrush, a broken stem; the reflection under it when it stands in water
const reedStem = (obj, bx, by, top, lean, M, z, o = {}) => {
  const curl = o.curl ?? 0, tx = bx + lean + curl, ty = by - top + Math.abs(curl) * 0.6;
  const w = o.w ?? 1.1;
  obj.part(); obj.limb([[bx, by], [bx + lean * 0.3, by - top * 0.5], [bx + lean * 0.8, by - top * 0.88], [tx, ty]], [w, w * 0.8, w * 0.55, 0.35], M, z, { round: 0.7, noLine: o.noLine });
  return [bx + lean * 0.8, by - top * 0.88];
};
const reedBedS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 8, H = (i) => hash(seed, i), u = 2 * s;
  const put = pxPut(ctx, x, gy);
  const RX = 13 * u * 0.95, RY = 3.6 * u;
  const wet = fenWater(put, 2, 1, RX, RY, seed, { glints: 3, cut: 2 });
  const OL = fenMat("#53603a", 0.9), OL2 = fenMat("#78804a", 0.9), STRAW = fenMat("#a29660", 0.8), STRAW2 = fenMat("#c4b87e", 0.7);
  const RUSHM = fenMat("#6a4630", 0.85), STALK = fenMat("#4e5a38", 0.6);
  const stems = [];
  // where each stands: across the water, the back rank first
  const lay = (n, h0, h1, k0, back) => {
    for (let i = 0; i < n; i++) {
      const bx = (-10 + (i + H(k0 + i)) * (20 / n)) * u * 0.95, by = (back ? -1.4 : 0.6) * u + (H(k0 + i + 30) - 0.5) * 1.6 * u;
      const hh = (h0 + H(k0 + i + 60) * (h1 - h0)) * u, lean = (H(k0 + i + 90) - 0.45) * 5 * u * (back ? 0.7 : 1);
      stems.push({ bx, by, hh, lean, k: k0 + i, back });
    }
  };
  lay(11, 13, 20, 0, true);
  lay(9, 7, 12, 300, false);
  // the reflections first, then the rings at their feet
  for (const st of stems) {
    const bi = Math.round(st.bx), bj = Math.round(st.by) + 1;
    if (!wet(bi, bj)) continue;
    const n = Math.min(Math.round(st.hh * 0.35), 10);
    for (let t = 1; t < n; t++) { if (t % 3 === 2) continue; const ri = Math.round(st.bx - st.lean * t / st.hh) + ((t >> 1) & 1); if (wet(ri, bj + t)) put(ri, bj + t, FEN_W.refl, 0.8 - t / n * 0.5); }
    if (H(st.k + 150) < 0.5) for (const di of [-2, -1, 1, 2]) if (wet(bi + di, bj + (Math.abs(di) === 2 ? 0 : 1))) put(bi + di, bj + (Math.abs(di) === 2 ? 0 : 1), FEN_W.ring, 0.55);
  }
  pxShade(ctx, x, gy, 6 * s, 0.4, 13 * s, 2.4 * s, 0.22, true, seed);
  const DK = fenMat("#3e4a30", 0.7);
  pxSculpt(ctx, x, gy, Math.ceil(56 * s) + 24, Math.ceil(54 * s) + 28, (obj) => {
    // the clump's dark heart at the water, leaves splaying low off it
    for (let k = 0; k < 3; k++) { obj.part(); obj.ellipse((-6 + k * 6 + (H(k + 500) - 0.5) * 3) * u * 0.9, -0.6 * u, 4.4 * u, 2.2 * u, DK, -1 + k * 0.01, { round: 0.6, ny: -0.3 }); }
    for (let k = 0; k < 8; k++) {
      const bx = (-9 + k * 2.4) * u * 0.95, dir = k < 4 ? -1 : 1, hh = (2.5 + H(k + 510) * 2.5) * u;
      reedStem(obj, bx, 0.6 * u, hh, dir * (2 + H(k + 511) * 2) * u, k % 3 ? OL : OL2, 2.5 + k * 0.01, { curl: dir * 2 * u, w: 0.9, noLine: true });
    }
    stems.forEach((st, idx) => {
      const z = (st.back ? 0 : 2) + idx * 0.01, pick = H(st.k + 200);
      const M = pick < 0.18 ? STRAW : pick < 0.3 ? STRAW2 : st.back ? OL : OL2;
      const curl = H(st.k + 130) < 0.35 ? Math.sign(st.lean || 1) * (1 + H(st.k + 131) * 2) * u : 0;
      if (H(st.k + 120) < 0.18) {
        // broken and folded over, its end trailing
        const [kx, ky] = reedStem(obj, st.bx, st.by, st.hh * 0.6, st.lean * 0.6, M, z);
        const dir = Math.sign(st.lean || 1);
        obj.part(); obj.capsule(kx, ky, 0.6, kx + dir * 4 * u, ky + 3.4 * u, 0.4, STRAW, z + 0.005, { round: 0.6, limb: false });
      } else reedStem(obj, st.bx, st.by, st.hh, st.lean, M, z, { curl, w: st.back ? 1.2 : 1.05, noLine: !st.back && idx % 2 === 0 });
    });
    // bulrushes: a stalk, a velvet head lit on its left, a spike above it
    const nb = 2 + (v % 3);
    for (let i = 0; i < nb; i++) {
      const bx = (-7 + i * (14 / Math.max(1, nb - 1)) + (H(i + 200) - 0.5) * 3) * u * 0.95, by = -0.4 * u;
      const hh = (15 + H(i + 210) * 6) * u, lean = (H(i + 220) - 0.5) * 3 * u, hx = bx + lean * 0.85, hy = by - hh;
      obj.part(); obj.capsule(bx, by, 0.6, hx, hy + 3, 0.5, STALK, 1 + i * 0.02, { round: 0.5, limb: false });
      obj.part(); obj.capsule(hx, hy - 3.2 * s, 1.6 * s + 0.2, hx + lean * 0.05, hy + 3.2 * s, 1.6 * s + 0.2, RUSHM, 1.5 + i * 0.02, { round: 0.95, limb: false });
      obj.line(hx, hy - 3.4 * s - 1, hx + lean * 0.05, hy - 3.4 * s - 3.5, STALK, 1.5 + i * 0.02);
      const [rbx, rby] = [Math.round(bx), Math.round(by) + 1];
      if (wet(rbx, rby)) for (let t = 1; t < 6; t++) if (wet(rbx, rby + t) && t % 3 !== 2) obj.dot(rbx - lean * t / hh, rby + t, fenMat(FEN_W.refl, 0.3), -3, { cast: 0, noLine: true });
    }
    // a little duckweed and a floating straw at the near rim
    for (let k = 0; k < 6; k++) {
      const di = Math.round(-RX * 0.7 + H(k + 400) * RX * 1.6), dj = Math.round(1 + RY * (0.35 + H(k + 401) * 0.4));
      if (wet(di, dj)) obj.dot(di, dj, fenMat(MOSS_LT, 0.5), -2, { cast: 0, noLine: true });
    }
  });
};

const bogPoolS = (ctx, x, y, s, o) => {
  const { seed, v } = o, gy = y + 6, u = 2 * s;
  const rx = (13 + hash(seed, 1) * 3) * s * u, ry = (5.5 + hash(seed, 2) * 1.5) * s * u;
  const put = pxPut(ctx, x, gy);
  const wet = fenWater(put, 0, 0, rx / s, ry / s, seed, { glints: 6 });
  // lily pads (the board's own pad painter), now and then a white flower
  const np = 2 + (v % 3);
  const padPut = (i, j, c) => { if (!wet(i, j)) return; put(i, j, `rgb(${c[0]},${c[1]},${c[2]})`, c[3] && c[3] < 200 ? 0.45 : 1); };
  for (let i = 0; i < np; i++) {
    const a = hash(seed, i + 10) * Math.PI * 2, d = 0.2 + hash(seed, i + 20) * 0.35;
    padPx(padPut, Math.round(Math.cos(a) * rx / s * d + rx / s * 0.15), Math.round(Math.sin(a) * ry / s * d + 1), (2 + hash(seed, i + 30) * 0.8) * s, seed + i);
  }
  if (v % 2 === 0) {
    const fi = Math.round(rx / s * 0.3), fj = Math.round(-ry / s * 0.05);
    for (const [di, dj, c] of [[0, -1, "#fbf6ee"], [-1, 0, "#fbf6ee"], [1, 0, "#d6cec4"], [0, 1, "#d6cec4"], [0, 0, "#e8c050"]]) put(fi + di, fj + dj, c);
  }
  // sedge and a few reeds at the reedy end, moss on the near lip
  const OL = fenMat("#5c6a42", 0.8), STRAW = fenMat("#a29660", 0.7);
  pxSculpt(ctx, x, gy, Math.ceil(rx / s * 2.4) + 24, Math.ceil(ry / s * 2 + 36 * s) + 24, (obj) => {
    const ex = -rx / s * 0.92;
    for (let k = 0; k < 9; k++) {
      const bx = ex + (hash(seed, k + 90) - 0.3) * 8 * s, by = -ry / s * 0.2 + hash(seed, k + 91) * ry / s * 0.7;
      const hh = (5 + hash(seed, k + 92) * 7) * u, lean = (hash(seed, k + 93) - 0.6) * 4 * u;
      reedStem(obj, bx, by, hh, lean, hash(seed, k + 94) < 0.3 ? STRAW : OL, 1 + k * 0.01, { curl: hash(seed, k + 96) < 0.4 ? -1.5 * u : 0, w: 0.9 });
    }
    for (let k = 0; k < 7; k++) {
      const a = 0.4 + hash(seed, k + 95) * 2.3, mi = Math.cos(a) * (rx / s + 2.5), mj = Math.sin(a) * (ry / s + 2);
      obj.ellipse(mi, mj, 1.6, 1, fenMat(MOSS_LT, 0.7), 0.5, { round: 0.8, cast: 0 });
    }
  });
};
Object.assign(HOLLOW_ART.decor, { reedbed: reedBedS, bogpool: bogPoolS });
HOLLOW_ART.flat.push("reedbed", "bogpool");

// ---- the will-o'-wisp, re-made (2026-11-22, the scenery upgrade) ------------
// Its body through the sculptor (stake, reed clump, snag, tussock), and its
// halo in hard steps: a small stepped disc baked once per size and blitted at
// the wisp's fade (the old round gradient read as a vector disc).
const HALO = new Map();
const haloSprite = (r) => {
  const key = Math.round(r * 4);
  let cv = HALO.get(key);
  if (!cv) {
    const n = Math.ceil(r * PX) * 2 + 2, c0 = n / 2;
    cv = document.createElement("canvas"); cv.width = n; cv.height = n;
    const c = cv.getContext("2d"), T = hexC(TEAL), L = hexC("#d8fff0");
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const d = Math.hypot(i + 0.5 - c0, j + 0.5 - c0) / (r * PX), b = bay(i, j) * 0.14;
      const a = d + b < 0.32 ? 0.5 : d + b < 0.58 ? 0.3 : d + b < 0.86 ? 0.16 : d < 1 && bay(i, j) < 0.5 ? 0.08 : 0;
      if (!a) continue;
      const k = d < 0.32 ? L : T;
      c.fillStyle = `rgba(${k[0]},${k[1]},${k[2]},${a})`; c.fillRect(i, j, 1, 1);
    }
    HALO.set(key, cv);
  }
  return cv;
};
const stepGlow = (ctx, x, y, r, a) => {
  const cv = haloSprite(r), w = cv.width / PX, was = ctx.globalAlpha;
  ctx.globalAlpha = was * Math.max(0, Math.min(1, a));
  ctx.drawImage(cv, Math.round((x - w / 2) * PX) / PX, Math.round((y - w / 2) * PX) / PX, w, w);
  ctx.globalAlpha = was;
};
const wispBodyS = (c, x, gy, v, s) => {
  const u = 2 * s, OAK = fenMat("#4a4038", 0.9), RAG = fenMat("#7c7a6c", 0.7), IRON = fenMat("#6a4a36", 0.8);
  const OL = fenMat("#53603a", 0.9), OL2 = fenMat("#78804a", 0.9), RUSHM = fenMat("#6a4630", 0.85), SNAG = fenMat("#5e564a", 0.75);
  const B = fenMat("#e0d8c4", 0.6), EY = pixFlat("#1a1418");
  pxShade(c, x, gy, 3 * s, 0.4, 7 * s, 2 * s, 0.26, true, 61 + v);
  pxSculpt(c, x, gy, Math.ceil(30 * s) + 20, Math.ceil(26 * s) + 24, (obj) => {
    const tufts = (xs) => xs.forEach((bx, k) => reedStem(obj, bx * u, 0.5, (2.5 + hash(k, 71 + v) * 2.5) * u, (bx < 0 ? -1 : 1) * 1.6 * u, k % 2 ? OL : OL2, 3 + k * 0.01, { curl: (bx < 0 ? -1 : 1) * u, w: 0.8, noLine: true }));
    if (v === 0) {
      obj.part(); obj.limb([[0, 0], [-1 * u, -10 * u], [-1.4 * u, -18 * u]], [2.4 * s, 1.9 * s, 1.4 * s], OAK, 1, { round: 0.9 });
      obj.part(); obj.capsule(-1.2 * u, -15 * u, 1.3 * s, 3.4 * u, -18.4 * u, 0.9 * s, OAK, 1.1, { round: 0.9, limb: false });
      obj.part(); obj.poly([[-1.6 * u, -12 * u], [0.4 * u, -12.4 * u], [2.4 * u, -8 * u], [1.8 * u, -5.5 * u], [1 * u, -7.5 * u], [0.4 * u, -6 * u], [-0.4 * u, -9.5 * u]], RAG, 2, { round: 0.4 });
      obj.ellipse(-1.6 * u, -4 * u, 1.6, 1.2, IRON, 2, { round: 0.6, cast: 0 });
      tufts([-2.8, -2, 2.2, 3]);
    } else if (v === 1) {
      for (let k = 0; k < 8; k++) reedStem(obj, (k - 3.5) * 1.3 * u, 0, (8 + hash(k, 71) * 7) * u, (hash(k, 72) - 0.5) * 3 * u, k % 3 ? OL : OL2, 1 + k * 0.01, { w: 1, noLine: k % 2 === 0, curl: hash(k, 73) < 0.3 ? u : 0 });
      for (const [bx, h] of [[-1.6, 12], [1.8, 10]]) {
        obj.part(); obj.capsule(bx * u, 0, 0.6, bx * u, -h * u + 2, 0.5, fenMat("#4e5a38", 0.6), 2, { limb: false });
        obj.part(); obj.capsule(bx * u, -h * u - 2.8 * u, 1.8, bx * u, -h * u + 0.2 * u, 1.8, RUSHM, 2.1, { round: 0.95, limb: false });
      }
    } else if (v === 2) {
      obj.part(); obj.poly([[-3.4 * u, 1], [-2.6 * u, -6 * u], [-1.6 * u, -9 * u], [-0.6 * u, -7 * u], [0.6 * u, -10.5 * u], [1.6 * u, -6.5 * u], [2.6 * u, -5 * u], [3.6 * u, 1]], SNAG, 1, { round: 0.8 });
      obj.ellipse(-0.8 * u, -4 * u, 1, 1.6, EY, 1.2, { cast: 0 });
      obj.ellipse(1.8 * u, -3 * u, 3, 1.4, fenMat("#b0703e", 0.9), 1.3, { round: 0.95 });
      tufts([-3.8, -3, 3.4, 4]);
    } else {
      obj.part(); obj.ellipse(0, -1.5 * u, 6 * u, 2.6 * u, fenMat("#4c5634", 0.8), 0.5, { round: 0.7 });
      for (let k = 0; k < 10; k++) reedStem(obj, (k - 4.5) * 1.1 * u, -1 * u, (3 + hash(k, 81) * 4) * u, (k - 4.5) * 0.5 * u, k % 2 ? OL : OL2, 1 + k * 0.01, { w: 0.8, noLine: true, curl: (k < 5 ? -1 : 1) * u });
      obj.part(); obj.ellipse(0.6 * u, -2.6 * u, 3.2, 3, B, 2, { round: 0.95 }); obj.rect(0.6 * u - 1.6, -2.6 * u + 1.5, 3.2, 2.2, B, 2, { round: 0.3 });
      obj.ellipse(0.6 * u - 1.2, -2.6 * u, 0.8, 0.9, EY, 2.2, { cast: 0 }); obj.ellipse(0.6 * u + 1.2, -2.6 * u, 0.8, 0.9, EY, 2.2, { cast: 0 });
    }
  });
};
HOLLOW_ART.decor.fenwisp = (ctx, x, y, s, o) => {
  const v = (o.v || 0) % 4, gy = y + 8, t = o.time || 0;
  const b = bodyS(`wisp|${v}|${s}`, 22 * s + 8, 22 * s + 12, 11 * s + 4, 18 * s + 6, (c, ox, oy) => wispBodyS(c, ox, oy, v, s));
  stampBody(ctx, b, x, gy);
  const [wx, wy] = WISP_AT[v];
  wispLight(ctx, x + wx * s, gy + wy * s, s, t, x * 0.13 + y * 0.07, gy);
};

// a new sun (Free Play's; the campaign's fen is always noon): what was sculpted under the last one bakes again
onBoard(() => {
  releaseDeep(BODIES); BODIES.clear(); releaseDeep(RELIC_SPR); RELIC_SPR.clear(); release(BELL_S); BELL_S = null;
  release(GATE.cv); GATE.cv = null; GATE.key = "";
  for (const w of RELICS.weirs) release(w.cv);
  RELICS.weirs = []; RELICS.key = "";
});
