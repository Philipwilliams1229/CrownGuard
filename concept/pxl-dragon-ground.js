// ============ CONCEPT: the DRAGON GROUNDED (its "second life", owner's wishlist) ============
// Knocked out of the sky, wings folded flat along its back, it prowls on foot: a long low
// body, the head low and forward with the jaws ajar, four legs bent and splayed in a
// crocodile crawl, the tail lying along the ground. Pose after PixelLab's grounded dragon
// (reference/pixellab/out/dragon2/side-east.png), sculpted in OUR kit and in OUR dragon's
// look: the same hide, belly plates, wine membranes, spines, spade and the SAME head grid as
// src/render/pix/fig-dragon.js (its tones copied here, its skull grid copied whole, plus a
// jaw-ajar grid made from it).
//
// Facing +x, the anchor of BOX is the ground under the middle of the body. About 172 art px
// from the spade's tip to the snout (the flier is ~160 + spade).
// Clips: idle (6: breathing, a slow tail curl, the head lifting with a low hiss) and
// walk (8: a heavy diagonal-pair prowl IN PLACE, the body rising and dipping a pixel, the hips
// and shoulders rolling, a wave down the tail; four clear legs).
// Not wired anywhere: a concept for the lead. Render:
//   node scripts/concept-render.mjs mod=../../../concept/pxl-dragon-ground clips=idle,walk zoom=4 tag=pxl_drg_x
import { mat, flat } from "../src/render/pix/pix.js";
import { HUMAN, ik, EASE } from "../src/render/pix/rig.js";

// ---- the flier's palette (fig-dragon.js), unchanged ----
const RED = mat("#b4463a"), BELLY = mat("#ecd4a2"), MEM = mat("#6c2630"), MEMF = mat("#501c28"), SPINE = mat("#4e1c28"), HORN = mat("#e8dfc6"), FANG = mat("#f6eedc");
const HORNF = mat("#b0a080");
const EYE = flat("#e8c14a", { emis: true }), EYEH = flat("#fff2a8", { emis: true }), EYE2 = flat("#c06a24"), PUP = flat("#1a1016"), MOUTH = flat("#3a1018");

// ---- the head: fig-dragon.js's grid (jaw shut), and the jaw ajar made from it ----
const HEAD = [
  "....xxx.................................",
  "WW.....xxxx.............................",
  ".WWWw.....xxxx..........................",
  "...WWWWw.....xxxx.LLLL..................",
  "......WWWWWw...xxxLLLLLLL...............",
  ".........wWWWWw.RRLLLLdddLLL............",
  "............wWWWRRRRRdddddddddL.........",
  "..............wRRRRRRdEYYPYYdddLLL......",
  "..............RRRRRRRRdyYPYydRRRLLLLLL..",
  ".......g.....rRRRRRRRRRrdddrRRRRRRRRLHHL",
  ".....ggf....rrRRRRRRRRRRRRRRRRRRRRRRdRRL",
  "...gfff.f..rrrRRRRRRRRRRRRRRRRRRRRRRRRRr",
  ".gffff.ffrrrrRRRRRRrrrrrrrrrrrrrrrrrrrr.",
  "....gffffrrrrRRRrrTrTrTrrTrTrrTrTrrTrT..",
  "......gfgrrrrrrrrrrrrrrrrrrrrrrrrrrrr...",
  ".........ddrrrrrkkccccccccccccccccc.....",
  "............dddrkkkkccccccccccc.........",
  "................kkkkkkkk................",
];
// the lower jaw dropped two pixels: the upper fangs hang over the dark of the mouth, the lower
// fangs stand up from the jaw's rim (the jaw a little shorter than the snout)
const AJAR = [
  ...HEAD.slice(0, 13),
  "....gffffrrrrRRRrrTMTMTMMTMTMMTMTMMTMT..",
  "......gfgrrrrrrrrMMMMMMMMMMMMMMMMMMMM...",
  ".........ddrrrrrrrTMMTMMTMMMTMMTMMT.....",
  "............dddrkkcccccccccccccccc......",
  "..............kkkkkccccccccccccc........",
  "..................kkkkkkkk..............",
];
const LEG = {
  R: { m: RED, fix: 2 }, r: { m: RED, fix: 1 }, d: { m: RED, fix: 0 }, L: { m: RED, fix: 3 }, H: { m: RED, fix: 4 },
  W: { m: HORN, fix: 3 }, w: { m: HORN, fix: 2 }, x: { m: HORNF, fix: 2 },
  Y: { m: EYE }, E: { m: EYEH }, y: { m: EYE2 }, P: { m: PUP }, T: { m: FANG, fix: 4 },
  C: { m: BELLY, fix: 3 }, c: { m: BELLY, fix: 2 }, k: { m: BELLY, fix: 1 },
  f: { m: SPINE, fix: 3 }, g: { m: SPINE, fix: 1 }, M: { m: MOUTH },
};

