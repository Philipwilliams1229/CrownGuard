// ============ THE HERO RIG (concept; art/briefs/hero-rig.md) ============
// Animates the new-style heroes (art/HERO-DIRECTION.md: letter grids, one navy line, flat tones) on the GAME'S OWN
// skeleton. Nothing here invents a limb solver: poses, the walk, keyed attacks and the elbow / knee folds all come
// from src/render/pix/rig.js (read-only). This file only DRAWS a solved skeleton into a letter grid:
//   - hand-pixelled STAMPS (head, torso, feet, hands) pinned to the skeleton's points and moved by whole pixels;
//   - limbs as TUBES through shoulder-elbow-hand / hip-knee-ankle, the rig laying the 1-px navy line round each part
//     and the flat tones inside it (light on the upper left, dark on the lower right, as the idles are drawn);
//   - a weapon as tubes / lines placed from the fist and the forearm, redrawn every frame (never a turned bitmap).
// and CHECKS every frame (knees forward, elbows back, bones their length).
//
// Coordinates: the rig's own (x forward = screen right, y DOWN, the ground at y 0, so up is negative), in art px.
// A hero file makes a Sheet per frame, draws parts at depths `z` (higher = nearer the viewer), and `rows()` gives
// the letter grid. See concept/hero-rig-wren.js for the worked example.
import * as R from "../src/render/pix/rig.js";
export { R };
export const LINE = "a";
const EMPTY = ".";

// a material: three legend letters, dark / body / light ("nNb")
const tones = (m) => (typeof m === "string" ? { d: m[0], b: m[1], l: m[2] ?? m[1] } : m);

export class Sheet {
  // w x h letters; `ox` = the grid column of rig x 0 (the feet's centre); the ground is the bottom edge of the last row
  constructor(w, h, ox) { this.w = w; this.h = h; this.ox = ox; this.parts = []; }
  gx(x) { return this.ox + x; }
  gy(y) { return this.h - 0.5 + y; }
  _part(z) { const p = { z, n: this.parts.length, cells: new Map(), soft: new Map(), body: null, fill: null, root: null, weld: 0 }; this.parts.push(p); return p; }
  // ONE GARMENT, NO LINE (owner: "its one shirt but there is a hard black line ... it should be green all through").
  // Give parts of the same garment the same `body` name ("tunic", "plate", "habit"): where a tube / poly lies over
  // fill of the same body, its navy rim is dropped (a dark tone on its lower-right edge keeps it readable) within
  // `weld` px of its root (its first point; weld: true = everywhere). A stamp joins a body with { body, fill: "fFv" }
  // (the letters that ARE that garment). Different garments, skin, leather and weapons keep their line.
  _join(p, o, root) { if (o.body) { p.body = o.body; p.weld = o.weld === true ? 1e9 : o.weld ?? 6; p.root = root; p.fill = o.fill ? new Set(o.fill) : null; } return p; }
  _set(p, i, j, ch) { if (i >= 0 && j >= 0 && i < this.w && j < this.h) p.cells.set(j * this.w + i, ch); }

