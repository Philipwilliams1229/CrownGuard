// ============ CONCEPT FIGURES: the Gryphon Knight (and its empty mount) FRONT and BACK ============
// The war-gryphon of fig-gryphon.js flying toward the camera (FRONT) and away from it (BACK): the eagle's head
// (cream, hooked gold beak, gold eyes under the steel brow plate and spike), steel crinet and peytral studded in
// brass, a tawny lion's body, hind legs trailing, golden talons, a tufted tail, brown plated wings; the Iron knight
// (sallet, oxblood crest and surcoat, grey tower) seated on the oxblood saddle cloth with his lance raised in his
// right hand. variant "loose" / "riderless": nobody up, the stirrups swinging, the reins streaming.
// One drawer, `make(s)`: s = +1 front, -1 back. The near side of the side view (the beast's right, the knight's
// right hand with the lance) is SCREEN LEFT in front and SCREEN RIGHT from behind.
// ONE POSE, read from the side clip: every number below is the side file's (shoulder, seat, hand, lance angle,
// leg, talon, tail, head thrust). A side point (forward x, up y) goes to the screen as y + s * DEPTH * x (forward
// is DOWN the screen in FRONT, UP in BACK); a wing's span is the side wing's arm, kept at its length: the lateral
// reach of each wing point is sqrt(len^2 - y^2), so the wings spread wider on the down beat and stand in a V on the up.
// Walk = the side's own clip (n, ms, wingbeat). One sun upper left.
import { mat, flat } from "./pix.js";
import { HUMAN } from "./rig.js";
import { CLIPS as SIDE } from "./fig-gryphon.js";

const TAWNY = mat("#b08850"), CREAM = mat("#e8e0cc"), MANE = mat("#8a6a3e"), WING = mat("#7a5a3c"), WINGD = mat("#4e3828"), GOLD = mat("#d8a838", { contrast: 1.2 });
const STEEL = mat("#8a90a0", { contrast: 1.3 }), STEELB = mat("#c4c8d0", { contrast: 1.3 }), IRON = mat("#6c7280", { contrast: 1.25 }), IRONK = mat("#3c4048", { contrast: 1.1 });
const OX = mat("#7a2a2c", { contrast: 1.1 }), OXK = mat("#561c20"), BRASS = mat("#c8a040", { contrast: 1.2 }), LEATHER = mat("#5a3c28"), GREY = mat("#8e94a2", { contrast: 1.2 }), CREAMC = mat("#e6dfd0");
const SKIN = mat("#e0b088"), EYEK = flat("#2a1c2c"), BROW = mat("#4a3426"), BOOT = mat("#2a2a30", { contrast: 1.2, floor: 1 });
const EYE = flat("#f0c040", { emis: true }), PUPIL = flat("#1a1016");
void WINGD;

export const BOX = { w: 108, h: 90, ox: 54, oy: 84 };
const TAU = Math.PI * 2, D = 0.4;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// the golden eagle head-on, 19 wide: the steel brow band over a flat crown (P, p its dark underside), the gold-orange eyes sunk in their
// shadow (d, E, e), the yellow cere (Y, y the gape) either side of the long horn beak coming at us (H, h its dark ridge, m the mouth line,
// k the hooked tip), cream cheeks (C, c), tawny hackles at the sides (N, T, t). Half-rows mirrored; the far side differs by a pixel or two.
const HALF = [".....PPP", "...PPPPP", "..TPPPPP", ".TTppppp", ".TTdEeYY", ".TTCCdYY", ".TNCCCHH", ".TTNCCHh", "..TNCCHh", "..TtcCHh", "...tcCHh", ".....mHh", "......Hk", ".......k"];
const mirror = (h) => h + h.slice(0, 7).split("").reverse().join("");
const FACE = HALF.map(mirror).map((r, y) => (y === 3 ? r.slice(0, 11) + "P" + r.slice(12) : y === 5 ? r.slice(0, 10) + "C" + r.slice(11) : y === 9 ? r.slice(0, 12) + "." + r.slice(13) : r));
const blinkF = (rows) => rows.map((r, i) => (i === 4 ? r.replace(/[Ee]/g, "p") : r));
const NAPE = mat("#c8a464"), HORN = mat("#7e6c5c", { contrast: 1.2 }), HORNK = mat("#3e3228"), EYEO = flat("#ffd23a", { emis: true }), CERE = mat("#f4c82c", { contrast: 1.2 }), TIP = flat("#1e1814"), DKH = mat("#4e3828");
const HLEG = { C: { m: CREAM }, c: { m: CREAM, bias: -1 }, d: { m: CREAM, fix: 0 }, N: { m: TAWNY }, T: { m: MANE }, t: { m: DKH }, P: { m: STEEL }, p: { m: IRONK }, E: { m: EYEO }, e: { m: PUPIL }, Y: { m: CERE }, H: { m: HORN }, h: { m: HORNK }, m: { m: HORNK }, k: { m: TIP } };
// the knight's sallet (the cavalier's, same Iron knight): FRONT the face, BACK the dome with its tail plate over the nape
const SAL_F = [
  "....MMMM....",
  "..MMMWWMMM..",
  ".MMMWMMMMMM.",
  "MMMMMMMMMMMM",
  "MMMMMMMMMMMM",
  "mmmmmmmmmmmm",
  "MsSbbSSbbSsM",
  "MsSEESSEESsM",
  "mMSSSNNSSSMm",
  ".mBSSNNSSBm.",
  "..BBBSSBBB..",
  "...BBBBBB...",
];
const SAL_B = [
  "....MMMM....",
  "..MMMMMMMM..",
  ".MMMWMMMMMM.",
  "MMMMMWMMMMMM",
  "MMMMMMmMMMMM",
  "MMMMMMmMMMMM",
  "MMMMMMmMMMMM",
  "mMMMMMmMMMMm",
  ".mMMMMmMMMm.",
  "..mMMMMMMm..",
  "...BBBBBB...",
  "....BBBB....",
];
const blinkK = (rows) => rows.map((r) => r.replace(/E/g, "e"));
const SLEG = { M: { m: IRON }, W: { m: IRON, bias: 1 }, m: { m: IRONK }, B: { m: IRON, bias: -1 }, S: { m: SKIN }, s: { m: SKIN, bias: -1 }, N: { m: SKIN, bias: 1 }, b: { m: BROW, fix: 1 }, E: { m: EYEK }, e: { m: SKIN, fix: 0 } };

