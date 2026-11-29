// The Iron WORK places' sculpting kit (builder O, art/briefs/overhaul-iron-rollout.md): the quarry pieces of
// concept/ovi5-places.js (round 5 / 6, approved) COPIED across (nothing in src/ imports concept/). Changes from the
// concept: no Scene (places-work.js places, sorts, shades and contacts the pieces), no workers, no wagon; the stones
// that read as FLOATING on quarry B (owner, round 5: "floating rocks") now each stand on the ground: the loose blocks
// lie in one row on their own feet (a stacked one sits ON the one below, never in the air), every block and spoil
// stone carries its own dark contact under it, and the spoil heap is a mound of earth the stones lie on.
// The derrick's winch (the concept painted it live, pixel by pixel) is baked into a sprite here.
// Pieces are sculpted under decor-kit's kitSun() (the level's sun, or its WEST twin: places-work.js mirrors the bake
// under an eastern sun). Art px about the anchor (feet; y up is negative).
import { Pix, mat, flat, toCanvas } from "../../pix/pix.js";
import { spriteSun } from "../../../data/sun.js";
import * as K from "../decor-kit.js";
import { M as CM } from "./crags-kit.js";

const { V, rng, hash, sprite } = K;
// grass tufts in the Iron autumn moor's colours (crags-kit.js M: olive turf, the odd straw or bracken blade), the same
// shape as decor-kit's tufts (behind at zb, breaking over the foot in front at zf)
export const tufts = (px, xl, xr, y, R, zb, zf, o = {}) => {
  const n = Math.max(2, Math.round((xr - xl) / (o.every ?? 4)));
  for (let k = 0; k < n; k++) {
    const x = xl + (xr - xl) * ((k + R()) / n), front = R() < (o.front ?? 0.55), yy = y + (front ? 0.6 + R() * 0.8 : -0.5 - R() * 1.2);
    const h = (o.h0 ?? 2) + R() * (o.h ?? 2.5), r = R(), m = r < 0.1 ? CM.brack : r < 0.24 ? CM.straw : r < 0.62 ? CM.turf : CM.turfD;
    px.part(); px.line(x, yy, x - 1 - R(), yy - h, m, front ? zf : zb); px.line(x + 1, yy, x + 1.5 + R() * 1.5, yy - h * 0.8, m, front ? zf : zb);
  }
};
export const F_FRONT = [0, 0.18, 0.98], F_EAST = [0.85, 0.05, 0.52], F_TOP = [-0.12, -0.55, 0.83];

// ---- scaled sculpting: every coordinate and radius times k, so a piece reads at the HALLS' scale ----
export class SP {
  constructor(p, k) { this.p = p; this.k = k; }
  part() { this.p.part(); return this; }
  poly(pts, m, z, o) { this.p.poly(pts.map(([x, y]) => [x * this.k, y * this.k]), m, z, o); return this; }
  rect(x, y, w, h, m, z, o) { this.p.rect(x * this.k, y * this.k, w * this.k, h * this.k, m, z, o); return this; }
  line(ax, ay, bx, by, m, z, o) { this.p.line(ax * this.k, ay * this.k, bx * this.k, by * this.k, m, z, o); return this; }
  capsule(ax, ay, ra, bx, by, rb, m, z, o) { const k = this.k; this.p.capsule(ax * k, ay * k, ra * k, bx * k, by * k, rb * k, m, z, o); return this; }
  ellipse(cx, cy, rx, ry, m, z, o) { const k = this.k; this.p.ellipse(cx * k, cy * k, rx * k, ry * k, m, z, o); return this; }
  dot(x, y, m, z, o) { this.p.dot(x * this.k, y * this.k, m, z, o); return this; }
  toneLine(ax, ay, bx, by, d) { const k = this.k; this.p.toneLine(ax * k, ay * k, bx * k, by * k, d); return this; }
  tone(x, y, d) { this.p.tone(x * this.k, y * this.k, d); return this; }
}
export const mkp = (k, w, h, build, oy = 4) => sprite(Math.ceil(w * k), Math.ceil(h * k), (px) => build(new SP(px, k)), oy * k);
// a baked sprite flipped about its anchor
export const flipSprite = (s) => {
  const c = document.createElement("canvas"); c.width = s.cv.width; c.height = s.cv.height;
  const x = c.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(s.cv, 0, 0);
  return { cv: c, ox: c.width - s.ox, oy: s.oy };
};
// a piece that always faces one way (the derrick's jib out WEST over the cut face): sculpted drawn the other way
// round under the MIRRORED true sun, then flipped, so it ends lit by the level's own sun and is never mirrored again
export const mkpWest = (k, w, h, build, oy = 4) => {
  const W = Math.ceil(w * k), H = Math.ceil(h * k), px = new Pix(W, H, W >> 1, H - oy * k);
  build(new SP(px, k));
  const img = px.resolve({ line: "tint", sun: spriteSun(true) || undefined, flip: true });
  return flipSprite({ cv: toCanvas(img), ox: img.ox, oy: img.oy });
};

