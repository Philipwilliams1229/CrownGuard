// ============ CONCEPT FIGURE: the Head Necromancer, option C, "the elder", FIX PASS ============
// (the advisor's two fixes: violet eyes and half the staff's wash on the face; in the drain the staff
// stands upright in the far hand behind him, only the near hand is in the beam, and the crow lifts off)
// (art/briefs/lieutenants-r1.md; begun as a whole copy of src/render/pix/fig-necro.js and regrown 1.2x)
// The necromancer grown old in the fen: the same deep violet cowl, cape and torn hem, a head taller and
// more stooped, gaunt, a long white beard out of the hood, bushy white brows over witch-fire eyes, bare
// bony forearms out of torn sleeves, a crooked staff of grey fen driftwood bound with iron chain, a
// witch-fire held in its fork, a crow on his shoulder (its eye burns the same green).
// The chief's man: the Hollow King's verdigris-and-gold hangs from the staff's chain (a broken band of
// the drowned crown with one witch-fire gem), his mantle's old gold edges the cape's collar, and the
// fen's weed is caught in the driftwood as it is in the King's cape.
// Clips: walk (8), attack (the DRAIN: the free hand thrust out, a green beam of life drawn into it),
// special (the MASS RAISING: arms and staff raised, a wide ring of witch-fire, the dead's hands
// breaking the ground), idle.
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose, sampleKeys, scaled, HUMAN } from "../src/render/pix/rig.js";

const K = 1.2;                          // the elder against the necromancer
const DRAIN_SIDE = 1;                   // +1: the drained soldier stands before him (+x, the way he faces); -1 behind

const ROBE = mat("#2c2850", { contrast: 0.9 }), COWL = mat("#4a4074"), CAPE = mat("#2c2538", { contrast: 0.9 }), TRIM = mat("#5a4a8c"), SKIN = mat("#c4bcaa"), BONE = mat("#d8d0b8");
const DRIFT = mat("#9a9080", { contrast: 1.1 }), DRIFT_D = mat("#6e665c"), IRON = mat("#3c3c48", { contrast: 1.3 }), GOLD = mat("#b89c42", { contrast: 1.15 }), VERD = mat("#5c8a76"), WEED = mat("#4e6a48"), BOOT = mat("#2c2430");
const BEARD = mat("#e6e2d6", { contrast: 0.9 }), CROW = mat("#262230", { contrast: 1.2 }), BEAK = mat("#77726a");
const VOID = flat("#17121e"), SOCK = flat("#1c1426");
const EYE = flat("#d6b4ff", { emis: true }), EYE_DIM = flat("#7c5cae", { emis: true }), EYE_HOT = flat("#f3e6ff", { emis: true });   // violet, as the approved necromancer's
const CROW_EYE = flat("#a8f0cc", { emis: true });
const GLOW = flat("#7ce0b8", { emis: true, line: "#2f8a72" }), HOT = flat("#e8fff2", { emis: true, line: "#7ce0b8" }), EMBER = flat("#3f9a7c", { emis: true, line: "#245a4c" });
// the spell's own colours: witch-fire
const F_TEAL = flat("#7ce0b8", { emis: true, line: "#2f8a72" }), F_PALE = flat("#e8fff2", { emis: true, line: "#7ce0b8" }), F_DEEP = flat("#2f6a62", { emis: true }), F_MID = flat("#4fb894", { emis: true, line: "#245a4c" });
const F_VIO = flat("#b78cf0", { emis: true, line: "#5d3f9a" }), F_BONE = flat("#dcd4bc", { line: "#4a4638" });

// The cowl and the old face in it, facing +x, a quarter turned. C cloth (c a tone down, K a tone up: the
// lip catching the sun), V the violet lip, I the dark inside; the face is toned by hand (d deep, s shade,
// S pale, H highlight), B the bushy white brow, e socket, E the eye's light, N the nose (long and hooked),
// m the mouth, W the beard (w its shade).
const HEAD = [
  "......CCCCCCC.....",
  "....CCCCCCCCCCC...",
  "...CCCCCCCCCCKKKK.",
  "..CCCCCCCCKKKVVVVK",
  ".CCCCCCCKKVVVIIIIV",
  ".CCCCCCKVVIIIIIIIV",
  "CCCCCCKVVIIddddddV",
  "CCCCCCKVIIdsSSSSSV",
  "CCCCCCKVIdsBBBsBBS",
  "CCCCCCKVIdseeEseEN",
  "CCCCCCKVIdsdsSSdNN",
  "CCCCCCKVIIdsHSSSNN",
  "cCCCCCKVIIdsdSSSSN",
  "cCCCCCKVIIwWWmmWW.",
  ".CCCCCKVVIwWWWWWW.",
  ".cCCCCCKVIIwWWWWW.",
  "..CCCCCKVVIwWWWWW.",
  "..cCCCCCKVVwwWWW..",
  "...cCCCCCCCCwWWW..",
];
const legend = (eye) => ({
  C: { m: COWL }, c: { m: COWL, bias: -1 }, K: { m: COWL, bias: 1 }, V: { m: TRIM }, I: { m: VOID },
  d: { m: SKIN, fix: 0 }, s: { m: SKIN, fix: 1 }, S: { m: SKIN, fix: 2 }, H: { m: SKIN, fix: 3 }, N: { m: SKIN, fix: 3 },
  B: { m: BEARD, fix: 3 }, W: { m: BEARD, fix: 3 }, w: { m: BEARD, fix: 1 },
  e: { m: SOCK }, E: { m: eye }, m: { m: SKIN, fix: 0 },
});
const LEG = legend(EYE), LEG_DIM = legend(EYE_DIM), LEG_HOT = legend(EYE_HOT);
// the crow, perched, facing +x: K feather (k its sheen), t the tail, e its eye, Y the beak, f its feet
const BIRD = [
  ".....KK...",
  "....KKeYY.",
  "....KKKK..",
  "..KKKKKK..",
  ".KKkkkKK..",
  "tKKKkkK...",
  "tt.KKK....",
  "....f.f...",
];
const BIRD_FLY = [
  ".....KK...",
  "....KKeYY.",
  "..KKKKKK..",
  "ttKKKKK...",
  "t.........",
];
const BIRD_LEG = { K: { m: CROW }, k: { m: CROW, bias: 2 }, t: { m: CROW, bias: -1 }, e: { m: CROW_EYE }, Y: { m: BEAK }, f: { m: BEAK, bias: -1 } };

