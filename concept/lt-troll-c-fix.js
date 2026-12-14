// ============ CONCEPT: the Troll Warlord, option C, "the old mossback", FIX PASS ============
// (the advisor's two fixes: a stouter oak with a bigger root ball of four thick roots and pale torn wood; the slam keeps
// his hunch and a bent elbow, and the far hand is on the trunk through the wind-up.)
// (art/briefs/lieutenants-r1.md; a whole copy of src/render/pix/fig-troll.js, redrawn.)
// An ancient troll a quarter taller than his kin: greyer skin, a thatch of moss and lichen over the hump of his
// back and both shoulders (hanging strands, a bracket fungus or two), a crest of stag antlers lashed to his brow,
// two long tusks curving up past his nose, lank white hair and a wisp of beard, old claw scars across the belly
// and one through the near eye. The chief's man: the antlers echo the dragon's horns, he wears an apron of the
// dragon's shed red scales and a string of its fangs. His club is a young oak torn up roots and all: he holds
// the trunk and strikes with the root ball, the last leaves still on the twigs behind his fist.
// Clips: idle, walk (the oak dragged behind him), attack (the two-handed smash), special (the GROUND SLAM: the
// oak hoisted straight overhead on his toes, held, driven down on the road; a dust ring, clods, cracks).
// The figure is posed on the troll's own skeleton and drawn in its units; every shape goes through `big(px)`,
// which lays it SC times larger at the pixel grid. The head is a new, larger hand-pixelled stamp.
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose, sampleKeys, HUMAN, scaled, ik } from "../src/render/pix/rig.js";

const SKIN = mat("#73815e"), BELLY = mat("#8c9670"), HIDE = mat("#5a4a3a"), HIDE_D = mat("#40342a"), HAIR = mat("#8f8d7e"), BEARD = mat("#a9a796");
const MOSS = mat("#5c8032"), MOSS_L = mat("#86a83e"), MOSS_D = mat("#3f5e2a"), LICHEN = mat("#c6cc98"), RUST = mat("#c8883a"), FUNGUS = mat("#dcc9a0");
const WOOD = mat("#6e5234"), BARK = mat("#54402a"), ROOT = mat("#5e4630"), CUT = mat("#b09460"), EARTH = mat("#4a3524"), LEAF = mat("#4f8a3a"), LEAF_L = mat("#7fae42"), LEAF_A = mat("#b8923a");
const BONE = mat("#ece0c4"), HORN = mat("#e8dfc6"), HORNF = mat("#b0a080"), NAIL = mat("#c8c2a0"), SCAR = mat("#a8a684");
const DRAGON = mat("#b4463a"), DRAGON_D = mat("#6c2630");
const NOSE = mat("#96865e"), EYE = flat("#e8c14a"), GLINT = flat("#fff0a0"), MOUTH = flat("#2c1a22");
const SMEAR1 = flat("#f4f0dc", { emis: true, line: "#c8c4a8" }), SMEAR2 = flat("#c8c8a0", { emis: true, line: "#a0a080" });
const CLOD = flat("#5a4028"), TURF = flat("#4f8a3a"), DUST = flat("#d8ccac", { line: "#b0a484" }), DUST2 = flat("#b8aa88", { line: "#988c6c" }), CRACK = flat("#4a3a2a");

// The head, facing +x, a quarter turned, 21 x 22: lank white hair (H) over a low skull, one slab of brow (B) with
// an old scar (S) cut down through the near eye, small yellow eyes (Y), the great drooping nose (N, shine L, the
// nostrils n), the jaw jutting past the lip, two LONG tusks (T, their shade t) curving up from it to beside the
// nose, a wisp of white beard (W) under the chin.
const HEAD = [
  ".......HHHHHHH.......",
  ".....HHHHHHHHHHH.....",
  "....HHHGGGGGGGGGG....",
  "...HHHGGGGGGGGGGGG...",
  "..HHHGGGGGGGGGGGGGG..",
  "..HHGGGGSGGGGGGGGGGGG",
  ".HHHGBBBBSBBBGGGBBBBB",
  ".HHHGgBBBBBBBGGBBBBB.",
  ".HHGGgbYYSGGGmmmBYYG.",
  ".HHGGGgbYYGGNNNNNYYGT",
  ".HhGGGGGTSGNNNLLNNmGT",
  ".HhGGGGGTTGNNNNNNNmTT",
  ".HhGGGGGTTgNNNNNNNmTT",
  ".HhGGGGGTTtgnmmmmnTTt",
  "..hGGGGGTTtGXXXXXGTTt",
  "..hGGGGGTTtGXXXXXGTT.",
  "..gGGGGGTTtllllllTTG.",
  "..gGGGGGGGGGGGGGGGGG.",
  "...gGGGGGGGGGGGGGGg..",
  "....ggggWWWWWWggg....",
  "........WwWWwW.......",
  ".........WwW.........",
];
const swap = (rows, map) => rows.map((r, i) => map[i] ?? r);
const BLINK = swap(HEAD, { 8: ".HHGGgGGGSGGGmmmGGGG.", 9: ".HHGGGgBBBGGNNNNNBBGT" });
// the bellow: the jaw dropped between the tusks, the eyes flaring
const ROAR = swap(HEAD, { 9: ".HHGGGgbYEGGNNNNNYEGT", 14: "..hGGGGGTTtXXXXXXXTTt", 15: "..hGGGGGTTtXXXXXXXTT.", 16: "..gGGGGGTTtXXXXXXXTTG", 17: "..gGGGGGGGGlllllllGG." });
for (const rows of [HEAD, BLINK, ROAR]) for (const r of rows) if (r.length !== 21) throw new Error("head row " + r);
const LEG = {
  G: { m: SKIN }, g: { m: SKIN, bias: -1 }, B: { m: SKIN, fix: 0 }, b: { m: SKIN, fix: 0 }, Y: { m: EYE }, E: { m: GLINT },
  N: { m: NOSE, fix: 3 }, L: { m: NOSE, fix: 4 }, m: { m: NOSE, fix: 2 }, n: { m: NOSE, fix: 0 }, l: { m: SKIN, fix: 3 }, T: { m: BONE, fix: 4 }, t: { m: BONE, fix: 2 }, X: { m: MOUTH },
  H: { m: HAIR }, h: { m: HAIR, bias: -1 }, W: { m: BEARD, fix: 3 }, w: { m: BEARD, fix: 1 }, S: { m: SCAR, fix: 4 },
};