// ---- Iron materials (the concept's, the ones the quarries use) ----
export const I = {
  can: mat("#d6ccb0", { contrast: 0.9 }), canD: mat("#b4a888", { contrast: 0.9 }), canB: mat("#a08c68", { contrast: 0.9 }),
  steelD: mat("#4c5262", { contrast: 1.1 }), brass: mat("#c09a44", { contrast: 1.1 }),
  ash: mat("#9496a0", { contrast: 1.2 }), ashD: mat("#6a6c78", { contrast: 1.2 }), ashL: mat("#b4b6c0", { contrast: 1.1 }),
  soil: mat("#6a5a44", { contrast: 0.9 }), soilD: mat("#56483a", { contrast: 0.9 }),
  shade: flat("#2c2630"),
};
// a contact shadow sculpted into the piece: a flat dark sliver under a stone's foot (z below the stone, never cast)
const foot = (px, x, y, w, z) => { px.part().ellipse(x, y + 0.4, w * 0.55, 0.9, I.shade, z - 0.05, { cast: 0, round: 0.4 }); };

// coursed stone on a face already drawn (the concept's `coursed`)
const coursed = (px, x0, y0, w, h, ch, seed, z, o = {}) => {
  const R = rng(seed);
  for (let y = y0 + ch, k = 0; y < y0 + h; y += ch, k++) {
    px.toneLine(x0, y, x0 + w - 1, y, -1); px.toneLine(x0 + 1, y - 1, x0 + w - 2, y - 1, 1);
    for (let x = x0 + 2 + (k % 2) * 3 + Math.floor(R() * 2); x < x0 + w - 1; x += 5 + Math.floor(R() * 3)) px.toneLine(x, y - ch + 1, x, y - 1, -1);
  }
  if (o.stain) for (let k = 0; k < w / 6; k++) { const x = x0 + R() * w, yy = y0 + R() * h * 0.4; px.toneLine(x, yy, x + (R() - 0.5), yy + 3 + R() * 6, -1); }
};

// a quarry's cut face: a vertical wall of dressed courses with drill holes, a lit lip, a return on the east, rubble at
// the foot. The rubble lies ON the ground line (each stone its own contact), none above it.
export const cutFace = (len = 60, hgt = 14, o = {}) => mkp(2.0, len + 24, hgt + 24, (px) => {
  const R = rng(o.seed ?? 81), st = o.m ?? V.gran2, x0 = -len / 2;
  px.part().poly([[len / 2, 0], [len / 2 + 7, -3], [len / 2 + 7, -hgt - 4], [len / 2, -hgt]], I.ashD, 1.5, { n: F_EAST });
  const jag = []; for (let x = 0; x <= len; x += 4) jag.push([x0 + x, -hgt + Math.round((R() - 0.5) * 4.5)]);
  px.part().poly([[x0, 0], ...jag, [x0 + len, 0]], st, 2, { n: F_FRONT });
  coursed(px, x0, -hgt, len, hgt, 6, o.seed ?? 81, 2, { stain: true });
  for (let k = 0; k < len / 3; k++) px.tone(x0 + R() * len, -R() * hgt, R() > 0.5 ? 1 : -1);
  for (let x = x0 + 5; x < x0 + len - 3; x += 7 + Math.floor(R() * 5)) { const y = -hgt * (0.3 + R() * 0.4); px.dot(x, y, V.hole, 2.5); px.dot(x, y + 1.2, V.hole, 2.5); px.toneLine(x + 1, y - 1, x + 1, y + 2, 1); }
  px.part().poly([...jag, ...jag.slice().reverse().map(([x, y]) => [x + 6, y - 4])], I.ash, 2.4, { n: F_TOP });
  tufts(px, x0 + 2, x0 + len + 4, -hgt - 3.5, R, 1, 4, { every: 3.5, front: 0.3 });
  for (let k = 0; k < len / 4; k++) {   // the rubble at the foot: every stone's bottom on the ground line, in front of the face
    const x = x0 + R() * (len + 6), ry = 1 + R() * 1.2, rx = 1.4 + R() * 2.2;
    px.part().ellipse(x, -ry + 0.4, rx, ry, R() > 0.5 ? I.ash : I.ashD, 3, { round: 0.85 }); foot(px, x, 0, rx * 2, 3);
  }
}, 4);

