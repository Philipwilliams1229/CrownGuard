// ============ TITLE CROWD ============
// The crown's people going about the morning on the title vista: soldiers
// and militia walking the road to and from the gate at their own paces, a
// few stopping to look about, two knights keeping the gate, a pair talking
// at the bend, and a militiaman forking hay in the field. They are the
// board's own rigs (render/rigs.js, walk and fight sheets), stamped on a
// second canvas laid exactly over the vista (same aspect, same object-fit
// and object-position), so they stay on the road under every crop.
//
// The overlay canvas is sized in whole vista frames: `K` overlay pixels per
// vista pixel, picked by the home screen to match the device's pixels, so a
// figure is drawn once at its final size (no second resample). Figures shrink
// with distance up the road (sAt), and step at a pace that fits their stride.
// Cost per frame: one clear of the road's box and two stamps a figure
// (shadow, body), about a dozen figures; ticks at ~30 fps.

import { rigFrame, hasPix } from "../render/rigs.js";
import * as halberdierFig from "../render/pix/fig-halberdier.js";
import * as bowmanFig from "../render/pix/fig-bowman.js";
import { crew, crewRec, loopFrame, fracFrame } from "../render/pix/crews.js";
import { WALLMEN, newWallmen } from "../render/pix/newunits/castlewall.js";   // the garrison as PixelLab drew them ("New towers")
import { PX, bakeSprite, part, lighten, darken, blobBall, cylinder, hash } from "../render/paint.js";
import { Pix, mat, flat, toCanvas } from "../render/pix/pix.js";
import { flame } from "../render/buildkit.js";
import { atNoon } from "../data/sun.js";
import { VW, ROAD, ROAD_W, HAY, CASTLE_LIFE as CL } from "./titleArt.js";

// ---- the road as a path ----------------------------------------------------
// From the gate (d = 0) down past the bottom edge, where walkers come and go.
// It starts inside the gate passage (see CASTLE_LIFE.passage): walkers going
// in are clipped to the opening under the portcullis and fade into the dark.
const PSG = CL.passage;
const PATH = [[ROAD[0][0], PSG.far + 0.5], ...ROAD, [184, 292]];
const SILL_D = ROAD[0][1] - PSG.far - 0.5;           // path distance of the gate's sill
const SEG = [];
let LEN = 0;
for (let k = 0; k < PATH.length - 1; k++) {
  const [x0, y0] = PATH[k], [x1, y1] = PATH[k + 1], l = Math.hypot(x1 - x0, y1 - y0);
  SEG.push({ x0, y0, dx: (x1 - x0) / l, dy: (y1 - y0) / l, l, d0: LEN, k });
  LEN += l;
}
const at = (d, lane = 0) => {
  let s = SEG[SEG.length - 1];
  for (const g of SEG) if (d < g.d0 + g.l) { s = g; break; }
  const t = Math.max(0, d - s.d0);
  // the painted width, eased between stretches; lane -1..1 is edge to edge
  const w = s.k === 0 ? 1 : ROAD_W(Math.min(s.k - 1 + t / s.l, ROAD.length - 1)) - 1.5;
  return { x: s.x0 + s.dx * t - s.dy * lane * w / 2, y: s.y0 + s.dy * t + s.dx * lane * w / 2 };
};

// Size with distance: a man at the gate stands about a third of its arch;
// in the near field, a little under the height of the young oaks.
// Inside the passage they shrink a touch further as they go in.
const sAt = (y) => (y < 172 ? 0.4 - (172 - y) * 0.018 : 0.4 + 0.34 * Math.min(1, (y - 172) / 98));

// ---- the cast ----------------------------------------------------------------
const WALKERS = ["knight", "farmer", "paladin", "errant", "knight", "farmer", "heroKnight", "heroHunter", "heroFriar", "heroCaptain", "heroStorm"];
const HEROES = new Set(["heroKnight", "heroHunter", "heroFriar", "heroCaptain", "heroStorm"]);
const TYPES = ["farmer", "heroHunter", "knight", "heroKnight", "paladin", "errant"];

// those who stay put: [type, x, y, face, what]
const STAYERS = [
  ["knight", 349, 173.5, -1, "guard"],
  ["knight", 371, 173.5, 1, "guard"],
  ["paladin", 274, 201, 1, "talk"],
  ["errant", 283, 202.5, -1, "talk"],
  ["farmer", HAY[0] - 11, HAY[1] + 1, 1, "hay"],
];

