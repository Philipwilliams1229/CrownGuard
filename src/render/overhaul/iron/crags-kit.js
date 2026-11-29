// The Iron overhaul's crags KIT (art/briefs/overhaul-build-ironford.md, builder C): the approved erratic painter,
// COPIED from concept/ovi5-crags.js (round 6's tops included; the concept is untouched, nothing in the game imports
// concept/). Changes from the concept: no Scene / grade() / warm() (the game's own daylight grades the board and
// the figures), every rock is sculpted under kitSun() (the level's sun, or its WEST twin under an eastern sun: crags.js
// then flips the baked group, so the shaded east shoulder lands on the right side), the shrub painter checks the road
// through ROAD.avoid, and the unused families (cliff wall, quarry crag) are left out. The rock rule: stacked loaves,
// a lit top, a mid south face, a shaded east shoulder, nothing pointing at the camera.
// Nothing here runs at module load except material tables (pix.js mat is a leaf).
import { Pix, mat, toCanvas } from "../../pix/pix.js";
import { DAY } from "../../../data/sun.js";
import { nearestOnPath } from "../../../engine/path.js";
import { PATH_HALF } from "../../../data/constants.js";

export const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const lerp = (a, b, t) => a + (b - a) * t;
const px1 = (ctx, x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
// the light the rocks are sculpted under: the west twin (crags.js mirrors the baked group under an eastern sun)
export const kitSun = () => (DAY.on ? [-Math.abs(DAY.L[0]), DAY.L[1], DAY.L[2]] : null);
// the shrub painter asks this before it lays a clump on art px (x, y): true = the road is there
export const ROAD = { avoid: true };

// one sprite: build(px) sculpts about the anchor (feet; y up is negative); returns a baked canvas
const sprite = (w, h, build, oy = 4) => {
  w = Math.ceil(w); h = Math.ceil(h);
  const px = new Pix(w, h, w >> 1, h - oy);
  build(px);
  const img = px.resolve({ line: "tint", sun: kitSun() }), cv = toCanvas(img);
  return { cv, ox: img.ox, oy: img.oy };
};

// ---- materials: Iron's late-autumn palette ------------------------------------------------------------
export const M = {
  tor: mat("#7e7a74", { contrast: 1.35 }), torD: mat("#615e5c", { contrast: 1.3 }),
  grit: mat("#86857e", { contrast: 1.3 }), gritD: mat("#64636a", { contrast: 1.25 }),
  slate: mat("#666a76", { contrast: 1.25 }), slateD: mat("#4e525e", { contrast: 1.2 }), cut: mat("#747884", { contrast: 1.05 }),
  pal: mat("#8c908c", { contrast: 0.9 }), palB: mat("#8a908a", { contrast: 0.85 }), palD: mat("#848a86", { contrast: 0.85 }),
  moss: mat("#6a7a36"), mossD: mat("#566428"),
  lichG: mat("#a8b090"), lichY: mat("#c4b048"), lichR: mat("#b0643a"),
  heath: mat("#7a4c7a"), heathL: mat("#a8689a"), heathD: mat("#5a3a5c"),
  brack: mat("#a85a2c"), brackL: mat("#c47a34"), brackD: mat("#7c4224"),
  turf: mat("#6b7a3a"), turfD: mat("#566228"), turfL: mat("#7e8c44"), straw: mat("#bca64e"), strawD: mat("#98843c"),
  rust: mat("#a0603c"), scree: mat("#8a8478", { contrast: 1.1 }), screeD: mat("#6e6a62", { contrast: 1.1 }),
};

// ---- ONE BLOCK (a loaf), by the rock rule --------------------------------------------------------------
// fam: "tor" (granite: rounded, few joints, speckle), "grit" (gritstone: straight beds with a lit lip), "cut" (quarry-dressed: square)
export const block = (px, xl, xr, y0, h, d, fam, mt, topM, z, R, o = {}) => {
  const w = xr - xl, tor = fam === "tor" || fam === "slate", cut = fam === "cut";
  const b = Math.max(1, Math.min(tor ? 26 : cut ? 1.5 : 8, w * (tor ? 0.42 : cut ? 0.05 : 0.2), h * (tor ? 0.62 : 0.5)));
  const yt = y0 - h, back = yt - d, ins = tor ? w * 0.1 : w * 0.04;
  const top = [[xl + b * 0.6, yt + 0.5], [xr - b * 0.6, yt + 0.5], [xr - ins - b * 0.3, back + b * 0.6], [xr - ins - b * 1.2, back], [xl + ins + b * 1.2, back], [xl + ins + b * 0.3, back + b * 0.6]];
  // round 6 (owner: "the tops of the rocks are still whacky. Make them look more like the base"): the top is the SAME stone as
  // its face, lit by the face's own normals (the same bulge, so it darkens east as the face does) one ramp step up (TOP_UP),
  // then cut into the face's solid planes below (no separate shading of its own, no lid line, no patch)
  const TOP_UP = 1;
  px.part().poly(top, topM, z, cut ? { round: 0.2, ny: -0.6 } : { round: tor ? 0.8 : 0.5, ny: tor ? -0.05 : 0.24, bias: TOP_UP });
  const topPid = px._pid;
  // the south face: rounded shoulders drawn as arcs, the sides lightly ragged, the top a touch narrower than the foot (a bun, not a box)
  const sf = [], rb = cut ? b : tor ? Math.min(b * 0.4, 5) : b, rbb = cut ? b * 0.7 : Math.min(b * 0.45, h * 0.3), tp = tor ? Math.min(w * 0.04, 3) : 0, jg = () => (cut ? 0 : (R() - 0.5) * (tor ? 3 : 1.2));
  const ledgeY = tor && h > 14 && w > 16 ? yt + h * (0.5 + R() * 0.12) : null, NOTCH = 2 + Math.floor(R() * 2);
  const arc = (cx, cy, r, a0, a1, k) => { const n = cut ? 1 : 4; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); sf.push([cx + Math.cos(a) * r * (k ?? 1) + jg() * 0.4, cy + Math.sin(a) * r + jg() * 0.4]); } };
  arc(xl + tp + rb, yt + rb, rb, Math.PI, 1.5 * Math.PI);
  arc(xr - tp - rb, yt + rb, rb, 1.5 * Math.PI, 2 * Math.PI);
  if (!cut) for (let y = yt + rb + 4; y < y0 - rbb - 3; y += 4) sf.push([xr - tp * (1 - (y - yt) / h) + jg() - (ledgeY !== null && y < ledgeY ? NOTCH : 0), y]);
  arc(xr - rbb, y0 - rbb, rbb, 0, 0.5 * Math.PI);
  arc(xl + rbb, y0 - rbb, rbb, 0.5 * Math.PI, Math.PI);
  if (!cut) for (let y = y0 - rbb - 3; y > yt + rb + 4; y -= 4) sf.push([xl + tp * (1 - (y - yt) / h) + jg(), y]);
  px.part().poly(sf, mt, z + 0.02, { round: tor ? 0.95 : cut ? 0.28 : 0.6, ny: tor ? -0.05 : 0.24 });
  // the top's planes, lined up with the face's below: the face's lit plane runs up over the brow and a small wedge of it sits one
  // step above (the brightest stone on the loaf, never a strip along the edge); the east shoulder turns up over the top's east end
  if (!cut) {
    const X0 = Math.round(xl), W = Math.max(1, Math.round(xr) - X0), Yb = Math.floor(back), Yt = Math.round(yt), dd = Math.max(1, Yt - Yb), jw = (hash(X0, Yt) - 0.5) * 0.06;   // no R(): the faces keep their dice
    for (let y = Yb; y < Yt; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = (y - Yb) / dd;   // v: 0 at the back, 1 at the brow
      const eW = W >= 20 && dd >= 3 ? (v > 0.45 ? 0.4 + jw : 0.28 + jw) : -1;   // the wedge, a dog-leg narrowing to the back
      if (u < eW && x >= 2) px.tone(X0 + x, y, 1);
      if (u >= 0.8) px.tone(X0 + x, y, -1);
    }
    // where the top tucks under the loaf behind it, that loaf's shadow: 2 px along the seam (-2 over -1) (none where the top meets the sky)
    const { w: PW, m: PM, pid: PP } = px, seam = [];
    for (let j = 1; j < px.h; j++) for (let i = 0; i < PW; i++) { const k = j * PW + i, q = k - PW; if (PP[k] === topPid && PM[k] >= 0 && PM[q] >= 0 && PP[q] !== topPid) seam.push(k); }
    for (const k of seam) { px.bias[k] -= 2; if (k + PW < PW * px.h && PP[k + PW] === topPid) px.bias[k + PW] -= 1; }   // -2 then -1, the ledge's own falloff
  } else px.toneLine(xl + b, yt, xr - b - 1, yt, 1);
  // THE FACE, in solid planes (nothing under 2 px, no 1-px checkers): lit ~30%, mid ~40%, shade ~25%, a small core, the east shoulder, a ledge, then a little clustered weathering
  if (!cut && w > 14 && h > 7) {
    const X0 = Math.round(xl), W = Math.round(xr) - X0, Y0 = Math.round(yt), H = Math.round(y0) - Y0, B = new Float32Array(W * H), big = w >= 20;
    const at = (x, y) => B[y * W + x], set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) B[y * W + x] = v; };
    const jl = (R() - 0.5) * 0.06, sy = 0.45 + R() * 0.15, ck = (x, y) => (((x >> 1) + (y >> 1)) & 1) === 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / H;
      const eL = v < 0.45 ? 0.42 + jl : v < 0.78 ? 0.28 + jl : -1;   // the lit plane's east edge: a dog-leg, not full height
      if (eL > 0) { if (u < eL) set(x, y, 1); else if (u < eL + 2 / W && ck(x, y)) set(x, y, 1); }
      if (x < 2 && v < 0.6) set(x, y, 1);   // the west rim, 2 px
      if (big) {
        const su = v < sy + 0.25 ? 0.56 : 0.44;   // the shade plane, a dog-leg too, bounded east so a mid strip is left before the shoulder
        if (v >= sy && u >= su && u < 0.7) set(x, y, -1); else if (v >= sy && u >= su - 2 / W && u < su && ck(x, y)) set(x, y, -1);
        if (u >= 0.8 && y >= 3) set(x, y, -1); else if (u >= 0.8 - 2 / W && u < 0.8 && y >= 3 && ck(x, y)) set(x, y, -1);   // the east shoulder
        if (u >= 0.82 && v >= 0.75) set(x, y, -1.4);   // the core (CORE dial)
      } else if (u >= 0.76 && y >= 3) set(x, y, -1);
    }
    // the ledge: a 2-px lit lip over a shadow wedge on the east half, tapering west
    const ledges = h > 26 ? 2 : h > 14 ? 1 : 0;
    for (let n = 0; n < ledges; n++) {
      const ly = Math.round(ledgeY !== null && n === 0 ? ledgeY - Y0 : H * (0.3 + R() * 0.15)), span = Math.round(W * (0.45 + R() * 0.2)), LEDGE = 3;
      for (let x = W - span; x < W - 1; x++) {
        const t = (x - (W - span)) / span, dep = Math.max(1, Math.round(LEDGE * t));
        set(x, ly, 1); set(x, ly + 1, 1);
        for (let k = 0; k < dep; k++) set(x, ly + 2 + k, -1);
      }
    }
    // at most one crack, only on a wide loaf: a 2-px V at the top, 1 px below, one kink
    if (w > 34 && R() > 0.4) { let cx = Math.round(W * 0.28), len = Math.round(H * 0.4); for (let k = 0; k < len; k++) { const yy = 2 + k; if (k === Math.floor(len / 2)) cx += R() > 0.5 ? 1 : -1; if (k < 2) { set(cx, yy, -1); set(cx + 1, yy, -1); } else set(cx, yy, -1); } }
    // clustered weathering, in the mid plane only: 2-3 px pits with a 2-px lip below, one 2-px streak
    const PITS = 0;
    for (let k = 0; k < PITS; k++) { const px0 = 4 + Math.floor(R() * Math.max(1, W * 0.5)), py0 = 3 + Math.floor(R() * Math.max(1, H * 0.5)), pw = 2 + Math.floor(R() * 2); if (at(Math.min(W - 1, px0), py0) !== 0 || at(Math.min(W - 1, px0 + pw), py0 + 3) !== 0) continue; for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < pw; xx++) set(px0 + xx, py0 + yy, -1); for (let xx = 0; xx < pw; xx++) { set(px0 + xx, py0 + 2, 1); set(px0 + xx, py0 + 3, 1); } }
    if (w > 24 && h > 12) { const sx = Math.round(W * (0.4 + R() * 0.2)), sy0 = 3, ln = 6 + Math.floor(R() * 5); for (let k = 0; k < ln; k++) { if (at(sx, sy0 + k) <= 0) { set(sx, sy0 + k, -1); if (k < ln * 0.6) set(sx + 1, sy0 + k, -1); } } }
    // round 6: a 2-px contact shadow along the foot, so a loaf sitting on a lit top below it stays its own loaf (the old top patch did that)
    for (let y = Math.max(0, H - 2); y < H; y++) for (let x = 0; x < W; x++) B[y * W + x] = Math.min(B[y * W + x], 0) - 1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = Math.max(-2, Math.min(1, B[y * W + x])); if (v) px.tone(X0 + x, Y0 + y, v); }
    if (o.moss !== false) for (let k = 0; k < (w > 30 ? 2 : 1); k++) px.ellipse(xl + w * (0.15 + R() * 0.45), yt + 2 + R() * h * 0.35, 1.6, 1, [M.lichG, M.lichY][k % 2], z + 0.2, { wrap: true });
  }
  if (cut) {
    // dressed courses: a joint every ch rows, staggered, and the feather-and-wedge drill pits down the face
    const ch = o.ch ?? 6;
    for (let y = yt + ch; y < y0 - 1; y += ch) {
      px.toneLine(xl + 1, y, xr - 1, y, -1); px.toneLine(xl + 2, y - 1, xr - 3, y - 1, 1);
      const off = (((y - yt) / ch) | 0) % 2 ? 0 : 5;
      for (let x = xl + off + 3 + Math.floor(R() * 3); x < xr - 2; x += 9 + Math.floor(R() * 5)) px.toneLine(x, y - ch + 1, x, y - 1, -1);
    }
    if (o.drill) for (let x = xl + 3 + R() * 3; x < xr - 3; x += 4.5) { const yy = yt + 2; px.dot(x, yy, M.slateD, z + 0.2, { noLine: true }); px.dot(x, yy + 1, M.slateD, z + 0.2, { noLine: true }); px.dot(x + 1, yy, M.cut, z + 0.2, { noLine: true }); }
  } else if (!tor) {
    // gritstone beds as ledges (a 2-px lit lip over a 2-px shadow), never 1-px lines
    for (let y = yt + 5 + Math.floor(R() * 3); y < y0 - 5; y += 7 + Math.floor(R() * 4)) { const xa = xl + 2 + R() * 3, xb = xr - 2 - R() * 3; px.toneLine(xa, y, xb, y, 1); px.toneLine(xa, y + 1, xb, y + 1, 1); px.toneLine(xa + 2, y + 2, xb, y + 2, -1); px.toneLine(xa + 2, y + 3, xb, y + 3, -1); }
  }
  if (o.moss !== false && w > 11) {
    for (let k = 0; k < (w > 24 ? 1 : 0); k++) { const mx = xl + w * (0.2 + R() * 0.6), my = back + d * (0.2 + R() * 0.4), mrx = 1.5 + R() * w * 0.12, mry = 1 + R() * 1.5, mm = R() > 0.4 ? M.moss : M.mossD; if (!tor) px.ellipse(mx, my, mrx, mry, mm, z + 0.1, { wrap: true, round: 0.5 }); }
    const L = o.lich ?? [M.lichG, M.lichY, M.lichG, M.lichR, M.lichG];
    for (let k = 0; k < (w > 30 ? 1 : 0); k++) { const lx = xl + w * (0.08 + R() * 0.6), ly = R() > 0.5 && !tor ? back + d * R() : yt + 1 + R() * h * 0.35; px.ellipse(lx, ly, 1 + R() * 1.6, 0.6 + R() * 0.8, L[k % L.length], z + 0.12, { wrap: true }); }
  }
  return { yt, back };
};
// the foot of a rock: turf skirt over the lower edge, pebbles, a rust-stained streak or two
const foot = (px, s, R, m1, m2, o = {}) => {
  const heath = o.heath ?? 0;
  for (let k = 0; k < s / 3.2; k++) { const x = (R() - 0.5) * s * 1.05; px.part().ellipse(x, -0.5 + R(), 2 + R() * 2.5, 1.2 + R() * 0.8, R() > 0.5 ? M.turf : M.turfD, 9, { round: 0.6 }); }
  for (let k = 0; k < s / 5; k++) { const x = (R() - 0.5) * s * 1.05; px.part().line(x, 0, x + (R() - 0.5) * 2, -2 - R() * 3, R() > 0.5 ? M.straw : M.turfL, 9.5); }
  for (let k = 0; k < heath; k++) { const x = (R() - 0.5) * s * 1.1; px.part().ellipse(x, -1.2, 2 + R() * 2.4, 1.3 + R() * 0.8, R() > 0.5 ? M.heath : M.heathD, 9.2, { round: 0.7 }); if (R() > 0.4) px.dot(x + (R() - 0.5) * 3, -2.5, M.heathL, 9.4); }
  for (let k = 0; k < (o.pebbles ?? Math.min(5, 1 + s / 16)); k++) { const x = (R() > 0.5 ? 1 : -1) * (s * 0.42 + 2 + R() * 9), ps = 1 + R() * 1.5; px.part().ellipse(x, -ps * 0.5, ps, ps * 0.7, R() > 0.5 ? m1 : m2, 8, { round: 0.9 }); }
};