export const BOX = { w: 192, h: 68, ox: 108, oy: 62 };
export const BONES = HUMAN;            // unused: the beast poses itself (F.sk.p)

const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const frac = (v) => v - Math.floor(v);

// ---- the spine at rest: tail tip -> haunch -> barrel -> chest -> neck, [x, y, radius] ----
const SPINE_REST = [
  [-92, -6.5, 1.3], [-79, -5.2, 2.2], [-65, -6.6, 3.3], [-52, -10.8, 4.6], [-39, -16.5, 6.4], [-27, -22.5, 9],
  [-13, -26, 11.4], [2, -27, 12], [16, -27.5, 12.4],
  [28, -30, 9.2], [37, -31.5, 7.6], [45, -32, 6.6], [52, -31, 6.2],
];
const NT = 5, NN = 9;
const PER = 5;
const spline = (P) => {
  const out = [];
  for (let i = 0; i + 1 < P.length; i++) {
    const p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, P.length - 1)];
    for (let k = 0; k < PER; k++) {
      const t = k / PER, t2 = t * t, t3 = t2 * t, q = [];
      for (let c = 0; c < 3; c++) q.push(0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3));
      q.push(i + t); out.push(q);
    }
  }
  const e = P[P.length - 1]; out.push([e[0], e[1], e[2], P.length - 1]);
  return out;
};
const REST_S = (() => { const s = spline(SPINE_REST), out = [0]; for (let i = 1; i < s.length; i++) out.push(out[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])); return out; })();

// ---- the tube: the body's one skin (fig-dragon.js's, unchanged) ----
const tube = (px, pts, z, paint) => {
  const segs = [];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1e-6;
    const R = Math.max(a[2], b[2]) + 1, G = R * 1.35;
    segs.push([a[0], a[1], a[2], dx, dy, len * len, b[2] - a[2], REST_S[i], REST_S[i + 1] - REST_S[i], a[3], b[3] - a[3], dx / len, dy / len,
      Math.min(a[0], b[0]) - G, Math.max(a[0], b[0]) + G, Math.min(a[1], b[1]) - G, Math.max(a[1], b[1]) + G]);
    x0 = Math.min(x0, a[0] - R, b[0] - R); x1 = Math.max(x1, a[0] + R, b[0] + R); y0 = Math.min(y0, a[1] - R, b[1] - R); y1 = Math.max(y1, a[1] + R, b[1] + R);
  }
  const Q = new Float32Array(segs.length), VX = new Float32Array(segs.length), VY = new Float32Array(segs.length);
  const row = [];
  for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) {
    const y = j + 0.5;
    row.length = 0;
    for (let k = 0; k < segs.length; k++) if (y >= segs[k][15] && y <= segs[k][16]) row.push(k);
    if (!row.length) continue;
    for (let i = Math.floor(x0); i <= Math.ceil(x1); i++) {
      const x = i + 0.5;
      let bq = 1, bs = null, bt = 0, bx = 0, by = 0, br = 1;
      for (const k of row) {
        const s = segs[k];
        if (x < s[13] || x > s[14]) { Q[k] = 9; continue; }
        const t = cl(((x - s[0]) * s[3] + (y - s[1]) * s[4]) / s[5], 0, 1), r = s[2] + s[6] * t;
        const vx = x - s[0] - s[3] * t, vy = y - s[1] - s[4] * t, q = Math.hypot(vx, vy) / r;
        Q[k] = q; VX[k] = vx / r; VY[k] = vy / r;
        if (q < bq) { bq = q; bs = s; bt = t; bx = vx; by = vy; br = r; }
      }
      if (!bs) continue;
      let nx = 0, ny = 0, ws = 0;
      for (const k of row) { const d = Q[k] - bq; if (d > 0.3) continue; const w = Math.exp(-d * 16); nx += VX[k] * w; ny += VY[k] * w; ws += w; }
      const o = paint(bs[7] + bs[8] * bt, bs[9] + bs[10] * bt, (-bx * bs[12] + by * bs[11]) / br, nx / ws, ny / ws);
      if (o) px.dot(x, y, o.m, z, o);
    }
  }
};