// idle: now and then shift the weight to the other foot (walk frame 0 <-> 2)
// and glance back over the shoulder, like the rallied soldiers on the board
const idle = (t, seed, type) => {
  // the new figures have a real idle clip (frame = seconds into it); the old ones shift weight between walk frames
  if (type && hasPix(type)) return { sheet: "idle", frame: t + seed * 0.37, glance: (t / (5.5 + (seed % 4) * 0.9) + seed * 0.618) % 1 < 0.14 };
  const shift = Math.floor(t / (4.5 + (seed % 3) * 1.3) + seed * 0.37) % 2;
  const g = (t / (5.5 + (seed % 4) * 0.9) + seed * 0.618) % 1;
  return { sheet: "walk", frame: shift ? 2 : 0, glance: g < 0.14 };
};
// the militiaman at the hay: wind up, pitch, heave it over, three times,
// then a breather (the farmer's fight sheet: 0 ready, 1 wind-up, 2 the
// thrust, 3 the heave)
const pitch = (t, seed, type) => {
  const c = (t + seed) % 8;
  // the new farmer: his own attack clip, played through once a heave (0..1 along it)
  if (c < 3.6 && type && hasPix(type)) return { sheet: "atk", frame: (c % 1.2) / 1.2, glance: false };
  if (c < 3.6) { const k = c % 1.2; return { sheet: "fight", frame: k < 0.55 ? 1 : k < 0.72 ? 2 : k < 0.95 ? 3 : 0, glance: false }; }
  return idle(t, seed, type);
};

// the frames the crowd uses, baked a few at a time before it starts
const NEEDED = [];
// (a new figure walks all eight frames of its clip: a phase 0..4 in half steps; an old rig floors it to its four)
for (const t of TYPES) for (let f = 0; f < 8; f++) NEEDED.push([t, "walk", f / 2]);
for (let f = 0; f < 4; f++) NEEDED.push(["farmer", "fight", f]);

// a contact shadow: a plum ellipse, hard-edged, baked once
let SHADOW = null;
const shadowSprite = () => {
  if (SHADOW) return SHADOW;
  const w = 48, h = 18, cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const c = cv.getContext("2d"), im = c.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = ((x + 0.5 - w / 2) / (w / 2)) ** 2 + ((y + 0.5 - h / 2) / (h / 2)) ** 2;
    if (r <= 1) { const i = (y * w + x) * 4; im.data[i] = 42; im.data[i + 1] = 28; im.data[i + 2] = 44; im.data[i + 3] = r < 0.45 ? 92 : 64; }
  }
  c.putImageData(im, 0, 0);
  return (SHADOW = cv);
};


