// FIX PASS (the advisor's recipe, lieutenants-r1.md "Fix pass"): the stoop held ~0.72-0.78 rad nose-down with the
// wings folded (fold 2) for three frames; the near wing's coverts and leading edge a cooler blue-grey than the body.
// ============ CONCEPT: the Gryphon Marshal, option B "the white gryphon" (art/briefs/lieutenants-r1.md) ============
// A whole copy of src/render/pix/fig-gryphon.js (the owner's approved gryphon: wings, bounce beat, golden-eagle head,
// the held flying legs, BOX 126 x 86, the `loose` variant) with the barding, colours, rider and gear changed, never the
// beat or the size. The beast: a pale silver-white gryphon of a rarer breed (white head and breast, silver-grey wing
// coverts, slate-tipped flight feathers, a pale horn beak, the golden cere and eye kept), lighter SCALE barding (a scale
// peytral and crupper and a scale crinet, brass-edged) in place of the plate. The rider: the Iron knight as the Marshal's
// man (blued plate, oxblood surcoat with a brass hem), a WINGED helm with a brass crown band and an oxblood cape with a
// brass hem streaming behind (the Lord Marshal's crowned helm and cape, echoed), a dark war-horn banded in brass on a baldric at his
// hip (he calls the gryphon riders with it in the game) and an arming sword raised in place of the lance.
// Clips: idle / walk (the approved 8-frame wingbeat, the sword carried raised), attack (the sword blow from the saddle:
// the beast rears, he draws the blade back over his shoulder, the downstroke drives in and he cuts down and forward,
// `hit` 0.5), special (the DIVE: a climb, the wings fold back, a steep stoop nose-down, wings snap open at the bottom with
// the talons and blade striking, `hit` 0.5, then the climb out on hard beats; the body pitches through the `pitch` pose).
import { mat, flat } from "../src/render/pix/pix.js";
import { stampFace } from "../src/render/pix/bowlayers.js";
import { HUMAN, sampleKeys, ik } from "../src/render/pix/rig.js";

// B: the white breed. TAWNY is the silver-white lion body now, MANE the grey breast and tufts, WING / WINGD the
// silver coverts and the slate flight feathers (kept dark enough to read against a pale sky and the grass)
const TAWNY = mat("#d6d6d2"), CREAM = mat("#f2f0ea"), MANE = mat("#aeb0b8"), WING = mat("#a6aab6"), WINGD = mat("#7a7e8e"), GOLD = mat("#d8a838", { contrast: 1.2 });
const STEEL = mat("#8a90a0", { contrast: 1.3 }), STEELB = mat("#c4c8d0", { contrast: 1.3 }), IRON = mat("#6c7280", { contrast: 1.25 }), IRONK = mat("#3c4048", { contrast: 1.1 });
const OX = mat("#7a2a2c", { contrast: 1.1 }), OXK = mat("#561c20"), BRASS = mat("#c8a040", { contrast: 1.2 }), LEATHER = mat("#5a3c28"), GREY = mat("#8e94a2", { contrast: 1.2 }), CREAMC = mat("#e6dfd0");
const TROUS = mat("#9ea0aa");   // LG1: the eagle forelegs' dark-feathered "trousers"
const HOOF = mat("#3e3230", { contrast: 1.2, floor: 1 });   // LG1: dark horn hooves on the hind legs
const IVORY = mat("#5a4636", { contrast: 1.25 }), HELMW = mat("#d4d8e0", { contrast: 1.25 });   // B: the war-horn (dark aurochs horn: ivory vanished on the white beast), the helm's wings
const SKIN = mat("#e0b088"), EYEK = flat("#2a1c2c"), BROW = mat("#4a3426"), BOOT = mat("#2a2a30", { contrast: 1.2, floor: 1 });
const EYE = flat("#f0c040", { emis: true }), PUPIL = flat("#1a1016"), SMEAR = flat("#fff3d2", { emis: true, line: "#c8ccd8" }), SMEAR2 = flat("#c8d2e4", { emis: true, line: "#9aa4bc" });

export const BOX = { w: 126, h: 86, ox: 62, oy: 76 };   // LG1: 8 px taller at the bottom for the hanging legs (was h 78). R2 variation 1: 14 px wider at the back (the laid-back wing reaches further behind); was w 112, ox 48
export const BONES = HUMAN;                  // unused: a flier poses itself

const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

// ---- the eagle's head (HEAD TAKE 1, a faithful golden eagle), facing +x: a flat crown under the steel brow
// plate, whose dark underside p is the overhanging brow ridge; the gold-orange eye E (e the pupil) sunk in its
// shadow d; the yellow cere Y and gape y running back under the eye; a long horn beak H (h its shade, m the
// mouth line, L the lower mandible, k the hard hooked tip); the face's cream warms to tawny hackles N / T / t
// at the nape, ragged tips breaking the outline at the back and lying down over the neck ----
const HORN = mat("#9a907e", { contrast: 1.2 }), NAPE = mat("#e2ded4"), EYEO = flat("#f4a830", { emis: true }), MOUTH = flat("#5a2228");
const HEAD = [
  "..........PPPPP........",
  "......CCCCPPPPPPPP.....",
  "....NNCCCCPPPPPPPPPP...",
  "..TNNNCCCCCppppppppp...",
  "TTtNNCCCCCCddEedYYYQQ..",
  ".TTNNNCCCCCCdddcYQHHHH.",
  "..TtNNCCCCCCyyyyyhHHHHH",
  "TTTtNNcCCCCCCCCcmmmmmhk",
  ".TTtNNNcCCCCCCcLLLLL.kk",
  "..TttNNccCCCcccLL....k.",
  ".TTtTNNcccccccc........",
  "..TttTN................",
  "....t.T................",
];
const swap = (rows, map) => rows.map((r, i) => map[i] ?? r);
const CRY = swap(HEAD, { 7: "TTTtNNcCCCCCCCCcoooohhk", 8: ".TTtNNNcCCCCCCcoooo..kk", 9: "..TttNNccCCCccLLLL...k.", 10: ".TTtTNNccccccLL........" });
const BLINKH = swap(HEAD, { 4: "TTtNNCCCCCCddppdYYYQQ.." });
const HLEG = {
  C: { m: CREAM }, c: { m: CREAM, bias: -1 }, d: { m: CREAM, fix: 1 }, N: { m: NAPE }, T: { m: TAWNY }, t: { m: TAWNY, bias: -1 },
  P: { m: STEEL }, p: { m: STEEL, fix: 0 }, E: { m: EYEO }, e: { m: PUPIL }, Y: { m: GOLD }, y: { m: GOLD, fix: 1 },
  H: { m: HORN }, Q: { m: HORN, bias: 1 }, h: { m: HORN, bias: -1 }, L: { m: HORN, bias: -1 }, m: { m: HORN, fix: 0 }, k: { m: HORN, fix: 0 }, o: { m: MOUTH },
};

