// ============ CONCEPT FIGURE: the Head Necromancer, option B "the bone priest", FIX PASS ============
// (the fix pass of art/briefs/lieutenants-r1.md: the raising's free hand high over the hood and the lantern
// above his head; the bone mantle cut to a three-row yoke over shoulders and chest; spell light on the mask halved)
// (art/briefs/lieutenants-r1.md; started as a whole copy of src/render/pix/fig-necro.js)
// The necromancer grown a head taller (1.2x) and gone over to the Hollow Court: the same deep cowl,
// staff and stoop, now in the Court's rotten purple-black with drowned green-grey trim. Over the robe a
// MANTLE of ribs and finger bones, a skull clasp on the shoulder; his face is a BONE MASK with witch-fire
// in the sockets, and a ring of finger-bone tines stands up over the hood: the Hollow King's crown, in
// bone (the chief's man). His staff ends in a crook from which swings a caged LANTERN of green
// soul-fire, his light. Bronze is verdigris now.
// Clips: idle, walk (8), attack = the DRAIN (a beam of life drawn out of a soldier before him into his
// clawed hand), special = the MASS RAISING (arms and staff high, a great ring of witch-fire round him).
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose, sampleKeys, scaled, HUMAN } from "../src/render/pix/rig.js";

const ROBE = mat("#2a2232", { contrast: 0.9 }), COWL = mat("#3c3248"), CAPE = mat("#241e2c", { contrast: 0.9 }), TRIM = mat("#56665a"), BONE = mat("#e0d8c4"), SKIN = mat("#c8c0b0");
const WOOD = mat("#4a3e40"), VERD = mat("#5e9a80", { contrast: 1.15 }), IRON = mat("#3a3a44", { contrast: 1.1 }), BOOT = mat("#241e28"), WEED = mat("#4e6a48");
const VOID = flat("#141018"), SOCK = flat("#16121c");
const EYE = flat("#7ce0b8", { emis: true }), EYE_DIM = flat("#3f8a72", { emis: true }), EYE_HOT = flat("#e0fff4", { emis: true });
const FIRE = flat("#7ce0b8", { emis: true, line: "#2f8a72" }), FIRE_D = flat("#3fa47e", { emis: true, line: "#1f5a48" }), HOT = flat("#e8fff2", { emis: true, line: "#7ce0b8" });
// the spells' own colours: witch-fire teal, a sicklier green, pale, and the deep under-glow
const F_TEAL = flat("#7ce0b8", { emis: true, line: "#2f8a72" }), F_GRN = flat("#a6ec84", { emis: true, line: "#3f8a48" }), F_PALE = flat("#e8fff2", { emis: true, line: "#7ce0b8" });
const F_DEEP = flat("#2f6a62", { emis: true }), F_RED = flat("#e88a7a", { emis: true, line: "#8a3a3a" });

// The cowl and the BONE MASK in it, facing +x, a quarter turned. T the finger-bone tines over the
// hood (the King's crown, in bone); C cloth (c a tone down, K a tone up), V the green-grey lip, I the
// dark inside; the mask toned by hand (d deep, b shade, B bone, H highlight), e the sockets and the
// nose hole, E the witch-fire, t the gaps between the teeth. The far eye is a pixel narrower.
const HEAD = [
  ".....T..T..T...",
  ".....T..T..T...",
  ".....Tb.Tb.Tb..",
  ".....CCCCCC....",
  "...CCCCCCCCCC..",
  "..CCCCCCCCKKKK.",
  ".CCCCCCKKVVVVVK",
  ".CCCCCKVVIIIIIV",
  "CCCCCKVIIdbBBBV",
  "CCCCCKVIbBHHBBV",
  "CCCCCKVIbeeBBeB",
  "CCCCCKVIbeEBBEH",
  "CCCCCKVIbBBHBBH",
  "CCCCCKVIdbBBeB.",
  "cCCCCKVIIbBtBt.",
  ".CCCCCKVIIbBB..",
  ".cCCCCKVVIIb...",
  "..CCCCCCKVVV...",
  "..cCCCCCCCC....",
];
const legend = (eye) => ({
  T: { m: BONE, fix: 3 }, C: { m: COWL }, c: { m: COWL, bias: -1 }, K: { m: COWL, bias: 1 }, V: { m: TRIM }, I: { m: VOID },
  d: { m: BONE, fix: 0 }, b: { m: BONE, fix: 1 }, B: { m: BONE, fix: 2 }, H: { m: BONE, fix: 3 },
  e: { m: SOCK }, E: { m: eye }, t: { m: SOCK },
});
const LEG = legend(EYE), LEG_DIM = legend(EYE_DIM), LEG_HOT = legend(EYE_HOT);
// the skull clasping the mantle on his near shoulder
const SKULL = [".BBBB", "BBBBB", "BeBBe", ".BBBB", ".bBbB"];
const SKULL_LEG = { B: { m: BONE }, b: { m: BONE, bias: -1 }, e: { m: SOCK } };

