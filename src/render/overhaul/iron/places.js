// The Iron overhaul's PLACES (art/briefs/overhaul-build-ironford.md, builder P): Ironford's beacon, the owner's one place.
//
// A timber beacon tower on a granite tor inside a palisade (concept/ovi5-places.js, Stonewatch's "beacon C", ported:
// nothing here imports concept/). Its fire is ALWAYS lit: the game's own torch flame (torchflame.js) in the tower's
// cage, the one shared smoke column rising from the flame's tip, a warm glow round the cage that is stronger the lower
// the sun (and a light for the figures and halls near it, addLight), and at night / in fog a real lamp through
// noteLamp, as the Greenwood's lanterns are. Pieces are sculpted under the level's sun (its WEST twin, mirrored under an
// eastern sun, as decor.js does), baked per sun and dropped on onDay; nothing per pixel in a frame.
//
// Where: the open field north of Ironford's road, east of the river (the board's upper right), clear of the road's
// verge, the river and both bridges. Board units; (x, y) is each piece's FOOT. BEACON_BLOCKS goes in the realm's `blocks`.
//
// Exports (the lead combines them in iron/wire.js):
//   ownsPlace(d)            -> false (the beacon is not a DECOR piece; kept so wire.js can list it)
//   placeDrawables(list, ctx, g)   slot `drawables`: the beacon's standing pieces, its flame, smoke and glow
//   placeShadowExtras()            slot `shadowExtras`: the long shadows under a low sun
//   placeGroundMarks(ctx)          slot `groundMarks`: the trodden earth round it and every piece's contact line
//   placeKey()                     joins the ground's cache key
//   placeBlocks(id)                ellipses for the realm's `blocks`
//   placeStats()                   labs: bakes kept now ({ n, bytes })
import { Pix, mat, flat } from "../../pix/pix.js";
import { DAY, onDay } from "../../../data/sun.js";
import { REALM } from "../../../data/maps.js";
import { prefs } from "../../../data/prefs.js";
import * as K from "../decor-kit.js";
import { lampsOn, noteLamp } from "../../nightlight.js";
import { stampTorch, torchLate } from "../../torchflame.js";
import { nightOn } from "../../nightlight.js";
import { addLight } from "../../pix/pixrigs.js";
import { releaseDeep } from "../../release.js";

const { V, rng, hash } = K;
const F_FRONT = [0, 0.18, 0.98], F_TOP = [-0.12, -0.55, 0.83];
const I = { steelD: mat("#4c5262", { contrast: 1.1 }), coal: flat("#2a2024"), canD: mat("#b4a888", { contrast: 0.9 }) };

// ---- where it stands (Ironford) ----
const AT = { x: 530, y: 112 };   // the tower's foot (the tor's and the palisades' lie round it)
export const BEACON_BLOCKS = [{ x: 530, y: 90, rx: 126, ry: 40 }];   // tor, tower, both palisade runs
export const placeBlocks = (id) => (id === "ironford" ? BEACON_BLOCKS : []);
const FLAME = { w: 26, h: 51, dy: -(38 + 9) * 2.3 / 2 };   // the cage's flame (the concept's size 30), its root above the tower's foot
const TIP = 0.5 * FLAME.h * 0.92;                            // where the smoke starts above the flame's root
const on = () => !!REALM && REALM.id === "ironford";

// ---- scaled sculpting (the concept's SP: every coordinate times k, so a piece reads at the halls' scale) ----
class SP {
  constructor(p, k) { this.p = p; this.k = k; }
  part() { this.p.part(); return this; }
  poly(pts, m, z, o) { this.p.poly(pts.map(([x, y]) => [x * this.k, y * this.k]), m, z, o); return this; }
  rect(x, y, w, h, m, z, o) { this.p.rect(x * this.k, y * this.k, w * this.k, h * this.k, m, z, o); return this; }
  line(ax, ay, bx, by, m, z, o) { this.p.line(ax * this.k, ay * this.k, bx * this.k, by * this.k, m, z, o); return this; }
  capsule(ax, ay, ra, bx, by, rb, m, z, o) { const k = this.k; this.p.capsule(ax * k, ay * k, ra * k, bx * k, by * k, rb * k, m, z, o); return this; }
  ellipse(cx, cy, rx, ry, m, z, o) { const k = this.k; this.p.ellipse(cx * k, cy * k, rx * k, ry * k, m, z, o); return this; }
  toneLine(ax, ay, bx, by, d) { const k = this.k; this.p.toneLine(ax * k, ay * k, bx * k, by * k, d); return this; }
}
const mk = (k, w, h, build, oy = 4) => K.sprite(Math.ceil(w * k), Math.ceil(h * k), (px) => build(new SP(px, k)), oy * k);