// ---- the wing's four keys (relative to the shoulder; from the old rig, x 1.25): 0 high, 1
// driving down, 2 low, 3 swept back and rising. E elbow, W wrist, T the five primary tips, B where
// the trailing edge meets the flank. Flattened to [Ex,Ey,Wx,Wy,T0x,T0y..T4x,T4y,Bx,By] ----
const LOWER = 1;   // R2 dial: 0 = A fixed's raised keys, 1 = the lowered ones below
const BACK = 0;    // R2 dial: how far back (art px) the knight, his seat and the saddle cloth sit
// the raised keys (0 high, 1 driving, 5 swept back) laid back and down: the wrist stays below his shoulders and the
// primaries rise only behind his back, so his helmet and face stay clear (pre-scale units, as KEYS)
const KEYS_LOW = {
  0: { E: [-2.3, -2.5], W: [-5.3, -5.2], T: [[-8.7, -17.6], [-10.8, -16.9], [-12.9, -14.8], [-14.6, -12.1], [-15.9, -8.7]], B: [-12, -1] },
  1: { E: [-1.8, -2.5], W: [-4, -4.5], T: [[-7, -16.9], [-9.5, -16.2], [-12.1, -14.2], [-13.8, -10.7], [-14.6, -6.6]], B: [-12, 0] },
  5: { E: [-3, -2.5], W: [-4.85, -4.5], T: [[-9.1, -13.5], [-11.2, -12.1], [-12.9, -10], [-14.2, -7.3], [-15.1, -3.8]], B: [-12, 0] },
};
const lerpK = (a, b, t) => (b ? { E: mix(a.E, b.E, t), W: mix(a.W, b.W, t), T: a.T.map((v, i) => mix(v, b.T[i], t)), B: mix(a.B, b.B, t) } : a);
const KEYS = [
  { E: [-2.5, -6.5], W: [-2.5, -14], T: [[-3.5, -25.5], [-7.5, -27.5], [-11.5, -27], [-15, -25], [-17.5, -21.5]], B: [-12, -1] },
  { E: [-2, -5.5], W: [1.5, -11], T: [[6, -20.5], [2.5, -23], [-1, -23.5], [-4.5, -22.5], [-8, -20]], B: [-12, 0] },   // option A: driving down from straight up, so mid-stroke never points at the head
  { E: [0, -1], W: [4, 2.5], T: [[11.5, 7], [9, 12], [4.5, 15], [0, 16], [-4.5, 14.5]], B: [-12, 1] },   // FIX: 1.5, downstroke level, toward the viewer
  { E: [0, 3.5], W: [5, 8], T: [[14, 13], [10.5, 16.5], [6, 18], [1.5, 18], [-3, 16.5]], B: [-12, 1] },   // option A: spread down and forward
  { E: [-3, -4], W: [-1.5, 1], T: [[-5, 9], [-7.5, 8], [-9.5, 6.5], [-11, 4.5], [-12, 2]], B: [-12, 1] },   // FIX: 2.5, upstroke level, a folded M draped on the flank
  { E: [-4, -3], W: [-3, -9.5], T: [[-9, -17], [-12.5, -17], [-15.5, -15.5], [-18, -13], [-19.5, -10]], B: [-12, 0] },
].map((k, ki) => lerpK(k, KEYS_LOW[ki], LOWER)).map((k) => [...k.E, ...k.W, ...k.T.flat(), ...k.B].map((v, i) => (i % 2 === 0 ? v * (v < 0 ? 2.1 : 1.5) : v * 1.3)));
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
// R4 (owner: "a simple bounce loop ... Up, hit ceiling, down, hit floor"): the beat is a PING-PONG. wp 0 -> 2 is the
// downstroke as before (keys 0 high, 1 driving, 2 level, 3 low); wp 2 -> 4 runs the SAME poses back up (mirror),
// so the folded upstroke (key 4) and the swept-back key 5 are never drawn. The spline's ends reflect (key 1 before
// key 0, key 2 after key 3), so the path is the same both ways.
const bounce = (wp) => { const m4 = ((wp % 4) + 4) % 4; return m4 > 2 ? 4 - m4 : m4; };
const shape = (wp, fold) => {
  // knots: bounce(wp) [0, 1, 1.5, 2] -> key index [0 .. 3]
  const m = bounce(wp), w = Math.min(2.999999, m < 1 ? m : 1 + (m - 1) * 2);
  const ref = (j) => (j < 0 ? -j : j > 3 ? 6 - j : j);
  const i = Math.floor(w), t = w - i, k = (j) => KEYS[ref(i + j)];
  const f = k(0).map((_, n) => cr(k(-1)[n], k(0)[n], k(1)[n], k(2)[n], t));
  // B: the dive folds the wing (fold 0 the beat, 1 swept back and raised: key 5, 2 folded on the flank: key 4)
  const g = (fold || 0) > 0 ? (fold <= 1 ? f.map((v, n) => v + (KEYS[5][n] - v) * fold) : KEYS[5].map((v, n) => v + (KEYS[4][n] - v) * Math.min(1, fold - 1))) : f;
  const pt = (n) => [g[n], g[n + 1]];
  return { E: pt(0), W: pt(2), T: [pt(4), pt(6), pt(8), pt(10), pt(12)], B: pt(14) };
};