// loose dressed blocks: tidy = a stepped stack (each course ON the one below); untidy = one row on the ground, the odd
// one laid ON a neighbour. Every bottom block has its own contact shadow.
export const blocks = (n = 6, o = {}) => mkp(2.4, 50, 36, (px) => {
  const R = rng(o.seed ?? 51), st = o.m ?? I.ash;
  const bk = (x, y, w, h, z) => {
    px.part().rect(x - w / 2, y - h, w, h, st, z, { n: F_FRONT });
    px.part().poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 + 3, y - h - 2.5], [x - w / 2 + 3, y - h - 2.5]], I.ashL, z + 0.01, { n: F_TOP });
    px.part().poly([[x + w / 2, y - h], [x + w / 2 + 3, y - h - 2.5], [x + w / 2 + 3, y - 2.5], [x + w / 2, y]], I.ashD, z, { n: F_EAST });
    px.toneLine(x - w / 2 + 1, y - h / 2, x + w / 2 - 1, y - h / 2 + (R() - 0.5), -1);
    if (y === 0) foot(px, x + 1, 0, w + 3, z);
  };
  if (o.tidy !== false) { let k = 0; for (let r = 0; r < 3 && k < n; r++) for (let c = 0; c < 3 - r && k < n; c++, k++) bk(-10 + c * 11 + r * 5.5, -r * 7, 10, 7, 2 + r * 0.1); }
  else {
    // a row on the ground, left to right, each at its own size; every third laid on top of the one before it
    let x = -16, prev = null;
    for (let k = 0; k < n; k++) {
      const w = 6 + R() * 5, h = 4 + R() * 3;
      if (prev && k % 3 === 2) { bk(prev.x + (R() - 0.5) * 2, -prev.h, Math.min(w, prev.w - 1), Math.min(h, 4), 2.5 + k * 0.01); continue; }
      x += w / 2; bk(x, 0, w, h, 2 + k * 0.01); prev = { x, w, h }; x += w / 2 + 1 + R() * 2;
    }
  }
  tufts(px, -18, 18, 0.5, R, 1, 4.5, { every: 3, front: 0.7 });
}, 4);

// a spoil heap: a low mound of earth and chips, the stones lying ON it (their feet on its surface), never in the air
export const spoil = (r = 14, o = {}) => mkp(2.0, r * 3 + 12, r * 1.4 + 14, (px) => {
  const R = rng(o.seed ?? 71), mt = o.m ?? I.ashD, top = (x) => -Math.sqrt(Math.max(0, 1 - (x / (r * 1.2)) ** 2)) * r * 0.55;
  px.part().poly(Array.from({ length: 17 }, (_, i) => { const x = -r * 1.2 + (i / 16) * r * 2.4; return [x, top(x)]; }), I.soil, 1.6, { n: F_FRONT, round: 0.7 });
  for (let k = 0; k < r * 1.6; k++) {
    const x = (R() - 0.5) * r * 2.2, ry = 1.2 + R() * 1.6, y = top(x) * R() * 0.9;   // on the mound's face, its foot there
    px.part().ellipse(x, y - ry * 0.7, 1.6 + R() * 2.6, ry, R() > 0.5 ? I.ash : mt, 2 - y * 0.05, { round: 0.85 });
  }
  foot(px, 0, 0, r * 2.4, 1.6);
  tufts(px, -r * 1.1, r * 1.1, 0.5, R, 1, 5, { every: 4, front: 0.7 });
}, 3);