export const BOX = { w: 132, h: 112, ox: 54, oy: 103 };
export const BONES = scaled(HUMAN, 1.2 * K, { shN: -2.7 * K, shF: 2.9 * K, upper: 7.9 * K, fore: 7.7 * K });
const STAFF = 52;                      // the driftwood, foot to the fork

export const MUST = [["nearArm", "notOver", "eyes"]];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };

// ragged edges: [t along the edge, how far the cloth is torn up]
const TAT = [[1, 0.6], [0.88, 5], [0.76, 0], [0.63, 6], [0.5, 0.4], [0.38, 4.8], [0.26, 0], [0.14, 5.4], [0.06, 0.4], [0, 3]];
const CTAT = [[11.4, 4.8], [9.1, 0.7], [7.2, 6], [5, 0], [2.9, 5.5], [0.7, 0.2], [-0.5, 3.6]];

export const draw = (px, { sk, lag1, lag2, ph }) => {
  const { p, P, C, N, sN, sF, eN, eF, hdN, hdF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2, 2), vx2 = cl(lag1.C[0] - lag2.C[0], -2, 2);
  const vy = cl(C[1] - lag1.C[1], -2, 2);
  // the draught: each trailing thing reads it a beat later than the last
  const gu = lag1.p.gust || 0, gu2 = lag2.p.gust || 0;
  const w1 = (lag1.p.sway || 0) - gu * 1.6, w2 = (lag2.p.sway || 0) - gu2 * 2.2;
  const g = p.glow || 0;

  // ---- the cape, behind it all: from the shoulders down the back, its torn foot trailing; a hump of
  // shoulder at the back for the crow to stand on
  {
    const d1 = -vx * 1.5 - vx2 * 1.2 + w1 * 0.8, d2 = -vx * 1.0 - vx2 * 2.2 + w2 * 1.6 + vy * 0.6;
    const top = C[1] - 1.9, botY = -5.2 + Math.abs(d2) * 0.3, b0 = P[0] - 15.6 + d2;
    px.part();
    px.poly([[C[0] - 9.4, top + 1.4], [C[0] - 6, top - 0.6], [C[0] + 1.2, top], [P[0] + 1.2, P[1]], [P[0] - 1.2, botY],
      ...CTAT.map(([x, dp]) => [b0 + x + (dp < 1 ? d2 * 0.3 : 0), botY - dp]),
      [P[0] - 12.8 + d1 * 0.8 + d2 * 0.3, P[1] + 10.8], [P[0] - 11.6 + d1, P[1] + 8.8], [P[0] - 10.8 + d1, P[1] + 3.6], [C[0] - 9.6 + d1 * 0.3, C[1] + 8.4]], CAPE, 0.4, { round: 0.9 });
    px.toneLine(P[0] - 9.2 + d1, P[1] + 6, b0 + 5 + d2 * 0.3, botY - 4.8, -1, px._pid);
    px.toneLine(P[0] - 5.6 + d1 * 0.6, P[1] + 2, b0 + 9 + d2 * 0.3, botY - 5, -1, px._pid);
    // weed from the fen caught in its foot
    px.line(b0 + 3 + d2 * 0.3, botY - 7, b0 + 2.4 + d2 * 0.5, botY - 2.6, WEED, 0.45);
    px.line(b0 + 8 + d2 * 0.3, botY - 9, b0 + 8.6 + d2 * 0.4, botY - 5.4, WEED, 0.45);
  }

  // ---- the staff, in the far fist: crooked grey driftwood, chain wound round it, a fork at the head
  // with the witch-fire in it; the King's broken band hangs from a chain below the fork
  const lift = p.lift || 0, hgt = -hdF[1] - lift;
  const tl = p.sx != null ? Math.atan2(hdF[0] - p.sx, hgt) : (p.staff ?? 0);
  const d = [Math.sin(tl), -Math.cos(tl)], nn = [Math.cos(tl), Math.sin(tl)], lo = hgt / Math.cos(tl);
  const foot = [hdF[0] - d[0] * lo, hdF[1] - d[1] * lo], tip = [foot[0] + d[0] * STAFF, foot[1] + d[1] * STAFF];
  const sa = (h, b) => [foot[0] + d[0] * h + nn[0] * b, foot[1] + d[1] * h + nn[1] * b];   // along the shaft from its foot
  const at = (a, b) => [tip[0] + d[0] * a + nn[0] * b, tip[1] + d[1] * a + nn[1] * b];
  // the shaft: four lengths, each a little off the last (it grew crooked and the fen bent it more)
  const KN = [[0, 0, 1.1], [13, 0.7, 1.25], [27, -0.8, 1.2], [40, 0.6, 1.3], [STAFF, 0, 1.45]];
  px.part(); const staffId = px._pid;
  for (let i = 0; i < KN.length - 1; i++) { const a = sa(KN[i][0], KN[i][1]), b = sa(KN[i + 1][0], KN[i + 1][1]); px.capsule(a[0], a[1], KN[i][2], b[0], b[1], KN[i + 1][2], DRIFT, 1.5, { edge: true }); }
  // a broken branch stub and the grain
  { const a = sa(33, -0.6), b = sa(36.4, -3.6); px.capsule(a[0], a[1], 0.9, b[0], b[1], 0.6, DRIFT, 1.49, { bias: -1 }); }
  { const a = sa(4, 0.3), b = sa(11, 0.9); px.toneLine(a[0], a[1], b[0], b[1], -1, staffId); }
  { const a = sa(17, -0.2), b = sa(24, -0.9); px.toneLine(a[0], a[1], b[0], b[1], -1, staffId); }
  // the fork: a long prong curling round the fire, a short broken one
  const orb = at(8.4, 0.2);
  px.part();
  { const a = at(-0.6, -0.4), b = at(4.6, -4.2), c = at(10.6, -4), e = at(13.6, -1.2);
    px.capsule(a[0], a[1], 1.4, b[0], b[1], 1.2, DRIFT, 1.52); px.capsule(b[0], b[1], 1.2, c[0], c[1], 0.95, DRIFT, 1.52); px.capsule(c[0], c[1], 0.95, e[0], e[1], 0.6, DRIFT, 1.52); }
  { const a = at(-0.6, 0.5), b = at(4, 3.8), c = at(8.2, 4.4);
    px.capsule(a[0], a[1], 1.3, b[0], b[1], 1.05, DRIFT, 1.52, { bias: -1 }); px.capsule(b[0], b[1], 1.05, c[0], c[1], 0.7, DRIFT, 1.52, { bias: -1 }); }
  // weed hung in the fork
  { const a = at(4.4, 3.9); px.line(a[0], a[1] + 1, a[0] + 0.4 + w1 * 0.5, a[1] + 4.6, WEED, 1.56); }
  // the witch-fire: an ember at rest, a flame as he works (it always rises, whatever the staff's lean)
  px.part();
  if (g > 0.6) {
    const r = 2.6 + Math.min(1.2, (g - 0.6) * 2), fl = Math.round(ph * 32) % 2;
    px.poly([[orb[0] - r, orb[1] + 0.6], [orb[0] - r * 0.6, orb[1] + r], [orb[0] + r * 0.6, orb[1] + r], [orb[0] + r, orb[1] + 0.4], [orb[0] + r * 0.5, orb[1] - r * 1.1], [orb[0] + (fl ? 0.8 : -0.6), orb[1] - r * 2.3], [orb[0] - r * 0.6, orb[1] - r * 1.0]], GLOW, 1.6, { round: 0.7 });
    px.ellipse(orb[0], orb[1] + 0.2, r * 0.55, r * 0.7, HOT, 1.62);
  } else if (g > 0.3) {
    px.poly([[orb[0] - 2.2, orb[1] + 0.6], [orb[0] - 1.2, orb[1] + 2.2], [orb[0] + 1.2, orb[1] + 2.2], [orb[0] + 2.2, orb[1] + 0.4], [orb[0] + 0.4, orb[1] - 3.6], [orb[0] - 1.2, orb[1] - 1.6]], GLOW, 1.6, { round: 0.7 });
    px.ellipse(orb[0], orb[1] + 0.6, 1.1, 1.2, HOT, 1.62);
  } else {
    px.ellipse(orb[0], orb[1] + 0.4, 1.9, 2, g > 0.11 ? GLOW : EMBER, 1.6);
    px.dot(orb[0], orb[1] - 2, g > 0.11 ? GLOW : EMBER, 1.6);
    if (g > 0.2) px.dot(orb[0], orb[1], HOT, 1.62);
  }
  // the chain: turns of dark iron binding the upper shaft, a link glinting on each
  px.part();
  for (let h = 30; h <= 48; h += 4.5) {
    const a = sa(h - 0.9, -1.7), b = sa(h + 0.9, 1.7);
    px.line(a[0], a[1], b[0], b[1], IRON, 1.58);
    const c = sa(h - 0.3, -0.7); px.dot(c[0], c[1], IRON, 1.59, { fix: 4 });
  }
  for (let h = 8; h <= 12.5; h += 4.5) { const a = sa(h - 0.9, -1.5), b = sa(h + 0.9, 1.5); px.line(a[0], a[1], b[0], b[1], IRON, 1.58); }
  // a length hanging loose from the last turn, the broken crown-band on its end
  {
    const a = sa(47, 1.2), sw = cl(-vx * 1.6 - vx2 * 1.2 + w2 * 0.9, -2.6, 2.6);
    px.part();
    for (let i = 1; i <= 7; i++) { const u = i / 7; px.dot(a[0] + 1 + u * u * sw + (i % 2 ? 0.5 : 0), a[1] + i * 1.05, IRON, 1.66, { fix: i % 2 ? 4 : 1 }); }
    const e = [a[0] + 1 + sw, a[1] + 8.4];
    px.part();
    px.poly([[e[0] - 2, e[1] - 0.2], [e[0] + 2.2, e[1] - 0.2], [e[0] + 2.2, e[1] + 2.4], [e[0] - 2, e[1] + 2.4]], GOLD, 1.67, { round: 0.9 });
    px.dot(e[0] - 2, e[1] - 1.2, GOLD, 1.67); px.dot(e[0] + 0.2, e[1] - 1.2, GOLD, 1.67); px.dot(e[0] + 2, e[1] - 1.2, VERD, 1.67);
    px.dot(e[0] - 1.6, e[1] + 2, VERD, 1.68); px.dot(e[0] + 1.4, e[1] + 1.8, VERD, 1.68);
    px.dot(e[0] + 0.2, e[1] + 0.8, g > 0.4 ? HOT : GLOW, 1.69);
  }

  // ---- the far arm, a tone down, behind the body: a torn sleeve to the elbow, the bare forearm, its
  // fist on the staff
  {
    px.part();
    px.capsule(sF[0], sF[1], 2.5, eF[0], eF[1], 2.7, COWL, 1, { bias: -1 });
    { const u = unit(sF, eF); px.poly([[eF[0] - u[1] * 2.8, eF[1] + u[0] * 2.8], [eF[0] + u[1] * 2.8, eF[1] - u[0] * 2.8], [eF[0] + u[0] * 2.4, eF[1] + u[1] * 2.4 + 2.8]], COWL, 1, { bias: -1, round: 0.6 }); }
    px.part();
    px.capsule(eF[0], eF[1], 1.4, hdF[0], hdF[1], 1.1, SKIN, 1.05, { bias: -1 });
    px.part(); px.ellipse(hdF[0], hdF[1], 2.1, 2.3, SKIN, 1.7, { bias: -1 });
    px.dot(hdF[0] + 0.8, hdF[1] - 1, SKIN, 1.72);
    px.dot(hdF[0] + 0.8, hdF[1] + 0.8, SKIN, 1.72, { bias: -1 });
  }

  // slippers under the hem
  for (const [an, zz, b] of [[anF, 2, -1], [anN, 3, 0]]) { px.part(); px.ellipse(an[0] + 2.4, an[1] + 1.6, 2.9, 1.3, BOOT, zz, { fix: 1 + b }); }

  // ---- the robe: narrow stooped shoulders to a torn hem shaped by the feet; it trails the body
  const hemY = -0.9, top = C[1] - 2.6;
  const hemF = Math.max(P[0] + 5.8, Math.max(anN[0], anF[0]) + 4.3) - vx * 0.8 + w1 * 0.35;
  const hemB = Math.min(P[0] - 7.2, Math.min(anN[0], anF[0]) - 4.3) - vx * 1.3 - vx2 * 0.8 + w1 * 0.6;
  const tipD = -vx * 0.6 - vx2 * 0.8 + w2 * 0.7;
  const wF = [P[0] + 4.8, P[1] - 2.4], wB = [P[0] - 5.4, P[1] - 2.4];
  const hm = (t) => hemB + (hemF - hemB) * t;
  px.part(); const robeId = px._pid;
  px.poly([[C[0] - 5, top], [C[0] + 5, top], [C[0] + 5.6, C[1] + 3.6], wF,
    ...TAT.map(([t, dp]) => [hm(t) + (dp < 1 ? tipD : tipD * 0.4), hemY - dp]),
    wB, [C[0] - 6.2, C[1] + 3.6]], ROBE, 4, { round: 0.9, cast: 1, edge: true });
  // folds: creases from the cord to the hem, a lit ridge down the front
  px.toneLine(P[0] - 2.9, P[1] + 2.4, hm(0.3), hemY - 6, -1, robeId);
  px.toneLine(P[0] - 4.8, P[1] + 4.8, hm(0.12), hemY - 6, 1, robeId);
  px.toneLine(P[0] + 3.6, P[1] + 1.2, hm(0.84), hemY - 6, 1, robeId);
  px.toneLine(P[0] + 0.4, P[1] + 3, hm(0.52), hemY - 6.4, -1, robeId);
  px.toneLine(C[0] + 4, C[1] + 2.4, P[0] + 3.6, P[1] - 4.8, 1, robeId);
  // the violet seam down the front
  px.line(C[0] + 1.9, top + 4.8, P[0] + 1.4, P[1] - 2.4, TRIM, 4.04);
  px.line(P[0] + 1.4, P[1] - 2.4, hm(0.62), hemY - 6, TRIM, 4.04);
  // the mantle's old gold at the collar (the King's edge, worn thin)
  px.line(C[0] - 4.6, top + 0.6, C[0] + 4.6, top + 0.6, GOLD, 4.05, { bias: -1 });
  // a rope girdle, knotted, a finger-bone charm swinging at the hip
  px.poly([[wB[0] - 0.1, P[1] - 4], [wF[0] + 0.2, P[1] - 4], [wF[0], P[1] - 2.2], [wB[0], P[1] - 2.2]], DRIFT_D, 4.05, { round: 0.94 });
  const sw = cl(-vx * 1.1 - vx2 * 0.9 + w1 * 0.6, -1.8, 1.8);
  px.part();
  px.line(P[0] + 2.9, P[1] - 2, P[0] + 2.9 + sw * 0.6, P[1] + 1.4, DRIFT_D, 4.2);
  px.line(P[0] + 2.9 + sw * 0.6, P[1] + 1.6, P[0] + 2.9 + sw * 0.9, P[1] + 3.6, BONE, 4.2, { fix: 3 });
  px.line(P[0] - 1 + sw * 0.4, P[1] - 2, P[0] - 1.2 + sw * 0.8, P[1] + 2.2, BONE, 4.2, { fix: 2 });

  // ---- the beard: long and white, out of the hood to the girdle; it trails him and takes the draught
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  {
    const bs = cl(-vx * 1.6 - vx2 * 1.4 + w1 * 0.9 - gu * 1.2, -4, 3), bs2 = cl(-vx * 1.0 - vx2 * 2.2 + w2 * 1.3 - gu2 * 2, -5.5, 4);
    px.part(); const bId = px._pid;
    px.poly([[hx + 3.4, hy + 1.4], [hx + 8.6, hy + 1.4], [hx + 9 + bs * 0.25, hy + 6], [hx + 8 + bs * 0.6, hy + 11.5], [hx + 6.4 + bs2 * 0.85, hy + 16], [hx + 4.6 + bs2, hy + 19.6],
      [hx + 4 + bs2 * 0.85, hy + 15], [hx + 3.2 + bs * 0.6, hy + 10.5], [hx + 2.8 + bs * 0.25, hy + 6]], BEARD, 7.6, { round: 0.8, cast: 1 });
    px.toneLine(hx + 5.2, hy + 3, hx + 5 + bs * 0.6, hy + 11, -1, bId);
    px.toneLine(hx + 7, hy + 4, hx + 6.2 + bs2 * 0.8, hy + 14.5, -1, bId);
    px.toneLine(hx + 3.6 + bs * 0.3, hy + 6, hx + 4.4 + bs2 * 0.9, hy + 16, -1, bId);
  }

  // ---- the near arm: a torn sleeve to the elbow, then the bare forearm, all bone and cord
  const u = unit(eN, hdN), n = [-u[1], u[0]];
  px.part(); px.tag("nearArm");
  px.capsule(sN[0], sN[1], 2.9, eN[0], eN[1], 2.9, COWL, 8, { cast: 2 });
  {
    // the sleeve's torn mouth: it hangs off the elbow, and swings
    const un = unit(sN, eN), hang = 2.4 + 3.4 * Math.abs(un[0]);
    px.poly([[eN[0] - un[1] * 3.2, eN[1] + un[0] * 3.2], [eN[0] + un[1] * 3.2, eN[1] - un[0] * 3.2], [eN[0] + un[0] * 2.6 + un[1] * 2, eN[1] + un[1] * 2.6 - un[0] * 2 + 1],
      [eN[0] + un[0] * 1.4 + w1 * 0.6 - vx * 0.8, eN[1] + un[1] * 1.4 + hang + 1.6 - vy * 0.6], [eN[0] + un[0] * 0.4 - un[1] * 1.6, eN[1] + un[1] * 0.4 + un[0] * 1.6 + hang * 0.4]], COWL, 7.98, { round: 0.6, cast: 1, bias: -1 });
    px.line(eN[0] - un[1] * 3, eN[1] + un[0] * 3, eN[0] + un[1] * 3, eN[1] - un[0] * 3, TRIM, 8.02, { bias: 1 });
  }
  px.part();
  const wr = mix(eN, hdN, 0.88);
  px.capsule(eN[0] + u[0] * 1.2, eN[1] + u[1] * 1.2, 1.5, wr[0], wr[1], 1.15, SKIN, 8.1, { cast: 1 });
  px.dot(eN[0] + u[0] * 0.6 - n[0] * 1.2, eN[1] + u[1] * 0.6 - n[1] * 1.2, SKIN, 8.12, { fix: 3 });       // the elbow's knob
  { const a = mix(eN, wr, 0.3), b = mix(eN, wr, 0.9); px.toneLine(a[0] + n[0] * 0.8, a[1] + n[1] * 0.8, b[0] + n[0] * 0.6, b[1] + n[1] * 0.6, -1, px._pid); }   // the cord of the forearm

  // ---- the cowl: its point trails the head and settles (an old hood: the point droops lower)
  const gx = hx - 8, gy = hy - 16, bend = cl(vx * 2.2 + vx2 * 1.6 + w2 * 0.6, -2, 3);
  px.part();
  const dr = cl(-vy * 1.3, -1.2, 1.8);       // the point hangs back as the head rises, flicks up as it drops
  px.poly([[gx + 0.5, gy + 6.6], [gx + 0.7, gy + 1.7], [gx + 1.9 - bend * 0.3, gy - 1.6 + dr * 0.3], [gx - 0.5 - bend * 0.8, gy - 2.8 + dr * 0.7], [gx - 3.6 - bend, gy - 1.6 + Math.abs(bend) * 0.4 + dr],
    [gx - 0.2 - bend * 0.8, gy - 5 + dr * 0.7], [gx + 3.6 - bend * 0.4, gy - 4.6 + dr * 0.3], [gx + 7.2, gy - 1.6], [gx + 13.8, gy + 1.9], [gx + 13.2, gy + 4.8]], COWL, 8.95, { round: 0.85, ny: -0.2 });
  px.stamp(HEAD, hx, hy, p.eye > 0.5 ? LEG_HOT : p.eye < -0.5 ? LEG_DIM : LEG, 9, { ax: 8, ay: 16, ball: [7, 8.5, 10, 11], cast: 1 });

  // ---- the crow on his back shoulder. Perched it rides his step a beat late and turns its head; as the
  // spell breaks it lifts off and beats above him, then settles again
  {
    const up = p.crow || 0, fl = Math.round(ph * 32) % 2;
    const bx = Math.round(C[0] - 10 - up * 0.5 + (p.crowx || 0) + (up > 0.5 ? w1 * 0.8 : 0)), by = Math.round(C[1] - 3 - up * 1.5 + (up < 0.5 ? cl(vy * 0.8, -1, 1) : fl ? -0.6 : 0.6));
    px.part();
    if (up > 0.5) {
      // the wings: thrown up and spread (the far one a tone down behind), or out flat
      if (fl) {
        px.poly([[bx - 1, by - 3], [bx + 2.6, by - 3.4], [bx + 4.6, by - 8], [bx + 5.4, by - 11.6], [bx + 1.6, by - 8.4]], CROW, 9.26, { bias: -1, round: 0.7 });
        px.poly([[bx - 3.4, by - 3], [bx + 1.4, by - 3.4], [bx - 0.6, by - 8.6], [bx - 3.6, by - 13], [bx - 6.4, by - 11.4], [bx - 5, by - 7]], CROW, 9.32, { bias: 2, round: 0.7 });
        px.line(bx - 5.2, by - 10.6, bx - 1.6, by - 4.6, CROW, 9.33, { fix: 0 }); px.line(bx - 3.8, by - 11.6, bx - 0.4, by - 5.4, CROW, 9.33, { fix: 0 });
      } else {
        // the beat's other half: both wings out flat, swept back
        px.poly([[bx - 0.6, by - 3], [bx + 2.6, by - 3.4], [bx + 6.4, by - 6.4], [bx + 3, by - 6.6]], CROW, 9.26, { bias: -1, round: 0.7 });
        px.poly([[bx - 3, by - 2.6], [bx + 1.6, by - 3.4], [bx - 3.4, by - 6.4], [bx - 9.4, by - 6.6], [bx - 7, by - 4]], CROW, 9.32, { bias: 2, round: 0.7 });
        px.line(bx - 7.6, by - 5.6, bx - 1.6, by - 3.6, CROW, 9.33, { fix: 0 });
      }
      px.stamp(BIRD_FLY, bx, by, BIRD_LEG, fl ? 9.34 : 9.3, { ax: 5, ay: 5, ball: [4.5, 2.5, 5.5, 3.5] });
    } else {
      px.stamp(BIRD, bx, by, BIRD_LEG, 9.3, { ax: 5, ay: 8, ball: [4.5, 3.5, 5.5, 4.5] });
      if (p.caw > 0.5) { px.dot(bx + 3, by - 5.6, BEAK, 9.31, { bias: -1 }); px.poly([[bx - 3.6, by - 4.4], [bx - 0.4, by - 4.4], [bx - 3, by - 9], [bx - 5.6, by - 7.4]], CROW, 9.28, { bias: 2, round: 0.7 }); }   // wings half-lifted, beak open
    }
  }

  // ---- the near hand over it all: a long narrow palm, three bony fingers (hanging loose; they claw
  // upward as he gathers, spread wide as he drains). Set on whole pixels, its fingers on a few fixed
  // bearings, so it never shimmers.
  const hb = [Math.round(wr[0] + u[0] * 1.8) + 0.5, Math.round(wr[1] + u[1] * 1.8) + 0.5];
  {
    const c = p.claw ?? 0.1, f0 = [u[0] * (0.6 - 0.1 * c) + 0.2 * c, u[1] * (0.6 - 0.1 * c) + 0.8 - 1.65 * c];
    const fa = p.open > 0.5 ? Math.atan2(u[1], u[0]) : Math.round(Math.atan2(f0[1], f0[0]) / (Math.PI / 8)) * (Math.PI / 8);
    px.part();
    px.ellipse(hb[0], hb[1], 2, 1.8, SKIN, 9.5, { cast: 1 });
    for (let i = -1; i <= 1; i++) {
      const a = fa + i * (0.22 + 0.56 * c), L = 3.6 + c * 1, b = [hb[0] + Math.cos(fa) * 1, hb[1] + Math.sin(fa) * 1];
      px.line(b[0], b[1], b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L, SKIN, 9.5, { bias: i > 0 ? -1 : 0 });
    }
    // the drained life pooling in his palm
    if (p.beam > 0.3) { px.part(); px.ellipse(hb[0] + u[0] * 3, hb[1] + u[1] * 3, 1.6 + p.beam, 1.6 + p.beam, p.beam > 0.8 ? HOT : GLOW, 9.6); }
  }

  px.tag(null);
  const k = cl(g, 0, 1.4), bm = p.beam || 0;
  const staffLight = k > 0.05 ? { x: orb[0], y: orb[1], r: 18 + 26 * cl(k, 0, 1), col: "#a8f4d0", k: k * 0.2 } : null;
  const handLight = bm > 0.1 ? { x: hb[0] + u[0] * 3, y: hb[1] + u[1] * 3, r: 13 + 11 * bm, col: "#a8f4d0", k: 0.12 + 0.15 * bm } : null;
  return {
    light: bm > k ? handLight : staffLight, lights: [staffLight, handLight].filter(Boolean),
    orb, tip, foot, d, nn, hemB, hemF, feet: [P[0], 0], hand: [hb[0] + u[0] * 3, hb[1] + u[1] * 3], beam: bm, ring: p.ring || 0, burst: p.flare || 0,
  };
};