// ---- OPTION A, the layered eagle wing: drawn in rows the way a real bird's wing reads, front to back:
//   the leading edge (marginal coverts: a pale rounded ridge, scale-flecked, so the wing has a thickness),
//   the lesser coverts (light), the greater + primary coverts (mid, a scalloped shingle edge with a dark
//   line under it), the secondaries (squared, dark, a darker band along the scalloped trailing edge, a line
//   between each), the primaries (five long, darkest, each its own feather, separate at the tips with sky
//   between). No armour on the wing. Every row is lit by the one sun on one flat wing normal, its tone set
//   by a bias, so the rows keep their order under any sun.
const LEAD = mat("#e8e7e0");
// FIX (advisor): the near wing a step cooler and darker than the white body, so it lines against the barrel and lifts the sword
const LEADN = mat("#b8c0cc"), WINGN = mat("#9099ac");   // FIX: the pale band (lead and lesser coverts)
const WG = 1.12;                                   // the wing's span against today's (the brief allows ~15%)
const N_W = [-0.12, -0.3, 0.95];                   // the wing's surface normal (tone 3 at noon, before the bias)
const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
// R3 reading 2: how much the wing is drawn BROAD now, 1 while it is up (the beat from 2.6 round to 1.25: high, driving,
// swept back and rising), 0 through the downstroke (drawn as the base). Keys and timing are the base's.
const ss = (t) => { const u = cl(t, 0, 1); return u * u * (3 - 2 * u); };
const raised = (wp) => ss((1.25 - bounce(wp)) / 0.6);   // R4: on the bounce, the way up is the way down
const BROAD = { fan: 0.42, short: 0.2, bow: 0.3, under: 0.28, cov: 0.17, pcov: 0.18, les: 0.12, hand: 0.15 };
const wing = (px, R, wp, wp1, wp2, zIn, far, steelOn, avoid, helm, folds = [0, 0, 0]) => {
  const LEAD_ = far ? LEAD : LEADN, WING_ = far ? WING : WINGN;
  const r = raised(wp) * (1 - cl(folds[0], 0, 1));
  const span = Array.isArray(zIn) ? 34 : 0, z0 = Array.isArray(zIn) ? zIn[0] : zIn;
  const A = shape(wp, folds[0]), A1 = shape(wp1, folds[1]), A2 = shape(wp2, folds[2]), dk = far ? -1 : 0, sc = (far ? 0.9 : 1) * WG;
  const P = (v) => [R[0] + v[0] * sc, R[1] + v[1] * sc];
  const E = P(A.E), W = P(A.W), B = P(A2.B);
  // depth: the near wing runs from behind the barrel at its root to in front of the knight at its tip; through the
  // DOWNSTROKE (the beat from 0.85 to 3.15) everything past the root comes forward of the barrel, the near legs and the saddle cloth
  // (LOW_Z), so the stroke sweeps down past the belly instead of vanishing behind it. It stays behind the
  // knight's leg (z 8) there: the seated leg is always in front of the wing root and coverts.
  // R2: past its root the near wing lies IN FRONT of the knight (IN_Z: over his leg, surcoat, torso, helmet and lance
  // arm, under the lance, which is lifted to 11), but always behind the eagle's head (avoid: the head's box, z 6)
  const IN_Z = 10.75;
  const zAt = (x, y) => {
    if (!span) return z0;
    // R3 (owner: "make sure the down stroke of the wing covers the guy's leg"): through the downstroke (1 - r) the
    // ramp to IN_Z starts nearer the root (4.5 -> 1.5 px) and is shorter (3.5 -> 2), so the wing is over his knee and
    // shin too (they sat 5-6 px from the root, inside the old ramp, so the leg showed through)
    const dn = 1 - r, z = zIn[0] + (IN_Z - zIn[0]) * cl((Math.hypot(x - R[0], y - R[1]) - 4.5 + 3 * dn) / (3.5 - 1.5 * dn), 0, 1);
    if (helm && helm(x, y)) return Math.min(z, 9.3);   // R3: the raised wing rises BEHIND his helmet and crest, never over them
    return avoid && avoid(x, y) ? Math.min(z, 5.9) : z;
  };
  // the primaries trail a beat late, but only partly (TIP_LAG): the full lag left the downstroke folded at the belly
  const TIP_LAG = 0.2;   // FIX: was 0.45; a lagged tip from the key before cancelled the drawn level keys
  const T = A1.T.map((t, i) => P([A.W[0] + mix([A.T[i][0] - A.W[0], A.T[i][1] - A.W[1]], [t[0] - A1.W[0], t[1] - A1.W[1]], TIP_LAG)[0], A.W[1] + mix([A.T[i][0] - A.W[0], A.T[i][1] - A.W[1]], [t[0] - A1.W[0], t[1] - A1.W[1]], TIP_LAG)[1]]));
  {
    const ex = W[0] - E[0], ey = W[1] - E[1], el = Math.hypot(ex, ey) || 1;
    const ch = T.reduce((a, t) => a + Math.abs(ex * (t[1] - E[1]) - ey * (t[0] - E[0])) / el, 0) / T.length, want = 10 * sc;
    if (ch < want && ch > 0.5) { const g = Math.min(2.5, want / ch); for (const t of T) { t[0] = W[0] + (t[0] - W[0]) * g; t[1] = W[1] + (t[1] - W[1]) * g; } }
  }
  const T2 = A2.T.map((t, i) => { const a = mix(A.T[i], t, 0.35), e = mix(A.E, A2.E, 0.35); return P([A.E[0] + (a[0] - e[0]) * 0.9, A.E[1] + (a[1] - e[1]) * 0.9]); });
  // R3 reading 2: the raised wing's primaries close their fan up toward the outermost (the most upright) and come in
  // shorter, about the wrist; the trailing edge's inner tip goes with them, so the secondaries fill a fuller chord
  if (r > 0) {
    const a0 = Math.atan2(T[0][1] - W[1], T[0][0] - W[0]);
    const close = (t, i) => {
      const vx = t[0] - W[0], vy = t[1] - W[1];
      let da = Math.atan2(vy, vx) - a0; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      const L = Math.hypot(vx, vy) * (1 - BROAD.short * r * (0.4 + 0.15 * i)), a = a0 + da * (1 - BROAD.fan * r);
      t[0] = W[0] + Math.cos(a) * L; t[1] = W[1] + Math.sin(a) * L;
    };
    T.forEach(close); T2.forEach(close);
  }
  // the arm (wrist -> elbow -> shoulder) by arc length, and the trailing edge (inner primary -> flank), bowed toward the elbow
  const l1 = Math.hypot(W[0] - E[0], W[1] - E[1]), l2 = Math.hypot(E[0] - R[0], E[1] - R[1]);
  const armAt = (u) => { const s = u * (l1 + l2); return s <= l1 ? mix(W, E, s / (l1 || 1)) : mix(E, R, (s - l1) / (l2 || 1)); };
  const bow = (t) => mix(mix(T2[4], B, t), E, Math.sin(Math.PI * t) * (0.3 - BROAD.bow * r));
  const NS = 6, Aj = [], Sj = [], Mj = [];
  for (let j = 0; j <= NS; j++) { Aj.push(armAt(j / NS)); Sj.push(bow(j / NS)); }
  for (let j = 0; j < NS; j++) {                    // each secondary's rounded tip, pushed out from the arm
    const m = mix(Sj[j], Sj[j + 1], 0.5), o = nrm(mix(Aj[j], Aj[j + 1], 0.5), m);
    Mj.push([m[0] + o[0] * 0.9, m[1] + o[1] * 0.9]);
  }
  const Ht = mix(W, T[0], 0.3 + BROAD.hand * r), Hi = T.map((_, i) => mix(Ht, mix(W, E, 0.1), i / 4));
  const lay = (pts, m, bias, dz) => px.poly(pts, m, z0 + dz, { n: N_W, bias: bias + dk, cast: 0, zOf: (x, y) => zAt(x, y) + dz });
  const fl = (a, b, m, bias, dz) => {
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
    for (let s = 0; s <= n; s++) { const x = a[0] + ((b[0] - a[0]) * s) / (n || 1), y = a[1] + ((b[1] - a[1]) * s) / (n || 1); px.dot(x, y, m, zAt(x, y) + dz, { n: N_W, bias: bias + dk, cast: 0 }); }
  };
  px.part();
  // a dark underlayer to the primaries' middles, so no sky shows between rows (only between the primaries' tips)
  lay([R, E, W, Ht, ...T.map((t, i) => mix(Hi[i], t, 0.6 + BROAD.under * r)), ...Sj], WINGD, -1, 0);   // R2: a step lighter
  // the primaries, innermost first: each a long tapered feather, its inner edge drawn dark where it lies on the next
  const inward = nrm(T[0], T[4]);
  for (let i = 4; i >= 0; i--) {
    const h = Hi[i], t = T[i], d = nrm(h, t);
    let q = [-d[1], d[0]]; if (q[0] * inward[0] + q[1] * inward[1] < 0) q = [-q[0], -q[1]];
    const F = mix(h, t, 0.8), wr = 1.9, wt = 1.25, dz = 0.004 * (5 - i);
    lay([[h[0] - q[0] * wr, h[1] - q[1] * wr], [h[0] + q[0] * wr, h[1] + q[1] * wr], [F[0] + q[0] * wt, F[1] + q[1] * wt], [t[0] + d[0] * 0.6, t[1] + d[1] * 0.6], [F[0] - q[0] * wt, F[1] - q[1] * wt]], WINGD, 0, dz);   // R2: a step lighter
    const a = mix(h, t, 0.3);
    fl([a[0] + q[0] * 1.5, a[1] + q[1] * 1.5], [F[0] + q[0] * 0.9, F[1] + q[1] * 0.9], WINGD, -2, dz + 0.001);
  }
  // the secondaries: squared, a darker band along the scalloped trailing edge, a line between each
  for (let j = 0; j < NS; j++) {
    const dz = 0.025;
    lay([Aj[j], Aj[j + 1], Sj[j + 1], Mj[j], Sj[j]], WINGD, 0, dz);   // R2: a step lighter
    lay([mix(Aj[j], Sj[j], 0.8), mix(Aj[j + 1], Sj[j + 1], 0.8), Sj[j + 1], Mj[j], Sj[j]], WINGD, -1, dz + 0.001);   // FIX: no lines between secondaries
  }
  // the greater coverts over the secondaries' roots and the primary coverts over the primaries' roots: one row of
  // shingles, its rounded tips scalloped, a dark line under the scallops
  const low = [];
  for (let j = NS; j >= 0; j--) {
    low.push(mix(Aj[j], Sj[j], 0.4 + BROAD.cov * r));
    if (j > 0) low.push(mix(mix(Aj[j - 1], Aj[j], 0.5), Mj[j - 1], 0.52 + BROAD.cov * r));
  }
  for (let i = 4; i >= 0; i--) {
    low.push(mix(Hi[i], T[i], 0.27 + BROAD.pcov * r));
    if (i > 0) low.push(mix(mix(Hi[i], Hi[i - 1], 0.5), mix(T[i], T[i - 1], 0.5), 0.33 + BROAD.pcov * r));
  }
  lay([Ht, ...Aj, ...low], WING_, 0, 0.04);
  // FIX: a 2-px pale wing-bar along the greater-covert tips (the scallop edge and the row just inside it)
  const ctr = mix(W, E, 0.5);
  for (let k = 0; k + 1 < low.length; k++) {
    fl(low[k], low[k + 1], LEAD_, 1, 0.041);
    const a = mix(low[k], ctr, 0.12), b = mix(low[k + 1], ctr, 0.12);
    fl(a, b, LEAD_, 0, 0.042);
    if (r > 0.5) { const a2 = mix(low[k], ctr, 0.22), b2 = mix(low[k + 1], ctr, 0.22); fl(a2, b2, LEAD_, 0, 0.043); }   // R3: a 3-px bar while up
  }
  // the lesser coverts: the light row under the leading edge, flecked
  const les = Aj.map((a, j) => mix(a, Sj[j], 0.18 + BROAD.les * r)).reverse();
  lay([mix(W, Ht, 0.6), ...Aj, ...les, mix(Hi[2], T[2], 0.12 + BROAD.les * r)], LEAD_, 0, 0.05);
  for (let j = 0; j < NS; j++) { const m = mix(mix(Aj[j], Aj[j + 1], 0.5), mix(Sj[j], Sj[j + 1], 0.5), 0.12 + (j % 2) * 0.05); px.dot(m[0], m[1], LEAD_, zAt(...m) + 0.051, { n: N_W, bias: -1 + dk, cast: 0 }); }
  // the leading edge: the marginal coverts as a pale rounded ridge (a thickness, read from the front too),
  // casting a thin shade on the row below, flecked like scales
  px.part(); const lid = px._pid;
  for (const [a, b, ra, rb] of [[mix(R, E, 0.15), E, 1.9, 1.6], [E, W, 1.6, 1.35], [W, Ht, 1.35, 0.9]])
    px.capsule(a[0], a[1], ra * (far ? 0.9 : 1), b[0], b[1], rb * (far ? 0.9 : 1), LEAD_, zAt(...a) + 0.07, { zb: zAt(...b) + 0.07, limb: false, noSeam: true, bias: dk, cast: 1 });
  for (let s = 0.15; s < 0.95; s += 0.16) { const m = armAt(1 - s); px.tone(m[0] + 0.3, m[1] + 0.6, -1, lid); }
  return { W, T };
};

// ---- the rider (the Iron knight of fig-cavalier.js, seated, lance raised) ----
const RB = { thigh: 7, shin: 6, spine: 9.4, upper: 5.5, fore: 5.3 };
const SALLET = [
  "......MMMMM.....",
  "....MMMMMMMMM...",
  "...MMWWMMMMMMM..",
  "..KKKKKKKKKKKKK.",
  "MMMMMMMMMMMMMMMM",
  "MMmmmmmmmmmmmmmm",
  "MMMMsSSbbSbbS...",
  "MMMMsSSSESSSEN..",
  "mMMMsSSSSSSSSN..",
  ".mMMBBBBBBBSS...",
  "..mMBBBBBBBBS...",
  "...mBBBBBBBB....",
];
const blink = (rows) => rows.map((r) => r.replace(/E/g, "e"));
const SLEG = {
  M: { m: IRON }, W: { m: IRON, bias: 1 }, K: { m: BRASS, fix: 3 }, m: { m: IRONK }, B: { m: IRON, bias: -1 }, S: { m: SKIN }, s: { m: SKIN, bias: -1 }, N: { m: SKIN, bias: 1 },
  b: { m: BROW, fix: 1 }, E: { m: EYEK }, e: { m: SKIN, fix: 0 },
};