export const crates = (o = {}) => mkp(2.2, 40, 30, (px) => {
  const R = rng(o.seed ?? 9);
  const crate = (x, y, w, h, z) => { px.part().rect(x - w / 2, y - h, w, h, V.wood, z, { n: F_FRONT }); px.part().poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 - 1.5, y - h - 2.5], [x - w / 2 + 1.5, y - h - 2.5]], V.woodL, z + 0.01, { n: F_TOP }); px.toneLine(x - w / 2, y - h / 2, x + w / 2 - 1, y - h / 2, -1); if (!y) foot(px, x, 0, w + 2, z); };
  const barrel = (x, y, z) => { px.part().ellipse(x, y - 4, 3.6, 4.6, V.wood, z, { round: 0.9 }); px.part().ellipse(x, y - 8.2, 3.2, 1.2, V.woodL, z + 0.01); px.toneLine(x - 3, y - 5.5, x + 3, y - 5.5, -1); px.toneLine(x - 3, y - 2.5, x + 3, y - 2.5, -1); foot(px, x, 0.4, 7, z); };
  crate(-8, 0, 10, 8, 2); crate(4, 0, 9, 7, 2); barrel(14, 0, 2.2); crate(-6, -8, 8, 6, 2.5);
  tufts(px, -17, 17, 0.5, R, 1, 3.4, { every: 3 });
}, 3);

export const palisade = (len, o = {}) => mkp(1.9, len + 16, 44, (px) => {
  const R = rng(o.seed ?? 91), x0 = -len / 2, H = o.h ?? 26;
  for (let row = 0; row < 2; row++) for (let x = x0 + (row ? 1.6 : 0); x <= x0 + len; x += 3.2) {
    const hh = H * (row ? 1.12 : 1) * (0.92 + R() * 0.16), y0 = row ? -4 : 0, lean = (R() - 0.5) * 0.8;
    px.part().poly([[x - 1.6, y0], [x + 1.6, y0], [x + 1.6 + lean, -hh + 4], [x + lean, -hh - 0.5], [x - 1.6 + lean, -hh + 4]], row ? V.woodD : V.wood, 2 - row * 0.5 + (x % 2) * 0.01, { n: F_FRONT, round: 0.4 });
    if (!row) px.toneLine(x - 0.8, -1, x - 0.8 + lean, -hh + 4, 1);
  }
  px.part().line(x0, -H * 0.35, x0 + len, -H * 0.35, I.canD, 3); px.part().line(x0, -H * 0.7, x0 + len, -H * 0.7, I.canD, 3);
  tufts(px, x0 - 2, x0 + len + 4, 0.5, R, 1, 4, { every: 3, front: 0.6 });
}, 4);