// ---- the castle's idle life ----------------------------------------------------
// Baked once as small frame sets at the art's own density, stamped live: the
// royal standard on the keep, pennants on the stair turrets, the two crown
// banners on the gatehouse, torches either side of the gate, chimney smoke,
// the garrison on the front towers (a pacing sentry, a watchman, a bowman
// over each gate banner), and a few birds wheeling over the towers who now
// and then settle on a merlon.
const BLUE = "#34508e", GOLD = "#d8b34a";
// Sculpted in the pix kit (one sun from the upper left, the tinted one-pixel line), at the art's
// own density: PX art pixels to a scene unit, so a sprite keeps the size and anchor it always had.
const cloth = () => mat(BLUE), gold = () => mat(GOLD, { contrast: 0.8 }), wood = () => mat("#6a4a2e"), rope = () => mat("#a89676");
const pxs = (u) => Math.max(1, Math.round(u * PX));
// bake a Pix into a canvas the size bakeSprite would have made (w x h scene units)
const sculptCv = (w, h, build, line = "tint", over = null) => {
  const W = Math.ceil(w * PX), H = Math.ceil(h * PX), b = new Pix(W, H, 0, 0);
  build(b, W, H);
  const cv = toCanvas(b.resolve({ line }));
  if (over) over(cv.getContext("2d"));     // hard gold pixels laid over the cloth (one-pixel shapes are all outline inside the sculptor)
  return cv;
};
// the gold device: a band and three points (`n` pixels wide), its foot at (cx, cy), in two golds
const crownAt = (c, cx, cy, n) => {
  const k = 1;
  c.fillStyle = darken(GOLD, 0.12); c.fillRect(cx - 2 * k, cy, n * k, k);
  c.fillStyle = GOLD; c.fillRect(cx - 2 * k, cy - k, n * k, k);
  for (const i of [-2, 0, 2]) { c.fillStyle = GOLD; c.fillRect(cx + i * k, cy - 2 * k, k, k); c.fillStyle = lighten(GOLD, 0.2); c.fillRect(cx + i * k, cy - 3 * k, k, k); }
};
// a flag streaming from a pole at (1, 1): length `len`, depth `dep`, rippling with phase `ph`; a
// swallowtail at the fly and, if `crown`, the gold device; `pole` units of staff below (a pennant)
const flagFrame = (len, dep, ph, col, o = {}) => sculptCv(len + 3, dep + 4 + (o.pole || 0), (b, W) => {
  const L = pxs(len), D = pxs(dep), x0 = pxs(1.3), y0 = pxs(1.5), cl = mat(col), gd = gold(), gf = flat(GOLD);
  if (o.pole) b.part().capsule(pxs(1) - 0.5, pxs(0.4), 0.7, pxs(1) - 0.5, y0 + D + pxs(o.pole), 0.7, wood(), 2, { limb: false });
  b.part();
  for (let i = 0; i < L; i++) {
    const u = i / PX, f = Math.cos(u * 0.55 - ph), wave = Math.round(Math.sin(u * 0.55 - ph) * (u / len) * 1.3 * PX);
    const top = y0 + wave, bot = y0 + wave + Math.round(D * (1 - (u / len) * 0.18));
    const tail = u > len - 3 ? Math.round(Math.min(D * 0.35, (u - (len - 3)) * 0.8 * PX)) : 0, mid = (top + bot) >> 1;
    for (let j = top; j < bot; j++) {
      if (tail && Math.abs(j - mid + 0.5) < tail) continue;
      const n = [-f * 0.75, (j - mid) / Math.max(1, bot - top) * 0.3, 0.6];
      b.dot(x0 + i + 0.5, j + 0.5, o.trim && j === top ? gd : cl, 3, { n });
    }
  }
}, "tint", (c) => {
  if (!o.crown) return;
  const D = pxs(dep), cx = pxs(1.3) + Math.round(pxs(len) * 0.36), cy = pxs(1.5) + Math.round(Math.sin(len * 0.36 * 0.55 - ph) * 0.36 * 1.3 * PX) + (D >> 1) + 1;
  crownAt(c, cx, cy, 5);
});
// a crown banner hanging from its rod: the hem sways, a fold travels across
const bannerFrame = (ph) => sculptCv(11, 19, (b) => {
  const w = pxs(7), h = pxs(14), x = pxs(5.5) - (w >> 1), top = pxs(1.5), cl = cloth(), gd = gold(), gf = flat(GOLD);
  b.part();
  for (let j = 0; j < h; j++) {
    const sway = Math.round(Math.sin(ph + (j / PX) * 0.3) * 0.7 * (j / h) * PX);
    const tail = j > h - pxs(3) ? (j - (h - pxs(3))) * 1.2 : 0;
    for (let i = 0; i < w; i++) {
      if (tail && Math.abs(i - w / 2 + 0.5) < tail * 0.5) continue;
      const fold = Math.sin((i / PX) * 0.9 + ph * 1.3 - (j / PX) * 0.12), edge = i === 0 || i === w - 1 || j === 0;
      b.dot(x + i + sway + 0.5, top + j + 0.5, edge ? gd : cl, 3, { n: [-fold * 0.7, 0.1, 0.6] });
    }
  }
  b.part().capsule(x - pxs(1.2), top - pxs(0.5), 0.8, x + w + pxs(1.2), top - pxs(0.5), 0.8, wood(), 5, { limb: false });
}, "tint", (c) => crownAt(c, pxs(5.5) + Math.round(Math.sin(ph + 1.5) * 0.25 * PX), pxs(1.5) + pxs(7), 5));
// a puff of chimney smoke: a lilac-grey cloud, lit from the upper left, no outline
const puffFrame = () => sculptCv(7, 6, (b) => {
  const m = mat("#b8b0c4", { contrast: 0.7 });
  b.part().ellipse(pxs(3.5), pxs(3), pxs(2.8), pxs(2.2), m, 3, { round: 0.9 });
}, "none");
// a bird in three poses: wings up, wings down, perched (a small dark body, a pale belly, a gold bill)
const birdFrame = (pose) => sculptCv(8, 6, (b) => {
  const k = mat("#3e3650"), lt = mat("#6a6078", { contrast: 0.6 }), bill = flat("#d8a040");
  const X = (u) => u * PX, n = [-0.3, -0.3, 0.9];
  b.part().ellipse(X(4), X(3), X(2.1), X(1.1), k, 3, { round: 1 });
  b.part().ellipse(X(6), X(2.3), X(0.95), X(0.95), k, 4, { round: 1 });                 // the head
  b.part().dot(X(7.2), X(2.6), bill, 5, { n });
  if (pose === 2) { b.part().poly([[X(2.4), X(2.3)], [X(0.8), X(3.4)], [X(2.6), X(3.6)]], k, 2, { round: 0.6 }); b.part().dot(X(3.5), X(4.7), k, 2, { n }); }
  else {
    const up = pose === 0, tip = up ? X(0.2) : X(5.2);
    b.part().poly([[X(2.6), X(2.7)], [X(4.6), X(2.7)], [X(3.4), tip]], k, 1, { round: 0.7 });
    b.part().poly([[X(3.4), X(3.2)], [X(5), X(3.2)], [X(4.6), up ? X(4.4) : X(3.6)]], lt, 2, { round: 0.6 });
  }
});