// ---- the pieces ----
const palisade = (len, o = {}) => mk(1.9, len + 16, 44, (px) => {
  const R = rng(o.seed ?? 91), x0 = -len / 2, H = o.h ?? 26;
  for (let row = 0; row < 2; row++) for (let x = x0 + (row ? 1.6 : 0); x <= x0 + len; x += 3.2) {
    const hh = H * (row ? 1.12 : 1) * (0.92 + R() * 0.16), y0 = row ? -4 : 0, lean = (R() - 0.5) * 0.8;
    px.part().poly([[x - 1.6, y0], [x + 1.6, y0], [x + 1.6 + lean, -hh + 4], [x + lean, -hh - 0.5], [x - 1.6 + lean, -hh + 4]], row ? V.woodD : V.wood, 2 - row * 0.5 + (x % 2) * 0.01, { n: F_FRONT, round: 0.4 });
    if (!row) px.toneLine(x - 0.8, -1, x - 0.8 + lean, -hh + 4, 1);
  }
  px.part().line(x0, -H * 0.35, x0 + len, -H * 0.35, I.canD, 3); px.part().line(x0, -H * 0.7, x0 + len, -H * 0.7, I.canD, 3);
  K.tufts(px, x0 - 2, x0 + len + 2, 0.5, R, 1, 4, { every: 3, front: 0.6 });
}, 4);
// the tower's cage holds the fire (the flame itself is the game's, drawn live over it)
const timberTower = (h = 38, o = {}) => mk(2.3, 56, h + 40, (px) => {
  const R = rng(o.seed ?? 93);
  for (const [x, w] of [[-10, 1.6], [10, 1.6]]) px.part().capsule(x, 0, w, x * 0.8, -h, w * 0.9, V.woodD, 2.1);
  for (const x of [-7, 7]) px.part().capsule(x, -4, 1.2, x * 0.8, -h, 1.1, V.woodD, 1.5);
  px.part().line(-10, -2, 8, -h * 0.5, V.wood, 2.3); px.part().line(10, -2, -8, -h * 0.5, V.wood, 2.3); px.part().line(-8, -h * 0.5, 8, -h, V.wood, 2.3); px.part().line(8, -h * 0.5, -8, -h, V.wood, 2.3);
  px.part().rect(-12, -h - 2, 24, 3, V.wood, 3, { n: F_FRONT }); px.part().poly([[-12, -h - 2], [12, -h - 2], [15, -h - 5], [-9, -h - 5]], V.woodL, 3.05, { n: F_TOP });
  for (let x = -11; x <= 11; x += 3.2) px.part().poly([[x - 1.2, -h - 2], [x + 1.2, -h - 2], [x + 1.2, -h - 11], [x, -h - 13], [x - 1.2, -h - 11]], V.woodD, 3.1);
  px.part().poly([[-6, -h - 2], [6, -h - 2], [4.5, -h - 6], [-4.5, -h - 6]], I.steelD, 3.4); px.part().ellipse(0, -h - 6, 4.5, 1.2, I.coal, 3.5);
  K.tufts(px, -13, 13, 0.5, R, 1, 4, { every: 3 });
}, 4);

// what stands where: make() -> a sprite; mirror: a piece that turns about its anchor under an eastern sun
const PIECES = [
  { id: "tor", x: 530, y: 112, round: true, make: () => K.rockMass(150, "granite", 3, { tall: 1.5 }) },
  { id: "palW", x: 458, y: 114, make: () => palisade(110, { seed: 3 }) },
  { id: "palE", x: 606, y: 116, make: () => palisade(110, { seed: 5 }) },
  { id: "tower", x: 530, y: 112, make: () => timberTower(38, { seed: 9 }) },
  { id: "rockW", x: 486, y: 124, round: true, make: () => K.rockMass(64, "granite", 6) },
  { id: "rockE", x: 576, y: 126, round: true, make: () => K.rockMass(54, "granite", 7) },
  { id: "wood", x: 568, y: 118, make: () => K.woodpile(2) },
];

// ---- bakes (per sun) ----
const flip = (s) => {
  const c = document.createElement("canvas"); c.width = s.cv.width; c.height = s.cv.height;
  const x = c.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(s.cv, 0, 0);
  return { cv: c, ox: c.width - s.ox, oy: s.oy };
};
const mirrorNow = () => DAY.on && DAY.side === 1;
let BAKE = new Map(), SMOKE = new Map(), GLOW = new Map();
onDay(() => { releaseDeep(BAKE); releaseDeep(SMOKE); releaseDeep(GLOW); BAKE = new Map(); SMOKE = new Map(); GLOW = new Map(); });
const bakeOf = (p) => {
  let b = BAKE.get(p.id);
  if (!b) {
    K.SUNM.twin = true;   // sculpted under the sun's west twin; flipped below when the sun is in the east
    const s = p.make();
    b = mirrorNow() ? flip(s) : { cv: s.cv, ox: s.ox, oy: s.oy };
    BAKE.set(p.id, b);
  }
  return b;
};
export const placeStats = () => { let n = 0, bytes = 0; for (const m of [BAKE, SMOKE, GLOW]) for (const b of m.values()) { n++; bytes += b.cv.width * b.cv.height * 4; } return { n, bytes }; };
const snap = (v) => Math.round(v * 2) / 2;
const blit = (ctx, b, x, y) => ctx.drawImage(b.cv, snap(x) - b.ox / 2, snap(y) - b.oy / 2, b.cv.width / 2, b.cv.height / 2);