// ---- a rock mass of width s: one main loaf, a side block in front, a taller mass behind --------------------
// o.fam, o.tall, o.heath (heather clumps on the skirt), o.cap (heather and bracken on the top), o.cut (quarried east half)
export const CACHE = new Map();
export const rockMass = (s, fam = "tor", seed = 1, o = {}) => {
  const key = `${s}|${fam}|${seed}|${JSON.stringify(o)}`;   // (the cache is dropped on every new sun: crags.js onDay)
  if (CACHE.has(key)) return CACHE.get(key);
  const R = rng(seed), tor = fam === "tor", seed0 = seed;
  const m1 = o.pale ? M.pal : fam === "tor" ? M.tor : fam === "slate" ? M.slate : M.grit, m2 = o.pale ? M.palD : fam === "tor" ? M.torD : fam === "slate" ? M.slateD : M.gritD, topM = fam === "slate" ? M.cut : m1;
  const spr = sprite(s * 1.35 + 30, s * 1.1 + 44, (px) => {
    const H = (tor ? 0.34 : 0.26) * (o.tall ?? 1), Dp = tor ? 0.22 : 0.25, blocks = [];
    const J = () => 0.7 + R() * 0.6;
    if (o.single) { const a = s * 0.62, c0 = -s * 0.5; blocks.push([c0, c0 + a, 0, s * 0.2 * J(), s * 0.2, 3]); blocks.push([c0 + s * 0.3, c0 + s * 0.3 + s * 0.7, -s * 0.05, s * 0.3 * J(), s * 0.22, 3.2]); if (s > 30) blocks.push([c0 + s * 0.15, c0 + s * 0.15 + s * 0.4, 2, s * 0.1 * J(), s * 0.12, 3.5]); }
    else if (tor && s >= 26) {
      // a woolpack ridge: loaves of unequal height side by side (the tallest set back), one more loaf riding the tallest, never a pyramid
      const bd = s * 0.2, big = s >= 60, jx = () => (R() - 0.5) * s * 0.05;
      blocks.push([-s * 0.58 + jx(), s * 0.08 + jx(), 0, s * 0.17 * J(), bd, 3]);
      const bxl = -s * 0.28 + jx(), bxr = s * 0.4 + jx(), bh = s * (big ? 0.24 : 0.21) * J(), by0 = -bd * 0.7;
      blocks.push([bxl, bxr, by0, bh, bd * 0.9, 2.5]);
      blocks.push([s * 0.2 + jx(), s * 0.6 + jx(), 2, s * 0.11 * J(), bd * 0.6, 3.5]);
      if (s >= 60) blocks.push([bxl + s * 0.1, bxl + s * 0.1 + s * 0.34, by0 - bh - bd * 0.1, s * 0.1 * J(), bd * 0.7, 4]);
      if (s >= 100) blocks.push([-s * 0.5, -s * 0.1, -bd * 1.5, s * 0.22 * J(), bd * 0.8, 2]);
      if (s >= 150) blocks.push([s * 0.3, s * 0.7, -bd * 0.4, s * 0.15 * J(), bd * 0.7, 2.8]);
    } else if (s < 20) blocks.push([-s / 2, s / 2, 0, Math.max(2, s * H * 1.1 * J()), Math.max(2, s * Dp), 3]);
    else {
      const mx = -s * 0.08 + (R() - 0.5) * s * 0.08, mw = s * 0.72, h = s * H * J(), d = s * Dp * J();
      blocks.push([mx - mw / 2, mx + mw / 2, 0, h, d, 3]);
      blocks.push([mx + mw * 0.3, mx + mw * 0.3 + s * 0.42, 2, h * 0.6 * J(), d * 0.7, 3.5]);
      if (s >= 34) { const bw = s * 0.5, bx = mx - mw * 0.12 + (R() - 0.5) * s * 0.1; blocks.push([bx - bw / 2, bx + bw / 2, -d * 0.75, h * 1.25 * J(), d * 0.8, 2]); }
      if (s >= 60) {
        blocks.push([mx - mw / 2 - s * 0.12, mx - mw / 2 + s * 0.2, 3, h * 0.45, d * 0.6, 3.6]);
        blocks.push([mx + mw * 0.02, mx + mw * 0.02 + s * 0.3, -h - d * 0.45, h * 0.5 * J(), d * 0.55, 3.2]);
      }
    }
    blocks.sort((a, b) => a[5] - b[5]);
    const tops = [];
    blocks.forEach(([xl, xr, y0, h, d, z], i) => { const r = block(px, xl, xr, y0, h, d, fam, o.pale ? (seed0 % 2 ? M.palD : M.palB) : tor ? (i % 3 === 1 ? m2 : m1) : m2, o.pale ? (seed0 % 2 ? M.palD : M.palB) : tor ? (i % 3 === 1 ? m2 : m1) : topM, z + i * 0.01, R, o); tops.push([(xl + xr) / 2, r.back + d * 0.5, xr - xl]); });
    // the cap: heather and bracken on the top planes, moorland growing on the rock
    if (o.cap) for (const [cx, cy, w] of tops) {
      for (let k = 0; k < w / 7; k++) { const x = cx + (R() - 0.5) * w * 0.7, y = cy + (R() - 0.5) * 3; px.part().ellipse(x, y, 2 + R() * 2.4, 1.2 + R() * 0.8, R() > 0.5 ? M.heath : M.heathD, 9, { round: 0.7 }); if (R() > 0.4) px.dot(x + (R() - 0.5) * 3, y - 1.5, M.heathL, 9.3); }
      for (let k = 0; k < w / 10; k++) { const x = cx + (R() - 0.5) * w * 0.8, y = cy + 1; px.part().line(x, y, x + (R() - 0.5) * 4, y - 3 - R() * 3, R() > 0.5 ? M.brack : M.brackL, 9.5); }
    }
    if (o.skirt !== false) foot(px, s, R, m1, m2, { heath: o.heath ?? 0, pebbles: o.pebbles });
  }, 6);
  spr.contact = s * 0.5;
  CACHE.set(key, spr);
  return spr;
};