// ---- the gait: a heavy diagonal-pair crawl walked in place ----
// each foot's offset in the cycle: near hind with far fore, near fore with far hind
const DUTY = 0.62, STRIDE = 7, LIFT = 4;
const footAt = (g, off) => {
  const q = frac(g + off);
  if (q < DUTY) return { x: STRIDE - 2 * STRIDE * (q / DUTY), lift: 0, sw: 0 };
  const u = (q - DUTY) / (1 - DUTY);
  return { x: -STRIDE + 2 * STRIDE * EASE.io(u), lift: LIFT * Math.sin(Math.PI * u), sw: Math.sin(Math.PI * u) };
};
const OFF = { nh: 0, ff: 0.04, nf: 0.5, fh: 0.54 };
// the body dips as each diagonal pair lands and rises over the planted feet; hips and shoulders roll
const motion = (p) => {
  if (p.mode !== 1) {
    const t = p.t || 0;
    const breath = Math.sin(TAU * t);
    return { bob: -0.5 * breath, hip: 0, sho: 0, swell: 0.9 * breath, lift: Math.pow(0.5 - 0.5 * Math.cos(TAU * (t - 0.1)), 1.4), curl: 0.5 - 0.5 * Math.cos(TAU * (t + 0.15)), wave: 0, g: 0, walk: 0, t };
  }
  const g = p.g;
  return { bob: 1.1 * Math.cos(TAU * 2 * (g - 0.08)), hip: 0.9 * Math.sin(TAU * g), sho: 0.9 * Math.sin(TAU * (g + 0.5)), swell: 0, lift: 0, curl: 0, wave: 1, g, walk: 1, t: 0 };
};

const spineAt = (m) => {
  const P = SPINE_REST.map((q) => [q[0], q[1], q[2]]);
  // the hips carry the tail's root, the shoulders the neck's
  const roll = [0, 0, 0.1, 0.3, 0.6, 1, 0.8, 0.4, 0.1, 0, 0, 0, 0], rollS = [0, 0, 0, 0, 0, 0, 0, 0.3, 0.8, 1, 0.8, 0.5, 0.2];
  for (let i = 0; i < P.length; i++) {
    const onBody = i >= 3 && i <= 10 ? 1 : i === 2 ? 0.4 : i > 10 ? 0.5 : 0.1;
    P[i][1] += m.bob * onBody + m.hip * roll[i] + m.sho * rollS[i];
  }
  // the tail: a lazy wave running down it, lifting only (it lies on the ground); the swing toward and
  // away from us reads as the tail shortening and lengthening
  if (m.wave) for (let i = 0; i <= NT; i++) {
    const k = NT - i, A = [0, 0.7, 1.3, 1.9, 2.4, 2.8][k], ph = TAU * (m.g - 0.1 - 0.11 * k);
    P[i][1] -= A * (0.5 + 0.5 * Math.sin(ph));
    P[i][0] += A * 0.7 * Math.cos(ph);
  }
  // the idle tail curl: the tip lifts and hooks up
  if (m.curl) { const c = m.curl; P[0][1] -= 7 * c; P[0][0] += 4 * c; P[1][1] -= 3.5 * c; P[1][0] += 1 * c; P[2][1] -= 1.2 * c; }
  // the neck: steadier than the body (the head is held), swaying a pixel; the idle head lift
  for (let i = NN; i < P.length; i++) {
    const k = i - NN + 1;
    P[i][1] -= m.bob * 0.15 * k;
    if (m.walk) P[i][0] += 0.35 * k * Math.sin(TAU * (m.g - 0.05 * k));
    P[i][1] -= m.lift * [1, 2.6, 4.2, 5.2][k - 1];
    P[i][0] += m.lift * [0, 0.5, 1, 1.4][k - 1];
  }
  P[8][2] += 0.9 * m.swell; P[7][2] += 0.5 * m.swell; P[9][2] += 0.4 * m.swell;
  return P;
};