const flameFrame = (i) => bakeSprite(10, 12, (c) => flame(c, 5, 10.5, 0.55, i * 0.137 + 0.4, i * 3), false);

let LIFE = null;
const lifeBakes = () => [
  () => ({ standard: [0, 1, 2, 3].map((f) => flagFrame(13, 6, (f / 4) * Math.PI * 2, BLUE, { crown: true, trim: true })) }),
  () => ({ pennant: [0, 1, 2, 3].map((f) => flagFrame(6, 2.4, (f / 4) * Math.PI * 2, BLUE, { pole: 4, trim: true })) }),
  () => ({ banner: [0, 1, 2, 3].map((f) => bannerFrame((f / 4) * Math.PI * 2)) }),
  () => ({ flame: [0, 1, 2, 3, 4, 5].map(flameFrame), puff: puffFrame(), bird: [0, 1, 2].map(birdFrame) }),
];

// a baked sprite at (x, y) in scene units, its anchor (ax, ay) in its own units
const put = (ctx, D, cv, x, y, ax = 0, ay = 0, face = 1) => {
  const k = D / PX, w = Math.round(cv.width * k), h = Math.round(cv.height * k);
  const px = Math.round((x - ax * face) * D), py = Math.round((y - ay) * D);
  if (face >= 0) ctx.drawImage(cv, px, py, w, h);
  else { ctx.save(); ctx.translate(px, 0); ctx.scale(-1, 1); ctx.drawImage(cv, 0, py, w, h); ctx.restore(); }
};