// a drift of moorland dabs: heather, bracken, straw grass, thinning at the rim
const warm = (hex) => hex;   // (the concept warmed ground colours for the hour; the game's daygrade does that now)
const DRIFT = {
  heather: ["#6e4470", "#7a4c7a", "#8e5a8c", "#a8689a", "#5a3a5c"],
  bracken: ["#8c4a26", "#a85a2c", "#c47a34", "#7c4224", "#b86a30"],
  straw: ["#a89440", "#bca64e", "#cdb85e", "#8e7c36", "#b0a050"],
  crimson: ["#8a2438", "#a83040", "#b84850", "#6a1c34", "#c05a4a"],
  olive: ["#566228", "#6b7a3a", "#7a8640", "#485424", "#8a9448"],
  turf: ["#566228", "#6b7a3a", "#7e8c44", "#485424", "#62703a"],
};
export const drift = (ctx, cx, cy, rx, ry, kind, seed, k = 1, k2 = null) => {
  const cols = DRIFT[kind].map(warm), cols2 = k2 ? DRIFT[k2].map(warm) : null, cell = new Map();
  const onRoad = (x, y) => { const k = (x >> 2) * 4096 + (y >> 2); let v = cell.get(k); if (v === undefined) cell.set(k, (v = nearestOnPath((x | 0) / 2, (y | 0) / 2).d < PATH_HALF + 3)); return v; };
  for (let j = -ry - 2; j <= ry + 2; j++) for (let i = -rx - 2; i <= rx + 2; i++) {
    const d = Math.hypot(i / rx, j / ry), n = hash(i + seed * 97, j - seed * 13), n2 = hash((i >> 2) + seed, (j >> 1) - seed);
    const v = d + (n2 - 0.5) * 0.5;
    if (v > 1 || n > k * (1.1 - v * 0.9)) continue;
    if (ROAD.avoid && onRoad(cx + i, cy + j)) continue;
    const c = cols2 && n2 > 0.62 ? cols2 : cols;
    px1(ctx, cx + i, cy + j, c[(n * 10 | 0) % 5]);
    if (hash(i, j + seed) > 0.8) px1(ctx, cx + i, cy + j - 1, c[(n * 7 | 0) % 5]);
  }
};
// the shrub carpet: solid low clumps, each with a dark base row, a crimson body and a lit top, olive clumps between