// the quarry derrick (the concept's crane2raw, held still at one lift: t = 0.42 for B, 0.42 / 0.7 for C): one mast,
// braced at the foot, three guy ropes to pegs, a jib with a pulley, the rope to a hook and a dressed block. Drawn
// with the jib to the EAST, then flipped (mkpWest): the jib swings WEST over the cut face, as the concept's crane2.
export const crane = (t = 0.42, o = {}) => mkpWest(2.6, 100, 90, (px) => {
  const R = rng(61), lift = 0.5 - 0.5 * Math.cos(t * Math.PI * 2), by = -22 - (o.high ?? 20) * lift, jx = 34, jy = -50, top = -46;
  px.part().ellipse(0, -0.5, 14, 2.6, V.rubble, 1.6, { round: 0.8 });
  px.part().capsule(0, 0, 2.3, 0, top, 1.5, V.woodD, 2.2);
  px.part().line(-5, -3, 0, -14, V.wood, 2.4); px.part().line(5, -3, 0, -14, V.wood, 2.4);
  for (const y of [-12, -26, -38]) px.part().ellipse(0, y, 1.9, 1.3, V.woodL, 2.5, { round: 0.9 });
  for (const [gx, gy] of [[-24, 1], [26, 3], [-4, 6]]) { px.part().line(0, top + 2, gx, gy, I.canD, 2.5); px.part().capsule(gx, gy + 1, 1, gx, gy - 2, 0.9, V.woodD, 3); }
  px.part().capsule(-1, top + 2, 1.7, jx, jy, 1.2, V.wood, 3, { limb: false });
  px.part().line(5, top + 18, 24, jy + 4, V.woodL, 2.9); px.part().line(0, top - 1, jx - 1, jy - 1.5, I.canD, 3.1);
  px.part().ellipse(jx, jy + 1.2, 1.6, 1.6, I.steelD, 3.3, { round: 0.9 }); px.dot(jx, jy + 1.2, I.brass, 3.4);
  px.part().line(-10.5, -7, 0, top + 1, I.canB, 3.0); px.part().line(0, top + 1, jx, jy + 2.4, I.canB, 3.0);
  px.part().line(jx, jy + 2.4, jx, by - 3, I.canB, 3.2);
  px.part().rect(jx - 0.8, by - 3, 1.6, 1.6, I.steelD, 3.4); px.part().line(jx - 2, by - 1.4, jx + 2, by - 1.4, I.steelD, 3.4);
  px.part().rect(jx - 4.5, by - 1, 9, 6.5, I.ashL, 3.3, { n: F_FRONT }); px.part().rect(jx - 4.5, by - 1, 9, 2, I.ash, 3.35, { n: F_TOP }); px.toneLine(jx - 3.5, by + 3, jx + 3.5, by + 3, -1);
  for (const x of [jx - 4, jx + 4]) px.part().line(jx, by - 1.4, x, by - 0.5, I.canB, 3.3);
  tufts(px, -8, 8, 0.5, R, 1, 4, { every: 3 });
}, 4);

// the derrick's winch, standing still (the concept's hubKind.winch + staticWinch, painted once into a sprite): two
// posts, the rope drum, its handle at rest. Canvas px of the 2x board; the anchor is the posts' foot.
export const winch = () => {
  const W = 26, H = 34, ox = 13, oy = 30, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d"), P = (x, y, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const hx = ox, hy = oy - 28, fy = oy;
  c.fillStyle = "#46301e"; c.fillRect(hx - 9, hy - 3, 2, fy - hy + 3); c.fillRect(hx + 7, hy - 3, 2, fy - hy + 3);
  c.fillStyle = "#6a4a2e"; c.fillRect(hx - 9, hy - 3, 1, fy - hy + 3);
  for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) {
    const d = Math.hypot(i, j); if (d > 8) continue;
    P(hx + i, hy + j, d > 7 ? "#1c1820" : d < 1.5 ? "#e8e0c8" : d > 5 ? "#8a909c" : (i + j < 0 ? "#e4d4a0" : "#b8a070"));
  }
  for (let k = -5; k <= 5; k += 2) P(hx + k, hy + (k % 4 ? 5 : 4), "#b8a070");
  for (let k = 0; k <= 5; k++) P(hx + 1 + k, hy, "#46301e");   // the spoke at rest
  c.fillStyle = "#b8a070"; c.fillRect(hx - 5, hy + 3, 10, 1);
  for (let k = 0; k <= 5; k++) P(hx + k, hy + k * 0.8, "#241a26");   // the handle hanging at rest
  c.fillStyle = "#241a26"; c.fillRect(hx + 4, hy + 3, 3, 3); c.fillStyle = "#c8ccd4"; c.fillRect(hx + 5, hy + 4, 1, 1);
  for (let i = -10; i <= 10; i++) P(hx + i, fy - 1, (i & 1) ? "#3a2c24" : "#4a3a2c");   // the sill the posts stand in
  return { cv, ox, oy };
};