const rider = (px, F, B, info) => {
  const p = F.sk.p, p1 = F.lag1.p;
  const H = add(B, [-3.4, -8.4 + (p.seatY ?? 0)]);
  const lean = p.lean ?? 0.1, sp = RB.spine;
  const C = [H[0] + Math.sin(lean) * sp, H[1] - Math.cos(lean) * sp];
  const N = [C[0] + Math.sin(lean) * 1.6 + 1.2 + (p.rHx ?? 0), C[1] - 1.8 + (p.rHy ?? 0)];
  const tw = p.rTwist ?? 0.2, sN = [C[0] - 2.8 + tw * 1.4, C[1] + 0.9], sF = [C[0] + 2.8 - tw * 1.4, C[1] - 0.1];
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  const vx = cl((p.bx - p1.bx) * 1.4, -2.4, 2.4), vy = cl((p.bob - p1.bob), -2, 2);

  // the near leg in plate, the knee drawn up and gripping, the boot hanging
  const hp = [H[0] - 0.6, H[1] + 0.6], ft = [H[0] + 2.6 + (p.knee ?? 0), H[1] + 12.4];
  const lg = ik(hp[0], hp[1], ft[0], ft[1], RB.thigh, RB.shin, -1);
  px.part();
  px.limb([hp, lg.mid, [lg.end[0], lg.end[1] - 1]], [2.9, 2.35, 1.9], IRON, 8, { cast: 1 });
  px.part();
  px.ellipse(lg.mid[0] + 0.5, lg.mid[1], 2.6, 2.4, IRON, 8.02, { cast: 1 });
  px.dot(lg.mid[0] + 0.6, lg.mid[1] - 0.6, STEELB, 8.04, { fix: 4 });
  px.capsule(lg.end[0] - 0.4, lg.end[1] - 0.2, 2, lg.end[0] + 3.2, lg.end[1] + 0.8, 1.6, BOOT, 8.05, { floor: 1 });

  // the far arm: its fist in the crinet before him
  const grip = add(B, [9.4 + (p.hx ?? 0) * 0.4, -11 + (p.hy ?? 0) * 0.5]);
  const fa = ik(sF[0], sF[1], grip[0], grip[1], RB.upper, RB.fore, 1);
  px.part();
  px.limb([sF, fa.mid, fa.end], [2.2, 2, 1.7], IRON, 7.6, { bias: -1 });
  px.part(); px.ellipse(fa.end[0], fa.end[1], 1.8, 1.8, LEATHER, 7.7, { bias: -1 });

  // the trunk: a breastplate under an oxblood surcoat that falls over the thighs and the saddle
  const hemY = H[1] + 5.4, sw = cl(-vx * 1.1, -2.4, 2.4);
  px.part(); const tab = px._pid;
  px.poly([[C[0] - 4.8, C[1] - 1.8], [C[0] + 4.8, C[1] - 1.8], [C[0] + 5.4, C[1] + 3], [H[0] + 5, H[1] - 1], [H[0] + 6.2, hemY - 0.4], [H[0] + 4, hemY + 1.6], [H[0] + 1.8, hemY - 0.2],
    [H[0] - 0.6, hemY + 1.8], [H[0] - 2.6 + sw, hemY - 0.2], [H[0] - 4.8 + sw, hemY + 1.6], [H[0] - 6.4 + sw, hemY - 0.4], [H[0] - 5, H[1] - 2], [C[0] - 5.6, C[1] + 3]], OX, 8.5, { round: 0.92, cast: 1 });
  px.toneLine(H[0] + 1.4, H[1] - 2, H[0] + 1.2, hemY - 1.4, -1, tab);
  px.toneLine(H[0] - 2.4, H[1] - 2, H[0] - 2.6 + sw * 0.7, hemY - 1.4, 1, tab);
  px.line(H[0] - 5.6 + sw, hemY - 1.2, H[0] + 5.6, hemY - 1.2, BRASS, 8.54);
  px.poly([[H[0] - 5.2, H[1] - 3.6], [H[0] + 5, H[1] - 3.6], [H[0] + 5.1, H[1] - 1.8], [H[0] - 5.3, H[1] - 1.8]], LEATHER, 8.55, { round: 0.92 });
  px.rect(H[0] + 1.4, H[1] - 3.6, 2, 2, BRASS, 8.56, { fix: 3 });
  px.part();
  const c0 = [C[0] + 1, C[1] + 3.4];                                    // the tower on his breast
  px.rect(c0[0], c0[1], 2, 3, GREY, 8.6, { fix: 3 }); px.dot(c0[0], c0[1] - 1, GREY, 8.6, { fix: 3 }); px.dot(c0[0] + 1, c0[1] - 1, GREY, 8.6, { fix: 3 });
  px.part();
  px.poly([[C[0] - 5.2, C[1] - 3.4], [C[0] + 5.2, C[1] - 3.4], [C[0] + 5.6, C[1] + 0.2], [C[0] - 5.6, C[1] + 0.4]], IRON, 8.7, { round: 0.9, cast: 1 });
  px.line(C[0] - 4.8, C[1] + 0.6, C[0] + 5, C[1] + 0.4, IRONK, 8.72, { fix: 1 });
  for (const [s, zz, bs] of [[sF, 7.7, -1], [sN, 9.2, 0]]) {            // round pauldrons
    px.part();
    px.ellipse(s[0] + 0.2, s[1] + 0.2, 4.2, 3.7, IRON, zz, { bias: bs, cast: 1 });
    px.line(s[0] - 3.2, s[1] + 1.6, s[0] + 3.4, s[1] + 1.6, IRONK, zz + 0.01, { bias: bs });
    px.dot(s[0] + 0.6, s[1] - 1.6, STEELB, zz + 0.02, { fix: 4 });
  }

  // B: the oxblood cape (the Marshal's, echoed) from his shoulders, streaming back a beat late, a brass hem
  const tuft = cl(-vx * 1.5 - 0.4, -2.4, 2.4), tv = cl(-vy * 1.0, -1.4, 1.4);
  px.part(); const cape = px._pid;
  const capeP = [[C[0] - 3.4, C[1] - 3.2], [C[0] + 1.4, C[1] - 3.6], [C[0] - 0.6, C[1] + 3], [H[0] - 3.6, H[1] + 2.4], [H[0] - 9 + tuft, H[1] + 3.6 + tv],
    [H[0] - 13.4 + tuft * 1.6, H[1] + 0.4 + tv * 1.2], [C[0] - 12 + tuft * 1.4, C[1] + 0.6 + tv * 0.6], [C[0] - 7.4 + tuft * 0.5, C[1] - 2.2]];
  px.poly(capeP, OX, 7.3, { round: 0.7, cast: 1 });
  px.toneLine(C[0] - 4, C[1] - 1, H[0] - 8 + tuft, H[1] + 2.6 + tv, -1, cape);
  px.line(H[0] - 3.6, H[1] + 2.4, H[0] - 9 + tuft, H[1] + 3.6 + tv, BRASS, 7.32);
  px.line(H[0] - 9 + tuft, H[1] + 3.6 + tv, H[0] - 13.4 + tuft * 1.6, H[1] + 0.4 + tv * 1.2, BRASS, 7.32);
  // the winged helm: the face under it, then the steel wings at its side (far one behind, darker), a beat late
  px.part();
  stampFace(px, p.rBlink ? blink(SALLET) : SALLET, hx, hy, SLEG, 9.5, 9.5, { ax: 7, ay: 12, cast: 2, ball: [8, 6, 8, 7] }, "SsNEelb");
  px.dot(hx + 2, hy - 10.6, BRASS, 9.6, { fix: 3 });
  const hw = (dx, z, bias) => {
    const w = (x, y) => [hx + dx + x + tuft * (y < -12 ? 0.4 : 0.15), hy + y + tv * (y < -12 ? 0.4 : 0)];
    px.part(); const id = px._pid;
    px.poly([w(-2, -11), w(-4.6, -15.4), w(-8.4, -18.4), w(-7.6, -15.6), w(-10.6, -15.4), w(-8.2, -13), w(-10.4, -11.6), w(-6.4, -10.4), w(-3.2, -8.6)], HELMW, z, { round: 0.5, cast: 1, bias });
    px.toneLine(...w(-3.4, -10.4), ...w(-7.8, -15.4), -1, id);
    px.toneLine(...w(-3.6, -9.6), ...w(-8.4, -12.4), -1, id);
  };
  hw(3.2, 9.3, -1);
  hw(0, 9.62, 0);

  // B: the baldric from his far shoulder to his near hip, the ivory war-horn hung on it, swinging a beat late
  px.part();
  px.line(sF[0] - 0.4, sF[1] + 1, H[0] - 4.4, H[1] - 3.2, LEATHER, 8.76);
  px.line(sF[0] + 0.4, sF[1] + 1.4, H[0] - 3.6, H[1] - 2.8, LEATHER, 8.76);
  // the horn rides high on his near side, under the sword arm, its bell forward (so the downstroke wing does not hide it all)
  const hs = sw * 0.4, hm = [H[0] - 4.4, H[1] - 3.6], hc = [H[0] + 0.2, H[1] - 0.6 + hs * 0.3], hb = [H[0] + 5 + hs, H[1] - 2.6];
  px.part();
  px.capsule(...hm, 0.6, ...hc, 1.05, IVORY, 8.8, { cast: 1 });
  px.capsule(...hc, 1.05, ...hb, 2, IVORY, 8.8, { cast: 1 });
  px.dot(hb[0] + 0.6, hb[1], LEATHER, 8.81, { noLine: true });
  px.dot(hm[0], hm[1], BRASS, 8.82, { fix: 3 });
  px.line(hc[0] - 0.2, hc[1] - 1, hc[0] + 0.4, hc[1] + 1, BRASS, 8.82, { fix: 3 });
  px.line(hb[0] - 0.6, hb[1] - 1.6, hb[0] + 0.2, hb[1] + 1.6, BRASS, 8.82, { fix: 3 });

  // the near arm and the sword: a brass crossguard and pommel, a steel blade with a dark fuller
  const hand = add(B, p.hand ?? [4, -11]);
  const na = ik(sN[0], sN[1], hand[0], hand[1], RB.upper, RB.fore, 1);
  const hd = na.end, la = (p.sword ?? -1.3) + vy * 0.02, d = [Math.cos(la), Math.sin(la)], nn = [-d[1], d[0]];
  const at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
  const BL = 16;
  px.part();
  px.poly([at(2.2, -1.4), at(BL - 2, -1.2), at(BL + 0.8, 0), at(BL - 2, 1.2), at(2.2, 1.4)], IRON, 11, { fix: 2, cast: 1 });
  px.line(...at(2.6, -0.6), ...at(BL - 1, -0.4), STEELB, 11.02, { fix: 4, noLine: true });
  px.part();
  px.capsule(...at(1.6, -2.6), 0.75, ...at(1.6, 2.6), 0.75, BRASS, 11.1, { fix: 3 });
  px.capsule(...at(-1.6), 0.7, ...at(1), 0.7, LEATHER, 11.05);
  px.ellipse(...at(-2.4), 1.1, 1.1, BRASS, 11.1, { fix: 3 });
  px.part();
  // B: armZ lifts the near arm over the raised near wing (10.75) while the sword is cocked back over his shoulder
  const az = p.armZ ?? 0;
  px.ellipse(sN[0] - 0.2, sN[1] + 0.2, 2.4, 2.2, IRON, 10.4 + az, { cast: 0, bias: 1 });
  px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 0.6], na.mid, hd], [2.4, 2.1, 1.7], IRON, 10.5 + az, { cast: 1 });
  px.ellipse(na.mid[0], na.mid[1], 2, 1.9, IRON, 10.55 + az, { cast: 1 });
  px.part();
  px.ellipse(hd[0], hd[1], 1.9, 1.9, LEATHER, 10.7 + az);
  px.tag(null);
  info.lance = { hd, d, nn, len: BL };
};