// ---- a folded wing: the arm folded zig-zag at the front of the back, the fingers lying back toward
// the tail, the membrane in pleats between them (each pleat lit, a fold's shade under each bone) ----
const fillPoly = (px, pts, z, fn) => {
  let y0 = 1e9, y1 = -1e9;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) {
    const py = j + 0.5, xs = [];
    for (let a = 0; a < pts.length; a++) {
      const p = pts[a], q = pts[(a + 1) % pts.length];
      if ((p[1] <= py && q[1] > py) || (q[1] <= py && p[1] > py)) xs.push(p[0] + ((py - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    }
    xs.sort((a, b) => a - b);
    for (let s = 0; s + 1 < xs.length; s += 2) for (let i = Math.ceil(xs[s] - 0.5); i <= Math.floor(xs[s + 1] - 0.5); i++) { const o = fn(i + 0.5, py); if (o) px.dot(i + 0.5, py, o.m, z, o); }
  }
};
const WINGN = [0, -0.55, 0.83];
const foldedWing = (px, sh, b, lag, near, settle) => {
  const M = near ? MEM : MEMF, dx = near ? 0 : 3, dy = near ? 0 : -2.5, z = near ? 4 : 0.5;
  const P = (x, y, l = 0) => [x + dx, y + dy + b + lag * l - settle * (l ? 1 : 0.4)];
  const R = P(14 + sh * 0.3, -35), E = P(2, -41.5), W = P(11, -50.5);
  const T = [P(-30, -47, 0.4), P(-47, -44, 0.7), P(-60, -39.5, 0.9), P(-68, -34.5, 1)], B = P(-34, -28.5, 0.5);
  const ang = (q) => Math.atan2(q[1] - W[1], q[0] - W[0]);
  const A = [...T.map(ang), ang(B)];
  px.part();
  fillPoly(px, [W, ...T, B, R], z, (x, y) => {
    const a = Math.atan2(y - W[1], x - W[0]);
    // which pleat (between bone i and bone i + 1), and where in it (0 under the upper bone)
    let best = 0, q = 0;
    for (let k = 0; k + 1 < A.length; k++) { const lo = A[k], hi = A[k + 1]; const u = (a - lo) / (hi - lo); if (u >= -0.05 && u <= 1.05) { best = k; q = cl(u, 0, 1); break; } }
    const fix = q < 0.22 ? 1 : q < 0.7 ? (best % 2 ? 2 : 3) : 2;
    return { m: M, fix: near ? fix : Math.max(0, fix - 1), n: WINGN, cast: 0 };
  });
  // the trailing edge between the tips, a tone down
  const edge = [...T, B];
  for (let i = 0; i + 1 < edge.length; i++) px.line(edge[i][0], edge[i][1], edge[i + 1][0], edge[i + 1][1], M, z + 0.01, { fix: 1, n: WINGN });
  const bo = { vb: -0.28, bias: near ? 0 : -1, cast: 0, floor: 1, noSeam: true };
  px.part();
  for (const t of T) px.capsule(W[0], W[1], 1.3, t[0], t[1], 0.6, RED, z + 0.1, bo);
  px.part();
  px.capsule(R[0], R[1], 3.2, E[0], E[1], 2.4, RED, z + 0.2, bo);
  px.capsule(E[0], E[1], 2.4, W[0], W[1], 1.9, RED, z + 0.22, bo);
  px.part();
  px.poly([[W[0] - 0.6, W[1] + 0.4], [W[0] + 2.2, W[1] - 3.8], [W[0] + 2.2, W[1] + 1]], HORN, z + 0.3, { fix: near ? 3 : 1 });
};

// ---- a leg: hip / shoulder -> knee / elbow -> ankle / wrist -> toes, one welded tube; claws ----
const ANK = 3.8;
const legPts = (root, foot, l1, l2, side, flen) => {
  const A = [foot.x, -ANK - foot.lift];
  const mid = ik(root[0], root[1], A[0], A[1], l1, l2, side).mid;
  const droop = 0.25 + 0.75 * foot.sw;               // the toes hang as the foot swings
  const toe = foot.sw > 0.02 ? [A[0] + flen * Math.cos(droop), Math.min(-3, A[1] + flen * Math.sin(droop))] : [A[0] + flen, -3];
  return [root, mid, A, toe];
};
const drawLeg = (px, pts, rad, z, near, BID) => {
  const o = near ? { vb: -0.28, cast: 1, floor: 1 } : { vb: -0.28, bias: -1, cast: 1, floor: 1 };
  px.limb(pts, rad, RED, z, o);
  const t = pts[3], up = pts[2][1] < -ANK - 0.5;
  px.body(0); px.part();
  const C = near ? HORN : HORNF, fx = near ? 3 : 2;
  for (let i = 0; i < 3; i++) {
    const cx = t[0] - 2.4 + i * 1.9 + 1, cy = t[1] + 0.6;
    if (up) px.line(cx, Math.min(cy, -2.5), cx + 0.6, Math.min(cy + 1.4, -1.5), C, z + 0.05, { fix: fx });
    else px.line(cx, Math.min(cy, -2.5), cx + 1.2, -1.5, C, z + 0.05, { fix: fx });
  }
  if (near && BID) px.body(1);
};

export const draw = (px, { sk }, o = {}) => {
  const p = sk.p, m = motion(p), sun = o.flip ? 1 : -1;
  const P = spineAt(m), pts = spline(P);
  const b = m.bob;
  // what lies on the back (the wing tips) settles a beat behind the body
  const lagB = m.walk ? 1.1 * Math.cos(TAU * 2 * (m.g - 0.2)) - b : 0;
  const settle = m.walk ? 0 : 0.8 * Math.max(0, Math.sin(TAU * (m.t - 0.05)));   // the idle: the wings lift a hair as it breathes in
  const H = [-25, -21 + b + m.hip], S = [20, -20.5 + b + m.sho];
  const F = m.walk ? { nh: footAt(m.g, OFF.nh), ff: footAt(m.g, OFF.ff), nf: footAt(m.g, OFF.nf), fh: footAt(m.g, OFF.fh) } : null;
  const still = { x: 0, lift: 0, sw: 0 };
  const foot = (k, x0) => { const f = F ? F[k] : still; return { ...f, x: x0 + f.x }; };
  const FAR = [3, -1.5];

  // ---- the far wing and the far legs, a tone down, behind the body
  foldedWing(px, m.sho, b, lagB, false, settle);
  {
    const Hf = [H[0] + FAR[0], H[1] + FAR[1]], Sf = [S[0] + FAR[0], S[1] + FAR[1]];
    const fh = foot("fh", -24 + FAR[0]), ff = foot("ff", 25 + FAR[0]);
    px.part(); drawLeg(px, legPts(Hf, fh, 13, 11.5, -1, 6.5), [5.6, 4, 2.8, 1.6], 1, false);
    px.part(); drawLeg(px, legPts(Sf, ff, 12, 10, 1, 5.5), [4.8, 3.6, 2.6, 1.5], 1, false);
  }

  // ---- the spines down the neck, back and tail; the tail's spade
  px.part();
  for (let Sx = 8; Sx < REST_S[REST_S.length - 1] - 6; Sx += 7) {
    let i = 1; while (i < REST_S.length - 1 && REST_S[i] < Sx) i++;
    const a = pts[i - 1], c = pts[i], t = (Sx - REST_S[i - 1]) / (REST_S[i] - REST_S[i - 1] || 1);
    const x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t, r = a[2] + (c[2] - a[2]) * t, u = a[3] + (c[3] - a[3]) * t;
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, tx = (c[0] - a[0]) / l, ty = (c[1] - a[1]) / l, nx = ty, ny = -tx;
    const h = u < NT ? 1.6 + u * 0.7 : u < 8.4 ? 5.6 : 4.4, hw = u < NT ? 1.3 + u * 0.2 : 2.5;
    const bx = x + nx * (r - 1.5), by = y + ny * (r - 1.5);
    px.poly([[bx - tx * hw, by - ty * hw], [bx + tx * hw, by + ty * hw], [bx + nx * (h + 1.5) - tx * h * 0.55, by + ny * (h + 1.5) - ty * h * 0.55]], SPINE, 1.5, { fix: 2, n: [0, -0.4, 0.9] });
  }
  {
    const e = pts[0], q = pts[2], l = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1, dx = (e[0] - q[0]) / l, dy = (e[1] - q[1]) / l, nx = -dy, ny = dx;
    const at = (f, s) => [e[0] + dx * f + nx * s, e[1] + dy * f + ny * s];
    px.poly([at(-1, 1.2), at(0.5, 5.4), at(9.5, 0), at(-1, 0)], SPINE, 1.6, { fix: sun * nx + ny < 0 ? 3 : 1 });
    px.poly([at(-1, -1.2), at(0.5, -5.4), at(9.5, 0), at(-1, 0)], SPINE, 1.6, { fix: sun * nx + ny < 0 ? 1 : 3 });
  }

  // ---- ONE body: the tail, barrel and neck in one skin; the haunch, the shoulder and the near legs
  // welded into it (the overlap line keeps a leg over the flank its own shape)
  const Lx = 0.6018 * sun, Ly = -0.6218, Lz = 0.5015;
  const BID = px.body(1);
  tube(px, pts, 2, (Sx, u, sv, nx, ny) => {
    const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny)), n = [nx, ny, nz];
    // the plates: a thin line under the tail, a wide band under the barrel, the throat
    const th = u < 1 ? 2 : u < 4 ? 0.7 - (u - 1) * 0.08 : u < 8 ? 0.46 - (u - 4) * 0.02 : u < 9 ? 0.38 - (u - 8) * 0.12 : 0.26;
    if (sv > th) return { m: BELLY, n, vb: 0.3, bias: frac(Sx / 5.2) < 0.2 ? -1 : 0, cast: 1, floor: 1 };
    const lv = nx * Lx + ny * Ly + nz * Lz;
    return { m: RED, n, vb: -0.28, bias: sv > th - 0.13 ? -1 : lv > 0.9 ? 1 : 0, cast: 1, floor: 1 };
  });
  px.ellipse(H[0] + 1, H[1] - 3, 9, 7.4, RED, 2.5, { rot: 0.45, round: 0.72, vb: -0.2, edge: true, cast: 1, floor: 1, weld: 4 });
  px.ellipse(S[0] - 1, S[1] - 3, 7, 7.5, RED, 2.5, { rot: -0.3, round: 0.7, vb: -0.2, cast: 1, floor: 1, weld: 4 });
  px.body(0);
  // the near legs stand OFF the flank (their own part, so they cast on it and take its edge line):
  // their roots sit inside the haunch and shoulder, which are welded into the body above
  {
    const nh = foot("nh", -24), nf = foot("nf", 25);
    px.part(); drawLeg(px, legPts(H, nh, 13, 11.5, -1, 6.5), [6.2, 4.6, 3.2, 1.8], 2.6, true, 0);
    px.part(); drawLeg(px, legPts(S, nf, 12, 10, 1, 5.5), [5.4, 4.3, 3, 1.7], 2.62, true, 0);
  }

  // ---- the near wing, folded over the back
  foldedWing(px, m.sho, b, lagB, true, settle);

  // ---- the head, on whole pixels: the jaws ajar on the prowl, shut at rest, opening as it lifts its head
  const N = P[P.length - 1], hx = Math.round(N[0]), hy = Math.round(N[1]);
  const ajar = m.walk ? true : m.lift > 0.55;
  px.part();
  px.stamp(ajar ? AJAR : HEAD, hx, hy, LEG, 6, { ax: 15, ay: 12, ball: [20, 9, 21, 10] });
  return { marks: { nose: [hx + 24, hy - 3], mouth: [hx + 19, hy + 3] } };
};

export const CLIPS = {
  idle: { n: 6, ms: 3000, loop: true, pose: (ph) => ({ mode: 0, t: ph }) },
  walk: { n: 8, ms: 1300, loop: true, pose: (ph) => ({ mode: 1, g: ph }) },
};