// ---- the garrison ---------------------------------------------------------------
// The board castle's own wall folk (as render/castle.js stamps them), standing behind the front
// towers' parapets at CL.garrison's posts. Each is clipped to what a parapet
// leaves in sight: the crenels down to the sill, and the air over each merlon.
// So a man shows from the thigh up in a crenel and by his head (and his
// halberd) as he passes behind a merlon: never a helmet tip alone.
// Liveries are picked for the ground behind them: the halberdiers stand
// against the sky in the gate guard's wine coat and steel hood, the bowmen
// against the keep's stone in the crown's blue.
const WALL = CL.garrison, WALL_S = WALL.s;
// the sentry: paces his beat, stopping in the crenel at each end to look out
const sentryAt = (t, [x0, x1]) => {
  const v = 1.9, pause = 4, leg = (x1 - x0) / v, T = 2 * (leg + pause);
  const u = (t + 9) % T;
  if (u < pause) return { x: x0, face: -1, moving: false, u };
  if (u < pause + leg) return { x: x0 + (u - pause) * v, face: 1, moving: true, ph: (u - pause) * v };
  if (u < 2 * pause + leg) return { x: x1, face: 1, moving: false, u: u - pause - leg };
  return { x: x1 - (u - 2 * pause - leg) * v, face: -1, moving: true, ph: (u - 2 * pause - leg) * v };
};
// The new wall folk (render/pix/fig-halberdier.js, fig-bowman.js, as the board's
// castle stamps them through crews.js): a halberdier in the gate guard's crimson,
// a bowman in the crown's crimson and gold ("wall"), standing in the crenels.
const HALB_FIG = crew("halberdier", halberdierFig), BOW_FIG = crew("bowman", bowmanFig);
const STEP_NEW = 12 * WALL_S;           // one walk cycle (8 frames) carries him 12 board units of beat
// who stands where, and in which frame, at time t
const wallMan = (p, i, t) => {
  if (newWallmen()) {
    const G = WALLMEN.guard, B = WALLMEN.bow;
    if (p.who === "sentry") { const s = sentryAt(t, p.beat); return { fig: G, x: s.x, face: s.face, clip: s.moving ? "walk" : "idle", f: s.moving ? Math.floor(((s.ph / STEP_NEW) % 1) * 8) % 8 : loopFrame(G, "idle", t, i) }; }
    if (p.who === "guard") return { fig: G, x: p.x, face: p.face, clip: "idle", f: loopFrame(G, "idle", t, i + 2) };
    // the archer: at ease, then he draws, holds a while, and lowers the bow again by the same frames (he looses at nobody)
    const P = 14 + i * 2.5, u = (t + i * 5.3) % P, up = P - 6, k = Math.min(1, (u - up) / 1.1, (P - u) / 1.1);
    return { fig: B, x: p.x, face: p.face, ...(u < up ? { clip: "idle", f: loopFrame(B, "idle", t, i) } : { clip: "attack", f: Math.round(9 * k) }) };
  }
  if (p.who === "sentry") {
    const s = sentryAt(t, p.beat);
    if (s.moving) return { fig: HALB_FIG, clip: "walk", f: Math.floor(((s.ph / STEP_NEW) % 1) * 8) % 8, x: s.x, face: s.face, variant: "guard" };
    return { fig: HALB_FIG, clip: "idle", f: loopFrame(HALB_FIG, "idle", t, i), x: s.x, face: s.face, variant: "guard" };
  }
  if (p.who === "guard") return { fig: HALB_FIG, clip: "idle", f: loopFrame(HALB_FIG, "idle", t, i + 2), x: p.x, face: p.face, variant: "guard" };
  // a bowman: at ease, breathing; then he nocks and draws and holds a while, stows the arrow and stands easy again
  const P = 14 + i * 2.5, u = (t + i * 5.3) % P, up = P - 6, draw = BOW_FIG.CLIPS.shoot.hit, stow = BOW_FIG.CLIPS.stow.ms / 1000;
  const base = { fig: BOW_FIG, x: p.x, face: p.face, variant: "wall" };
  if (u < up) return { ...base, clip: "idle", f: loopFrame(BOW_FIG, "idle", t, i) };
  if (u < up + 1.6) return { ...base, clip: "shoot", f: fracFrame(BOW_FIG, "shoot", draw * 0.92 * Math.min(1, (u - up) / 1.1)) };
  if (u < up + 3.6) return { ...base, clip: "shoot", f: fracFrame(BOW_FIG, "shoot", draw * 0.92) };
  if (u < up + 3.6 + stow) return { ...base, clip: "stow", f: fracFrame(BOW_FIG, "stow", (u - up - 3.6) / stow) };
  return { ...base, clip: "idle", f: loopFrame(BOW_FIG, "idle", t, i) };
};
// what a parapet leaves in sight: each crenel down to the sill, and the air
// over each merlon (its ink a half unit proud)
const wallClip = (ctx, D, P) => {
  const R = (v) => Math.round(v * D), INK = 0.5;
  ctx.beginPath();
  let x = P.x0 - INK;
  for (const [m0, m1, top] of P.mer) {
    if (m0 - INK > x) ctx.rect(R(x), 0, R(m0 - INK) - R(x), R(P.sill));
    ctx.rect(R(m0 - INK), 0, R(m1 + INK) - R(m0 - INK), R(top - INK));
    x = m1 + INK;
  }
  if (P.x1 + INK > x) ctx.rect(R(x), 0, R(P.x1 + INK) - R(x), R(P.sill));
  ctx.clip();
};
const drawGarrison = (ctx, D, t) => {
  WALL.posts.forEach((p, i) => {
    const m = wallMan(p, i, t);
    ctx.save();
    wallClip(ctx, D, p.on);
    // sculpted two art pixels to a unit, its feet on the post (a left-facer is a bake for that side, mirrored)
    const rec = crewRec(m.fig, m.clip, m.f, m.face < 0, m.variant), kk = WALL_S * D / 2;
    ctx.translate(Math.round(m.x * D), Math.round(p.on.feet * D));
    if (m.face < 0) ctx.scale(-1, 1);
    // (rounded as the figure's whole box, then the part of it that is drawn: `cut`, pix/bake.js)
    const B = m.fig.BOX, [cx, cy] = rec.cut || [B.ox - rec.ox, B.oy - rec.oy], qx = Math.round(B.w * kk) / B.w, qy = Math.round(B.h * kk) / B.h;
    ctx.drawImage(rec.cv, cx * qx - Math.round(B.ox * kk), cy * qy - Math.round(B.oy * kk), rec.cv.width * qx, rec.cv.height * qy);
    ctx.restore();
  });
};