// ---- the beast ----
const talons = (px, ft, spread, z, bias, dark, dir = [0, 1]) => {
  // LG1 (owner: "the long foot with sharp talons at the end", never a reaching hand): a bird's foot in the foot's own
  // frame (dir down the foot, fw its front): three toes drooping DOWN off the end, each a gold toe then a long dark
  // claw curving down and BACK under the foot like a hook; the back toe a short spur. spread 0 closed .. 1 open
  const fw = [dir[1], -dir[0]], A = (b, u, v) => [b[0] + dir[0] * u + fw[0] * v, b[1] + dir[1] * u + fw[1] * v], s = spread;
  for (const [ku, kv, cu, cv] of [[2.2, 1.3 + s * 0.9, 1.3, -1.2], [2.7, 0.2 + s * 0.3, 1.2, -1.4], [1.9, -0.9 - s * 0.4, 1.0, -1.1], [0.4, -1.8 - s * 0.3, 0.9, -0.7]]) {
    const k = A(ft, ku, kv), c = A(k, cu, cv);
    px.capsule(ft[0], ft[1], 0.9, k[0], k[1], 0.7, GOLD, z, { bias, cast: 0 });
    px.capsule(k[0], k[1], 0.6, c[0], c[1], 0.4, IRONK, z + 0.01, { bias, cast: 0, floor: 1 });
  }
  void dark;
};

const IN_Z_NEAR = 10.75;   // R2: over the whole knight, his lance arm included; the lance itself is lifted to 11
// B: the dive pitches the whole figure about the body (pitch rad, + nose down). The sculptor has no turn, so a stand-in
// Pix turns every point it is given about the pivot (ellipses turn with it, stamped grids only move: the eagle's head
// and the knight's face stay upright, fine at the dive's 40 degrees)
const tilted = (px, cx, cy, a) => {
  if (!a) return px;
  const c = Math.cos(a), s = Math.sin(a);
  const T = (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  const U = (x, y) => [cx + (x - cx) * c + (y - cy) * s, cy - (x - cx) * s + (y - cy) * c];
  const fo = (o) => (o && o.zOf ? { ...o, zOf: (x, y) => o.zOf(...U(x, y)) } : o);
  const W = {
    poly: (pts, m, z, o) => px.poly(pts.map((q) => T(...q)), m, z, fo(o)),
    rect: (x, y, w, h, m, z, o) => px.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map((q) => T(...q)), m, z, fo(o)),
    capsule: (ax, ay, ra, bx, by, rb, m, z, o) => px.capsule(...T(ax, ay), ra, ...T(bx, by), rb, m, z, o),
    limb: (pts, r, m, z, o) => px.limb(pts.map((q) => T(...q)), r, m, z, o),
    ellipse: (x, y, rx, ry, m, z, o = {}) => px.ellipse(...T(x, y), rx, ry, m, z, { ...o, rot: (o.rot || 0) + a }),
    line: (ax, ay, bx, by, m, z, o) => px.line(...T(ax, ay), ...T(bx, by), m, z, o),
    dot: (x, y, m, z, o) => px.dot(...T(x, y), m, z, o),
    tone: (x, y, d, id) => px.tone(...T(x, y), d, id),
    toneLine: (ax, ay, bx, by, d, id) => px.toneLine(...T(ax, ay), ...T(bx, by), d, id),
    stamp: (rows, x, y, lg, z, o) => px.stamp(rows, ...T(x, y), lg, z, o),
  };
  return new Proxy(px, { get: (t, k) => W[k] || (typeof t[k] === "function" ? t[k].bind(t) : t[k]) });
};