export const BOX = { w: 108, h: 114, ox: 44, oy: 104 };
export const BONES = scaled(HUMAN, 1.44, { shN: -3.2, shF: 3.5, upper: 9.5, fore: 9.2 });
const STAFF = 52;                      // the shaft, foot to the crook's root
const W = 1.18;                        // the robe and cape a little broader than the necromancer's

export const MUST = [["nearArm", "notOver", "eyes"]];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };

// ragged edges: [t along the edge, how far the cloth is torn up]
const TAT = [[1, 0.5], [0.86, 4.6], [0.72, 0], [0.56, 5.6], [0.4, 0.3], [0.27, 4.4], [0.12, 0], [0, 2.6]];
const CTAT = [[11, 4.4], [8.8, 0.6], [7, 5.6], [4.8, 0], [2.6, 5], [0.6, 0.2], [-0.6, 3.4]];

export const draw = (px, { sk, lag1, lag2 }) => {
  const { p, P, C, N, sN, sF, eN, eF, hdN, hdF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2, 2), vx2 = cl(lag1.C[0] - lag2.C[0], -2, 2);
  const vy = cl(C[1] - lag1.C[1], -2, 2);
  const gu = lag1.p.gust || 0, gu2 = lag2.p.gust || 0;
  const w1 = (lag1.p.sway || 0) - gu * 1.6, w2 = (lag2.p.sway || 0) - gu2 * 2.2;
  const g = p.glow || 0;

  // ---- the cape, behind it all, its torn foot trailing; weed caught in it
  {
    const d1 = -vx * 1.5 - vx2 * 1.2 + w1 * 0.8, d2 = -vx * 1.0 - vx2 * 2.2 + w2 * 1.6 + vy * 0.6;
    const top = C[1] - 1.8, botY = -4.8 + Math.abs(d2) * 0.3, b0 = P[0] - 15 + d2;
    px.part();
    px.poly([[C[0] - 6, top], [C[0] + 1, top], [P[0] + 1, P[1]], [P[0] - 1, botY],
      ...CTAT.map(([x, dp]) => [b0 + x + (dp < 1 ? d2 * 0.3 : 0), botY - dp]),
      [P[0] - 12.4 + d1 * 0.8 + d2 * 0.3, P[1] + 11], [P[0] - 11.4 + d1, P[1] + 9], [P[0] - 10.6 + d1, P[1] + 3.6], [C[0] - 8 + d1 * 0.3, C[1] + 8]], CAPE, 0.4, { round: 0.9 });
    const cid = px._pid;
    px.toneLine(P[0] - 9 + d1, P[1] + 6, b0 + 5 + d2 * 0.3, botY - 4.6, -1, cid);
    px.line(b0 + 7 + d2 * 0.5, botY - 2, b0 + 6.4 + d2 * 0.8, botY + 0.6, WEED, 0.45);
    px.line(b0 + 1.4 + d2 * 0.5, botY - 2.4, b0 + 0.6 + d2 * 0.9, botY + 0.4, WEED, 0.45, { bias: -1 });
  }

  // ---- the staff, in the far fist: a dark shaft, a verdigris collar, a crook at the head, and the
  // soul-fire lantern swinging from the crook a beat behind the walk
  const lift = p.lift || 0, hgt = -hdF[1] - lift;
  const tl = p.sx != null ? Math.atan2(hdF[0] - p.sx, hgt) : (p.staff ?? 0);
  const d = [Math.sin(tl), -Math.cos(tl)], nn = [Math.cos(tl), Math.sin(tl)], lo = hgt / Math.cos(tl);
  const foot = [hdF[0] - d[0] * lo, hdF[1] - d[1] * lo], tip = [foot[0] + d[0] * STAFF, foot[1] + d[1] * STAFF];
  const at = (a, b) => [tip[0] + d[0] * a + nn[0] * b, tip[1] + d[1] * a + nn[1] * b];
  px.part();
  px.capsule(foot[0], foot[1], 1.05, tip[0], tip[1], 1.05, WOOD, 1.5, { edge: true });
  // the crook: up, over and forward, its end turned down
  px.part();
  { const c0 = at(0, 0), c1 = at(3.4, 0.4), c2 = at(5.4, 2.4), c3 = at(4.8, 5), c4 = at(2.8, 5.8);
    px.capsule(...c0, 1.05, ...c1, 1.05, WOOD, 1.52); px.capsule(...c1, 1.05, ...c2, 1.05, WOOD, 1.52);
    px.capsule(...c2, 1.05, ...c3, 1, WOOD, 1.52); px.capsule(...c3, 1, ...c4, 0.9, WOOD, 1.52); }
  px.part();
  px.capsule(...at(-2, 0), 1.5, ...at(-0.4, 0), 1.7, VERD, 1.55);
  // the lantern: its swing reads the lag (and the pose's own `lsw`); the chain hangs straight down
  const sw2 = cl(-vx * 0.32 - vx2 * 0.26 + w1 * 0.14 + (p.lsw || 0), -0.65, 0.65);
  const hk = at(2.6, 5.6), lc = [hk[0] + Math.sin(sw2) * 2.6, hk[1] + Math.cos(sw2) * 2.6], lb = [hk[0] + Math.sin(sw2) * 6.4, hk[1] + Math.cos(sw2) * 6.4];
  px.part();
  px.line(hk[0], hk[1], lc[0], lc[1], IRON, 1.6, { fix: 2 });
  {
    const [x, y] = [Math.round(lb[0]) + 0.5, Math.round(lb[1]) + 0.5];
    px.part();
    // the cage: a verdigris cap and foot, dark iron bars, soul-fire behind them
    px.poly([[x - 1.6, y - 4.2], [x + 1.6, y - 4.2], [x + 2.8, y - 2.6], [x - 2.8, y - 2.6]], VERD, 1.66, { round: 0.9 });
    px.dot(x, y - 5, VERD, 1.66, { fix: 3 });
    px.rect(x - 2.5, y - 2.6, 5, 5.2, IRON, 1.63);
    if (g > 0.55) { px.rect(x - 1.8, y - 2.2, 3.6, 4.6, FIRE, 1.64); px.rect(x - 0.9, y - 1.2, 1.8, 3, HOT, 1.645); }
    else if (g > 0.25) { px.rect(x - 1.8, y - 1.6, 3.6, 4, FIRE_D, 1.64); px.rect(x - 0.9, y - 0.6, 1.8, 2.2, FIRE, 1.645); }
    else { px.rect(x - 1.5, y - 0.4, 3, 2.6, FIRE_D, 1.64); px.dot(x - 0.4, y + 0.6, FIRE, 1.645); }
    px.line(x, y - 2.4, x, y + 2.4, IRON, 1.65, { fix: 1 });
    px.poly([[x - 2.8, y + 2.6], [x + 2.8, y + 2.6], [x + 1.8, y + 3.8], [x - 1.8, y + 3.8]], VERD, 1.66, { bias: -1 });
  }

  // ---- the far arm, a tone down, behind the body; its fist on the staff
  {
    const wr = mix(eF, hdF, 0.78), u = unit(eF, hdF), n = [-u[1], u[0]];
    px.part();
    px.capsule(sF[0], sF[1], 2.3, eF[0], eF[1], 2.3, COWL, 1, { bias: -1 });
    px.capsule(eF[0], eF[1], 2.3, wr[0], wr[1], 3, COWL, 1, { bias: -1 });
    px.poly([[wr[0] + n[0] * 3.1, wr[1] + n[1] * 3.1], [wr[0] - n[0] * 3.1, wr[1] - n[1] * 3.1], [wr[0] - n[0] * 3.1 + u[0] * 1.4, wr[1] - n[1] * 3.1 + u[1] * 1.4], [wr[0] + n[0] * 3.1 + u[0] * 1.4, wr[1] + n[1] * 3.1 + u[1] * 1.4]], TRIM, 1.02, { bias: -1 });
    px.part(); px.ellipse(hdF[0], hdF[1], 2, 2.2, SKIN, 1.7, { bias: -1 });
    px.dot(hdF[0] + 0.6, hdF[1] - 0.9, SKIN, 1.72);
  }

  for (const [an, zz, b] of [[anF, 2, -1], [anN, 3, 0]]) { px.part(); px.ellipse(an[0] + 2.2, an[1] + 1.5, 2.7, 1.2, BOOT, zz, { fix: 1 + b }); }

  // ---- the robe: narrow shoulders to a torn hem shaped by the feet; it trails the body
  const hemY = -0.8, top = C[1] - 2.4;
  const hemF = Math.max(P[0] + 5.8, Math.max(anN[0], anF[0]) + 4) - vx * 0.8 + w1 * 0.35;
  const hemB = Math.min(P[0] - 7.2, Math.min(anN[0], anF[0]) - 4) - vx * 1.3 - vx2 * 0.8 + w1 * 0.6;
  const tipD = -vx * 0.6 - vx2 * 0.8 + w2 * 0.7;
  const wF = [P[0] + 4.2 * W, P[1] - 2], wB = [P[0] - 4.7 * W, P[1] - 2];
  const hm = (t) => hemB + (hemF - hemB) * t;
  px.part(); const robeId = px._pid;
  px.poly([[C[0] - 4.2 * W, top], [C[0] + 4.3 * W, top], [C[0] + 5 * W, C[1] + 3], wF,
    ...TAT.map(([t, dp]) => [hm(t) + (dp < 1 ? tipD : tipD * 0.4), hemY - dp]),
    wB, [C[0] - 5.2 * W, C[1] + 3]], ROBE, 4, { round: 0.9, cast: 1, edge: true });
  px.toneLine(P[0] - 2.8, P[1] + 2, hm(0.3), hemY - 5, -1, robeId);
  px.toneLine(P[0] - 4.6, P[1] + 4, hm(0.12), hemY - 5, 1, robeId);
  px.toneLine(P[0] + 3.4, P[1] + 1, hm(0.84), hemY - 5, 1, robeId);
  px.line(P[0] + 1.4, P[1] - 2, hm(0.62), hemY - 5, TRIM, 4.04);
  // the girdle: a cord of green-grey with a verdigris boss at the front
  px.poly([[wB[0] - 0.1, P[1] - 3.4], [wF[0] + 0.2, P[1] - 3.4], [wF[0], P[1] - 1.8], [wB[0], P[1] - 1.8]], TRIM, 4.05, { round: 0.94, bias: -1 });
  px.rect(P[0] + 2.6, P[1] - 3.8, 2, 2.4, VERD, 4.06, { fix: 3 });
  const sw = cl(-vx * 1.1 - vx2 * 0.9 + w1 * 0.6, -1.5, 1.5);

  // ---- the YOKE of bone over shoulders and chest: a collar bone along the shoulders, then three short
  // rows of rib curving round the chest to a breastbone clasp, the robe showing between and below them,
  // and a short fringe of finger bones under the last row (well above the girdle)
  {
    const x0 = C[0], y0 = C[1];
    px.part();
    px.line(x0 - 5.6, top + 0.6, x0 - 0.6, top - 0.2, BONE, 4.5, { fix: 3 });
    px.line(x0 - 0.6, top - 0.2, x0 + 4.4, top + 0.6, BONE, 4.5, { fix: 2 });
    for (let i = 0; i < 3; i++) {
      const yy = y0 + 0.6 + i * 2.2, a = i * 0.9;
      px.line(x0 - 5.8 + a, yy - 0.4, x0 - 0.8, yy + 0.9 - i * 0.2, BONE, 4.5, { fix: i === 2 ? 1 : 2 });
      px.line(x0 - 0.8, yy + 0.9 - i * 0.2, x0 + 4.2 - a * 0.6, yy + 0.2, BONE, 4.5, { fix: i === 0 ? 3 : i === 1 ? 2 : 1 });
    }
    px.line(x0 + 4.6, y0 - 0.6, x0 + 4.2, y0 + 5, BONE, 4.52, { fix: 3 });
    px.dot(x0 + 4.4, y0 + 5.8, VERD, 4.53, { fix: 3 });
    let k = 0;
    for (let x = x0 - 4.6; x <= x0 + 3; x += 1.9, k++) {
      const ye = y0 + 6.2 + Math.sin(((x - x0 + 5) / 8.5) * Math.PI) * 0.6, L = 1.4 + (k % 2 ? 0.9 : 0);
      const ex = x + sw * 0.35 * L / 2;
      px.line(x, ye, ex, ye + L, BONE, 4.46, { fix: k % 2 ? 1 : 2 });
      px.dot(ex, ye + L + 0.2, BONE, 4.47, { fix: 3 });
    }
  }

  // ---- the near arm: long and thin in a belled sleeve with a green-grey cuff
  // `armX` stretches the forearm along its own line (the raising's hand flung high over the hood)
  const u = unit(eN, hdN), n = [-u[1], u[0]], hN = [hdN[0] + u[0] * (p.armX || 0), hdN[1] + u[1] * (p.armX || 0)], wr = mix(eN, hN, 0.76 + 0.02 * (p.armX || 0));
  const zU = u[1] < -0.75 ? 1.3 : 0;      // flung overhead the near sleeve stands in front of the hood's cloth
  px.part(); px.tag("nearArm");
  px.capsule(sN[0], sN[1], 2.7, eN[0], eN[1], 2.6, COWL, 8 + zU, { cast: 2 });
  px.capsule(eN[0], eN[1], 2.6, wr[0], wr[1], 3.5, COWL, 8 + zU, { cast: 2 });
  {
    const hang = 1.6 + 5.4 * Math.abs(u[0]), a = mix(eN, wr, 0.3);
    px.poly([[a[0], a[1] + 1.6], [wr[0] + u[0] * 1.3, wr[1] + u[1] * 1.3 + 2.2], [a[0] * 0.3 + wr[0] * 0.7 + w1 * 0.7 - vx * 0.9, Math.max(a[1], wr[1]) + hang - vy * 0.6]], COWL, 7.95 + zU, { round: 0.6, cast: 1, bias: -1 });
  }
  px.poly([[wr[0] + n[0] * 3.6, wr[1] + n[1] * 3.6], [wr[0] - n[0] * 3.6, wr[1] - n[1] * 3.6], [wr[0] - n[0] * 3.6 + u[0] * 1.5, wr[1] - n[1] * 3.6 + u[1] * 1.5], [wr[0] + n[0] * 3.6 + u[0] * 1.5, wr[1] + n[1] * 3.6 + u[1] * 1.5]], TRIM, 8.02 + zU, { bias: 1 });
  // the skull clasp on the near shoulder, over the sleeve's top
  px.part(); px.tag(null);
  px.stamp(SKULL, Math.round(sN[0]) - 2, Math.round(sN[1]) - 3, SKULL_LEG, 8.1, { ball: [2.2, 2, 3, 3] });

  // ---- the cowl: its point trails the head and settles
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  const gx = hx - 7, gy = hy - 13, bend = cl(vx * 2.2 + vx2 * 1.6 + w2 * 0.6, -2, 3);
  px.part();
  const dr = cl(-vy * 1.3, -1.2, 1.8);
  px.poly([[gx + 0.4, gy + 5.5], [gx + 0.6, gy + 1.4], [gx + 1.6 - bend * 0.3, gy - 1.8 + dr * 0.3], [gx - 0.4 - bend * 0.8, gy - 3.6 + dr * 0.7], [gx - 2.6 - bend, gy - 3.4 + Math.abs(bend) * 0.4 + dr],
    [gx - 0.2 - bend * 0.8, gy - 5.4 + dr * 0.7], [gx + 3 - bend * 0.4, gy - 4.6 + dr * 0.3], [gx + 6, gy - 1.6], [gx + 11.5, gy + 1.6], [gx + 11, gy + 4]], COWL, 8.95, { round: 0.85, ny: -0.2 });
  px.stamp(HEAD, hx, hy, p.eye > 0.5 ? LEG_HOT : p.eye < -0.5 ? LEG_DIM : LEG, 9, { ax: 7, ay: 16, ball: [6, 9, 8.5, 9], cast: 1 });

  // ---- the near hand over it all: a narrow palm, three bony fingers, on fixed bearings
  let hb;
  {
    px.tag("nearArm");
    const c = p.claw ?? 0.1, f0 = [u[0] * (0.6 - 0.1 * c) + 0.2 * c, u[1] * (0.6 - 0.1 * c) + 0.8 - 1.65 * c];
    const fa = Math.round(Math.atan2(f0[1], f0[0]) / (Math.PI / 8)) * (Math.PI / 8);
    hb = [Math.round(wr[0] + u[0] * 2.8) + 0.5, Math.round(wr[1] + u[1] * 2.8) + 0.5];
    px.part();
    px.ellipse(hb[0], hb[1], 1.9, 1.7, SKIN, 9.5, { cast: 1 });
    for (let i = -1; i <= 1; i++) {
      const a = fa + i * (0.22 + 0.56 * c), L = 3.4 + c * 0.9, b = [hb[0] + Math.cos(fa) * 0.8, hb[1] + Math.sin(fa) * 0.8];
      px.line(b[0], b[1], b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L, SKIN, 9.5, { bias: i > 0 ? -1 : 0 });
    }
  }

  px.tag(null);
  const k = cl(g, 0, 1.4);
  // the lantern and the drinking hand both sit by his face: their light on him is halved so the mask
  // stays bone-coloured (the robe and staff still catch it)
  const lights = [{ x: lb[0], y: lb[1], r: 16 + 26 * cl(k, 0, 1), col: "#7ce0b8", k: 0.5 * (0.25 + 0.6 * cl(k, 0, 1)) }];
  if (p.drain > 0.05) lights.push({ x: hb[0], y: hb[1], r: 12 + 12 * p.drain, col: "#a6ec84", k: 0.28 * p.drain });
  return { lights, lb, hand: hb, tip, foot, d, nn, hemB, hemF, feet: [P[0], 0] };
};