// ---- the scale: a quarter taller than the troll ----
const SC = 1.25;
const big = (px) => {
  const P = (p) => [p[0] * SC, p[1] * SC], w = (o = {}) => (o.weld || o.weldRoot ? { ...o, weld: o.weld && o.weld * SC, weldRoot: o.weldRoot && o.weldRoot * SC } : o);
  return {
    raw: px,
    get _pid() { return px._pid; },
    part() { px.part(); return this; }, body(i) { return px.body(i); }, tag(n) { px.tag(n); return this; },
    capsule(ax, ay, ra, bx, by, rb, m, z, o = {}) { px.capsule(ax * SC, ay * SC, ra * SC, bx * SC, by * SC, rb * SC, m, z, w(o)); return this; },
    limb(pts, r, m, z, o = {}) { px.limb(pts.map(P), Array.isArray(r) ? r.map((v) => v * SC) : r * SC, m, z, w(o)); return this; },
    ellipse(cx, cy, rx, ry, m, z, o = {}) { px.ellipse(cx * SC, cy * SC, rx * SC, ry * SC, m, z, w(o)); return this; },
    poly(pts, m, z, o = {}) { px.poly(pts.map(P), m, z, o); return this; },
    rect(x, y, ww, h, m, z, o = {}) { px.poly([[x, y], [x + ww, y], [x + ww, y + h], [x, y + h]].map(P), m, z, o); return this; },
    dot(x, y, m, z, o = {}) { px.dot(x * SC, y * SC, m, z, o); return this; },
    toneLine(ax, ay, bx, by, d, pid) { px.toneLine(ax * SC, ay * SC, bx * SC, by * SC, d, pid); return this; },
  };
};

export const BOX = { w: 244, h: 199, ox: 110, oy: 181 };
export const BONES = scaled(HUMAN, 1.5, { thigh: 9.5, shin: 9, ankle: 3, spine: 34, neck: 0, upper: 21, fore: 21, shN: -12, shF: 11, hipN: -5.5, hipF: 5.5 });

const cl = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// the oak: p.club is its bearing from the fist, 0 = straight up, PI/2 = level before him, minus = behind him.
// CL from the fist to the middle of the root ball. The root ball never sinks into the ground: asked to, it lies
// ON it (that is how it drags and rests). All in the skeleton's units.
const CL = 30, FLOOR = 8.4;
export const MUST = [["nearArm", "notOver", "eyes"]];
const clubOf = (sk) => {
  let a = sk.p.club ?? -1.9;
  const h = sk.hdN, c = (h[1] + FLOOR) / CL;
  if (c > -1 && h[1] - Math.cos(a) * CL > -FLOOR) a = (Math.sin(a) >= 0 ? 1 : -1) * Math.acos(Math.min(1, c));
  const d = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)];
  return (f, s = 0) => [h[0] + d[0] * f + n[0] * s, h[1] + d[1] * f + n[1] * s];
};

// one antler: a beam that sweeps back then up, three tines. b its foot on the skull, k its size, m its bone, z its depth
const antler = (px, b, k, m, z, tip) => {
  const A = (x, y) => [b[0] + x * k, b[1] + y * k + (Math.abs(x) + Math.abs(y)) * tip * 0.02];
  px.part();
  px.capsule(...A(0, 0), 1.5, ...A(-2.6, -5.6), 1.25, m, z, { edge: true });
  px.capsule(...A(-2.6, -5.6), 1.25, ...A(-2.2, -11), 1.05, m, z, { edge: true });
  px.capsule(...A(-2.2, -11), 1.05, ...A(1.6, -15.4), 0.7, m, z, { edge: true });
  px.capsule(...A(-0.6, -2), 1.1, ...A(5.2, -5.4), 0.6, m, z, { edge: true });        // the brow tine, forward
  px.capsule(...A(-2.6, -5.6), 1.05, ...A(-8, -9.4), 0.6, m, z, { edge: true });      // the bez tine, back
  px.capsule(...A(-2.2, -11), 0.95, ...A(-6.6, -15.6), 0.6, m, z, { edge: true });    // the trez tine
};