export const MUST = [["nearArm", "notOver", "eyes"]];
export const draw = (px0, F, o = {}) => {
  const { sk, lag1, lag2 } = F, p = sk.p, p1 = lag1.p, p2 = lag2.p;
  const loose = o.variant === "loose" || o.variant === "riderless";
  const B = [Math.round(p.bx ?? 0), Math.round(-22 + (p.bob ?? 0))];
  const px = tilted(px0, B[0], B[1], p.pitch ?? 0), folds = [p.fold ?? 0, p1.fold ?? 0, p2.fold ?? 0];
  const info = { tilt: [B[0], B[1], p.pitch ?? 0] };
  const rel = (x, y) => [B[0] + x, B[1] + y];
  const tlag = cl(p1.bob - p.bob, -2, 2) * 0.6 + cl(p2.bob - p.bob, -3, 3) * 0.4;

  // the far wing, in shade, set back and up
  wing(px, rel(0.8, -8), p.wp, p1.wp, p2.wp, 1, true, true, null, null, folds);

  // the far legs: lion hind trailing, eagle fore tucked
  const lg = p.leg ?? 0.5, tl = p.talon ?? 0.5;
  const hind = (ox, oy, z, far) => {
    // LG1: the lion's hind leg HANGS: the knee (stifle) a little forward and down under the haunch, the hock back,
    // the lower leg down and the paw dangling loose. lg 0 tucked (the attack's wind-up), 0.5 hanging (flight),
    // 1 streaming back (the strike); gv the give (+ lifts it a touch)
    const bias = far ? -1 : 0, hp = rel(-11 + ox, 5 + oy);
    // the far one hangs more under the belly, its lower leg more upright, so the two read apart
    const K = { 0: [[2.4, 4], [-0.6, 7.6], [0.4, 11]], 0.5: far ? [[2.6, 5.4], [0, 9.8], [0.4, 13.8]] : [[1.8, 6.2], [-2.8, 10.8], [-3.4, 15.4]], 1: [[-2, 4.6], [-7.6, 6.4], [-11.6, 8]] };
    const a = lg <= 0.5 ? K[0] : K[0.5], b = lg <= 0.5 ? K[0.5] : K[1], t = lg <= 0.5 ? lg / 0.5 : (lg - 0.5) / 0.5;
    const J = a.map((v, i) => mix(v, b[i], t)), g = p.give ?? 0;
    const kn = rel(-11 + ox + J[0][0], 5 + oy + J[0][1] - g * 0.4), hk = rel(-11 + ox + J[1][0] + g * 0.4, 5 + oy + J[1][1] - g * 1.0), pw = rel(-11 + ox + J[2][0] + g * 0.9, 5 + oy + J[2][1] - g * 1.4);
    // the lion's hind leg: ONE welded limb (hip, knee, hock, paw) of the beast's one body
    // LG1 hooves (owner: "Add some hooves on those back legs. They look nubby. No change on the length though"): the
    // slim shank ends at the fetlock F, a short pastern angles forward to a dark horn hoof with a lit front wall and a
    // flat sole, a tuft of feathering hangs at the back of the fetlock. The sole sits where the paw's did (2.5 past pw
    // along the shank), so hip to sole is unchanged. L(u, v): u down the shank from pw, v toward the leg's front
    const pd = nrm(hk, pw), fw = [pd[1], -pd[0]], L = (u, v) => [pw[0] + pd[0] * u + fw[0] * v, pw[1] + pd[1] * u + fw[1] * v];
    const F = L(-1.5, 0);
    px.limb([hp, kn, hk, F], [4.2, 2.7, 1.7, 1.5], TAWNY, z, { bias, cast: 1, weld: far ? 0 : 3, weldRoot: far ? 0 : 5 });
    px.capsule(...F, 1.4, ...L(-0.3, 0.5), 1.2, TAWNY, z + 0.01, { bias, cast: 0 });                       // the pastern
    px.poly([L(-2, -1.2), L(-0.2, -2.9), L(0.9, -2.5), L(0.4, -1.4), L(-0.6, -0.9)], MANE, z + 0.015, { bias: bias - 1, cast: 0 });   // the fetlock tuft
    px.poly([L(-0.3, -1.2), L(-0.3, 1.3), L(2.5, 2.7), L(2.5, -1.5)], HOOF, z + 0.02, { bias, cast: 0, floor: 1 });   // the hoof
    px.line(...L(0.1, 1.2), ...L(2, 2.2), HORN, z + 0.025, { bias, noLine: true });                    // its lit front wall
  };
  const fore = (ox, oy, z, far) => {
    // LG1 take 2 (owner: "the forearm goes practically in line parallel with the body, then the long foot with sharp
    // talons at the end"): the dark-feathered upper leg leaves the breast and runs FORWARD nearly level (about 10
    // degrees below the body's line), then at the joint the LONG scaly golden foot hangs DOWN, nearly upright, longer
    // than the upper part, talons hooked under it. tl 0 tucked (wind-up), 0.3 the flight pose, 1 thrown forward (the
    // strike: the foot swings forward, rake drags it down, the talons open); g the give (+ lifts it a touch)
    const bias = far ? -1 : 0, th = rel(7 + ox, 6.5 + oy);   // the root low on the breast, so the upper leg runs UNDER the chest and out past it
    // [joint, foot end] from the root
    const K = { 0: [[5, 1], [4.5, 6.5]], 0.3: [[12.6, 1.4], [14.4, 10]], 1: [[10.4, -1.6], [16.4, 1]] };   // review: the joint well in front of the chest, the forearm jutting out level past it
    const a = tl <= 0.3 ? K[0] : K[0.3], b = tl <= 0.3 ? K[0.3] : K[1], t = tl <= 0.3 ? tl / 0.3 : (tl - 0.3) / 0.7;
    const J = a.map((v, i) => [v[0] + (b[i][0] - v[0]) * t, v[1] + (b[i][1] - v[1]) * t]), g = p.give ?? 0;
    const kn = rel(7 + ox + J[0][0], 6.5 + oy + J[0][1] - g * 0.3), ft = rel(7 + ox + J[1][0] - g * 0.3, 6.5 + oy + J[1][1] - g * 1.1 + (p.rake ?? 0) * 7);
    // the feathered "trousers" (one welded limb with the body), then the golden foot, a scale or two on it
    px.limb([th, kn], [3.2, 2.1], TROUS, z, { bias, cast: 1, weld: far ? 0 : 3, weldRoot: far ? 0 : 5 });
    px.capsule(kn[0], kn[1], 1.8, ft[0], ft[1], 1.05, GOLD, z + 0.01, { bias, wrap: true });   // the foot tapers from the knuckle
    px.ellipse(kn[0] + 0.3, kn[1] + 0.4, 2.1, 1.9, GOLD, z + 0.012, { bias, cast: 0 });   // the knuckle at the joint
    const fd = nrm(kn, ft);
    for (const u of [0.3, 0.6]) px.dot(kn[0] + (ft[0] - kn[0]) * u - fd[1] * 0.7, kn[1] + (ft[1] - kn[1]) * u + fd[0] * 0.7, GOLD, z + 0.02, { bias: bias - 1, noLine: true });
    talons(px, ft, cl(0.35 + (tl > 0.6 ? (tl - 0.6) * 1.5 : 0), 0, 1), z + 0.02, bias, false, fd);
  };
  // the beast is one body: no part shadows or edges another (plate, cloth, head and wings keep theirs)
  const BID = px.body(1);
  hind(4.2, -1.6, 2, true);    // LG1: the far hind hangs a step forward of the near one
  fore(-2.2, -2.6, 2, true);   // LG1: the far foreleg a little behind and higher than the near one

  // the lion's tail, a dark tuft at its end, trailing a beat late
  const tw = (p.tail ?? 0) + tlag;
  const tp = [rel(-15.6, -1.6), rel(-21, -1.8 + tw * 0.4), rel(-27, -3.4 + tw * 1), rel(-32, -6.4 + tw * 1.8)];
  px.capsule(tp[0][0], tp[0][1], 2.3, tp[1][0], tp[1][1], 1.9, TAWNY, 2.5, { cast: 1 });
  px.capsule(tp[1][0], tp[1][1], 1.9, tp[2][0], tp[2][1], 1.5, TAWNY, 2.5, { cast: 1 });
  px.capsule(tp[2][0], tp[2][1], 1.5, tp[3][0], tp[3][1], 1.3, TAWNY, 2.5, { cast: 1 });
  px.ellipse(tp[3][0] - 1.4, tp[3][1] - 1, 3.2, 2.6, MANE, 2.6, { rot: -0.6, cast: 1, floor: 1 });
  px.poly([[tp[3][0] - 2, tp[3][1] - 2.4], [tp[3][0] - 5.2, tp[3][1] - 4.4 + tw * 0.4], [tp[3][0] - 3.4, tp[3][1] + 0.6], [tp[3][0] - 6.4, tp[3][1] - 0.2 + tw * 0.3]], MANE, 2.62, { floor: 1 });

  // the lion's barrel and haunch, the feathered eagle breast, a paler belly
  const body = BID;
  px.capsule(...rel(5, -0.2), 7.2, ...rel(-9, 0.8), 6.2, TAWNY, 4, { cast: 1 });
  px.ellipse(...rel(-11, 1.2), 6.2, 6.6, TAWNY, 4, { cast: 1, rot: 0.2 });
  px.ellipse(...rel(7.6, -1), 7.6, 8.2, MANE, 4.1, { cast: 1 });
  for (const [x, y] of [[4, -6], [7, -6.6], [10, -5], [5.4, -2.6], [8.4, -1.4], [11, 0.6], [4.4, 2.4], [7.6, 3.4]]) px.toneLine(...rel(x - 1.4, y), ...rel(x + 0.2, y + 1.6), -1, body);
  px.capsule(...rel(2, 5.4), 1.5, ...rel(-9, 5.8), 1.2, CREAM, 4.05, { cast: 0 });
  px.dot(...rel(-8, -3), TAWNY, 4.2, { fix: 4, noLine: true });
  // B: lighter SCALE barding: a scale crupper over the rump and a scale peytral over the breast, each edged in brass
  const scales = (x0, x1, y0, y1, id) => { for (let y = y0, r = 0; y <= y1; y += 1.7, r++) for (let x = x0 + (r % 2); x <= x1; x += 2) px.tone(...rel(x, y), -1, id); };
  px.body(0); px.part(); const cru = px._pid;
  px.poly([rel(-7.4, -6), rel(-14, -5.6), rel(-17.6, -1), rel(-15.8, 1.6), rel(-11, 0), rel(-8.4, -2.6)], STEEL, 4.5, { round: 0.6, cast: 1 });
  scales(-16, -8, -5, 0.4, cru);
  px.line(...rel(-15.8, 1.2), ...rel(-11, -0.4), BRASS, 4.52, { fix: 3 });
  px.line(...rel(-11, -0.4), ...rel(-8.4, -2.8), BRASS, 4.52, { fix: 3 });
  px.part(); const pey = px._pid;
  px.poly([rel(6.2, -5), rel(10.6, -2.8), rel(12.4, 2.4), rel(10.6, 7.2), rel(6.8, 6.4), rel(7.6, 0.4)], STEEL, 4.6, { round: 0.7, cast: 1 });
  scales(7, 11.6, -3.6, 6, pey);
  px.line(...rel(10.8, -2.4), ...rel(12.2, 2.4), BRASS, 4.62, { fix: 3 });
  px.line(...rel(12.2, 2.4), ...rel(10.6, 6.8), BRASS, 4.62, { fix: 3 });

  // the neck: cream feathers, a steel crinet of lames down its back
  const hh = [14.4 + (p.hx ?? 0), -12.4 + (p.hy ?? 0)];
  px.body(1);
  px.capsule(...rel(8.4, -4), 6, ...rel(hh[0] - 1.6, hh[1] + 3.2), 4.4, CREAM, 4.3, { cast: 1 });
  px.body(0); px.part();
  for (const t of [0.15, 0.5, 0.85]) {
    const a = mix([8.4, -4], [hh[0] - 1.6, hh[1] + 3.2], t);
    px.capsule(...rel(a[0] - 2.2, a[1] - 4.2), 1.3, ...rel(a[0] + 0.4, a[1] - 4.8), 1.1, STEEL, 4.5, { cast: 1 });
    px.dot(...rel(a[0] - 0.6, a[1] - 4.6), BRASS, 4.52, { fix: 3, noLine: true });
  }
  void p2;

  // the eagle's head, its steel brow plate and spike, the eye alight
  px.part();
  px.stamp(p.blinkH ? BLINKH : (p.cry ?? 0) > 0.5 ? CRY : HEAD, rel(hh[0], hh[1])[0], rel(hh[0], hh[1])[1], HLEG, 6, { ax: 11, ay: 6, ball: [12, 5, 10, 7], cast: 1 });
  px.part();
  px.poly([rel(hh[0] + 0.4, hh[1] - 6), rel(hh[0] - 0.4, hh[1] - 10.4), rel(hh[0] + 2.6, hh[1] - 6.4)], STEELB, 6.2, { fix: 3 });

  // the saddle cloth, dagged, the tower on it; the saddle itself rides it
  px.part();
  const sd = [-4.2 - BACK, -7.6 + Math.round(BACK * 0.15)];
  px.poly([rel(sd[0] - 6.6, sd[1]), rel(sd[0] + 4.2, sd[1] - 0.6), rel(sd[0] + 4.8, sd[1] + 5.4), rel(sd[0] + 3.4, sd[1] + 8.6), rel(sd[0] + 2.2, sd[1] + 6.6), rel(sd[0] + 0.8, sd[1] + 9),
    rel(sd[0] - 0.6, sd[1] + 6.8), rel(sd[0] - 2, sd[1] + 9), rel(sd[0] - 3.4, sd[1] + 6.8), rel(sd[0] - 5, sd[1] + 8.6), rel(sd[0] - 6.4, sd[1] + 5)], OX, 6, { round: 0.6, cast: 1 });
  px.rect(...rel(sd[0] - 1.6, sd[1] + 1.8), 3, 4, GREY, 6.1, { fix: 3 });
  px.dot(...rel(sd[0] - 1.6, sd[1] + 0.8), GREY, 6.1, { fix: 3 }); px.dot(...rel(sd[0] + 0.4, sd[1] + 0.8), GREY, 6.1, { fix: 3 });

  // the near legs
  px.body(1);
  hind(0, 0, 5, false);
  fore(0, 0, 5, false);
  px.body(0);

  // the near wing, then the knight in front of it
  const hz = rel(hh[0], hh[1]), avoid = (x, y) => x > hz[0] - 7 && x < hz[0] + 13 && y > hz[1] - 11 && y < hz[1] + 7;
  // R3: the knight's helmet and crest box (as rider() places his head), so the wing passes behind them, never over
  let helm = null;
  if (!loose) {
    const Hh = [B[0] - BACK - 3.4, B[1] + Math.round(BACK * 0.15) - 8.4 + (p.seatY ?? 0)], ln = p.lean ?? 0.1;
    const Ch = [Hh[0] + Math.sin(ln) * RB.spine, Hh[1] - Math.cos(ln) * RB.spine];
    const hx = Math.round(Ch[0] + Math.sin(ln) * 1.6 + 1.2 + (p.rHx ?? 0)), hy = Math.round(Ch[1] - 1.8 + (p.rHy ?? 0));
    helm = (x, y) => x > hx - 13 && x < hx + 10 && y > hy - 16 && y < hy + 1;
  }
  const nw = wing(px, rel(3.4, -7.4), p.wp, p1.wp, p2.wp, [3.6, IN_Z_NEAR], false, true, avoid, helm, folds);
  info.wing = nw;
  if (loose) {
    // no one up: the stirrup swinging free, the reins thrown back from the bit
    const sdc = rel(sd[0] + 0.4, sd[1] + 4), swing = cl(-(p.bx - p1.bx) * 1.6 + (p1.bob - p.bob) * 0.5, -3, 3);
    px.part();
    px.capsule(sdc[0], sdc[1], 0.8, sdc[0] + swing * 0.6, sdc[1] + 10, 0.8, LEATHER, 7, { floor: 1 });
    px.ellipse(sdc[0] + swing * 0.7, sdc[1] + 11.6, 2.1, 1.7, BRASS, 7.02, { fix: 3 });
    px.ellipse(sdc[0] + swing * 0.7, sdc[1] + 11.8, 1, 0.8, TAWNY, 7.04, { noLine: true });
    const bit = rel(hh[0] + 7.4, hh[1] + 4.8), wi = rel(2, -9), fl = cl(-(p.bx - p1.bx) * 1.4 + tlag, -3, 3);
    px.part();
    px.capsule(bit[0], bit[1], 0.6, (bit[0] + wi[0]) / 2, (bit[1] + wi[1]) / 2 + 2.4, 0.6, LEATHER, 7, { floor: 1 });
    px.capsule((bit[0] + wi[0]) / 2, (bit[1] + wi[1]) / 2 + 2.4, 0.6, wi[0], wi[1], 0.6, LEATHER, 7, { floor: 1 });
    px.capsule(wi[0], wi[1], 0.6, wi[0] - 7 + fl, wi[1] + 4 + fl * 0.4, 0.5, LEATHER, 7, { floor: 1 });
  } else rider(px, F, [B[0] - BACK, B[1] + Math.round(BACK * 0.15)], info);
  return info;
};