// ---- the spells
const TAU = Math.PI * 2;
export const fx = (px, { ph }, info, clip) => {
  const NL = { noLine: true };
  if (clip === "attack" && info.hand) {
    // THE DRAIN: a beam of life pulled from a soldier off the frame before him (his chest height, the
    // box's front edge) into the clawed hand, writhing, pulses running TOWARD him; it snaps at the end
    const on = cl((ph - 0.2) / 0.1, 0, 1) * cl((0.8 - ph) / 0.06, 0, 1);
    const [hx, hy] = info.hand, sx = BOX.w - BOX.ox - 1, sy = -26;
    if (on > 0) {
      const L = Math.hypot(hx - sx, hy - sy), nx = -(hy - sy) / L, ny = (hx - sx) / L, steps = Math.ceil(L * 1.4);
      const pt = (s, j) => { const amp = (1.6 + j * 0.8) * Math.sin(Math.PI * s) * on; const w = Math.sin(s * 9 + ph * 50 + j * 2.4) * amp; return [sx + (hx - sx) * s + nx * w, sy + (hy - sy) * s + ny * w]; };
      for (let j = 0; j < 2; j++) for (let i = 0; i <= steps; i++) {
        const s = i / steps; if (s > on * 1.05 + 0.02 && on < 1) continue;
        const [x, y] = pt(s, j);
        if (j === 0) { px.dot(x, y + 2, F_DEEP, 19.8, NL); px.dot(x, y + 1, F_TEAL, 20, NL); px.dot(x, y, (i + Math.round(ph * 40)) % 5 ? F_PALE : F_GRN, 20.1, NL); px.dot(x, y - 1, F_TEAL, 20, NL); }
        else if (i % 3) px.dot(x, y, F_GRN, 19.9, NL);
      }
      // pulses of life running in to him, each a red-warm fleck turning green as it nears
      for (let q = 0; q < 3; q++) {
        const s = (ph * 5 + q / 3) % 1; if (on < 1 && s > on) continue;
        const [x, y] = pt(s, 0), c = s < 0.35 ? F_RED : s < 0.7 ? F_GRN : F_PALE;
        px.rect(x - 1, y - 1, 2, 2, c, 20.4, NL); px.dot(x + 1.5, y, F_PALE, 20.5, NL);
      }
      // the soldier's end: life torn out in a few flecks at the frame's edge
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + ph * 12; px.dot(sx - 1 - Math.abs(Math.cos(a)) * 2.5, sy + Math.sin(a) * 3, i % 2 ? F_RED : F_GRN, 20, NL); }
      // the hand drinking: a swirl of motes round the palm
      for (let i = 0; i < 6; i++) { const a = i * (TAU / 6) + ph * 30, r = 3 + (i % 2); px.dot(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.8, i % 3 ? F_TEAL : F_PALE, 20.2, NL); }
      px.ellipse(hx, hy, 1.6, 1.6, F_PALE, 20.3);
    }
    // the snap: the last of it flies in, a flash in the fist
    if (ph >= 0.8 && ph < 0.96) {
      const t = (ph - 0.8) / 0.16;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = 2 + t * 7; px.dot(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.85, i % 2 ? F_GRN : F_PALE, 20, NL); }
    }
    return;
  }
  if (clip !== "special") return;
  // THE MASS RAISING: a great ring of witch-fire opens round him and burns up in tongues; at its height
  // pale columns stand on it and the grave-light lifts off it, then it sinks
  const [cx] = info.feet;
  const k = cl((ph - 0.1) / 0.3, 0, 1) * cl((0.96 - ph) / 0.12, 0, 1), peak = cl((ph - 0.42) / 0.06, 0, 1) * cl((0.8 - ph) / 0.08, 0, 1);
  if (k <= 0) return;
  const rx = 8 + 30 * Math.min(1, (ph - 0.1) / 0.3), ry = rx * 0.27, turn = ph * 30;
  const hidden = (x, sn) => sn < 0.2 && x > info.hemB - 7 && x < info.hemF + 1;
  const n = Math.round(rx * 5.4);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, sn = Math.sin(a), x = cx + 0.5 + Math.cos(a) * rx, y = 0.4 + sn * ry;
    if (hidden(x, sn)) continue;
    const q = (i + turn) % 10;
    if (q >= 7 && k < 0.8) continue;
    px.dot(x, y + 1, F_DEEP, 19.8, NL);
    px.dot(x, y, q < 1 || peak > 0.5 ? F_PALE : q < 5 ? F_TEAL : F_GRN, 20, NL);
    if (k > 0.6 && i % 2 === 0 && x > cx - rx + 0.5) px.dot(x, y - 0.6 * 0, F_TEAL, 20, NL);
  }
  // inner rune ring, turning the other way
  if (k > 0.4) {
    const r2 = rx * 0.62, m = Math.round(r2 * 4);
    for (let i = 0; i < m; i++) {
      const a = (i / m) * TAU - turn * 0.06, sn = Math.sin(a), x = cx + 0.5 + Math.cos(a) * r2, y = 0.4 + sn * r2 * 0.27;
      if (hidden(x, sn) || (i % 5) > 2) continue;
      px.dot(x, y, F_GRN, 19.9, NL);
    }
  }
  // tongues of witch-fire standing up off the ring
  const NT = 18;
  for (let i = 0; i < NT; i++) {
    const a = (i / NT) * TAU + 0.17, sn = Math.sin(a), x = Math.round(cx + Math.cos(a) * rx), y = Math.round(sn * ry);
    if (hidden(x, sn)) continue;
    const fl = 0.5 + 0.5 * Math.sin(ph * 40 + i * 2.3), h = (2 + 4 * k * fl) * (1 + 1.6 * peak) * (0.75 + 0.25 * ((i * 7) % 3));
    for (let j = 0; j < h; j++) {
      const c = j > h - 1.5 ? F_PALE : j < 1 ? F_DEEP : j < h * 0.5 ? F_TEAL : F_GRN, dx = j > h * 0.6 ? Math.round(Math.sin(ph * 30 + i)) : 0;
      px.dot(x + dx, y - j, c, 20 + sn * 0.1, NL);
      if (j < h * 0.45 && j > 0) px.dot(x + 1, y - j, j < h * 0.25 ? F_DEEP : F_TEAL, 19.95 + sn * 0.1, NL);   // a broader foot to each flame
    }
  }
  // grave-light lifting off the ring
  for (let i = 0; i < 14; i++) {
    const uu = (ph * 2.6 + i * 0.29) % 1, a = i * 2.05 + 0.4, sn = Math.sin(a), x = cx + Math.cos(a) * rx * 0.9 + Math.sin(uu * 6 + i) * 1.2, y = sn * ry - uu * (10 + 22 * peak);
    if (k < 0.5 || uu > 0.85 || hidden(x, sn)) continue;
    px.dot(x, y, uu < 0.3 ? F_PALE : F_TEAL, 20, NL); if (uu < 0.5) px.dot(x, y + 1, F_DEEP, 19.9, NL);
  }
  // the lantern at its height: a star of soul-fire
  if (peak > 0.3 && info.lb) {
    const [ox, oy] = info.lb, L = 5 + 4 * peak + (Math.round(ph * 16) % 2);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), l = i % 2 ? L * 0.6 : L; px.line(ox + c * 3.4, oy + s * 3.4, ox + c * l, oy + s * l, i % 2 ? F_TEAL : F_PALE, 20.5, NL); }
  }
};