// the birds: wheel over the keep, and now and then one drops onto a merlon
const BIRDS = [0, 1, 2];
const wheel = (i, t) => {
  const a = t * (0.32 + i * 0.05) + i * 2.1;
  return { x: 362 + Math.cos(a) * (44 - i * 7), y: 40 + i * 6 + Math.sin(a) * (7 + i * 2), dx: -Math.sin(a) };
};
const birdAt = (i, t) => {
  const T = 34, u = (t + i * 11.3) % T, perch = CL.perches[(Math.floor((t + i * 11.3) / T) + i) % CL.perches.length];
  const ease = (k) => k * k * (3 - 2 * k);
  const flap = Math.floor(t * 6 + i) % 2 && (t * 0.7 + i) % 3 < 1.6 ? 1 : 0;
  if (u < 22) { const w = wheel(i, t); return { x: w.x, y: w.y, face: w.dx >= 0 ? 1 : -1, pose: flap }; }
  const t0 = t - (u - 22), t1 = t0 + 12;
  if (u < 25) { const w = wheel(i, t0), k = ease((u - 22) / 3); return { x: w.x + (perch[0] - w.x) * k, y: w.y + (perch[1] - w.y) * k, face: perch[0] > w.x ? 1 : -1, pose: k > 0.8 ? 1 : 0 }; }
  if (u < 31) return { x: perch[0], y: perch[1], face: hash(i, Math.floor(t / 1.7)) > 0.5 ? 1 : -1, pose: 2 };
  const w = wheel(i, t1), k = ease((u - 31) / 3);
  return { x: perch[0] + (w.x - perch[0]) * k, y: perch[1] + (w.y - perch[1]) * k, face: w.x > perch[0] ? 1 : -1, pose: flap };
};

function renderLife(ctx, D, t, life = LIFE, o = {}) {
  if (!life) return;
  const LIFE = life;
  // the garrison behind the front towers' parapets (not on the app icon)
  if (o.sentry !== false) drawGarrison(ctx, D, t);
  // the standard, the turret pennants, the gate's banners
  const [fx, fy] = CL.standard;
  put(ctx, D, LIFE.standard[Math.floor(t * 6) % 4], fx, fy, 1, 1.5);
  CL.pennants.forEach(([x, y], i) => put(ctx, D, LIFE.pennant[Math.floor(t * 7 + i * 1.3) % 4], x, y, 0.9, 8.2));
  CL.banners.forEach(([x, y], i) => put(ctx, D, LIFE.banner[Math.floor(t * 2.6 + i * 2) % 4], x, y, 5.5, 0.5));
  // torchlight
  CL.torches.forEach(([x, y], i) => put(ctx, D, LIFE.flame[Math.floor(hash(Math.floor(t * 9), i + 3) * 6)], x, y, 5, 10.5));
  if (o.still) return;   // (the app icon: flags, banners and torches only)
  // smoke from the keep's chimney, leaning off with the breeze
  const [cx, cy] = CL.chimney;
  for (let i = 0; i < 5; i++) {
    const a = ((t / 7 + i / 5) % 1), sc = 0.5 + a * 1.1;
    ctx.globalAlpha = 0.55 * (1 - a) * Math.min(1, a * 8);
    const pc = LIFE.puff, w = Math.round(pc.width * D / PX * sc), h = Math.round(pc.height * D / PX * sc);
    ctx.drawImage(pc, Math.round((cx + a * 9 + Math.sin(a * 5 + i) * 0.8) * D - w / 2), Math.round((cy - a * 16) * D - h / 2), w, h);
  }
  ctx.globalAlpha = 1;
  // the birds
  for (const i of BIRDS) { const b = birdAt(i, t); put(ctx, D, LIFE.bird[b.pose], b.x, b.y, 4, 5, b.face); }
}

// ---- the crowd -------------------------------------------------------------------
let SEQ = 0;
function makeWalker(state, toGate, d) {
  const onRoad = new Set(state.walkers.map((w) => w.type));
  let type;
  do type = WALKERS[Math.floor(Math.random() * WALKERS.length)]; while (HEROES.has(type) && onRoad.has(type));
  const fps = 5.2 + Math.random() * 2.4;
  const seed = ++SEQ;
  return {
    type, seed, toGate, fps, d: d ?? (toGate ? LEN : 0),
    lane: (toGate ? 0.3 : -0.3) + (Math.random() - 0.5) * 0.16,
    phase: Math.random() * 4,
    // one in three stops somewhere along the way to look about
    stopAt: Math.random() < 0.35 ? 30 + Math.random() * (LEN - 70) : -1, stopFor: 2.5 + Math.random() * 3,
    paused: 0, blocked: false,
  };
}

export function createCrowd() {
  const state = { walkers: [], t: 0, nextSpawn: 2 + Math.random() * 3 };
  // start with the road already in use, spread along its length
  for (const [toGate, f] of [[true, 0.25], [false, 0.5], [true, 0.8], [false, 0.12]]) {
    state.walkers.push(makeWalker(state, toGate, LEN * f));
  }
  return state;
}