// B: the blade's smear on the cut, wind streaks down the dive, a burst where the talons and blade strike at its bottom
export const fx = (px, F, info, clip) => {
  if (!info.lance) return;
  const p = F.sk.p, [cx, cy, a] = info.tilt, c = Math.cos(a), s = Math.sin(a);
  const T = (q) => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c];
  const { hd, d, nn, len } = info.lance, at = (f, k = 0) => T([hd[0] + d[0] * f + nn[0] * k, hd[1] + d[1] * f + nn[1] * k]);
  const cut = (clip === "attack" && F.ph >= 0.44 && F.ph <= 0.62) || (clip === "special" && F.ph >= 0.5 && F.ph <= 0.62);
  if (cut) {
    px.poly([at(len, 0), at(len * 0.95, -6), at(len * 0.6, -6.5), at(3, -1)], SMEAR2, 20, { noLine: true });
    px.poly([at(len, 0), at(len * 0.85, -3.4), at(len * 0.5, -3.2), at(3, -0.4)], SMEAR, 20.1, { noLine: true });
  }
  if (clip !== "special") return;
  const R = (x, y) => T([cx + x, cy + y]);
  // the stoop: pale streaks trailing up and back off the folded wings and the tail
  if (F.ph >= 0.28 && F.ph < 0.52) {
    const k = cl((F.ph - 0.28) / 0.08, 0, 1);
    for (const [x, y, L] of [[-6, -14, 14], [-20, -6, 12], [2, -18, 10], [-14, 4, 9]]) {
      const q0 = R(x, y), q1 = R(x - L * k, y - L * 0.25 * k);
      px.line(...q0, ...q1, SMEAR2, 19, { noLine: true });
    }
  }
  // the strike at the bottom: a burst of light at the forefeet
  if (F.ph >= 0.5 && F.ph < 0.64) {
    const k = (F.ph - 0.5) / 0.14, ft = R(23, 10), r = 5 + k * 9;
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * Math.PI * 2 + 0.2, r0 = r * 0.45, r1 = r * (i % 2 ? 0.8 : 1.15);
      px.line(ft[0] + Math.cos(an) * r0, ft[1] + Math.sin(an) * r0 * 0.7, ft[0] + Math.cos(an) * r1, ft[1] + Math.sin(an) * r1 * 0.7, k < 0.5 ? SMEAR : SMEAR2, 20.2, { noLine: true });
    }
    if (k < 0.6) { px.ellipse(ft[0], ft[1], 3.4 - k * 2, 2.4 - k * 1.4, SMEAR2, 20.25, { noLine: true }); px.ellipse(ft[0], ft[1], 2 - k * 1.5, 1.4 - k, SMEAR, 20.3, { noLine: true }); }
  }
};