const vn = (x, y, sd) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sm = (t) => t * t * (3 - 2 * t), a = hash(xi + sd, yi), b = hash(xi + 1 + sd, yi), c = hash(xi + sd, yi + 1), d = hash(xi + 1 + sd, yi + 1); return lerp(lerp(a, b, sm(fx)), lerp(c, d, sm(fx)), sm(fy)); };
// irregular drifts of crimson clumps (the trees panel's crimson), a ragged edge, gaps where the olive turf shows; `feet` gather more clumps round rock feet
export const shrubDrift = (ctx, cx, cy, rx, ry, seed, n, feet = []) => {
  // wine and rust ramps (muted, few lit pixels), warm at half strength, olive on a third of the clumps, varied sizes with twins and notched tops, turf showing between
  const cl = [], R = rng(seed), CR = ["#2e1c22", "#54242e", "#6e2a34", "#8a3a3c"], RU = ["#3a241c", "#553222", "#6e4226", "#86542c"], OL = ["#3e4824", "#58642f", "#6a7438"];
  const warmH = warm;
  for (let y = cy - ry - 8; y <= cy + ry + 8; y += 4) for (let x = cx - rx - 10; x <= cx + rx + 10; x += 6) {
    const qx = x + (R() - 0.5) * 6, qy = y + (R() - 0.5) * 3, e = ((qx - cx) / rx) ** 2 + ((qy - cy) / ry) ** 2, nz = vn(qx / 15, qy / 9, seed);
    let k = nz - e * 0.8 + 0.1;
    for (const [fx, fy, fr] of feet) k += Math.max(0, 1 - Math.hypot((qx - fx) / fr, (qy - fy) / (fr * 0.35))) * 0.6;
    if (k < 0.3 + R() * 0.12) continue;
    if (ROAD.avoid && nearestOnPath(qx / 2, qy / 2).d < PATH_HALF + 5) continue;
    const w = 5 + Math.floor(R() * 14), h = 3 + Math.floor(R() * 4), olive = R() < 0.35, rust = !olive && R() < 0.2;
    cl.push([qx, qy, w, h, olive, rust]);
    if (R() < 0.25) cl.push([qx + 4 + R() * 2, qy + 1, Math.max(4, Math.round(w * 0.6)), Math.max(3, h - 1), olive, rust]);
  }
  cl.sort((p, q) => p[1] - q[1]);
  for (const [x, y, w, h, olive, rust] of cl) {
    const nb = new Set([Math.floor(hash(x | 0, y | 0) * w), Math.floor(hash(y | 0, x | 0) * w), Math.floor(hash(w, x | 0) * w)]), fl = Math.floor(hash(x | 0, w) * w);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1, v = (j + 0.5) / h * 2 - 1, e = (u * u * 0.9 + v * v * 1.1) + (hash(i + x | 0, j + y | 0) - 0.5) * 0.4;
      if (e > 1) continue;
      if (j === 0 && nb.has(i) && w > 6) continue;   // notches out of the top row
      let t = j < 2 && hash(i, j + x | 0) > 0.8 ? 3 : j >= h - 1 && hash(i, j + 5) > 0.4 ? 0 : (hash(i * 3, j + y | 0) > 0.3 ? 2 : 1);
      let col = olive ? OL[Math.min(2, t > 2 ? 2 : t > 0 ? 1 : 0)] : (rust ? RU : CR)[t];
      if (!olive && j === 1 && i === fl) col = "#6a7438";   // an olive fleck in the clump
      px1(ctx, Math.round(x - w / 2 + i), Math.round(y - h + j), warmH(col));
    }
  }
};

// one dressed block, for the kerb of the paved road and spare stones on the verge (concept/ovi5-crags.js `dressed`)
export const dressed = (w, seed) => {
  const key = `dress|${w}|${seed}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const R = rng(seed), spr = sprite(w + 10, 20, (px) => { block(px, -w / 2, w / 2, 0, 4 + (w > 12 ? 1 : 0), 3, "cut", M.cut, M.cut, 3, R, { moss: false, ch: 9 }); }, 4);
  CACHE.set(key, spr);
  return spr;
};