  // a mask (Set of "i,j" as j*w+i) -> a part: the line round its rim, tones inside
  _finish(mask, mat, z, o = {}) {
    const p = this._part(z), w = this.w, T = tones(mat), has = (i, j) => i >= 0 && j >= 0 && i < w && mask.has(j * w + i);
    const rim = (i, j) => has(i, j) && !(has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1));
    for (const k of mask) {
      const i = k % w, j = (k - i) / w;
      if (rim(i, j)) {
        if (!o.noLine) this._set(p, i, j, LINE); else this._set(p, i, j, T.b);
        // where this part is WELDED to the same garment under it, its line gives way to this tone (dark on its lower right)
        if (i >= 0 && j >= 0 && i < w && j < this.h) p.soft.set(k, !has(i + 1, j) || !has(i, j + 1) ? T.d : T.b);
        continue;
      }
      const lit = o.lit ? o.lit(i, j) : true;
      let ch = T.b;
      if (rim(i + 1, j) || rim(i, j + 1)) ch = T.d;
      else if ((rim(i - 1, j) || rim(i, j - 1)) && lit) ch = T.l;
      if (o.tone) ch = o.tone(i, j, ch, T) || ch;
      this._set(p, i, j, ch);
    }
    return p;
  }

  // a limb: a thick line through `pts` (rig coords), radius `r` (a number, or one per point). Joints are snapped to
  // whole pixels so a limb's width never shimmers. o.lit(u): is the light patch on at u (0 root .. 1 tip)?
  tube(pts, r, mat, z, o = {}) {
    const P = pts.map(([x, y]) => [Math.round(this.gx(x)), Math.round(this.gy(y) - 0.0001)]);
    const rr = Array.isArray(r) ? r : P.map(() => r), mask = new Set(), ua = new Map();
    const n = P.length - 1;
    for (let s = 0; s < n; s++) {
      const [ax, ay] = P[s], [bx, by] = P[s + 1], ra = rr[s], rb = rr[s + 1], m = Math.max(ra, rb) + 1;
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-6;
      for (let j = Math.floor(Math.min(ay, by) - m); j <= Math.ceil(Math.max(ay, by) + m); j++) for (let i = Math.floor(Math.min(ax, bx) - m); i <= Math.ceil(Math.max(ax, bx) + m); i++) {
        if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
        const t = R.clamp(((i - ax) * dx + (j - ay) * dy) / L2, 0, 1), d = Math.hypot(i - ax - dx * t, j - ay - dy * t);
        if (d <= ra + (rb - ra) * t) { const k = j * this.w + i; mask.add(k); if (!ua.has(k)) ua.set(k, (s + t) / n); }
      }
    }
    const lit = o.lit || ((u) => (u * n) % 1 < 0.6);
    return this._join(this._finish(mask, mat, z, { ...o, lit: (i, j) => lit(ua.get(j * this.w + i) ?? 0) }), o, P[0]);
  }
  // a filled outline (rig coords): a cloak, a hem, a blade
  poly(pts, mat, z, o = {}) {
    const P = pts.map(([x, y]) => [this.gx(x), this.gy(y)]), mask = new Set();
    const y0 = Math.floor(Math.min(...P.map((p) => p[1]))), y1 = Math.ceil(Math.max(...P.map((p) => p[1])));
    const x0 = Math.floor(Math.min(...P.map((p) => p[0]))), x1 = Math.ceil(Math.max(...P.map((p) => p[0])));
    for (let j = Math.max(0, y0); j <= Math.min(this.h - 1, y1); j++) for (let i = Math.max(0, x0); i <= Math.min(this.w - 1, x1); i++) {
      let inside = false;
      for (let a = 0, b = P.length - 1; a < P.length; b = a++) {
        const [xa, ya] = P[a], [xb, yb] = P[b];
        if ((ya > j) !== (yb > j) && i < ((xb - xa) * (j - ya)) / (yb - ya) + xa) inside = !inside;
      }
      if (inside) mask.add(j * this.w + i);
    }
    return this._join(this._finish(mask, mat, z, o), { ...o, weld: o.weld ?? true }, P[0]);
  }
  // a hand-pixelled drawing: `rows` of legend letters ("." leaves what is under it), its anchor cell (o.ax, o.ay)
  // put on rig point (x, y). o.flip mirrors it left-right.
  stamp(rows, x, y, z, o = {}) {
    const p = this._part(z), W = rows[0].length, ax = o.ax ?? 0, ay = o.ay ?? rows.length - 1;
    const gx = Math.round(this.gx(x)), gy = Math.round(this.gy(y) - 0.0001);
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== EMPTY && ch !== " ") this._set(p, gx + (o.flip ? ax - i : i - ax), gy + j - ay, ch); }));
    return this._join(p, o, [gx, gy]);
  }
  // one letter, or a 1-px line of one letter (a bowstring, an arrow shaft): no outline of its own
  dot(x, y, ch, z) { const p = this._part(z); this._set(p, Math.round(this.gx(x)), Math.round(this.gy(y) - 0.0001), ch); return p; }
  line(a, b, ch, z) {
    const p = this._part(z);
    let x0 = Math.round(this.gx(a[0])), y0 = Math.round(this.gy(a[1]) - 0.0001); const x1 = Math.round(this.gx(b[0])), y1 = Math.round(this.gy(b[1]) - 0.0001);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { this._set(p, x0, y0, ch); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
    return p;
  }
  // a thin thing with the navy line on both sides (a staff, a haft, a bow limb): `core` letters across its width
  rod(a, b, core, z) {
    const wd = core.length, r = (wd + 1) / 2;
    return this.tube([a, b], r, { d: core[wd - 1], b: core[Math.floor(wd / 2)], l: core[0] }, z, { lit: () => true });
  }
  rows() {
    const g = Array.from({ length: this.h }, () => Array(this.w).fill(EMPTY));
    const bodyAt = new Array(this.w * this.h).fill(null);
    for (const p of [...this.parts].sort((a, b) => a.z - b.z || a.n - b.n)) for (let [k, ch] of p.cells) {
      const i = k % this.w, j = (k - i) / this.w;
      if (p.body && ch === LINE && p.soft.has(k) && bodyAt[k] === p.body && Math.hypot(i - p.root[0], j - p.root[1]) <= p.weld) ch = p.soft.get(k);
      g[j][i] = ch;
      bodyAt[k] = p.body && ch !== LINE && (!p.fill || p.fill.has(ch)) ? p.body : null;
    }
    return g.map((r) => r.join(""));
  }
}