// ---- poses ----------------------------------------------------------------------------------
// wp the wingbeat (0 high, 1 driving, 2 low, 3 swept back); bob / bx the body's height and surge;
// leg the hind legs trailing (0 tucked .. 1 streaming); talon the forelegs (0 tucked .. 1 thrown
// forward and up), rake the talons dragged down; tail the tail's lift; hx hy the head thrust fwd /
// down; lean the knight about his seat; hand the near fist and lance its angle (rad, up is negative)
const FLY = { give: 0, wp: 0, bob: 0, bx: 0, leg: 0.5, talon: 0.3, rake: 0, tail: 0, hx: 0, hy: 0, cry: 0, lean: 0.1, hand: [5, -14.5], lance: -0.72, sword: -0.8, pitch: 0, fold: 0, knee: 0, rTwist: 0.2, flut: 0, armZ: 0, rHx: 0, rHy: 0, seatY: 0 };
const beat = (ph) => {
  const w = Math.cos(ph * TAU);                      // +1 wings high, -1 low
  // R4: the wing's place eases in at the top (ph 0) and the bottom (ph 0.5), fastest through the middle, the
  // same cosine as the body's bob, so both "hit the ceiling" and "the floor" together
  return { ...FLY, wp: 1 - Math.cos(TAU * ph), bob: -1.6 * Math.cos(TAU * (ph - 0.5)) * 0.9 + 0.2, leg: 0.5, talon: 0.3, give: -0.9 * Math.sin(TAU * ph - 0.5),   // LG1: the legs HELD in the hanging pose; give lifts them a touch as the body drops (ph 0.5-1) and lets them hang as it rises
    tail: 1.4 * Math.sin(TAU * ph - 0.6), lean: 0.1 - 0.02 * w,
    flut: 1.2 * Math.sin(TAU * ph - 0.4), hand: [5, -14.5 + 0.5 * w], sword: -0.8 + 0.06 * w, hy: 0.5 * w, rBlink: ph >= 0.82 && ph < 0.9 ? 1 : 0, blinkH: ph >= 0.3 && ph < 0.36 ? 1 : 0 };
};
export const CLIPS = {
  idle: { n: 8, ms: 560, loop: true, lag: 0.085, pose: beat },
  walk: { n: 8, ms: 560, loop: true, lag: 0.085, pose: beat },
  attack: {
    n: 14, ms: 900, loop: false, lag: 0.07, hit: 0.5,
    pose: (ph) => sampleKeys([
      // guard: levelled at the foe on a mid wingbeat
      { t: 0, p: { ...FLY, wp: 1, bob: 0, lean: 0.12, hand: [5, -14.5], sword: -0.8, leg: 0.4, talon: 0.6, flut: 0.8 } },
      // wind-up: the beast rears on a raised wing, the knight sits back and draws the lance in
      { t: 0.26, e: "out", p: { ...FLY, wp: 0, bob: 1, bx: -3.4, lean: -0.14, hand: [-13, -19], sword: -2.6, armZ: 0.4, leg: 0, talon: 0, tail: 1.5, hy: -1.4, hx: -1.6, rHx: -0.6, flut: -1.2, seatY: 0.4 } },
      { t: 0.4, e: "io", p: { ...FLY, wp: 0.1, bob: 1.2, bx: -4, lean: -0.18, hand: [-14, -19.6], sword: -2.75, armZ: 0.4, leg: 0, talon: 0, tail: 1.6, hy: -1.6, hx: -2, rHx: -0.8, flut: -1.4, seatY: 0.6 } },
      // the strike: the downstroke drives it in, the lance thrust out level, the talons thrown forward to rake, the beak lunging
      { t: 0.5, e: "in3", p: { ...FLY, wp: 1.9, bob: -1.6, bx: 6.4, lean: 0.38, hand: [12.4, -11], sword: 0.05, leg: 1, talon: 1, tail: -1, hx: 3.4, hy: 1, cry: 1, rTwist: 0.7, rHx: 1.2, flut: 2, knee: 1 } },
      { t: 0.6, e: "out", p: { ...FLY, wp: 2.15, bob: -0.8, bx: 7.2, lean: 0.42, hand: [12, -8.6], sword: 0.55, leg: 0.9, talon: 1.2, rake: 1, tail: -0.4, hx: 3.8, hy: 1.6, cry: 1, rTwist: 0.8, rHx: 1.3, flut: 2, knee: 1 } },
      // follow-through: the arm all the way out, the talons raking down, the wings sweeping back up
      { t: 0.8, e: "io", p: { ...FLY, wp: 3.4, bob: -0.4, bx: 3, lean: 0.3, hand: [9, -10], sword: 0.2, leg: 0.7, talon: 0.7, rake: 0.4, hx: 1.4, hy: 0.6, flut: 1.4 } },
      { t: 1, e: "out", p: { ...FLY, wp: 4.9, bob: 0.4, bx: 0, lean: 0.12, hand: [5, -14.5], sword: -0.8, leg: 0.5, talon: 0.4, flut: 0.6 } },
    ], ph),
  },
  // B: the DIVE (the game uses it to stun a hall): a climb on a high wing, the wings fold back, a steep stoop nose
  // down, the wings snap open at the bottom as the talons rake and the blade cuts (`hit` 0.5), then the climb out
  special: {
    n: 16, ms: 1400, loop: false, lag: 0.06, hit: 0.52,
    pose: (ph) => sampleKeys([
      { t: 0, p: { ...FLY, wp: 1, bob: 0, hand: [5, -14.5], sword: -0.8, talon: 0.3 } },
      // the climb: nose up, wings high, legs drawn in, he lifts the blade
      { t: 0.16, e: "out", p: { ...FLY, wp: 0, bob: -4, bx: -3, pitch: -0.22, leg: 0.1, talon: 0.05, tail: 1.2, lean: 0.02, hand: [4, -15], sword: -1.6, hy: -1, flut: -1 } },
      // the fold: the wings sweep back and the nose goes over
      { t: 0.31, e: "io", p: { ...FLY, wp: 0.3, fold: 2, bob: -2, bx: 1, pitch: 0.72, leg: 0.3, talon: 0, tail: 1.6, lean: 0.3, hand: [8, -12], sword: -0.4, hx: 1.6, hy: 0.6, flut: 1.6 } },
      // the stoop: wings folded tight, steep, fast, the blade levelled down past the beak
      { t: 0.47, e: "in", p: { ...FLY, wp: 0.3, fold: 2, bob: 3, bx: 7, pitch: 0.78, leg: 0.8, talon: 0.05, tail: 2, lean: 0.4, hand: [11, -10], sword: -0.15, hx: 2.4, hy: 1, flut: 2.4, seatY: 0.4 } },
      // the bottom: the wings snap open (the downstroke), the talons thrown forward and raking, the blade cuts down
      { t: 0.52, e: "out", p: { ...FLY, wp: 1.9, fold: 0, bob: 5, bx: 9, pitch: 0.28, leg: 1, talon: 1, rake: 0.55, tail: -0.6, lean: 0.38, hand: [12.4, -8.4], sword: 0.7, hx: 3.4, hy: 1.4, cry: 1, rTwist: 0.7, flut: 2, knee: 1 } },
      { t: 0.6, e: "io", p: { ...FLY, wp: 2.2, bob: 4.5, bx: 8, pitch: 0.05, leg: 0.8, talon: 0.9, rake: 0.6, tail: -0.4, lean: 0.3, hand: [11, -7.4], sword: 1, hx: 2.4, hy: 1, cry: 1, flut: 1.6, knee: 1 } },
      // the climb out: nose up on a high wing, then a hard downstroke
      { t: 0.72, e: "io", p: { ...FLY, wp: 4, bob: 4, bx: 5, pitch: -0.3, leg: 0.4, talon: 0.3, tail: 1, lean: 0.02, hand: [7, -12], sword: -0.8, hy: -0.8, flut: -1 } },
      { t: 0.86, e: "io", p: { ...FLY, wp: 5.9, bob: 1, bx: 2, pitch: -0.18, leg: 0.5, talon: 0.3, tail: -0.6, lean: 0.08, hand: [5, -14.5], sword: -0.8, flut: 0.6 } },
      { t: 1, e: "out", p: { ...FLY, wp: 8, bob: 0, bx: 0, pitch: 0, hand: [5, -14.5], sword: -0.8, talon: 0.3 } },
    ], ph),
  },
};