export const draw = (raw, { sk, lag1, lag2 }) => {
  const px = big(raw);
  const { p, P, C, N, sN, sF, eN, hdN, hN, hF, kN, kF, anN, anF, B } = sk;
  const vx = cl(N[0] - lag1.N[0], -3, 3), vy = cl(N[1] - lag1.N[1], -3, 3);
  const vx2 = cl(lag1.N[0] - lag2.N[0], -3, 3), vy2 = cl(lag1.N[1] - lag2.N[1], -3, 3);
  const bx = cl(P[0] - lag1.P[0], -2, 2), bx2 = cl(lag1.P[0] - lag2.P[0], -2, 2);
  const cx1 = cl(C[0] - lag1.C[0], -3, 3), cx2 = cl(lag1.C[0] - lag2.C[0], -3, 3);
  const K = clubOf(sk), g2 = p.grip2 || 0;

  // the far arm, a tone down: it hangs to the knee, or reaches across to the oak's trunk
  const tgt = mix(sk.hdF, K(-6.4, 0), g2), fa = ik(sF[0], sF[1], tgt[0], tgt[1], B.upper, B.fore, 1), eF = fa.mid, hdF = fa.end;
  const fz = 1;
  // ONE BODY (the joint kit): skin, limbs and trunk share a part id; each arm and leg is one welded tube
  const BID = px.body(1);
  px.limb([[sF[0], sF[1] + 1], eF, hdF], [6, 4.9, 5.4], SKIN, fz, { bias: -1 });
  px.ellipse(hdF[0], hdF[1] + 0.4, 5, 4.6, SKIN, g2 > 0.5 && Math.hypot(hdF[0] - tgt[0], hdF[1] - tgt[1]) < 3 ? 8.25 : fz + 0.1, { bias: -1 });

  // short bowed legs, big flat feet with pale nails
  for (const [hp, kn, an, z, b] of [[hF, kF, anF, 2, -1], [hN, kN, anN, 3, 0]]) {
    px.limb([hp, kn, an], [6.2, 4.9, 4], SKIN, z, { bias: b });
    px.capsule(an[0] - 2.4, an[1] + 0.6, 2.9, an[0] + 8, an[1] + 1.3, 2.2, SKIN, z + 0.03, { bias: b, weld: 2 });
    for (const x of [5.2, 7.4, 9.6]) px.rect(an[0] + x - 0.4, an[1] + 1.9, 1.2, 1.2, NAIL, z + 0.04, { fix: b ? 2 : 3 });
  }
  px.body(0);

  // the hide rags round the hips, the ragged hem a beat behind
  const kh = P[1] + 8, kf = P[0] + 11 - bx * 1.4 - bx2 * 0.8, kb = P[0] - 11 - bx * 1.8 - bx2 * 1.2, km = (t) => kb + (kf - kb) * t;
  px.part(); const kiltId = px._pid;
  px.poly([[P[0] - 10.4, P[1] - 2], [P[0] + 10.6, P[1] - 2], [kf, kh - 1.6], [km(0.88), kh + 1.2], [km(0.76), kh - 1], [km(0.6), kh + 2], [km(0.46), kh - 0.4], [km(0.3), kh + 1.6], [km(0.14), kh - 0.6], [kb, kh - 2.4]], HIDE, 3.6, { round: 0.85, cast: 1 });
  px.toneLine(P[0] - 4, P[1] + 1, km(0.28), kh - 1.4, -1, kiltId);
  px.toneLine(P[0] - 8, P[1] + 0.4, km(0.1), kh - 2, -1, kiltId);
  // the chief's man: an apron of the dragon's shed scales over the rags, each row of scales a tone
  px.part(); const apId = px._pid;
  const ax0 = P[0] + 1.6, ax1 = P[0] + 10.2, ah = kh + 2.6, as = -bx * 1.6 - bx2;
  px.poly([[ax0, P[1] - 1.6], [ax1, P[1] - 1.6], [ax1 + 0.6 + as, ah - 2], [(ax0 + ax1) / 2 + 0.6 + as, ah + 1.2], [ax0 + as * 0.8, ah - 2.2]], DRAGON, 3.7, { round: 0.6, cast: 1 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = ax0 + 1.3 + c * 2.2 + (r % 2) * 1.1 + as * (r / 3), y = P[1] + 1.4 + r * 2.7;
    if (x < ax1 - 0.4) { px.dot(x, y, DRAGON_D, 3.71, {}); px.dot(x + 0.9, y - 0.9, DRAGON, 3.71, { fix: 4 }); }
  }

  // the trunk: a slab of chest under a hump of back, the far shoulder showing past the head
  px.body(1);
  px.ellipse(sF[0] - 2, sF[1] + 1.6, 8, 7.4, SKIN, 3.9, { bias: -1, weld: 3 });
  const bodyId = BID;
  px.poly([[C[0] - 15, C[1] + 2], [C[0] - 10, C[1] - 4.6], [C[0] + 7, C[1] - 4.6], [C[0] + 14, C[1] + 1], [C[0] + 15.6, C[1] + 9], [mix(C, P, 0.5)[0] + 15, mix(C, P, 0.5)[1]],
    [P[0] + 12.6, P[1] - 6], [P[0] + 10.6, P[1] + 0.6], [P[0] - 10.4, P[1] + 0.6], [P[0] - 12.4, P[1] - 8], [mix(C, P, 0.5)[0] - 14.6, mix(C, P, 0.5)[1]], [C[0] - 16, C[1] + 9]], SKIN, 4, { round: 0.92 });
  px.ellipse(C[0] - 4.6, C[1] - 2.4, 11.4, 7, SKIN, 4, { weld: 4 });
  px.toneLine(C[0] + 3, C[1] + 12.6, C[0] + 14, C[1] + 11.6, -1, bodyId);       // under the chest
  // the pot belly, paler, hanging over the rags
  const bl = mix(C, P, 0.7);
  px.ellipse(bl[0] + 4.6, bl[1] + 0.6, 11.6, 9.6, BELLY, 4.05, { wrap: true });
  px.dot(bl[0] + 9.4, bl[1] + 2.4, BELLY, 4.06, { fix: 0 });
  px.toneLine(bl[0] - 3, bl[1] + 8.4, bl[0] + 10, bl[1] + 9, -1, BID);
  // three old claw scars raked across the belly
  for (const [x0, y0] of [[1.6, -5.6], [4.4, -6.2], [7.2, -5.8]]) for (let i = 0; i < 6; i++) px.dot(bl[0] + x0 + i * 0.75, bl[1] + y0 + i * 1.05, SCAR, 4.07, { fix: i === 0 || i === 5 ? 3 : 4 });
  px.body(0);
  // a rope of hide under the belly
  px.part();
  px.capsule(P[0] - 10.6, P[1] - 1.6, 1.1, P[0] + 10.8, P[1] - 1.4, 1.1, HIDE_D, 4.08);

  // the moss on his back: a thatch over the hump, strands hanging off it a beat behind, a bracket fungus
  const mh = [C[0] - 4.6, C[1] - 2.4], sw = -cx1 * 1.5 - cx2 * 1.1;
  px.part();
  for (const [x, y, rx, ry, m] of [[-7.6, -4.4, 4.6, 2.6, MOSS], [-1.6, -6.2, 5, 2.4, MOSS], [3.6, -5.6, 3.4, 1.9, MOSS], [-11.4, -1.2, 2.8, 3.2, MOSS_D], [-4.6, -6.6, 2.4, 1.3, MOSS_L], [0.8, -7.2, 1.9, 1, MOSS_L], [-9, -5, 1.6, 1, MOSS_L]])
    px.ellipse(mh[0] + x, mh[1] + y, rx, ry, m, 4.12 + (m === MOSS_L ? 0.02 : 0), {});
  for (const [x, y, len, r] of [[-12.6, 0.6, 7.4, 1.1], [-10.2, -0.6, 5, 0.9], [-13.6, 3.2, 5.6, 0.9]])
    px.capsule(mh[0] + x, mh[1] + y, r, mh[0] + x + sw * (len / 6) - 0.6, mh[1] + y + len, r * 0.6, MOSS_D, 4.11, {});
  for (const [x, y, m, t] of [[-6, -5.6, LICHEN, 4], [-5, -5.2, LICHEN, 3], [2.4, -6.6, RUST, 3], [3.2, -6.2, RUST, 4], [-10.4, -3.4, LICHEN, 3], [-2.6, -7.6, MOSS_L, 4], [5.4, -5.2, MOSS_L, 4], [-12.4, -2, MOSS, 3]]) px.dot(mh[0] + x, mh[1] + y, m, 4.15, { fix: t });
  px.part();
  px.ellipse(mh[0] - 13.4, mh[1] + 5.6, 2.6, 1.2, FUNGUS, 4.16, {});
  px.ellipse(mh[0] - 14, mh[1] + 9, 2, 1, FUNGUS, 4.16, {});

  // the string of the dragon's fangs across the chest
  px.part();
  const nk = [[1.6, 2.4], [4, 4.6], [6.8, 5.8], [9.8, 5.6], [12.2, 4], [13.8, 1.8]];
  for (let i = 0; i + 1 < nk.length; i++) px.capsule(C[0] + nk[i][0], C[1] + nk[i][1], 0.5, C[0] + nk[i + 1][0], C[1] + nk[i + 1][1], 0.5, HIDE_D, 4.3, {});
  for (const i of [1, 2, 3, 4]) px.poly([[C[0] + nk[i][0] - 0.9, C[1] + nk[i][1] + 0.4], [C[0] + nk[i][0] + 0.9, C[1] + nk[i][1] + 0.4], [C[0] + nk[i][0] + 0.2 - cx1 * 0.3, C[1] + nk[i][1] + (i === 2 || i === 3 ? 4.6 : 3.4)]], HORN, 4.32, { fix: 3 });

  // the head, sunk between the shoulders; the far antler behind it
  const hxp = Math.round(N[0] * SC), hyp = Math.round(N[1] * SC), hx = hxp / SC, hy = hyp / SC;
  const tip = cl(vx * 1.6 + vx2, -3, 3);
  antler(px, [hx + 5.6 - tip * 0.1, hy - 13], 0.92, HORNF, 5.8, tip);
  raw.part();
  raw.stamp(p.blink ? BLINK : p.roar > 0.5 ? ROAR : HEAD, hxp, hyp, LEG, 6, { ax: 9, ay: 17, ball: [10.5, 10, 11.5, 11.5], cast: 1 });
  // the drooping ear and two lank white strands, a beat behind the head
  const sway = cl(vx * 1.8 + vx2 * 1.4, -3, 3.5), hop = cl(vy * 1.4 + vy2, -2.5, 2.5), tw = p.ear || 0;
  px.part();
  px.poly([[hx - 3.4, hy - 9.6], [hx - 2.6, hy - 5.4], [hx - 7 - sway * 0.4, hy - 5.6 - tw * 0.6], [hx - 11.4 - sway, hy - 8.4 - hop - tw * 2.6], [hx - 7.4 - sway * 0.5, hy - 10.4 - hop * 0.5 - tw * 1.4]], SKIN, 8.2, { round: 0.6, edge: true });
  px.toneLine(hx - 4.4, hy - 7.6, hx - 8 - sway * 0.6, hy - 8 - hop * 0.6 - tw * 1.4, -1, px._pid);
  px.part();
  px.capsule(hx - 6, hy - 9.6, 1.3, hx - 8.4 - sway * 0.7, hy - 3 - hop * 0.4, 0.8, HAIR, 6.15);
  px.capsule(hx - 4.4, hy - 12, 1.2, hx - 8 - sway * 0.5, hy - 8 - hop * 0.3, 0.8, HAIR, 6.15);
  // the hide thong that lashes the antlers on, and the near antler over it
  px.part();
  px.capsule(hx - 4.6, hy - 10.6, 0.7, hx + 8.2, hy - 10.9, 0.7, HIDE_D, 6.2, {});
  antler(px, [hx + 1.2 - tip * 0.1, hy - 12.2], 1, HORN, 6.3, tip);

  // the oak: a young tree torn up roots and all. He holds the trunk; the root ball is the head of the club.
  const zc = (p.cz || 0) > 0.5 ? -2.7 : 0;      // hauled up behind his head, it passes on the far side of it
  px.part(); const clubId = px._pid;
  px.capsule(...K(-9.6), 2, ...K(10), 3.1, WOOD, 8.1 + zc, { edge: true });
  px.capsule(...K(10), 3.2, ...K(CL - 3), 4.6, BARK, 8.1 + zc, { edge: true });
  px.ellipse(...K(-10.6), 1.9, 1.9, CUT, 8.12 + zc, { fix: 3 });                    // where the crown snapped off
  // (fix pass) the roots: FOUR thick ones, each a knee and a tip, a pale face of torn wood on every end
  for (const [s0, f1, s1, f2, s2, r] of [[3.4, 4, 9.4, 8.4, 13.6, 2.3], [-3.4, 3.6, -9.6, 7.4, -14, 2.3], [1.4, 9.6, 4.8, 15.6, 6, 2.1], [-1.4, 9.4, -4.4, 15, -7.6, 2]]) {
    px.capsule(...K(CL - 1, s0), r + 0.9, ...K(CL + f1, s1), r, ROOT, 8.09 + zc, { edge: true });
    px.capsule(...K(CL + f1, s1), r, ...K(CL + f2, s2), 1.2, ROOT, 8.09 + zc, { edge: true });
    px.ellipse(...K(CL + f2 + 0.6, s2 + Math.sign(s2) * 0.4), 1.2, 1.2, CUT, 8.1 + zc, { fix: 3 });
  }
  // the ball of earth they still hold (1.4x), a pale face of torn wood on its crown, a rag of turf on its collar
  px.part();
  px.ellipse(...K(CL + 3), 7.8, 7.2, EARTH, 8.13 + zc, {});
  px.ellipse(...K(CL + 7.6, 4), 3, 2.7, EARTH, 8.13 + zc, {});
  px.ellipse(...K(CL + 7, -4.4), 2.8, 2.6, EARTH, 8.13 + zc, {});
  for (const [f, s, t] of [[CL + 1, 3, 3], [CL + 4.6, -2.6, 3], [CL + 6.6, 2.4, 1], [CL + 0.6, -4, 1], [CL + 9, 0, 3], [CL + 3.6, 5.6, 1], [CL + 2, -5.6, 3]]) px.dot(...K(f, s), EARTH, 8.14 + zc, { fix: t });
  px.part();
  px.ellipse(...K(CL + 4.6, 0.4), 2.7, 2.3, CUT, 8.15 + zc, { fix: 3 });
  px.dot(...K(CL + 4.6, 0.4), CUT, 8.16 + zc, { fix: 1 }); px.dot(...K(CL + 5.6, -0.6), CUT, 8.16 + zc, { fix: 2 });
  px.part();
  for (const [f, s] of [[CL - 3.6, 4.8], [CL - 3, 5.8], [CL - 3.8, -4.8], [CL - 3, -6], [CL - 4.4, 3.6], [CL - 4.4, -3.6], [CL - 2.2, 7], [CL - 2.2, -7]]) px.dot(...K(f, s), s > 0 ? LEAF_L : LEAF, 8.15 + zc, {});
  px.toneLine(...K(12, -1.6), ...K(22, -2.4), -1, clubId);
  px.toneLine(...K(15, 1.8), ...K(24, 2.4), 1, clubId);
  // two boughs still on the trunk, the last oak leaves on them (a beat behind the swing)
  const K1 = clubOf(lag1), d1 = K1(18), d0 = K(18), lx = cl(d1[0] - d0[0], -2.5, 2.5), ly = cl(d1[1] - d0[1], -2.5, 2.5);
  px.part();
  px.capsule(...K(15.6, 2.6), 1.4, ...K(18.4, 6.6), 0.9, BARK, 8.09 + zc, { edge: true });
  px.capsule(...K(20.6, -2.6), 1.3, ...K(22.6, -6), 0.8, BARK, 8.09 + zc, { edge: true });
  px.capsule(...K(18.4, 6.6), 0.8, ...K(17, 9.6), 0.5, BARK, 8.09 + zc, { edge: true });
  px.part();
  for (const [f, s, r, m, k] of [[19.4, 8.2, 2, LEAF, 0.5], [16.4, 10.4, 2.1, LEAF, 0.9], [18.2, 10.6, 1.4, LEAF_L, 1], [15.2, 8.6, 1.3, LEAF_A, 0.8], [23.4, -7.4, 2, LEAF, 0.7], [21.6, -8.4, 1.5, LEAF_L, 1], [24.6, -8.8, 1.2, LEAF_A, 1]]) {
    const q = K(f, s); px.ellipse(q[0] + lx * k, q[1] + ly * k, r, r * 0.8, m, 8.14 + zc + k * 0.01, {});
  }

  // the near arm over it all: a boulder of shoulder thatched with moss, a forearm thicker than the arm, a fist like a ham
  // (it hauls the oak up behind him and over: it never crosses his face)
  px.body(1); px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 2], eN, hdN], [6.6, 5.3, 6], SKIN, 7.9, { weld: 4, weldRoot: 9 });
  const shId = BID;
  px.ellipse(sN[0] - 0.6, sN[1] + 0.4, 9.2, 8, SKIN, 8, { weld: 5 });
  px.dot(sN[0] + 3.4, sN[1] + 2.6, SKIN, 8.01, { fix: 4 }); px.dot(sN[0] + 3.4, sN[1] + 3.6, SKIN, 8.01, { fix: 0 });       // a wart
  px.toneLine(sN[0] - 5, sN[1] + 7.4, sN[0] + 5, sN[1] + 7.6, -1, shId);
  // an old scar down the arm
  for (let i = 0; i < 5; i++) { const q = mix(eN, hdN, 0.2 + i * 0.09); px.dot(q[0] + 1.6, q[1] - 0.6 + i * 0.2, SCAR, 8.01, { fix: 4 }); }
  px.ellipse(hdN[0], hdN[1] + 0.4, 5.4, 5, SKIN, 8.3, { weld: 3 });
  px.dot(hdN[0] + 2.4, hdN[1] - 1, SKIN, 8.31, { fix: 1 }); px.dot(hdN[0] + 3, hdN[1] + 1.4, SKIN, 8.31, { fix: 1 });
  px.body(0); px.tag(null);
  // the moss on the near shoulder: a cap of it, lichen, a strand hanging off the back of the arm
  px.part();
  for (const [x, y, rx, ry, m] of [[-2.6, -5.6, 5.4, 2.6, MOSS], [2.6, -5.4, 3, 1.8, MOSS], [-6.6, -2.6, 2.4, 2.8, MOSS_D], [-1.6, -6.6, 2.6, 1.2, MOSS_L], [3.2, -6.2, 1.4, 0.8, MOSS_L]])
    px.ellipse(sN[0] + x, sN[1] + y, rx, ry, m, 8.05 + (m === MOSS_L ? 0.02 : 0), {});
  px.capsule(sN[0] - 7.6, sN[1] - 0.6, 1, sN[0] - 8.4 + sw, sN[1] + 5.6, 0.6, MOSS_D, 8.04, {});
  px.capsule(sN[0] - 5.4, sN[1] + 0.6, 0.9, sN[0] - 5.8 + sw * 0.7, sN[1] + 4.6, 0.5, MOSS_D, 8.04, {});
  for (const [x, y, m, t] of [[-4, -6.4, LICHEN, 4], [-3, -5.8, LICHEN, 3], [1.2, -5, RUST, 3], [2, -4.6, RUST, 4], [-6.4, -4.2, MOSS_L, 4], [4.6, -4.6, MOSS, 2], [0, -3.6, MOSS, 2], [-2, -3.4, MOSS_D, 2]]) px.dot(sN[0] + x, sN[1] + y, m, 8.08, { fix: t });

  return { head: K(CL + 2, 0).map((v) => v * SC) };
};