// The spells. The DRAIN: a twisting rope of green life from the soldier to his palm, knots of light
// running down it toward him. The MASS RAISING: a wide ring of witch-fire turning on the ground with
// tongues of flame standing on it, the dead's hands breaking the earth inside it, a star off the staff
// and a pale shock running outward when it breaks.
export const fx = (px, { ph }, info, clip) => {
  const NL = { noLine: true };
  if (clip === "attack" && info.hand && ph > 0.24 && ph < 0.86) {
    const [hx, hy] = info.hand, far = [DRAIN_SIDE > 0 ? BOX.w - BOX.ox - 1 : -BOX.ox, -30];
    // it reaches him from the soldier, holds, and its tail runs in when he closes his fist
    const head = cl((ph - 0.24) / 0.1, 0, 1), tail = cl((ph - 0.74) / 0.1, 0, 1);
    const L = Math.hypot(far[0] - hx, far[1] - hy), ux = (far[0] - hx) / L, uy = (far[1] - hy) / L;
    const run = ph * 9;                                         // the knots' travel: toward him
    for (let s = 0; s <= L; s += 0.5) {
      const t = s / L;                                          // 0 at his palm, 1 at the soldier
      if (t < 1 - head || t > 1 - tail) continue;
      const amp = 0.6 + 3.2 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (0.75 + 0.25 * Math.sin(ph * 40 + t * 5));
      const a = t * 11 + run * 2.4, o1 = Math.sin(a) * amp, o2 = Math.sin(a + Math.PI) * amp * 0.8;
      const x = hx + ux * s, y = hy + uy * s;
      const kn = ((t * 3.2 + run) % 1 + 1) % 1;                 // a knot of light every third of the rope
      px.dot(x - uy * o1, y + ux * o1 + 1, F_DEEP, 19.8, NL);
      px.dot(x - uy * o1, y + ux * o1, kn < 0.16 ? F_PALE : F_TEAL, 20 + Math.cos(a), NL);
      px.dot(x - uy * o2, y + ux * o2, kn < 0.16 ? F_PALE : F_MID, 20 - Math.cos(a), NL);
      if (kn < 0.07 && t > 0.06) px.ellipse(x, y, 1.9, 1.9, F_PALE, 21);
    }
    // wisps shed off the rope, falling behind the knots
    for (let i = 0; i < 7; i++) {
      const q = ((i * 0.31 - run * 0.8) % 1 + 1) % 1, t = 0.12 + 0.8 * ((i * 0.37) % 1);
      if (t < 1 - head || t > 1 - tail || q > 0.7) continue;
      const x = hx + ux * L * t, y = hy + uy * L * t - 3 - q * 7 * (i % 2 ? 1 : -0.7);
      px.dot(x + Math.sin(q * 6 + i) * 1.4, y, q < 0.3 ? F_PALE : F_TEAL, 20, NL);
    }
    // the gulp: as his fist closes the last of it bursts in his palm
    if (ph > 0.78) { const t = (ph - 0.78) / 0.08; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.3, r = 3 + t * 6; if (t < 1) px.dot(hx + Math.cos(a) * r, hy + Math.sin(a) * r, i % 2 ? F_TEAL : F_PALE, 20.5, NL); } }
    return;
  }
  if (clip !== "special" || !info.orb) return;
  const [ox, oy] = info.orb, [cx] = info.feet, { foot } = info;
  const behind = (x, a) => Math.sin(a) < 0.2 && x > info.hemB - 5 && x < info.hemF + 2;     // the far side of the ring, hidden by him
  const k = info.ring;
  // motes drawn up into the fire while he gathers
  if (ph > 0.08 && ph < 0.5) {
    const g = (ph - 0.08) / 0.42;
    for (let i = 0; i < 9; i++) {
      const u = (g * 1.6 + i / 9) % 1, a = i * 2.4;
      if (u > g * 1.3 + 0.1) continue;
      const x = cx + Math.cos(a) * 26 * (1 - u) + (ox - cx) * u, y = -1 - (-oy - 1) * u * u + Math.sin(u * 9 + i) * 1.2;
      px.dot(x, y + 1, F_DEEP, 19.5, NL); px.dot(x, y, i % 3 ? F_TEAL : F_PALE, 20);
    }
  }
  if (k > 0.03) {
    const rx = 10 + 38 * k, ry = 2.4 + 7.4 * k, turn = ph * 46;
    // the ring itself: lit dashes turning over a dark under-line, two pixels deep on the near side
    const n = Math.round(rx * 5.6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, x = cx + 0.5 + Math.cos(a) * rx, y = 0.6 + Math.sin(a) * ry;
      if (behind(x, a)) continue;
      if (Math.abs(x - foot[0]) < 1.8 && Math.sin(a) < 0 && foot[1] > -3) continue;
      const q = (i + turn) % 11, hot = info.burst > 0.5;
      if (q >= 8) continue;
      px.dot(x, y + 1, F_DEEP, 19.8, NL);
      px.dot(x, y, q < 1.5 || hot ? F_PALE : q < 5 ? F_TEAL : F_MID, 20, NL);
      if (Math.sin(a) > 0.5 && k > 0.6 && q < 5) px.dot(x, y - 1, hot ? F_PALE : F_TEAL, 20, NL);
    }
    // tongues of witch-fire standing on it: taller on the near side, each on its own flicker
    const T = 18;
    for (let i = 0; i < T; i++) {
      const a = (i / T) * Math.PI * 2 + 0.17, x = Math.round(cx + Math.cos(a) * rx), y0 = Math.sin(a) * ry;
      if (behind(x, a)) continue;
      const fl = 0.55 + 0.45 * Math.sin(ph * 60 + i * 2.3), near = 0.6 + 0.4 * Math.max(0, Math.sin(a));
      const h = Math.round((2 + 9 * k * k) * fl * near * (info.burst > 0.5 ? 1.35 : 1));
      if (h < 2) continue;
      const lean = Math.round(Math.sin(ph * 31 + i) * 1.2);
      for (let j = 0; j <= h; j++) {
        const t = j / h, xx = x + (t > 0.6 ? lean : 0);
        if (t < 0.45) { px.dot(xx - 1, y0 - j, F_MID, 20 + Math.sin(a), NL); px.dot(xx + 1, y0 - j, F_MID, 20 + Math.sin(a), NL); }
        px.dot(xx, y0 - j, t < 0.3 ? F_PALE : t < 0.75 ? F_TEAL : F_MID, 20.1 + Math.sin(a), NL);
      }
      px.dot(x + lean, y0 - h - 2, F_DEEP, 20, NL);
    }
    // the dead answer: hands and forearms of bone breaking the ground inside the ring
    if (ph > 0.46 && ph < 0.94) {
      const SP = [[-0.74, 0.5, 0], [-0.42, -0.55, 0.06], [0.36, 0.62, 0.03], [0.7, -0.2, 0.09], [0.52, -0.7, 0.13], [-0.2, 0.86, 0.11], [0.84, 0.38, 0.16]];
      for (const [fx0, fy0, late] of SP) {
        const x = Math.round(cx + fx0 * rx * 0.86), y = Math.round(fy0 * ry * 0.8);
        if (fy0 < 0.2 && x > info.hemB - 5 && x < info.hemF + 2) continue;
        const up = cl((ph - 0.46 - late) / 0.18, 0, 1) * cl((0.94 - ph) / 0.08, 0, 1), h = Math.round(up * 7);
        if (h < 1) continue;
        px.dot(x - 1, y + 1, F_DEEP, 20.3, NL); px.dot(x + 1, y + 1, F_DEEP, 20.3, NL); px.dot(x, y + 1, F_DEEP, 20.3, NL);   // the broken earth, lit from below
        for (let j = 0; j < h; j++) px.dot(x, y - j, F_BONE, 20.4);
        if (h >= 4) { const gr = Math.round(ph * 24 + fx0 * 9) % 2; for (const dx of [-1, 0, 1]) px.dot(x + dx, y - h, F_BONE, 20.4); for (const dx of [-2, 0, 2]) px.dot(x + dx, y - h - 1, F_BONE, 20.4); px.dot(x + (gr ? -2 : 2), y - h - 2, F_BONE, 20.4); px.dot(x, y - h - 2, F_BONE, 20.4); }
      }
    }
    // grave-light rising inside the ring
    for (let i = 0; i < 10; i++) {
      const u = (ph * 3.1 + i * 0.37) % 1, a = i * 1.9 + 0.5, x = cx + Math.cos(a) * rx * 0.62 + Math.sin(u * 5 + i) * 1.4, y = -1 + Math.sin(a) * ry * 0.6 - u * (8 + 16 * k);
      if (k < 0.4 || u > 0.86) continue;
      if (Math.sin(a) < 0 && x > info.hemB - 5 && x < info.hemF + 2) continue;
      px.dot(x, y, u < 0.3 ? F_PALE : F_TEAL, 20, NL); px.dot(x, y + 1, F_MID, 20, NL); if (u < 0.55) px.dot(x, y + 2, F_DEEP, 19.9, NL);
    }
  }
  // it breaks: a star off the staff's fire, and a pale shock running out along the ground past the ring
  if (ph >= 0.62 && ph < 0.86) {
    const t = (ph - 0.62) / 0.24;
    if (t < 0.3) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4, c = Math.cos(a), sn = Math.sin(a), L = i % 2 ? 9 : 13.5;
        px.line(ox + c * 5, oy + sn * 5, ox + c * L, oy + sn * L, i % 2 ? F_TEAL : F_PALE, 20.5, NL);
        if (!(i % 2)) px.dot(ox + c * (L + 2), oy + sn * (L + 2), F_TEAL, 20.5, NL);
      }
      px.ellipse(ox, oy, 5, 5, F_PALE, 21);
    } else {
      const r = 6 + t * 16;
      for (let i = 0; i < 12; i++) {
        if (t > 0.6 && i % 2) continue;
        const a = (i / 12) * Math.PI * 2 + 0.26, x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r * 0.85 + t * t * 8;
        px.dot(x, y, i % 3 === 0 ? F_PALE : i % 3 === 1 ? F_TEAL : F_VIO, 20, t > 0.7 ? NL : {});
      }
    }
    const rx = 48 + t * 14, ry = 9.8 + t * 3, n = 60;
    for (let i = 0; i < n; i++) {
      if (t > 0.5 && i % 2) continue;
      const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * rx, y = 0.6 + Math.sin(a) * ry;
      if (x < -BOX.ox + 1 || x > BOX.w - BOX.ox - 2 || y > BOX.h - BOX.oy - 1) continue;
      px.dot(x, y, t < 0.4 ? F_PALE : F_TEAL, 20, NL);
    }
  }
};