const READY = { lean: 0.08, hx: 1.6, hy: 0.7, aF: [0.95, 0.72, 0], aN: [0.38, 0.8, 0], fN: [-2.1, 0], fF: [2.3, 0], staff: 0.05, lift: 0, glow: 0.3, claw: 0.1, sway: 0, eye: 0, gust: 0, lsw: 0, drain: 0, armX: 0 };
export const CLIPS = {
  idle: {
    n: 8, ms: 2400, loop: true, lag: 0.12,
    pose: (ph) => {
      const b = Math.sin(ph * TAU), u = 0.5 + 0.5 * b;
      return { ...READY, rise: 0.8 * u, aN: [0.38 + 0.04 * b, 0.8, 0], sway: Math.sin(ph * TAU + 0.8), lsw: 0.15 * Math.sin(ph * TAU + 1.6), glow: 0.3 + 0.15 * Math.max(0, Math.sin(ph * TAU - 1.2)), eye: ph > 0.7 && ph < 0.8 ? -1 : 0 };
    },
  },
  walk: {
    n: 8, ms: 1040, loop: true, lag: 0.09,
    pose: (ph) => {
      const w = walkPose(ph, { stride: 4.3, lift: 1.9, swing: 0.1, bob: 0.9, lean: 0.15 }), a = Math.cos(ph * TAU);
      // the staff's foot: planted while the body passes it, then swung on ahead
      const q = ph, pl = 0.62, sx = q < pl ? 21 - 17.3 * q : 21 - 17.3 * pl + (17.3 * pl) * (0.5 - 0.5 * Math.cos(((q - pl) / (1 - pl)) * Math.PI));
      const lift = q < pl ? 0 : Math.sin(((q - pl) / (1 - pl)) * Math.PI) * 2.9;
      return { ...w, hx: 1.7, hy: 0.9, aF: [0.97 + 0.1 * Math.cos((ph - 0.08) * TAU), 0.72, 0], aN: [0.36 - a * 0.12, 0.8, 0], sx, lift, glow: 0.3 + 0.06 * Math.sin(ph * TAU * 2), claw: 0.15, lsw: 0.22 * Math.sin((ph - 0.15) * TAU) };
    },
  },
  // THE DRAIN: he plants the staff, throws the clawed hand out at the soldier before him and leans back
  // drinking (the beam is the fx layer); the lantern fattens on it; then the fist closes and draws home
  attack: {
    n: 12, ms: 1100, loop: false, lag: 0.06,
    pose: (ph) => sampleKeys([
      { t: 0, p: READY },
      { t: 0.14, e: "out", p: { ...READY, drop: 0.8, lean: 0.2, hx: 2, hy: 1.2, aN: [0.9, 0.6, 0], claw: 0.6, glow: 0.35, lsw: 0.2 } },
      { t: 0.24, e: "in3", p: { ...READY, rx: 1.2, lean: 0.14, hx: 2.4, hy: 0.4, aN: [1.62, 1, 0], fF: [3.2, 0], claw: 1, glow: 0.5, eye: 1, gust: 0.4, drain: 0.6 } },
      { t: 0.5, e: "io", p: { ...READY, rx: -0.6, rise: 0.8, lean: -0.04, hx: 1.6, hy: -0.2, aN: [1.66, 0.97, 0], fF: [3.2, 0], claw: 1, glow: 0.8, eye: 1, sway: 0.5, drain: 1 } },
      { t: 0.76, e: "io", p: { ...READY, rx: -1.2, rise: 1.2, lean: -0.08, hx: 1.2, hy: -0.4, aN: [1.6, 0.95, 0], fF: [3.2, 0], claw: 1, glow: 1, eye: 1, sway: -0.5, drain: 1 } },
      { t: 0.86, e: "in3", p: { ...READY, rx: -0.4, lean: 0.04, aN: [1.1, 0.62, 0], fF: [2.6, 0], claw: 0, glow: 1.2, eye: 1, gust: -0.4, lsw: -0.3, drain: 0.6 } },
      { t: 1, e: "io", p: READY },
    ], ph),
  },
  // THE MASS RAISING: a crouch to gather, then both arms flung up, the staff thrust high, the lantern
  // blazing while the ring burns round him; held, then drawn down
  special: {
    n: 16, ms: 1700, loop: false, lag: 0.06,
    pose: (ph) => sampleKeys([
      { t: 0, p: READY },
      { t: 0.12, e: "out", p: { ...READY, drop: 1.4, lean: 0.24, hx: 2, hy: 1.6, aF: [0.5, 0.64, 0], aN: [0.2, 0.62, 0], staff: 0.08, glow: 0.45, claw: 0.6 } },
      { t: 0.3, e: "in3", p: { ...READY, rx: -0.8, rise: 1.6, lean: -0.06, hx: 0.6, hy: -0.8, aF: [2.3, 0.94, 0], aN: [2.7, 1, 0], armX: 3, staff: -0.06, lift: 22, glow: 0.9, claw: 0, eye: 1, gust: 0.8, lsw: -0.4 } },
      { t: 0.5, e: "io", p: { ...READY, rx: -1, rise: 2.2, lean: -0.1, hx: 0.4, hy: 0.4, aF: [2.4, 0.97, 0], aN: [2.95, 1, 0], armX: 7.5, staff: -0.08, lift: 27, glow: 1.3, claw: 1, eye: 1, sway: 0.6, lsw: 0.3 } },
      { t: 0.72, e: "io", p: { ...READY, rx: -1, rise: 2.4, lean: -0.11, hx: 0.4, hy: 0.4, aF: [2.42, 0.98, 0], aN: [2.9, 1, 0], armX: 7.5, staff: -0.08, lift: 28, glow: 1.4, claw: 1, eye: 1, sway: -0.6, lsw: -0.25 } },
      { t: 0.88, e: "io", p: { ...READY, rx: 0.3, drop: 0.8, lean: 0.14, hx: 1.6, hy: 1, aF: [1.0, 0.74, 0], aN: [0.5, 0.84, 0], staff: 0.06, lift: 0, glow: 0.5, claw: 0.1, gust: -0.3, lsw: 0.35 } },
      { t: 1, e: "io", p: READY },
    ], ph),
  },
};