// the smash and the slam: one crescent behind the root ball on its one fast frame, then the ground it broke
const T0 = 8 / 15, HIT = 9 / 15;       // attack: the last held frame, and the frame the oak lands on (of 16)
const S0 = 11 / 19, SLAM = 12 / 19;    // special: the same, of 20
const smear = (px, F, t0, hit) => {
  // the last half of the fall (the pose eases in on a cube, so even steps of travel are cube roots of time)
  const pts = [], n = 10;
  for (let i = 0; i <= n; i++) {
    const prog = 1 - 0.42 * (i / n), K = clubOf(F.at(t0 + (hit - t0) * Math.cbrt(prog)));
    pts.push([K(CL + 9, 0), K(CL - 14, 0)]);
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const t = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
    px.poly([pts[i][0], pts[i + 1][0], mix(pts[i + 1][1], pts[i + 1][0], t1 ** 1.3), mix(pts[i][1], pts[i][0], t ** 1.3)], t < 0.4 ? SMEAR1 : SMEAR2, 20 - t, { noLine: true });
  }
};
const rnd = (i, k) => ((i * 37 + k * 11) % 17) / 17;
export const fx = (raw, F, info, clip) => {
  if (clip !== "attack" && clip !== "special") return;
  const px = big(raw), { ph } = F, slam = clip === "special", t0 = slam ? S0 : T0, hit = slam ? SLAM : HIT;
  if (ph > hit - 0.01 && ph < hit + 0.02) smear(px, F, t0, hit);
  const [x] = clubOf(F.at(hit))(CL + 3, 0);
  if (!slam) {
    if (ph >= hit - 0.005 && ph < hit + 0.3) {
      const t = (ph - hit) / 0.3, y = -1.6;
      // clods and turf thrown up and out
      for (let i = 0; i < 10; i++) {
        const dir = (i - 4.5) * 0.34 + 0.1, sp = 8 + ((i * 37) % 5) * 2.2;
        const cx = x + Math.sin(dir) * sp * t * 1.3, cy = Math.min(0, y - Math.cos(dir) * sp * t * 2.6 + 26 * t * t);
        if (i % 3 === 0) px.rect(cx, cy, 1.8, 1.8, CLOD, 20, {}); else px.dot(cx, cy, i % 3 === 1 ? CLOD : TURF, 20, { noLine: i % 2 === 0 });
      }
      // a low puff of dust rolling out along the ground, thinning as it goes
      if (t < 0.8) {
        const r = 2.4 + 3 * Math.sqrt(t), fade = t > 0.45;
        for (const [s, k] of [[-1, 1], [1, 1], [-1, 0.5], [1, 0.5]]) {
          const dx = s * (3 + 10 * Math.sqrt(t)) * k, rr = r * (k < 1 ? 0.8 : 1) * (fade ? 0.7 : 1);
          px.ellipse(x + dx, -1.2 - rr * 0.4 - t * 3 * k, rr * 1.5, rr * 0.75, k < 1 || fade ? DUST2 : DUST, 19.5 + k, { noLine: true });
        }
      }
    }
    return;
  }
  // ---- the GROUND SLAM ----
  if (ph < hit - 0.005) return;
  const t = (ph - hit) / (1 - hit);          // 0 at the blow, 1 at the clip's end
  // the road cracks under the root ball: five jagged cracks, lying flat, that stay to the end
  const grow = cl(t / 0.12, 0.35, 1), gone = t > 0.86;
  if (!gone) for (let c = 0; c < 5; c++) {
    const th = [-2.75, -0.35, 0.3, 2.6, 1.5][c], L = [17, 19, 14, 15, 8][c] * grow;
    let jx = 0;
    for (let d = 1.5; d < L; d += 0.8) {
      jx += (rnd(c, Math.round(d * 3)) - 0.5) * 0.9;
      px.dot(x + Math.cos(th) * d + jx * 0.4, 0.8 + Math.sin(th) * d * 0.34 + jx * 0.3, CRACK, 18, { noLine: true });
      if (d < L * 0.75) px.dot(x + Math.cos(th) * d + jx * 0.4, 1.6 + Math.sin(th) * d * 0.34 + jx * 0.3, CRACK, 18, { noLine: true });
    }
  }
  // the dust ring: puffs on a flat ellipse rolling out from the blow, the far half duller, thinning as it goes
  if (t < 0.8) {
    const u = t / 0.8, rx = 8 + 30 * Math.sqrt(u), ry = rx * 0.2, N = 18;
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) / N * TAU, far = Math.sin(a) < 0;
      if (u > 0.6 && i % 2) continue;
      if (u > 0.85 && i % 4 !== 0) continue;
      const r = (4.4 - 2.6 * u) * (0.8 + 0.4 * rnd(i, 3)) * (far ? 0.85 : 1);
      px.ellipse(x + Math.cos(a) * rx, Math.sin(a) * ry - r * 0.5 - u * 2.4 * rnd(i, 5), r * 1.35, r * 0.8, far || u > 0.6 ? DUST2 : DUST, 19 + Math.sin(a), { noLine: u > 0.6 });
    }
  }
  // clods of the road and turf thrown high and wide
  if (t < 0.7) {
    const u = t / 0.7;
    for (let i = 0; i < 22; i++) {
      const dir = (i - 10.5) * 0.15 + 0.06, sp = 12 + rnd(i, 1) * 14;
      const cx = x + Math.sin(dir) * sp * u * 2, cy = Math.min(0, -2 - Math.cos(dir) * sp * u * 3.4 + 46 * u * u);
      if (cy >= 0 && u > 0.5) continue;
      if (i % 3 === 0) px.rect(cx, cy, 2.4, 2, CLOD, 20, {}); else if (i % 3 === 1) px.rect(cx, cy, 1.4, 1.4, i % 2 ? CLOD : TURF, 20, {}); else px.dot(cx, cy, i % 2 ? CLOD : TURF, 20, { noLine: true });
    }
  }
  // the road shakes: pebbles hop all along it, further out as the shock travels
  if (t < 0.8) for (let i = 0; i < 9; i++) {
    const dx = (i - 4) * 9.5 + 3, lagT = t - Math.abs(dx) * 0.006;
    if (lagT < 0 || Math.abs(i - 4) < 1) continue;
    const hop = Math.abs(Math.sin(lagT * 22 + i)) * 3 * Math.max(0, 1 - lagT / 0.7);
    px.dot(x + dx, -0.4 - hop, i % 2 ? CLOD : DUST2, 18.5, { noLine: i % 2 === 0 });
  }
};