// ---- the checks -------------------------------------------------------------------------------------------------
// In the side view (facing +x, y down): a knee is FORWARD of the hip-ankle line, an elbow BEHIND / BELOW the
// shoulder-hand line (unless the pose flips that arm on purpose: a bow draw, a cocked throw), and no bone changes length.
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
export const checkSide = (sk, B = sk.B, tol = 0.05) => {
  const bad = [], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const [nm, h, k, an] of [["near knee", sk.hN, sk.kN, sk.anN], ["far knee", sk.hF, sk.kF, sk.anF]]) {
    if (cross(h, an, k) > tol) bad.push(`${nm} bends BACKWARD (${cross(h, an, k).toFixed(2)})`);
    if (Math.abs(len(h, k) - B.thigh) > 0.02 || Math.abs(len(k, an) - B.shin) > 0.02) bad.push(`${nm}: a leg bone changed length`);
  }
  for (const [nm, s, e, hd, a] of [["near elbow", sk.sN, sk.eN, sk.hdN, sk.p.aN], ["far elbow", sk.sF, sk.eF, sk.hdF, sk.p.aF]]) {
    const want = a[2] > 0.5 ? -1 : 1, c = cross(s, hd, e);
    if (!sk.freeArms && c * want < -tol) bad.push(`${nm} folds the wrong way (${c.toFixed(2)}, flip ${a[2]})`);
    if (Math.abs(len(s, e) - B.upper) > 0.02 || Math.abs(len(e, hd) - B.fore) > 0.02) bad.push(`${nm}: an arm bone changed length`);
  }
  return bad;
};

// ---- baking a clip ----------------------------------------------------------------------------------------------
// clip = { n, ms, loop, lag?, pose(ph) } exactly as the game's figures write them; draw(sheet, F) paints one frame
// (F = rig.js frameAt: { ph, sk, lag1, lag2, at }). Returns { ms, frames, problems }.
// Every bake is also written down in BAKED (its name, bones and each frame's solved skeleton) so
// scripts/hero-rig-check.mjs can judge the motion itself, not only the pixels (e.g. walking knees go straight).
export const BAKED = [];
export const bake = ({ w, h, ox, clip, bones, draw, check = checkSide, name = "" }) => {
  const frames = [], problems = [], sks = [], drawn = [];
  let ground = h;
  for (let f = 0; f < clip.n; f++) {
    const F = R.frameAt(clip, f, bones), sh = new Sheet(w, h, ox);
    const sk2 = draw(sh, F, f) || F.sk;
    if (check) for (const b of check(sk2, bones)) problems.push(`${name} frame ${f}: ${b}`);
    frames.push(sh.rows()); sks.push(F.sk); drawn.push(sk2); ground = sh.gy(0) + 0.5;
  }
  // (w, h, ox, ground: the grid's anchor, read by scripts/build-hero-sheets.mjs to stand the frames on the game's ground point)
  BAKED.push({ name, bones, side: !!check, sks, drawn, frames, w, h, ox, ground });   // drawn: the skeleton draw() returned (scripts/hero-rig-check.mjs: every bone is covered)
  return { ms: clip.ms, frames, problems };
};