function step(state, dt) {
  state.t += dt;
  const W = state.walkers;
  for (const w of W) {
    const p = at(w.d, w.lane), s = sAt(p.y);
    // someone close ahead going the same way: wait on them (and so a pair
    // forms and passes the time); go again once there's a gap
    const gap = 18 * s;
    let ahead = Infinity;
    for (const o of W) if (o !== w && o.toGate === w.toGate) {
      const g = w.toGate ? w.d - o.d : o.d - w.d;
      if (g > 0 && g < ahead) ahead = g;
    }
    if (w.blocked ? ahead < gap * 1.6 : ahead < gap) { w.blocked = true; continue; }
    w.blocked = false;
    if (w.paused > 0) { w.paused -= dt; continue; }
    if (w.stopAt >= 0 && (w.toGate ? w.d <= w.stopAt : w.d >= w.stopAt)) { w.paused = w.stopFor; w.stopAt = -1; continue; }
    // one walk cycle carries a man about 9 units of his own size
    const v = (w.fps / 4) * 9.2 * s;
    w.d += (w.toGate ? -v : v) * dt;
    w.phase += w.fps * dt;
  }
  // through the gate, or off the bottom edge: gone
  state.walkers = W.filter((w) => (w.toGate ? w.d > 0.5 : w.d < LEN));
  state.nextSpawn -= dt;
  if (state.nextSpawn <= 0 && state.walkers.length < 6) {
    const toGate = Math.random() < 0.5;
    const start = toGate ? LEN : 0;
    // not on top of someone just setting out
    if (!state.walkers.some((w) => w.toGate === toGate && Math.abs(w.d - start) < 26)) {
      state.walkers.push(makeWalker(state, toGate));
      state.nextSpawn = 4 + Math.random() * 5;
    } else state.nextSpawn = 1;
  }
}