// ---- the wing's keys, copied from fig-gryphon.js (the owner-approved redesign): 0 high, 1 driving, 2 level, 3 low; the beat is
// a bounce (wp 0 -> 2 down, 2 -> 4 the same poses back up). LOWER 1 = the laid-back keys. Flat: Ex Ey Wx Wy T0..T4 x y, Bx By ----
const KEYS_LOW = {
  0: { E: [-2.3, -2.5], W: [-5.3, -5.2], T: [[-8.7, -17.6], [-10.8, -16.9], [-12.9, -14.8], [-14.6, -12.1], [-15.9, -8.7]], B: [-12, -1] },
  1: { E: [-1.8, -2.5], W: [-4, -4.5], T: [[-7, -16.9], [-9.5, -16.2], [-12.1, -14.2], [-13.8, -10.7], [-14.6, -6.6]], B: [-12, 0] },
  5: { E: [-3, -2.5], W: [-4.85, -4.5], T: [[-9.1, -13.5], [-11.2, -12.1], [-12.9, -10], [-14.2, -7.3], [-15.1, -3.8]], B: [-12, 0] },
};
const lerpK = (a, b, t) => (b ? { E: mix(a.E, b.E, t), W: mix(a.W, b.W, t), T: a.T.map((v, i) => mix(v, b.T[i], t)), B: mix(a.B, b.B, t) } : a);
const KEYS = [
  { E: [-2.5, -6.5], W: [-2.5, -14], T: [[-3.5, -25.5], [-7.5, -27.5], [-11.5, -27], [-15, -25], [-17.5, -21.5]], B: [-12, -1] },
  { E: [-2, -5.5], W: [1.5, -11], T: [[6, -20.5], [2.5, -23], [-1, -23.5], [-4.5, -22.5], [-8, -20]], B: [-12, 0] },
  { E: [0, -1], W: [4, 2.5], T: [[11.5, 7], [9, 12], [4.5, 15], [0, 16], [-4.5, 14.5]], B: [-12, 1] },
  { E: [0, 3.5], W: [5, 8], T: [[14, 13], [10.5, 16.5], [6, 18], [1.5, 18], [-3, 16.5]], B: [-12, 1] },
  { E: [-3, -4], W: [-1.5, 1], T: [[-5, 9], [-7.5, 8], [-9.5, 6.5], [-11, 4.5], [-12, 2]], B: [-12, 1] },
  { E: [-4, -3], W: [-3, -9.5], T: [[-9, -17], [-12.5, -17], [-15.5, -15.5], [-18, -13], [-19.5, -10]], B: [-12, 0] },
].map((k, ki) => lerpK(k, KEYS_LOW[ki], 1)).map((k) => [...k.E, ...k.W, ...k.T.flat(), ...k.B].map((v, i) => (i % 2 === 0 ? v * (v < 0 ? 2.1 : 1.5) : v * 1.3)));
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
const bounce = (wp) => { const m4 = ((wp % 4) + 4) % 4; return m4 > 2 ? 4 - m4 : m4; };
const shape = (wp) => {
  const m = bounce(wp), w = Math.min(2.999999, m < 1 ? m : 1 + (m - 1) * 2);
  const ref = (j) => (j < 0 ? -j : j > 3 ? 6 - j : j);
  const i = Math.floor(w), t = w - i, k = (j) => KEYS[ref(i + j)];
  const f = k(0).map((_, n) => cr(k(-1)[n], k(0)[n], k(1)[n], k(2)[n], t));
  const pt = (n) => [f[n], f[n + 1]];
  return { E: pt(0), W: pt(2), T: [pt(4), pt(6), pt(8), pt(10), pt(12)], B: pt(14) };
};
const TROUS = mat("#6a4c30"), HOOF = mat("#3e3230", { contrast: 1.2, floor: 1 });
const LEAD = mat("#b89868"), N_W = [-0.12, -0.3, 0.95];
const unit = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };

const make = (s) => (px, F, o = {}) => {
  const { sk, lag1, lag2 } = F, p = sk.p, p1 = lag1.p, p2 = lag2.p;
  const loose = o.variant === "loose" || o.variant === "riderless";
  const by = Math.round(-22 + (p.bob ?? 0) + s * D * (p.bx ?? 0));
  const nS = -s, fS = s;                                           // near side (the side view's) on screen
  const Q = (lat, y, dep = 0) => [lat, by + y + s * D * dep];
  const tlag = cl(p1.bob - p.bob, -2, 2) * 0.6 + cl(p2.bob - p.bob, -3, 3) * 0.4;
  const lg = p.leg ?? 0.5, tl = p.talon ?? 0.5, tw = (p.tail ?? 0) + tlag;
  const hh = [14.4 + (p.hx ?? 0), -12.4 + (p.hy ?? 0)];          // the head's point in the side's terms (forward, up)
                                        // wings: behind everything in FRONT, over the barrel in BACK

  // ===== THE LEGS: the side's owner-picked pose (fig-gryphon.js hind() / fore() / talons(), held at lg 0.5 / tl 0.3, lifted by `give`) =====
  // FRONT: the forelegs come at us under the breast (forearm foreshortened short and thick, gold knuckle, the scaly foot hanging down, three
  // toes with dark hooked claws toward us); the hind legs hang behind them, the hooves showing past the feet, darker. BACK: the hind legs hang
  // toward us either side of the tail, knees bent, tufts, hooves with their flat dark soles toward us; the forelegs mostly hidden.
  const hindLegs = () => {
    const g = p.give ?? 0, zH = s > 0 ? 1.5 : 6;
    const POSE = { near: [[-11, 5], [-9.2, 11.2], [-13.8, 15.8], [-14.4, 20.4]], far: [[-6.8, 3.4], [-4.2, 8.8], [-6.8, 13.2], [-6.4, 17.2]] };
    for (const [name, side] of [["near", nS], ["far", fS]]) {
      const far = name === "far", bias = far ? -1 : 0, lt = far ? [4.4, 6, 5.4, 5.4] : [5, 7.2, 6.4, 6.4], z = zH - (far ? 0.2 : 0);
      const P = POSE[name].map(([, y], i) => [side * lt[i], by + y - [0, 0.4, 1, 1.4][i] * g]);
      px.body(1);
      px.limb([P[0], P[1], P[2], [P[3][0], P[3][1] - 1.5]], [4.2, 2.7, 1.7, 1.5], TAWNY, z, { bias, cast: 1 });
      const F = [P[3][0], P[3][1] - 0.6];
      px.capsule(F[0], F[1], 1.4, F[0], F[1] + 1.2, 1.2, TAWNY, z + 0.01, { bias, cast: 0 });
      px.body(0); px.part();
      px.ellipse(F[0], F[1] + (s > 0 ? -0.6 : 0.4), 2.6, 1.8, MANE, z + 0.015, { bias: bias - 1, cast: 0 });
      if (s > 0) {
        px.poly([[F[0] - 2.2, F[1] + 0.6], [F[0] + 2.2, F[1] + 0.6], [F[0] + 2.6, F[1] + 3], [F[0] - 2.6, F[1] + 3]], HOOF, z + 0.02, { bias, cast: 0, floor: 1 });
        px.line(F[0] - 1.2, F[1] + 1.2, F[0] - 1.2, F[1] + 2.4, HORN, z + 0.025, { bias, noLine: true });
      } else {
        px.ellipse(F[0], F[1] + 1.8, 2.8, 2, HOOF, z + 0.02, { bias, cast: 0, floor: 1 });
        px.line(F[0] - 1.6, F[1] + 0.8, F[0] + 1.6, F[1] + 0.8, HORN, z + 0.025, { bias, noLine: true });
      }
    }
  };
  const foreLegs = () => {
    const g = p.give ?? 0, z = s > 0 ? 8.8 : 1, FD = 0.12;
    const PO = { near: [[7, 6.5], [19.6, 7.9], [21.4, 16.5]], far: [[4.8, 3.9], [17.4, 5.3], [19.2, 13.9]] };
    for (const [name, side] of [["near", nS], ["far", fS]]) {
      const far = name === "far", bias = far ? -1 : 0, [th, kn, ft] = PO[name], lat = far ? 4.2 : 4.6;
      const Y = (pt, gk) => by + pt[1] - gk * g + s * FD * pt[0];
      const T = [side * lat * 0.8, Y(th, 0)], K = [side * (lat + 0.6), Y(kn, 0.3)], Ft = [side * lat, Y(ft, 1.1)];
      px.body(1);
      px.limb([T, K], [3.8, 2.8], TROUS, z, { bias, cast: 1 });
      px.capsule(K[0], K[1], 2, Ft[0], Ft[1], 1.2, GOLD, z + 0.01, { bias, wrap: true });
      px.body(0); px.part();
      px.ellipse(K[0], K[1] + 0.4, 2.4, 2, GOLD, z + 0.012, { bias, cast: 0 });
      for (const k of [-1, 0, 1]) {
        const E = [Ft[0] + k * 1.8, Ft[1] + 1.8];
        px.capsule(Ft[0], Ft[1], 0.9, E[0], E[1], 0.7, GOLD, z + 0.02, { bias, cast: 0 });
        px.capsule(E[0], E[1], 0.6, E[0] - k * 0.2, E[1] + 1.5, 0.4, IRONK, z + 0.03, { bias, cast: 0, floor: 1 });
      }
    }
  };
  // ===== end of the legs =====

  // ---------- the wings: the side's three-band feathered eagle wing (pale leading edge and lesser coverts, mid-brown coverts with a
  // pale wing-bar, dark secondaries and primaries), its arm taken from the side's bounce pose, spread to both sides. The
  // planform is built along the arm with a chord of ~9-12 px at right angles to it (toward the body and down), so a wing seen
  // near edge-on keeps its feathered depth and the primaries stay fanned. No steel. ----
  const wingV = (side, far) => {
    const A = shape(p.wp), dk = far ? -1 : 0, ry = by - 7.6 + s * D * 3.4, R = [side * 3.4, ry];
    const lat = (len, y) => Math.max(1, Math.sqrt(Math.max(0, len * len - 0.3 * y * y)));
    const DW = 0.25, E = [R[0] + side * lat(10.5, A.E[1]), ry + A.E[1] + s * DW * A.E[0]], W = [R[0] + side * lat(19.5, A.W[1]), ry + A.W[1] + s * DW * A.W[0]];
    const a = unit([W[0] - R[0], W[1] - R[1]]), q1 = [-a[1], a[0]], sc = (q) => q[1] + -side * q[0], q = sc(q1) >= sc([-q1[0], -q1[1]]) ? q1 : [-q1[0], -q1[1]];
    const zW = s > 0 ? 6.3 : 9.2, WG = 1.12;
    const lay = (pts, m, bias, dz) => px.poly(pts, m, zW + dz, { n: N_W, bias: bias + dk, cast: 0 });
    const fl = (u, v, m, bias, dz) => { const n = Math.ceil(Math.max(Math.abs(v[0] - u[0]), Math.abs(v[1] - u[1]))); for (let t = 0; t <= n; t++) px.dot(u[0] + ((v[0] - u[0]) * t) / (n || 1), u[1] + ((v[1] - u[1]) * t) / (n || 1), m, zW + dz, { n: N_W, bias: bias + dk, cast: 0 }); };
    // the primaries: fanned from the wrist, the outermost along the arm, each next turned toward the trailing side
    const T = A.T.map((t, i) => {
      const L = cl(Math.hypot(t[0] - A.W[0], t[1] - A.W[1]) * WG, 14, 22) - i * 0.8, th = i * 0.24;
      return [W[0] + (a[0] * Math.cos(th) + q[0] * Math.sin(th)) * L, W[1] + (a[1] * Math.cos(th) + q[1] * Math.sin(th)) * L];
    });
    const l1 = Math.hypot(W[0] - E[0], W[1] - E[1]), l2 = Math.hypot(E[0] - R[0], E[1] - R[1]);
    const armAt = (u) => { const t = u * (l1 + l2); return t <= l1 ? mix(W, E, t / (l1 || 1)) : mix(E, R, (t - l1) / (l2 || 1)); };
    const NS = 6, Aj = [], Sj = [], Mj = [];
    for (let j = 0; j <= NS; j++) { const u = armAt(j / NS), dep = 9 + 3 * (j / NS); Aj.push(u); Sj.push([u[0] + q[0] * dep, u[1] + q[1] * dep]); }
    for (let j = 0; j < NS; j++) { const m = mix(Sj[j], Sj[j + 1], 0.5), o = unit([m[0] - (Aj[j][0] + Aj[j + 1][0]) / 2, m[1] - (Aj[j][1] + Aj[j + 1][1]) / 2]); Mj.push([m[0] + o[0] * 0.9, m[1] + o[1] * 0.9]); }
    const Ht = mix(W, T[0], 0.3), Hi = T.map((_, i) => mix(Ht, mix(W, E, 0.1), i / 4));
    px.part();
    lay([R, E, W, Ht, ...T.map((t, i) => mix(Hi[i], t, 0.6)), ...Sj], WINGD, -1, 0);
    const inward = unit([T[4][0] - T[0][0], T[4][1] - T[0][1]]);
    for (let i = 4; i >= 0; i--) {
      const h = Hi[i], t = T[i], d = unit([t[0] - h[0], t[1] - h[1]]); let qq = [-d[1], d[0]]; if (qq[0] * inward[0] + qq[1] * inward[1] < 0) qq = [-qq[0], -qq[1]];
      const F = mix(h, t, 0.8), wr = 1.9, wt = 1.25, dz = 0.004 * (5 - i);
      lay([[h[0] - qq[0] * wr, h[1] - qq[1] * wr], [h[0] + qq[0] * wr, h[1] + qq[1] * wr], [F[0] + qq[0] * wt, F[1] + qq[1] * wt], [t[0] + d[0] * 0.6, t[1] + d[1] * 0.6], [F[0] - qq[0] * wt, F[1] - qq[1] * wt]], WINGD, 0, dz);
      const m0 = mix(h, t, 0.3); fl([m0[0] + qq[0] * 1.5, m0[1] + qq[1] * 1.5], [F[0] + qq[0] * 0.9, F[1] + qq[1] * 0.9], WINGD, -2, dz + 0.001);
    }
    for (let j = 0; j < NS; j++) { lay([Aj[j], Aj[j + 1], Sj[j + 1], Mj[j], Sj[j]], WINGD, 0, 0.025); lay([mix(Aj[j], Sj[j], 0.8), mix(Aj[j + 1], Sj[j + 1], 0.8), Sj[j + 1], Mj[j], Sj[j]], WINGD, -1, 0.026); }
    const low = [];
    for (let j = NS; j >= 0; j--) { low.push(mix(Aj[j], Sj[j], 0.4)); if (j > 0) low.push(mix(mix(Aj[j - 1], Aj[j], 0.5), Mj[j - 1], 0.52)); }
    for (let i = 4; i >= 0; i--) { low.push(mix(Hi[i], T[i], 0.27)); if (i > 0) low.push(mix(mix(Hi[i], Hi[i - 1], 0.5), mix(T[i], T[i - 1], 0.5), 0.33)); }
    lay([Ht, ...Aj, ...low], WING, 0, 0.04);
    const ctr = mix(W, E, 0.5);
    for (let k = 0; k + 1 < low.length; k++) { fl(low[k], low[k + 1], LEAD, 1, 0.041); fl(mix(low[k], ctr, 0.12), mix(low[k + 1], ctr, 0.12), LEAD, 0, 0.042); }
    const les = Aj.map((u, j) => mix(u, Sj[j], 0.18)).reverse();
    lay([mix(W, Ht, 0.6), ...Aj, ...les, mix(Hi[2], T[2], 0.12)], LEAD, 0, 0.05);
    for (let j = 0; j < NS; j++) { const m = mix(mix(Aj[j], Aj[j + 1], 0.5), mix(Sj[j], Sj[j + 1], 0.5), 0.12 + (j % 2) * 0.05); px.dot(m[0], m[1], LEAD, zW + 0.051, { n: N_W, bias: -1 + dk, cast: 0 }); }
    px.part();
    for (const [u, v, ra, rb] of [[mix(R, E, 0.15), E, 1.9, 1.6], [E, W, 1.6, 1.35], [W, Ht, 1.35, 0.9]]) px.capsule(u[0], u[1], ra * (far ? 0.9 : 1), v[0], v[1], rb * (far ? 0.9 : 1), LEAD, zW + 0.07, { limb: false, noSeam: true, bias: dk, cast: 1 });
  };
  wingV(nS, nS > 0);      // the screen-right wing is the darker one in both views
  wingV(fS, fS > 0);

  // ---------- the beast, one body ----------
  px.body(1);
  hindLegs();
  // the lion's tail with its dark tuft (FRONT: behind the rump; BACK: down the middle of it, coming at us)
  {
    const zT = s > 0 ? 1.2 : 7, sw = tw * (s > 0 ? 0.25 : 0.9);
    const TQ = (lat, y, dep) => (s > 0 ? Q(lat, y, dep) : [lat, by + y - 0.55 * dep]);
    const tp = [TQ(0, -1.6, -15.6), TQ(sw * 0.4, -1.8 + tw * 0.4, -21), TQ(sw * 0.8, -3.4 + tw, -27), TQ(sw * 1.2, -6.4 + tw * 1.8, -32)];
    px.capsule(tp[0][0], tp[0][1], 2.3, tp[1][0], tp[1][1], 1.9, TAWNY, zT, { cast: 1 });
    px.capsule(tp[1][0], tp[1][1], 1.9, tp[2][0], tp[2][1], 1.5, TAWNY, zT, { cast: 1 });
    px.capsule(tp[2][0], tp[2][1], 1.5, tp[3][0], tp[3][1], 1.3, TAWNY, zT, { cast: 1 });
    px.ellipse(tp[3][0], tp[3][1] + 0.6, 3.6, 4.2, WINGD, zT + 0.1, { floor: 1, cast: 1 });
    px.poly([[tp[3][0] - 3, tp[3][1] + 1], [tp[3][0] + 3, tp[3][1] + 1], [tp[3][0] + 2.4 + sw * 0.3, tp[3][1] + 5.6], [tp[3][0], tp[3][1] + 4], [tp[3][0] - 2.4, tp[3][1] + 5.8]], MANE, zT + 0.12, { floor: 1 });
  }
  // the barrel and haunch, the feathered breast
  const zB = s > 0 ? 4 : 3;
  px.capsule(...Q(0, -0.2, 5), 7.2, ...Q(0, 0.8, -9), 6.2, TAWNY, zB, { cast: 1 });
  px.ellipse(...Q(0, 1.2, -11), 6.4, 6.8, TAWNY, zB, { cast: 1 });
  px.ellipse(...Q(0, -1, 7.6), 7.6, 8.2, MANE, zB + 0.1, { cast: 1 });
  for (const [x, y] of [[-4, -4], [0, -5], [4, -4], [-5, 0.4], [-1, 1], [3, 0.4], [5.6, 3]]) px.toneLine(x - 1, y, x + 0.4, y + 1.8, -1, px._pid);
  px.body(0);

  // ---------- the saddle cloth (dagged), the tower on it ----------
  px.part(); { const id = px._pid;
    if (s > 0) {
      for (const sd of [-1, 1]) px.poly([[sd * 4.6, -9], [sd * 9, -5], [sd * 9.6, 1], [sd * 8.4, 4.6], [sd * 7, 2], [sd * 5.6, 4.6], [sd * 4.4, 0.6]].map(([x, y]) => [x, by + y]), OX, 4.3, { round: 0.6, cast: 1 });
      px.poly([[-5, -10], [5, -10], [5.4, -6.5], [-5.4, -6.5]].map(([x, y]) => [x, by + y]), OX, 4.3, { round: 0.6 });
    } else {
      px.poly([[-8, -9], [8, -9], [9, -1], [8.4, 5], [6.8, 2], [5.2, 5.4], [3.6, 2], [2, 5.4], [0.4, 2], [-1.2, 5.4], [-2.8, 2], [-4.4, 5.4], [-6, 2], [-7.6, 5], [-9, -1]].map(([x, y]) => [x, by + y]), OX, 5, { round: 0.6, cast: 1 });
      px.toneLine(-4, by - 8, -4, by + 2, -1, id);
      px.part(); px.rect(-1.6, by - 0.4, 3, 4, GREY, 5.1, { fix: 3 }); px.dot(-1.6, by - 1.4, GREY, 5.1, { fix: 3 }); px.dot(0.4, by - 1.4, GREY, 5.1, { fix: 3 });
    } }

  // ---------- plates: FRONT the peytral over the breast, BACK the crupper over the rump ----------
  px.part();
  if (s > 0) {
    px.poly([[-5.4, -3], [5.4, -3], [7, 2.6], [5.6, 8], [0, 10.4], [-5.6, 8], [-7, 2.6]].map(([x, y]) => [x, by + y]), STEEL, 9, { round: 0.7, cast: 1 });
    px.line(-1.6, by - 2, -2.6, by + 7.6, STEELB, 9.02, { fix: 4, noLine: true });
    px.line(1.6, by - 2, 1.8, by + 8, IRONK, 9.02, { fix: 0, noLine: true });
    for (const [x, y] of [[-3.8, 0], [3.8, 0], [-2.8, 5.8], [2.8, 6]]) px.dot(x, by + y, BRASS, 9.04, { fix: 3, noLine: true });
  } else {
    px.poly([[-5, 0.4], [5, 0.4], [7, 4.4], [5.6, 9.4], [0, 11], [-5.6, 9.4], [-7, 4.4]].map(([x, y]) => [x, by + y]), STEEL, 6.5, { round: 0.6, cast: 1 });
    px.line(0, by + 1.4, 0, by + 10, IRONK, 6.52, { fix: 0, noLine: true });
    for (const [x, y] of [[-3.8, 2.4], [3.8, 2.4], [0, 8.6]]) px.dot(x, by + y, BRASS, 6.54, { fix: 3, noLine: true });
  }

  // ---------- the neck, the crinet, the head ----------
  const zN = s > 0 ? 8.2 : 1.6;
  px.body(1);
  px.ellipse(...(s > 0 ? [0, by - 5] : Q(0, -3, 10)), s > 0 ? 7.4 : 6.4, s > 0 ? 8 : 6, CREAM, zN, { cast: 1 });
  px.body(0); px.part();
  for (const t of [0.2, 0.7]) { const a = Q(0, -5 - t * 3, 8 + t * 4); px.capsule(a[0] - 3, a[1] - 2.4, 1.5, a[0] + 3, a[1] - 2.4, 1.5, STEEL, zN - 0.4, { cast: 1 }); }
  const hp = s > 0 ? [0, by - 13 + (p.hy ?? 0)] : Q(0, hh[1], hh[0]);
  px.part();
  if (s > 0) {
    px.stamp(p.blinkH ? blinkF(FACE) : FACE, Math.round(hp[0]), Math.round(hp[1]), HLEG, 9.4, { ax: 7, ay: 4, ball: [8, 6, 8, 8], cast: 1 });
    px.part();
    px.poly([[hp[0] - 1.5, hp[1] - 6.6], [hp[0], hp[1] - 13], [hp[0] + 1.5, hp[1] - 6.6]], STEELB, 9.6, { fix: 3 });
  } else {
    // behind the knight: the back of the head, the crest of the brow plate and its spike over his shoulders
    px.ellipse(hp[0], hp[1] - 1, 7, 6.4, NAPE, 1.8, { cast: 1 });
    px.poly([[hp[0] - 5, hp[1] - 4], [hp[0] + 5, hp[1] - 4], [hp[0] + 3.6, hp[1] - 1], [hp[0] - 3.6, hp[1] - 1]], STEEL, 1.9, { fix: 2 });
    px.poly([[hp[0] - 1.2, hp[1] - 5], [hp[0], hp[1] - 10.4], [hp[0] + 1.2, hp[1] - 5]], STEELB, 1.95, { fix: 3 });
  }

  foreLegs();

  // ---------- the empty saddle: the stirrups swinging, the reins streaming ----------
  if (loose) {
    const swing = cl(-(p.bx - p1.bx) * 1.6 + (p1.bob - p.bob) * 0.5, -3, 3), zS = s > 0 ? 6 : 8;
    for (const side of [nS, fS]) {
      const top = [side * 8, by + 0.6], bot = [side * 8 + swing * 0.6 * (side === nS ? 1 : 0.8), by + 11];
      px.part(); px.capsule(top[0], top[1], 0.8, bot[0], bot[1], 0.8, LEATHER, zS, { floor: 1 });
      px.ellipse(bot[0], bot[1] + 1.6, 2.1, 1.7, BRASS, zS + 0.02, { fix: 3 });
      px.ellipse(bot[0], bot[1] + 1.8, 1, 0.8, TAWNY, zS + 0.04, { noLine: true });
    }
    const fl = cl(-(p.bx - p1.bx) * 1.4 + tlag, -3, 3), bit = s > 0 ? [0, by - 5] : Q(0, hh[1] + 4.8, hh[0] + 7.4), wi = Q(0, -9, 2), zR = s > 0 ? 9.7 : 8.4;
    for (const side of [-1, 1]) {
      px.part();
      const b = [bit[0] + side * 1.8, bit[1]], w = [wi[0] + side * 3.4, wi[1]], mid = [(b[0] + w[0]) / 2 + side * 1.2, (b[1] + w[1]) / 2 + 1.6];
      px.capsule(b[0], b[1], 0.6, mid[0], mid[1], 0.6, LEATHER, zR, { floor: 1 });
      px.capsule(mid[0], mid[1], 0.6, w[0], w[1], 0.6, LEATHER, zR, { floor: 1 });
      px.capsule(w[0], w[1], 0.6, w[0] + side * (3 + fl * 0.5), w[1] + 5 + fl * 0.4, 0.5, LEATHER, zR, { floor: 1 });
    }
    return {};
  }

  // ---------- the knight (the side's seat, chest, head and lance, seen head-on / from behind) ----------
  const seat = p.seatY ?? 0, lean = p.lean ?? 0.1, Hy = -8.4 + seat, Cy = Hy - Math.cos(lean) * 9.4;
  const Hs = by + Hy, Cs = by + Cy, hemY = Hs + 5.4;
  const vx = cl((p.bx - p1.bx) * 1.4, -2.4, 2.4), vy = cl(p.bob - p1.bob, -2, 2);
  const sw = cl(-vx * 1.1, -2.4, 2.4), tuft = cl(-vx * 1.5 - 0.4, -2.4, 2.4);
  // BACK stack: what he carries lowest, then legs, fists, the torso, the arms, gear on his back, the head. FRONT: legs, torso, arms, head.
  const zL = s > 0 ? 6.2 : 9, zT = s > 0 ? 6.6 : 10, zA = s > 0 ? 6.8 : 10.3, zG = s > 0 ? 7 : 11, zHd = s > 0 ? 7.2 : 12, zLn = s > 0 ? 7.4 : 9.6;
  // legs in plate, knees up, boots hanging, one each side of the saddle
  for (const side of [nS, fS]) {
    px.part();
    const hip = [side * 5, Hs + 0.6], kn = [side * 7.6, Hs + 5.4 + (side === nS ? 0 : 0.6)], ft = [side * 6.6, Hs + 12.2];
    px.limb([hip, kn, [ft[0], ft[1] - 1]], [2.9, 2.35, 1.9], IRON, zL, { cast: 1, bias: side > 0 ? -1 : 0 });
    px.ellipse(kn[0], kn[1], 2.4, 2.3, IRON, zL + 0.02, { cast: 1 });
    px.dot(kn[0] - 0.4, kn[1] - 0.6, STEELB, zL + 0.04, { fix: 4 });
    px.ellipse(ft[0], ft[1] + (s > 0 ? 0.4 : 0), 2.1, s > 0 ? 1.8 : 1.5, BOOT, zL + 0.05, { floor: 1 });
  }
  // the lance: banded oxblood and cream, a steel head, a pennon; it lies lowest in BACK
  const hand = [nS * 10.6, by - 11 + (p.hand ? p.hand[1] + 11 : 0) + s * D * (p.hand ? p.hand[0] : 4)];
  const la = (p.lance ?? -0.72) + vy * 0.02, d1 = Math.sin(la) + s * D * Math.cos(la);
  const at = (f, lat = 0) => [hand[0] + lat, hand[1] + f * d1];
  px.part();
  for (let f = -9, i = 0; f < 35.99; f += 3.6, i++) px.capsule(...at(f), 1.05, ...at(Math.min(36, f + 3.6)), 1.05, i % 2 ? CREAMC : OX, zLn, { cast: s > 0 ? 1 : 0 });
  px.part();
  px.poly([at(35, -1.4), at(37.4, -2.4), at(44, 0), at(37.4, 2.4), at(35, 1.4)], STEELB, zLn + 0.1, { fix: 3 });
  px.line(...at(36, -0.8), ...at(43, 0), IRONK, zLn + 0.12, { noLine: true });
  px.capsule(...at(33.6), 1.3, ...at(35), 1.3, IRONK, zLn + 0.1, { floor: 1 });
  px.capsule(...at(-9.6), 1.3, ...at(-8.4), 1.3, IRONK, zLn + 0.1, { floor: 1 });
  { const fl = cl(-vx * 1.4 + (p.flut || 0), -2.6, 2.6);
    px.part();
    px.poly([at(31.6), at(31, 3.2 * nS), at(25.6, (5 + fl * 0.6) * nS), at(21, (3.4 + fl * 0.9) * nS), at(24, 1.8 * nS), at(27, 0.6 * nS)], OX, zLn + 0.2, { round: 0.6, cast: 0 });
    px.line(...at(30, 0.8 * nS), ...at(22.6, (3 + fl * 0.8) * nS), BRASS, zLn + 0.24, { noLine: true }); }
  // the far arm: FRONT its fist in the crinet behind the head; BACK down at his side
  { const sh = [fS * 5.4, Cs + 0.9], fist = s > 0 ? [fS * 3.4, by - 6.6] : [fS * 7.2, Hs - 3];
    px.part(); px.limb([sh, [fS * (s > 0 ? 7.4 : 8), (sh[1] + fist[1]) / 2 + 0.6], fist], [2.2, 2, 1.7], IRON, s > 0 ? 6.9 : zA, { cast: s > 0 ? 1 : 0 });
    px.part(); px.ellipse(fist[0], fist[1], 1.8, 1.7, LEATHER, s > 0 ? 6.95 : zA - 0.7); }
  // the trunk: a breastplate under the oxblood surcoat that falls over the thighs
  px.part(); { const tid = px._pid;
    px.poly([[-4.8, Cs - 1.8], [4.8, Cs - 1.8], [5.4, Cs + 3], [5, Hs - 1], [6.2, hemY - 0.4], [4, hemY + 1.6], [1.8, hemY - 0.2], [-0.6, hemY + 1.8], [-2.6 + sw, hemY - 0.2], [-4.8 + sw, hemY + 1.6], [-6.4 + sw, hemY - 0.4], [-5, Hs - 2], [-5.6, Cs + 3]], OX, zT, { round: 0.92, cast: 1 });
    px.toneLine(1.4, Hs - 2, 1.2, hemY - 1.4, -1, tid);
    px.toneLine(-2.4, Hs - 2, -2.6 + sw * 0.7, hemY - 1.4, 1, tid);
    px.line(-5.6 + sw, hemY - 1.2, 5.6, hemY - 1.2, BRASS, zT + 0.04);
    px.poly([[-5.2, Hs - 3.6], [5, Hs - 3.6], [5.1, Hs - 1.8], [-5.3, Hs - 1.8]], LEATHER, zT + 0.05, { round: 0.92 });
    if (s > 0) px.rect(-1, Hs - 3.6, 2, 2, BRASS, zT + 0.06, { fix: 3 }); }
  if (s > 0) {
    px.part(); px.rect(-1, Cs + 3.4, 2, 3, GREY, zT + 0.1, { fix: 3 }); px.dot(-1, Cs + 2.4, GREY, zT + 0.1, { fix: 3 }); px.dot(0, Cs + 2.4, GREY, zT + 0.1, { fix: 3 });
    px.part();
    px.poly([[-5.2, Cs - 3.4], [5.2, Cs - 3.4], [5.6, Cs + 0.2], [-5.6, Cs + 0.4]], IRON, zT + 0.2, { round: 0.9, cast: 1 });
    px.line(-4.8, Cs + 0.6, 5, Cs + 0.4, IRONK, zT + 0.22, { fix: 1 });
  } else {
    px.part(); px.line(0.4, Cs - 1.4, 0.4 + sw * 0.2, Hs - 3.8, OXK, zT + 0.04, { noLine: true });
    px.poly([[-5.2, Cs - 3.4], [5.2, Cs - 3.4], [5.6, Cs + 1.4], [-5.6, Cs + 1.4]], IRON, zG - 0.6, { round: 0.9, cast: 1, edge: true });
    px.line(-4.8, Cs + 1.4, 5, Cs + 1.4, IRONK, zG - 0.58, { fix: 1 });
  }
  // the near arm (his right, the lance hand): shoulder, elbow outboard, fist round the lance
  { const sh = [nS * 5.4, Cs + 0.9], el = [nS * 9.2, (sh[1] + hand[1]) / 2 + 0.8];
    px.part(); px.ellipse(sh[0], sh[1] + 0.2, 4.2, 3.7, IRON, zG, { cast: 1 });
    px.line(sh[0] - 3.2, sh[1] + 1.6, sh[0] + 3.2, sh[1] + 1.6, IRONK, zG + 0.01);
    px.dot(sh[0] - 0.4, sh[1] - 1.6, STEELB, zG + 0.02, { fix: 4 });
    px.part(); px.limb([[sh[0], sh[1] + 0.6], el, hand], [2.4, 2.1, 1.7], IRON, zA, { cast: s > 0 ? 1 : 0 });
    px.ellipse(el[0], el[1], 2, 1.9, IRON, zA + 0.05, { cast: s > 0 ? 1 : 0 });
    px.part(); px.ellipse(hand[0], hand[1], 1.9, 1.9, LEATHER, zA + 0.2);
    const fh = [fS * 5.4, Cs + 0.9];
    px.part(); px.ellipse(fh[0], fh[1] + 0.2, 4.2, 3.7, IRON, zG - 0.05, { bias: -1, cast: 1 });
    px.line(fh[0] - 3.2, fh[1] + 1.6, fh[0] + 3.2, fh[1] + 1.6, IRONK, zG - 0.04, { bias: -1 }); }
  // the head: the oxblood crest over the dome (FRONT) or streaming down the back of it (BACK)
  const hx = 0, hy = Math.round(by - 19.6);
  px.part();
  if (s > 0) {
    px.poly([[hx - 2.8, hy - 11.4], [hx + 2.8, hy - 11.4], [hx + 3.2, hy - 14], [hx + 0.6 + tuft * 0.4, hy - 15.6], [hx - 2.4 + tuft * 0.5, hy - 14.6]], OX, zHd - 0.1, { round: 0.85, cast: 1 });
    px.part(); px.stamp(p.rBlink ? blinkK(SAL_F) : SAL_F, hx, hy, SLEG, zHd, { ax: 6, ay: 12, ball: [6, 6, 7, 7], cast: 2 });
  } else {
    px.stamp(SAL_B, hx, hy, SLEG, zHd, { ax: 6, ay: 12, ball: [6, 6, 7, 7], cast: 2 });
    px.part();
    px.poly([[hx - 3, hy - 11.6], [hx + 3, hy - 11.6], [hx + 3.4, hy - 8], [hx + 3 + tuft * 0.7, hy - 2.4], [hx + 0.6 + tuft, hy + 0.2], [hx - 2.6 + tuft * 0.7, hy - 3.2], [hx - 3.4, hy - 8.4], [hx - 1.4, hy - 15]], OX, zHd + 0.1, { round: 0.85, cast: 1 });
    px.part(); px.line(hx - 0.2 + tuft * 0.4, hy - 11, hx + 0.4 + tuft * 0.8, hy - 1, OXK, zHd + 0.2, { noLine: true });
  }
  px.dot(hx, hy - 10.6, BRASS, zHd + 0.3, { fix: 3 });
  return {};
};

const walk = { ...SIDE.walk };
export const FRONT = { NAME: "gryphon-front", BOX, BONES: HUMAN, draw: make(1), CLIPS: { walk } };
export const BACK = { NAME: "gryphon-back", BOX, BONES: HUMAN, draw: make(-1), CLIPS: { walk } };