const GUARD = { rx: -3, drop: 2, lean: 0.3, twist: 0, hx: 7, hy: 0, rise: 0, aN: [-0.08, 0.97, 0], aF: [0.2, 0.95, 0], fN: [-6, 0], fF: [6.5, 0], club: -1.9, grip2: 0, roar: 0, ear: 0, nb: 0, cz: 0 };
export const CLIPS = {
  idle: {
    n: 8, ms: 2900, loop: true, lag: 0.1,
    pose: (ph) => {
      const b = Math.sin(ph * TAU), u = 0.5 + 0.5 * b, s = Math.sin(ph * TAU - 1.2);
      const tilt = ph >= 0.5 && ph < 0.76 ? 1 : 0;
      return {
        ...GUARD, rise: 2 * u, rx: -3 + 0.8 * s, hx: 7 + tilt, hy: 0.6 * (1 - u) + tilt, lean: 0.3 - 0.02 * b,
        aN: [-0.08 - 0.012 * b, 0.97 - 0.02 * u, 0], aF: [0.2 + 0.03 * s, 0.95, 0],
        ear: ph >= 0.6 && ph < 0.7 ? 1 : 0, blink: ph >= 0.1 && ph < 0.2 ? 1 : 0,
      };
    },
  },
  walk: {
    // slower and heavier than a troll: the oak drags behind him, its roots trailing on the road
    n: 8, ms: 1500, loop: true, lag: 0.09,
    pose: (ph) => {
      const w = walkPose(ph, { stride: 5.5, lift: 2.4, swing: 0.24, bob: 2.6, lean: 0.26 }), a = Math.cos(ph * TAU), c2 = Math.cos(ph * TAU * 2);
      return {
        ...w, rx: -3, drop: w.drop + 1.6, lean: 0.32 - 0.05 * c2, twist: -a * 1.6, hx: 7, hy: 0.8 * (0.5 + 0.5 * c2), rise: 0,
        aN: [-0.1 - a * 0.1, 0.96, 0], aF: [0.1 + a * 0.3, 0.95, 0], club: -1.9, grip2: 0, roar: 0, ear: 0, nb: 0, cz: 0,
      };
    },
  },
  attack: {
    n: 16, ms: 1400, loop: false, lag: 0.05,
    // the two-handed smash. The near arm goes up BEHIND him (never across his face) and the oak turns ONE way through the clip (up from behind, over the top, down before him,
    // round past his leg to trail again), so its bearing runs on past a full turn and no ease unwinds it
    pose: (ph) => {
      const p = sampleKeys([
        { t: 0, p: GUARD },
        // he sinks and takes the weight of it: the root ball leaves the ground behind him
        { t: 0.12, e: "io", p: { ...GUARD, rx: -2, drop: 4, lean: 0.38, aN: [-0.3, 0.97, 1], aF: [0.5, 0.8, 0], club: -1.65, grip2: 0.3 } },
        { t: 0.24, e: "io", p: { ...GUARD, rx: -3.6, drop: 2.6, lean: 0.2, twist: -0.3, aN: [-1.1, 0.5, 1], aF: [1.2, 0.7, 0], club: -1.1, grip2: 1 } },
        // the heave: up and back with the whole of his weight, both hands on it, the front foot off the ground
        { t: 0.38, e: "out", p: { ...GUARD, rx: -5, drop: 0.6, rise: 2, lean: -0.1, twist: -0.6, hx: 6, hy: -1, aN: [-2.75, 0.62, 1], fF: [6, 3], club: -1.05, grip2: 1 } },
        // ... and held there, still tipping back
        { t: T0, e: "io", p: { ...GUARD, rx: -6, drop: 0.2, rise: 2.8, lean: -0.16, twist: -0.8, hx: 5.6, hy: -1.4, aN: [-2.88, 0.6, 1], fF: [6.4, 4.4], club: -1.3, grip2: 1, roar: 1 } },
        // the smash, in one frame: a step in and everything comes down
        { t: HIT, e: "in3", p: { ...GUARD, rx: 2, drop: 4.4, lean: 0.4, twist: 1.5, hx: 8, hy: 1.6, aN: [0.3 - TAU, 0.76, 0], fF: [11, 0], club: 1.9, grip2: 1, roar: 1 } },
        // the recoil: the oak bounces, he sinks behind it
        { t: 0.67, e: "out", p: { ...GUARD, rx: 2.6, drop: 5.4, lean: 0.44, twist: 1.6, hx: 8.4, hy: 2.2, aN: [0.36 - TAU, 0.72, 0], fF: [11, 0], club: 1.72, grip2: 1, roar: 1 } },
        { t: 0.76, e: "io", p: { ...GUARD, rx: 2.2, drop: 4.6, lean: 0.4, twist: 1.5, hx: 8, hy: 1.8, aN: [0.3 - TAU, 0.76, 0], fF: [11, 0], club: 1.9, grip2: 1 } },
        // he straightens, dragging it back to his feet, and lets it swing on past his leg
        { t: 0.9, e: "io", p: { ...GUARD, rx: -1, drop: 2.6, lean: 0.34, twist: 0.4, hy: 0.6, aN: [0.1 - TAU, 0.62, 0], fF: [8.4, 0.8], club: 2.9, grip2: 0 } },
        { t: 1, e: "out", p: { ...GUARD, aN: [-0.08 - TAU, 0.97, 0], club: TAU - 1.9 } },
      ], ph);
      // the blow comes back up his arms
      if (ph > HIT + 0.01 && ph < 0.8) { const k = (0.8 - ph) / 0.2, s = Math.sin(ph * 110); p.hx += s * 0.8 * k; p.twist += s * 0.3 * k; }
      return p;
    },
  },
  special: {
    // the GROUND SLAM: he hauls the oak across his chest, hoists it straight overhead on his toes and holds it there
    // bellowing, then drives it down on the road and stays bent over it while the ground shakes
    n: 20, ms: 2000, loop: false, lag: 0.05,
    pose: (ph) => {
      const p = sampleKeys([
        { t: 0, p: GUARD },
        { t: 2 / 19, e: "io", p: { ...GUARD, rx: -2, drop: 4.6, lean: 0.42, aN: [-0.3, 0.97, 1], aF: [0.5, 0.8, 0], club: -1.65, grip2: 0.4 } },
        { t: 5 / 19, e: "io", p: { ...GUARD, rx: -3, drop: 3, lean: 0.24, twist: -0.3, aN: [-1.1, 0.5, 1], club: -1.05, grip2: 1 } },
        // up: arms straight, the tree standing over him, heels off the ground
        { t: 8 / 19, e: "out", p: { ...GUARD, rx: -4, drop: 0, rise: 2.4, lean: 0.24, twist: -0.5, hx: 6.6, hy: -0.6, aN: [-2.75, 0.74, 1], fF: [6.2, 0.6], club: -0.2, grip2: 1, roar: 1 } },
        { t: S0, e: "io", p: { ...GUARD, rx: -5, drop: 0, rise: 3, lean: 0.2, twist: -0.7, hx: 6.4, hy: -1, aN: [-2.7, 0.78, 1], fF: [6.4, 1.6], club: -0.4, grip2: 1, roar: 1 } },
        // down, in one frame, the whole of him behind it
        { t: SLAM, e: "in3", p: { ...GUARD, rx: 3, drop: 6.4, lean: 0.52, twist: 1.6, hx: 8.6, hy: 2.4, aN: [0.5 - TAU, 0.8, 0], fF: [11.5, 0], club: 1.8, grip2: 1, roar: 1 } },
        { t: 0.7, e: "out", p: { ...GUARD, rx: 3.6, drop: 7.6, lean: 0.56, twist: 1.7, hx: 9, hy: 3, aN: [0.56 - TAU, 0.76, 0], fF: [11.5, 0], club: 1.66, grip2: 1, roar: 1 } },
        { t: 0.8, e: "io", p: { ...GUARD, rx: 3, drop: 6.4, lean: 0.5, twist: 1.6, hx: 8.6, hy: 2.4, aN: [0.5 - TAU, 0.8, 0], fF: [11.5, 0], club: 1.8, grip2: 1 } },
        { t: 0.92, e: "io", p: { ...GUARD, rx: -1, drop: 2.6, lean: 0.34, twist: 0.4, hy: 0.6, aN: [0.1 - TAU, 0.62, 0], fF: [8.4, 0.8], club: 2.9, grip2: 0 } },
        { t: 1, e: "out", p: { ...GUARD, aN: [-0.08 - TAU, 0.97, 0], club: TAU - 1.9 } },
      ], ph);
      // the weight of it trembles in his arms at the top; then the blow comes back up them and the road shakes him
      if (ph > 8 / 19 && ph < S0 + 0.01) { const s = Math.sin(ph * 240); p.club += s * 0.05; p.hx += s * 0.4; }
      if (ph > SLAM + 0.01 && ph < 0.86) { const k = (0.86 - ph) / 0.23, s = Math.sin(ph * 130); p.hx += s * 1.1 * k; p.twist += s * 0.4 * k; p.drop += Math.abs(s) * 0.8 * k; }
      return p;
    },
  },
};