// One figure: its shadow, then its frame, at `s` of board size, with the
// feet on (x, y) in scene units. D = overlay pixels per scene unit.
// a frame as a flat dark silhouette, for figures deep in the gate passage. Kept by the picture it darkens, never by
// the frame ASKED for: that is a running fraction, so every step through the gate made (and kept) a canvas of its own
const SHADE = new WeakMap();
const darkFrame = (src) => {
  let cv = SHADE.get(src);
  if (!cv) {
    cv = document.createElement("canvas"); cv.width = src.width; cv.height = src.height;
    const c = cv.getContext("2d");
    c.drawImage(src, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = "#1c161e"; c.fillRect(0, 0, cv.width, cv.height);
    SHADE.set(src, cv);
  }
  return cv;
};

function stamp(ctx, D, type, sheet, frame, x, y, s, face, alpha, shade = true, dark = 0) {
  const { cv, ax, ay } = rigFrame(type, sheet, frame);
  // rig pixels per overlay pixel, stepped so a walker's pixels don't crawl
  const k = Math.round(s * D / PX * 10) / 10;
  const w = Math.round(cv.width * k), h = Math.round(cv.height * k);
  const ox = Math.round(ax * PX * k), oy = Math.round(ay * PX * k);
  const px = Math.round(x * D), py = Math.round(y * D);
  ctx.globalAlpha = alpha;
  const sh = shadowSprite(), sw = Math.round(12 * s * D), shh = Math.round(4.6 * s * D);
  if (shade) ctx.drawImage(sh, px + Math.round(s * D) - (sw >> 1), py - (shh >> 1), sw, shh);
  const body = (img) => {
    if (face >= 0) ctx.drawImage(img, px - ox, py - oy, w, h);
    else { ctx.save(); ctx.translate(px, 0); ctx.scale(-1, 1); ctx.drawImage(img, -ox, py - oy, w, h); ctx.restore(); }
  };
  body(cv);
  if (dark > 0.02) { ctx.globalAlpha = alpha * Math.min(1, dark); body(darkFrame(cv)); }
}

// the box the crowd can reach, in scene units: cleared each frame
const BOX = [150, 10, 310, 265];

function render(state, canvas) {
  const ctx = canvas.getContext("2d");
  const D = (canvas.width / VW) * 2;
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
  ctx.clearRect(BOX[0] * D, BOX[1] * D, BOX[2] * D, BOX[3] * D);
  const t = state.t, list = [];
  renderLife(ctx, D, t);
  STAYERS.forEach(([type, x, y, face, what], i) => {
    const pose = what === "hay" ? pitch(t, i * 2.3, type) : idle(t, i * 3 + 1, type);
    // the talkers turn to each other; one looks off now and then
    list.push({ type, x, y, face: pose.glance && what !== "guard" ? -face : face, sheet: pose.sheet, frame: pose.frame, a: 1 });
  });
  for (const w of state.walkers) {
    const p = at(w.d, w.lane);
    const moving = !w.blocked && !(w.paused > 0);
    const pose = moving ? { sheet: "walk", frame: w.phase % 4, glance: false } : idle(t, w.seed, w.type);
    const face = (w.toGate ? 1 : -1) * (pose.glance ? -1 : 1);
    // in the passage: fading into (or out of) its dark, behind the jambs
    // (first the dark takes them, then they're gone)
    const inside = p.y < PSG.sill - 0.05, u = Math.min(1, w.d / SILL_D);
    const a = inside ? Math.max(0, Math.min(1, u * 3 - 0.1)) : 1, dark = inside ? Math.min(1, (1 - u) * 1.6) : 0;
    list.push({ type: w.type, x: p.x, y: p.y, face, sheet: pose.sheet, frame: pose.frame, a, inside, dark });
  }
  list.sort((a, b) => a.y - b.y);
  for (const f of list) {
    if (f.a <= 0.02) continue;
    if (f.inside) {
      // behind the gate's face: seen only through the opening under the portcullis
      ctx.save(); ctx.beginPath();
      ctx.rect(PSG.x0 * D, PSG.top * D, (PSG.x1 - PSG.x0) * D, (PSG.sill - PSG.top) * D);
      ctx.clip();
      stamp(ctx, D, f.type, f.sheet, f.frame, f.x, f.y, sAt(f.y), f.face, f.a, false, f.dark);
      ctx.restore();
    } else stamp(ctx, D, f.type, f.sheet, f.frame, f.x, f.y, sAt(f.y), f.face, f.a);
  }
  ctx.globalAlpha = 1;
}

// Start the crowd on `canvas`. `still`: stand them where they are, idling in
// place (prefers-reduced-motion) — drawn once, no loop. Returns a handle with
// stop(), redraw() (call redraw after the canvas is resized) and hold(on): a screen is laid over the title that
// hides it whole, so nobody moves and nothing is drawn until it is lifted.
export function startCrowd(canvas, { still = false } = {}) {
  const state = createCrowd();
  let alive = true, raf = 0, last = 0, ready = false, bake = 0, held = false;
  // the vista is painted at noon, so its people are too, whatever sun the last level left (data/sun.js)
  const paint = () => atNoon(() => render(state, canvas));
  const frame = (now) => {
    raf = 0;
    if (!alive || held || document.hidden) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    // about 30 fps is plenty for a slow stroll
    if (dt && dt < 0.03) { raf = requestAnimationFrame(frame); return; }
    last = now;
    step(state, dt);
    paint();
    raf = requestAnimationFrame(frame);
  };
  const go = () => {
    if (!alive || held || raf || !ready) return;
    paint();
    if (still || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };
  const onVis = () => { if (!document.hidden) go(); };
  document.addEventListener("visibilitychange", onVis);
  // bake the frames a handful at a time, so the menu never stutters
  let i = 0;
  const lb = LIFE ? [] : lifeBakes(), life = {};
  const warm = () => {
    if (!alive) return;
    if (i < NEEDED.length) for (const end = Math.min(NEEDED.length, i + 4); i < end; i++) atNoon(() => rigFrame(...NEEDED[i]));
    else if (lb.length) Object.assign(life, atNoon(lb.shift()));
    if (i < NEEDED.length || lb.length) bake = setTimeout(warm, 0);
    else { if (!LIFE) LIFE = life; ready = true; go(); }
  };
  warm();
  return {
    state,
    stop() { alive = false; cancelAnimationFrame(raf); clearTimeout(bake); document.removeEventListener("visibilitychange", onVis); },
    redraw() { if (ready && !held && (still || !raf)) paint(); },
    hold(on) { held = on; if (on) { cancelAnimationFrame(raf); raf = 0; } else go(); },
  };
}

// for the lab: where the road is, to check the figures stand on it
// For the app icon (icon-lab.html): the castle's flags, banners and torches,
// baked at whatever density paint.js is set to, and drawn frozen at time t.
export const castleLifeSprites = () => Object.assign({}, ...lifeBakes().map((f) => f()));
export const drawCastleLife = (ctx, D, t, life) => renderLife(ctx, D, t, life, { sentry: false, still: true });

export const crowdDebug = {
  at, sAt, LEN, step, render,
  bakeLife: () => { LIFE = LIFE || Object.assign({}, ...lifeBakes().map((f) => f())); },
};