// ---- the shared smoke (the concept's smokeSpr: puffs rise from the root, grow, lean downwind, thin; stepped alpha,
// Bayer-dithered edges, no outline; lit from the upper left) ----
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const GREY = [[222, 220, 228], [188, 186, 198], [152, 150, 164], [120, 118, 134]];
const SMOKE_N = 24, SMOKE_H = 56, SMOKE_WIND = 1.3, SMOKE_K = 1.8;
const smokeFrame = (i) => {
  let s = SMOKE.get(i);
  if (s) return s;
  const ph = i / SMOKE_N, h = SMOKE_H, W = Math.ceil(h * 0.85 + 34), H = h + 22, ox = 14, oy = H - 3, N = 9, k = SMOKE_K;
  const dens = new Float32Array(W * H), lit = new Float32Array(W * H);
  for (let n = 0; n < N; n++) {
    const p = (n / N + ph) % 1, rad = (3 + p * 11) * k, cy = oy - p * h, cx = ox + SMOKE_WIND * Math.pow(p, 1.5) * h * 0.3 + Math.sin(p * 5.2 + n * 2.3) * (1.5 + 4 * p), a0 = Math.min(1, p * 5) * Math.pow(1 - p, 0.8);
    for (let j = Math.floor(-rad - 1); j <= rad + 1; j++) for (let i2 = Math.floor(-rad - 1); i2 <= rad + 1; i2++) {
      const X = Math.round(cx + i2), Y = Math.round(cy + j); if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const d = Math.hypot(i2, j * 1.1) / rad; if (d >= 1) continue;
      const a = a0 * (1 - d * d) * (1 - d * 0.3); dens[Y * W + X] = 1 - (1 - dens[Y * W + X]) * (1 - a); lit[Y * W + X] += a * ((-i2 - j * 0.8) / rad);
    }
  }
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  const STEP = [0.3, 0.5, 0.7, 0.85];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = dens[y * W + x]; if (d < 0.045) continue;
    const q = Math.min(3.99, d * 4.4), lv = Math.floor(q), fr = q - lv, L = lv + (BAY[(x & 3) + ((y & 3) << 2)] / 16 < fr ? 1 : 0);
    if (L <= 0) continue;
    const t = Math.max(0, Math.min(3, Math.floor(1.7 - lit[y * W + x] / Math.max(0.05, d) * 2.2 + (L > 2 ? 0.6 : 0))));
    let [r, g, b] = GREY[t]; if (y > oy - 6) { r = (r + 200) / 2; g = (g + 160) / 2; b = (b + 120) / 2; }   // the root glows warm
    c.fillStyle = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${STEP[Math.min(3, L - 1)]})`; c.fillRect(x, y, 1, 1);
  }
  s = { cv, ox, oy }; SMOKE.set(i, s);
  return s;
};

// ---- the glow round the cage: stepped warm light, baked once (a soft disc dithered in four steps) ----
const glowSprite = () => {
  let g = GLOW.get("g");
  if (g) return g;
  const R = 52, S = R * 2 + 2, cv = document.createElement("canvas"); cv.width = S; cv.height = S; const c = cv.getContext("2d");
  const STEPS = [[0.9, "255,236,170", 0.34], [0.62, "255,190,90", 0.22], [0.36, "255,140,50", 0.14], [0.14, "240,100,30", 0.08]];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - R, (y - R) * 1.1) / R; if (d >= 1) continue;
    const q = (1 - d) * 3.2, lv = Math.min(3, Math.floor(q)), fr = q - Math.floor(q), L = lv + (BAY[(x & 3) + ((y & 3) << 2)] / 16 < fr ? 1 : 0);
    if (L <= 0) continue;
    const st = STEPS[Math.min(3, 4 - L)] || STEPS[3]; c.fillStyle = `rgba(${st[1]},${Math.min(1, st[2] * (0.5 + 0.2 * L))})`; c.fillRect(x, y, 1, 1);
  }
  g = { cv, R }; GLOW.set("g", g);
  return g;
};

// ---- the shadows under a low sun (items as scenery.js decorShadowItem returns them) ----
const spOf = (b) => ({ cv: b.cv, hw: b.ox / 2, top: b.oy / 2, bot: (b.cv.height - b.oy) / 2 });
export const placeShadowExtras = () => {
  if (!on() || !DAY.on || typeof document === "undefined") return [];
  return PIECES.map((p) => ({ sp: spOf(bakeOf(p)), x: snap(p.x), y: snap(p.y), lift: 0, mirror: false, round: !!p.round }));
};
export const ownsPlace = () => false;
export const placeKey = () => (on() ? "p1" : "");

// ---- ground: trodden earth under the whole place, the dark line under every standing piece ----
const EARTH = ["#6a5a44", "#7a6a50", "#8a7a5c", "#5a4a38"];
const contact = (c, b, x, y) => {
  const bot = K.bottoms(b), X0 = Math.round(x * 2) - b.ox, Y0 = Math.round(y * 2) - b.oy, cx = DAY.on && DAY.fall[0] < 0 ? -1 : 1;
  for (let u = 0; u < bot.length; u++) {
    const v = bot[u]; if (v < 0) continue;
    if (v < b.oy - 3 || v > b.oy + 3) continue;
    const X = X0 + u, Y = Y0 + v;
    c.fillStyle = "rgba(30,24,30,0.5)"; c.fillRect(X, Y + 1, 1, 1);
    c.fillStyle = "rgba(30,24,30,0.24)"; c.fillRect(X + cx, Y + 2, 1, 1);
    if (bot[u - 1] === undefined || bot[u - 1] < 0) c.fillRect(X - 1, Y + 1, 1, 1);
    if (bot[u + 1] === undefined || bot[u + 1] < 0) { c.fillStyle = "rgba(30,24,30,0.4)"; c.fillRect(X + 1, Y + 1, 1, 1); }
  }
};
export const placeGroundMarks = (ctx) => {
  if (!on() || typeof document === "undefined") return;
  ctx.save(); ctx.scale(0.5, 0.5); ctx.imageSmoothingEnabled = false;
  K.worn(ctx, AT.x * 2, (AT.y + 2) * 2, 250, 22, EARTH, 5, 0.9);
  for (const p of PIECES) if (!p.round || p.id === "tor") contact(ctx, bakeOf(p), snap(p.x), snap(p.y));
  ctx.restore();
};

// ---- the frame: standing pieces sorted with the actors; the fire's flame, smoke, glow and light ----
const FLICK = [1, 0.9, 0.96, 0.86, 1, 0.93];
export const placeDrawables = (list, ctx, g) => {
  if (!on() || typeof document === "undefined") return;
  const time = g.time, fx = AT.x, fy = AT.y + FLAME.dy;   // the flame's root (board units)
  for (const p of PIECES) { const b = bakeOf(p); list.push({ y: p.y, fn: () => blit(ctx, b, p.x, p.y) }); }
  // the fire: always lit. Its flame is the game's own look; under the Blood Moon it is queued over the shade
  const sd = 9;
  list.push({ y: AT.y + 0.5, fn: () => { if (nightOn(time)) torchLate(ctx, (c) => stampTorch(c, fx, fy, FLAME.w, FLAME.h, time, sd, 3)); else stampTorch(ctx, fx, fy, FLAME.w, FLAME.h, time, sd, 3); } });
  const sm = smokeFrame(Math.floor(time * 2.4) % SMOKE_N);
  list.push({ y: AT.y + 900, fn: () => { ctx.drawImage(sm.cv, snap(fx + 0.5) - sm.ox / 2, snap(fy - TIP + 1) - sm.oy / 2, sm.cv.width / 2, sm.cv.height / 2); } });
  // the glow: weak at noon, strong under a low sun and at night (additive, so it never darkens)
  const low = DAY.on ? 1 - DAY.elev : 0, fl = FLICK[Math.floor(time * 7) % 6];
  const k = Math.min(1, 0.3 + 0.7 * low) * (0.86 + 0.14 * fl), gs = glowSprite();
  list.push({ y: AT.y + 1, fn: () => {
    const pa = ctx.globalAlpha, op = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = pa * k;
    ctx.drawImage(gs.cv, snap(fx) - gs.R / 2, snap(fy - 4) - gs.R / 2, gs.cv.width / 2, gs.cv.height / 2);
    ctx.globalCompositeOperation = op; ctx.globalAlpha = pa;
    addLight(fx, fy, 36, "#ff9a3a", 0.5 * k);   // figures and halls near it take its colour
  } });
  // night and fog: a real lamp, as the Greenwood's lanterns (the bloom is laid by the night painter)
  if (lampsOn(time) && prefs.spellLight !== false) noteLamp(fx, fy, 30, "#ff8a2a", 0.85 * fl, -FLAME.dy);
};