// ---- straight walking legs (owner, fourth pass: "fix wrens knees too, they never go straight when shes walking") ----
// rig.js sets the hips 0.7 px below a straight leg and sinks them more at each footfall, so a walking knee can never
// straighten. A walking leg is STRAIGHT at heel strike and through mid-stance (the standing leg carries the body) and
// bends only as it lifts and swings through. straightWalk(pose, B) sets the hips' height (`drop`) each frame from the
// PLANTED feet: as high as the most stretched planted leg allows at `knee` degrees. The bob then comes from the legs
// themselves: highest over the standing leg at mid-stance, lowest with both feet down at contact.
export const kneeAngle = (h, k, an) => {
  const a = [h[0] - k[0], h[1] - k[1]], b = [an[0] - k[0], an[1] - k[1]];
  return (Math.acos(R.clamp((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b) || 1), -1, 1)) * 180) / Math.PI;
};
export const straightWalk = (pose, B, o = {}) => {
  const p = { ...R.REST, ...pose }, knee = ((o.knee ?? 172) * Math.PI) / 180;
  const L = Math.sqrt(B.thigh * B.thigh + B.shin * B.shin - 2 * B.thigh * B.shin * Math.cos(knee));
  const hipH = B.thigh + B.shin + B.ankle - 0.7;
  let drop = -Infinity;
  for (const [f, off] of [[p.fN, B.hipN], [p.fF, B.hipF]]) {
    if (f[1] > (o.planted ?? 0.05)) continue;                          // a foot in the air: its knee bends as it swings
    const dx = Math.min(Math.abs(f[0] - (p.rx + off)), L * 0.98);
    drop = Math.max(drop, -B.ankle - f[1] - Math.sqrt(L * L - dx * dx) + hipH);
  }
  return drop === -Infinity ? pose : { ...pose, drop: drop + (o.sink ?? 0) };
};

// ---- the FRONT / BACK walk, as the game's views do it (fig-*-views.js) ----------------------------------------
// The side walk's solved skeleton gives the timing; the body is redrawn facing us (s = +1) or away (s = -1):
// feet side by side, a step FORWARD moving a foot down the screen (front) or up it (back), foreshortened by FWD;
// a lifted foot rises; the body sways a little over the planted foot; the hands swing up and down by the arm's angle.
// Returns points in rig coords for the hero file to draw: { sx, hipY, chY, N, legs: [{ side, hip, knee, foot, lift, z }], arms: [...] }.
export const FWD = 0.4;
export const viewPose = (F, B, s, o = {}) => {
  const { sk, ph } = F, { p, P, C, N } = sk, TAU = Math.PI * 2;
  const sx = (o.sway ?? 0.7) * Math.sin(ph * TAU), hipY = P[1], chY = C[1];
  const hwOf = (near) => o.hipW ?? Math.abs(near ? B.hipN : B.hipF), shOf = (near) => o.shW ?? Math.abs(near ? B.shN : B.shF);
  // screen side of her NEAR (right) limbs: seen from the front her right is on screen-left
  const rs = s > 0 ? -1 : 1, ls = -rs;
  const leg = (f, side, near) => {
    const hw = hwOf(near), fw = o.footW ?? hw, lift = f[1], fx = sx * 0.5 + side * fw, fy = -B.ankle - lift + s * f[0] * FWD;
    const hip = [sx * 0.5 + side * hw, hipY];
    // the knee: half way, pushed out a touch; a lifted leg's knee comes up and (front) toward us
    const knee = [(hip[0] + fx) / 2 + side * (o.kneeOut ?? 0) /* knees straight between hip and foot: 0.6 out read as bow legs (owner) */, (hip[1] + fy) / 2 + (s > 0 ? Math.min(1.2, lift * 0.4) : -Math.min(1, lift * 0.3))];
    return { side, near, hip, knee, foot: [fx, fy], lift, fwd: s * f[0] };
  };
  const arm = (a, side, near) => {
    const shw = shOf(near), sw = R.clamp(Math.sin(a[0]) * (o.armSwing ?? 3), -3, 3);     // forward swing: front = hand comes down-screen a little and up
    const sh = [sx + side * shw, chY + 0.6], hd = [sx + side * (shw + 0.8), chY + (B.upper + B.fore) * a[1] * 0.92 - Math.abs(sw) * 0.5 + (s > 0 ? sw * 0.35 : -sw * 0.35)];
    const el = [sx + side * (shw + 0.9), (sh[1] + hd[1]) / 2 - 0.3];
    return { side, near, sh, el, hd, fwd: s * Math.sin(a[0]) };
  };
  return { sx, hipY, chY, N: [sx * 0.6, N[1]], rs, ls, legs: [leg(p.fN, rs, true), leg(p.fF, ls, false)], arms: [arm(p.aN, rs, true), arm(p.aF, ls, false)] };
};
// the front / back check: feet stay under their own hip (never cross), knees between hip and foot, both feet never off the ground together
export const checkView = (V) => {
  const bad = [];
  for (const l of V.legs) {
    if (Math.sign(l.foot[0] - V.sx * 0.5) !== l.side) bad.push("a foot crossed to the other side");
    if (l.knee[1] < l.hip[1] - 0.01 || l.knee[1] > l.foot[1] + 0.01) bad.push("a knee is not between its hip and foot");
  }
  if (V.legs[0].lift > 0.3 && V.legs[1].lift > 0.3) bad.push("both feet are off the ground");
  return bad;
};