// ---- ground work, in canvas px of the 2x board (places-work.js scales the ground ctx by 0.5) ----
const px1 = (c, x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
export const EARTH = ["#6a5a44", "#7a6a50", "#8a7a5c", "#5a4a38"], MUD = ["#4a3a2a", "#5a4632", "#6a5640", "#3a2c20"];
export const mudPatch = (c, x0, y0, rx, ry, seed = 3) => {
  K.worn(c, x0, y0, rx, ry, MUD, seed, 0.55);
  const R = rng(seed + 5);
  for (let k = 0; k < rx / 3; k++) {
    const px_ = x0 + Math.round((R() - 0.5) * rx * 1.5), py = y0 + Math.round((R() - 0.5) * ry * 1.4), w = 4 + Math.floor(R() * 7);
    for (let i = 0; i < w; i++) { px1(c, px_ + i, py, i < 2 || i > w - 3 ? "#3a4654" : "#4e6070"); if (i > 1 && i < w - 2) px1(c, px_ + i, py + 1, "#3a4654"); }
    for (let i = 1; i < 3; i++) px1(c, px_ + i, py - 1, "#7a8a96");
  }
};
// the quarry's working floor: a shallow sunk pit, a lit lip SE, a NW crescent of shade, a bench, block scars, a puddle
export const pit = (c, x0, y0, rx, ry, seed = 5) => {
  const HX = (i, j) => hash(i * 7 + 3 + seed, j * 5 + 1);
  const rimY = (i) => -ry * Math.sqrt(Math.max(0, 1 - (i / rx) ** 2));
  for (let j = -ry - 3; j <= ry + 3; j++) for (let i = -rx - 3; i <= rx + 3; i++) {
    const wob = (hash(i >> 3, j >> 2) - 0.5) * 0.12, d = Math.hypot(i / rx, j / ry) + wob;
    if (d > 1.1) continue;
    if (d > 1) { if (HX(i, j) > 0.55 && (i + j) % 2 === 0) px1(c, x0 + i, y0 + j, HX(i, j) > 0.8 ? "#a4a4a8" : "#8a8a90"); continue; }
    const top = rimY(i) + (hash(i >> 2, 5) - 0.5) * 1.2, dj = j - top, rim = d > 0.93;
    let col;
    if (dj < 1 && j < 0) col = "#c8c8cc";
    else if (dj < 6 && j < 0) col = (i % (9 + (i >> 3 & 3)) === 0 || (i + 4) % 11 === 0) ? "#5a5a64" : "#8a8a92";
    else if (dj < 11 && i < 0 && j < 0) col = "#4a4a56";
    else col = HX(i, j) > 0.93 ? "#7a7a84" : HX(i, j) < 0.06 ? "#5e5e68" : "#6a6a74";
    if (rim && i > 0 && j > 0) col = "#d4d4d8";
    px1(c, x0 + i, y0 + j, col);
  }
  const jb = Math.round(0.1 * ry);
  for (let i = -rx; i <= rx; i++) { if (Math.hypot(i / rx, jb / ry) > 0.94 || jb < rimY(i) + 12) continue; px1(c, x0 + i, y0 + jb - 1, "#cacace"); px1(c, x0 + i, y0 + jb, "#4e4e58"); px1(c, x0 + i, y0 + jb + 1, "#4e4e58"); }
  for (const [bi, bj] of [[-0.5, 0.15], [0.05, 0.5], [0.5, -0.1]]) { const bx = Math.round(x0 + bi * rx - 5), by = Math.round(y0 + bj * ry - 2); c.fillStyle = "#5a5a64"; c.fillRect(bx, by, 10, 1); c.fillRect(bx, by + 4, 10, 1); c.fillRect(bx, by, 1, 5); c.fillRect(bx + 9, by, 1, 5); c.fillStyle = "#7a7a84"; c.fillRect(bx + 1, by + 1, 8, 3); }
  for (let k = 0; k < 7; k++) { const a = hash(k, 77), b = hash(k, 78); px1(c, x0 + Math.round(rx * (0.25 + a * 0.55)), y0 + Math.round(ry * (0.25 + b * 0.5)), k % 2 ? "#a4a4a8" : "#8a8a92"); }
  c.fillStyle = "#587486"; c.fillRect(x0 - Math.round(rx * 0.6), y0 + Math.round(ry * 0.45), 14, 4); c.fillStyle = "#7a96a8"; c.fillRect(x0 - Math.round(rx * 0.6) + 2, y0 + Math.round(ry * 0.45), 8, 1);
};