const READY = { lean: 0.11, hx: 2.4, hy: 1, aF: [0.95, 0.72, 0], aN: [0.34, 0.82, 0], fN: [-2.2, 0], fF: [2.4, 0], staff: 0.05, lift: 0, glow: 0.12, claw: 0.1, sway: 0, eye: 0, flare: 0, gust: 0, beam: 0, ring: 0, crow: 0, crowx: 0, caw: 0, open: 0 };
const TAU = Math.PI * 2;
export const CLIPS = {
  // the DRAIN: he draws the hand in to his chest, throws it out open at the man, and the life comes down
  // the rope into his palm while he leans back against the pull; then the fist closes on the last of it
  attack: {
    n: 14, ms: 1300, loop: false, lag: 0.06,
    pose: (ph) => sampleKeys([
      { t: 0, p: READY },
      { t: 0.14, e: "out", p: { ...READY, rx: -1.2, drop: 1, lean: 0.02, hy: 1.4, aN: [0.85, 0.5, 0], aF: [-0.45, 0.8, 0], staff: -0.02, crow: 7, crowx: 7, glow: 0.2, claw: 0.9, eye: 1 } },
      { t: 0.27, e: "in3", p: { ...READY, rx: 1.8, drop: 0.5, lean: 0.24, hx: 3.2, hy: 1.4, aN: [1.52, 0.97, 0], fF: [4.6, 0], aF: [-0.95, 0.86, 0], staff: -0.05, crow: 12, crowx: 11, glow: 0.3, claw: 0.75, open: 1, eye: 1, gust: 0.5, beam: 0.05 } },
      { t: 0.4, e: "out", p: { ...READY, rx: 1.4, drop: 0.4, lean: 0.19, hx: 3, hy: 1.2, aN: [1.5, 0.95, 0], fF: [4.6, 0], aF: [-0.98, 0.86, 0], staff: -0.06, crow: 15, crowx: 13, glow: 0.5, claw: 0.8, open: 1, eye: 1, beam: 0.55, sway: 0.6 } },
      { t: 0.56, e: "io", p: { ...READY, rx: 0.2, drop: 0.2, lean: 0.07, hx: 2.2, hy: 0.4, aN: [1.56, 0.9, 0], fF: [4.6, 0], aF: [-1.0, 0.86, 0], staff: -0.07, crow: 16, crowx: 14, glow: 0.8, claw: 0.9, open: 1, eye: 1, beam: 0.85, sway: -0.6 } },
      { t: 0.72, e: "io", p: { ...READY, rx: -1.2, rise: 0.8, lean: -0.05, hx: 1.6, hy: -0.4, aN: [1.62, 0.84, 0], fF: [4.6, 0], aF: [-1.02, 0.86, 0], staff: -0.09, crow: 17, crowx: 14, glow: 1.05, claw: 1, open: 1, eye: 1, beam: 1, sway: 0.6, gust: -0.4 } },
      { t: 0.82, e: "in3", p: { ...READY, rx: -1.6, rise: 0.4, lean: -0.02, hx: 1.8, hy: 0.2, aN: [1.2, 0.5, 0], fF: [3.6, 0], aF: [-0.98, 0.86, 0], staff: -0.08, crow: 15, crowx: 12, glow: 1.2, claw: 1, eye: 1, beam: 0.9, flare: 1, gust: -0.8 } },
      { t: 0.9, e: "out", p: { ...READY, rx: -0.6, drop: 0.5, lean: 0.06, aN: [0.9, 0.5, 0], aF: [-0.4, 0.8, 0], staff: -0.02, crow: 10, crowx: 10, glow: 0.6, claw: 0.8, eye: 1, beam: 0.2 } },
      { t: 1, e: "io", p: READY },
    ], ph),
  },
  idle: {
    n: 8, ms: 2400, loop: true, lag: 0.12,
    pose: (ph) => {
      const b = Math.sin(ph * TAU), u = 0.5 + 0.5 * b;
      return { ...READY, rise: 0.8 * u, aF: [0.95, 0.72 - 0.02 * u, 0], aN: [0.34 + 0.04 * b, 0.82, 0], sway: Math.sin(ph * TAU + 0.8), glow: 0.14 + 0.2 * Math.max(0, Math.sin(ph * TAU - 1.2)), eye: ph > 0.7 && ph < 0.8 ? -1 : 0 };
    },
  },
  // an old man's walk: short steps, leaning on the staff, which is planted while the body passes it
  walk: {
    n: 8, ms: 1040, loop: true, lag: 0.09,
    pose: (ph) => {
      const w = walkPose(ph, { stride: 4, lift: 1.7, swing: 0.1, bob: 1, lean: 0.2 }), a = Math.cos(ph * TAU);
      const q = ph, pl = 0.62, S0 = 20.4, D = 16;
      const sx = q < pl ? S0 - D * q : S0 - D * pl + (D * pl) * (0.5 - 0.5 * Math.cos(((q - pl) / (1 - pl)) * Math.PI));
      const lift = q < pl ? 0 : Math.sin(((q - pl) / (1 - pl)) * Math.PI) * 2.8;
      return { ...READY, ...w, hx: 2.6, hy: 1.2, aF: [0.97 + 0.1 * Math.cos((ph - 0.08) * TAU), 0.72, 0], aN: [0.32 - a * 0.12, 0.82, 0], sx, lift, glow: 0.12 + 0.1 * Math.max(0, Math.sin(ph * TAU)), claw: 0.15, sway: Math.sin(ph * TAU) * 0.5 };
    },
  },
  // the MASS RAISING
  special: {
    n: 16, ms: 1700, loop: false, lag: 0.06,
    pose: (ph) => sampleKeys([
      { t: 0, p: READY },
      // anticipation: he sinks and draws in, both hands coming to his chest
      { t: 0.12, e: "out", p: { ...READY, drop: 1.4, lean: 0.22, hx: 2.6, hy: 1.8, aF: [0.5, 0.66, 0], aN: [0.7, 0.55, 0], staff: 0.08, glow: 0.25, claw: 0.6 } },
      // gather: the free hand rises clawed before him, the fire wakes
      { t: 0.3, e: "io", p: { ...READY, drop: 0.4, lean: 0.09, aF: [0.9, 0.74, 0], aN: [1.5, 0.78, 0], staff: -0.03, lift: 2, glow: 0.55, claw: 1, ring: 0.2, eye: 1 } },
      // staff and hand thrown high, head back; the crow goes up
      { t: 0.45, e: "out", p: { ...READY, rx: -1, rise: 1.6, lean: -0.07, hx: 0.9, hy: -0.9, aF: [2.05, 0.9, 0], aN: [-2.2, 0.92, 0], staff: -0.08, lift: 16, glow: 0.95, claw: 0.9, open: 1, eye: 1, sway: 0.6, ring: 0.7, crow: 5, gust: 0.3 } },
      // held there, still climbing
      { t: 0.6, e: "io", p: { ...READY, rx: -1.2, rise: 2.2, lean: -0.1, hx: 0.7, hy: -1.3, aF: [2.12, 0.93, 0], aN: [-2.34, 0.95, 0], staff: -0.1, lift: 18, glow: 1.05, claw: 1, open: 1, eye: 1, sway: -0.6, ring: 0.95, crow: 9 } },
      // it breaks: a last heave upward
      { t: 0.66, e: "in3", p: { ...READY, rx: 0.4, rise: 2.8, lean: 0.03, hx: 1.3, hy: -0.5, aF: [2.22, 0.98, 0], aN: [-2.5, 1, 0], staff: 0, lift: 20.5, glow: 1.4, claw: 0.4, open: 1, eye: 1, flare: 1, gust: 1, ring: 1, crow: 11 } },
      { t: 0.76, e: "out", p: { ...READY, rx: 0.8, rise: 1.6, drop: 0.4, lean: 0.1, hx: 1.8, hy: 0.3, aF: [2.08, 0.94, 0], aN: [-2.3, 0.96, 0], staff: 0.04, lift: 18, glow: 1, claw: 0.3, open: 1, eye: 1, flare: 1, gust: 0.7, ring: 0.95, crow: 10 } },
      // he lets it down; the ring gutters, the crow comes back to his shoulder
      { t: 0.9, e: "io", p: { ...READY, rx: 0.3, drop: 1, lean: 0.17, hx: 2.4, hy: 1.4, aF: [1.0, 0.74, 0], aN: [0.5, 0.86, 0], staff: 0.06, lift: 0, glow: 0.35, claw: 0.1, gust: -0.25, ring: 0.35, crow: 2.5 } },
      { t: 1, e: "io", p: READY },
    ], ph),
  },
};
