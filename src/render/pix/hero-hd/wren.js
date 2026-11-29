// ============ HERO-HD: Wren, the huntress, at 3x ============
// The hero portraits (art/briefs/hero-portraits.md; kit rules in hero-portraits-kit.md; her brief
// art/briefs/hero-hd/wren.md). A NEW sculpt, faithful to the board figure (fig-archer.js): the peaked
// hunting cap with the red-tipped feather (NO hood: two were rejected), auburn hair swept across the brow
// and a ponytail tied with gold, the green mantle and cloak, the quiver on her back, the longbow in the
// FAR hand. Story touch: her father's hunting horn at her near hip, on a cord of the old king's blue.
// She stands three-quarter, turned to OUR right a touch more than Aldric (the lineup's left end, looking in).
// Feet at (0, 0), y down. Takes differ by POSE and expression only; everything else is one drawing.
import { mat, flat } from "../pix.js";
import { newPix, finish, canvasOf, BOX, feat, seam, rivet, shade, faceMask, fist, EYE_WHITE, EYE_GLINT, HOLE, KING_HEX } from "./kit.js";

// The board figure's materials, hex for hex (copied from fig-archer.js, which keeps them private; mat()
// memoises by hex, so these ARE the same materials). If a colour changes there, change it here.
const RANGER = mat("#3d7448"), TUNIC = mat("#5a8c44"), CLOAK = mat("#335a30"), SKIN = mat("#eccaa4"), HAIR = mat("#b5623a");
const LEG_C = mat("#6a4c34"), BOOT = mat("#4a3224"), LEATHER = mat("#7a5232"), BOW = mat("#6a4424", { contrast: 1.15 }), GOLD = mat("#d8b34a");
const SHIRT = mat("#d8cdb0"), STEEL = mat("#c4cad6", { contrast: 1.2 }), EYE = flat("#2a1c2c"), LIP = flat("#b86a5a"), STRING = flat("#f2ead4", { line: "#6a5a48" });
const FLETCH = mat("#e8dcc0"), FLETCH_R = mat("#b03440");
// hers alone (the brief): the iris, the horn, its cord in the old king's blue
const IRIS = flat("#4e6b3a");
const HORN = mat("#efe6cf", { contrast: 1.2 }), CORD = mat(KING_HEX, { contrast: 1.1 });

export { BOX };

// ---- the fixed body (every take) ----------------------------------------------------------------
const SN = [-17, -108], SF = [16, -109];                    // shoulders: near (string arm), far (bow arm)
const HIPN = [-6, -70], KNEEN = [-8, -38], ANKN = [-9, -8];
const HIPF = [6, -70], KNEEF = [9, -39], ANKF = [11, -10];

// ---- the takes: pose and look only ----------------------------------------------------------------
// head: dy moves the whole head (chin down), look: "level" | "up" (pupils under the brim), mouth: "set" | "corner"
// near / far: elbow e, hand h;  bow: grip g, d = the way the stave runs up from the grip, half = half its length,
// up = the side the string lies on (unit vector), brace = how far the string stands off the grip, z
export const TAKES = [
  {
    id: "w1", name: "The Watcher", note: "At rest: the longbow stands on its tip by her far foot, her far hand on its grip; the near thumb hooked in the belt behind her father's horn. Eyes level, mouth straight: calm and wary.",
    head: { dy: 0, look: "level", mouth: "set" },
    near: { e: [-33, -93], h: [-15, -82], hand: "belt" },
    far: { e: [29, -88], h: [42, -63] },
    bow: { g: [42, -63], d: [-0.05, -0.999], half: 60, side: [-1, 0], brace: 9, z: 2.6, grounded: true },
  },
  {
    id: "w2", name: "Arrow Nocked", note: "Ready: the bow held low across her front in the far hand, an arrow on the string pointing at the ground to our right, two fingers on the string. Chin down, eyes up under the brim, one corner of the mouth up: the hunter who saw you first.",
    head: { dy: 1, look: "up", mouth: "corner" },
    near: { e: [-15, -87], h: [10, -83], hand: "string" },
    far: { e: [27, -92], h: [22, -74] },
    bow: { g: [22, -74], d: [0.64, -0.768], half: 59, side: [-0.768, -0.64], brace: 9, nock: 15, z: 4.4, arrow: 50 },
  },
];

// ---- the head --------------------------------------------------------------------------------------
// THE FACE IS A FLAT-PLANED MASK (kit, round 2): one polygon, the lower face one flat tone, the features set into it.
// Hers against Aldric's FACE_POLY[1]: the jaw corner 2 px higher and 2 px in, a narrow, slightly pointed chin (a
// heart shape), about 23 wide. Feature grid: columns from H.x - 4, rows from H.y - 3.
const FACE = [[-6.5, -9], [14.5, -9], [16.5, -2], [16.5, 4], [13.5, 10], [10.5, 14.8], [7.2, 18], [4, 16.6], [-2.5, 11.5], [-6.5, 4.5], [-7, -2]];
const FACE_LEG = {
  b: { m: HAIR, fix: 2 }, B: { m: HAIR, fix: 1 },           // brows: the half row above lighter, the main row darker
  k: { m: HAIR, fix: 0 },                                   // the lash line (dark brown, never black)
  w: { m: EYE_WHITE }, h: { m: EYE_GLINT }, I: { m: EYE }, i: { m: IRIS },
  s: { t: -1 }, n: { t: 1 },
  l: { m: LIP }, d: { m: SKIN, fix: 0 },                    // the mouth (the board's LIP flat); a nostril
};
const EYES = {
  level: [[2, 2, "kkkkkk"], [3, 3, "whIiw"], [3, 4, "wiIiw"], [4, 5, "sss"],
    [15, 2, "kkkk"], [15, 3, "whIw"], [15, 4, "wiIw"], [16, 5, "ss"], [19, 2, "s"]],
  // w2 (review, 2026-11-29): open eyes looking straight out, the same as w1; the look comes from the brows
  up: [[2, 2, "kkkkkk"], [3, 3, "whIiw"], [3, 4, "wiIiw"], [4, 5, "sss"],
    [15, 2, "kkkk"], [15, 3, "whIw"], [15, 4, "wiIw"], [16, 5, "ss"], [19, 2, "s"]],
};
// brows: thin, fairly straight, set low; a second row only over the inner half. Not mirrored (the far one is shorter).
const BROWS = {
  level: [[1, 0, "BBBBBBB"], [5, -1, "bbb"], [14, 0, "BBBBb"], [14, -1, "bb"]],
  // w1's brows with their INNER ends (toward the nose) one pixel lower: watchful, not sad
  up: [[1, 0, "BBBB"], [5, 1, "BBB"], [5, 0, "bbb"], [16, 0, "BBb"], [14, 1, "BB"], [14, 0, "bb"]],
};
const NOSE = [[12, 2, "ns"], [12, 3, "ns"], [12, 4, "ns"], [12, 5, "ns"], [12, 6, "nns"], [11, 7, "nnns"], [11, 8, "sdds"]];
const MOUTH = {
  set: [[8, 12, "s"], [9, 12, "llll"], [13, 12, "s"], [10, 14, "sss"]],
  corner: [[8, 12, "s"], [9, 12, "llll"], [13, 11, "l"], [10, 14, "sss"]],
};
// a thin, low cheek shade (freckles were tried: they did not read at 1x, so they are out, as the brief says)
const CHEEK = [[-1, 10, "ss"], [0, 11, "s"]];

// the far side plane and the shade under the chin, laid on the face's own pixels: the rightmost 2-3 of every row,
// the lowest 1 of every column (so the plane follows the polygon exactly)
const facePlanes = (px, fid, y0, y1, jawY) => {
  const rows = new Map(), cols = new Map();
  for (let y = y0; y <= y1; y++) for (let x = -20; x <= 30; x++) {
    const k = (y + px.oy) * px.w + x + px.ox;
    if (px.pid[k] !== fid || px.m[k] !== SKIN) continue;
    rows.set(y, Math.max(rows.get(y) ?? -1e9, x)); cols.set(x, Math.max(cols.get(x) ?? -1e9, y));
  }
  for (const [y, xr] of rows) { if (y < y0 + 5) continue; const w = y >= jawY ? 3 : 2; for (let i = 0; i < w; i++) px.tone(xr - i + 0.5, y + 0.5, -1, fid); }
  for (const [x, yb] of cols) if (x < 13) px.tone(x + 0.5, yb + 0.5, -1, fid);
};

const drawHead = (px, hd) => {
  const H = [3, -136 + (hd.dy || 0)], [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]);
  // the neck, in the jaw's shade (the mantle covers its foot)
  // skin in the jaw's shade (the face's side-plane tone), a little narrower than the jaw, its sides 1 px in at the foot;
  // one flat normal like the face's lower plane, so it reads as skin, not a lit collar
  px.part(); const neck = px._pid;
  px.poly([[hx - 1.5, hy + 12], [hx + 9.5, hy + 12], [hx + 8.5, hy + 23], [hx - 0.5, hy + 23]], SKIN, 4.4, { n: [0.15, 0, 0.99], bias: -1 });

  // the ponytail behind the head (over the cloak and quiver), tied with gold, falling to a point down her back
  px.part(); const pt = px._pid;
  px.capsule(-15, -139 + hd.dy, 5.2, -25, -130 + hd.dy, 4.6, HAIR, 0.9, { limb: false });
  px.capsule(-25, -130 + hd.dy, 4.6, -29.5, -118, 3.6, HAIR, 0.9, { limb: false });
  px.capsule(-29.5, -118, 3.6, -31, -108, 0.8, HAIR, 0.9, { limb: false });
  for (const [ax, ay, bx, by] of [[-18, -137, -27, -127], [-25, -126, -29, -112], [-21, -134, -28, -122]]) px.toneLine(ax, ay + hd.dy, bx, by + (by > -120 ? 0 : hd.dy), -1, pt);
  px.toneLine(-17, -140 + hd.dy, -25, -133 + hd.dy, 1, pt);

  // the skull's hair: one big mass, lit by the sculptor, a few strand lines sweeping back
  px.part(); const hair = px._pid;
  px.ellipse(hx - 1.5, hy - 1, 16.2, 17, HAIR, 5.0, { vb: 0.05 });
  for (const [ax, ay, bx, by] of [[2, -14, -12, -6], [6, -12, -9, 2], [-2, -10, -14, 4], [10, -15, -4, -14]]) px.toneLine(hx + ax, hy + ay, hx + bx, hy + by, -1, hair);
  px.toneLine(hx - 4, hy - 15, hx - 13, hy - 8, 1, hair);
  // the gold tie where the tail leaves the head
  px.part(); const tie = px._pid; px.capsule(-21, -139.4 + hd.dy, 1.3, -16.6, -134.6 + hd.dy, 1.3, GOLD, 5.05, { limb: false, cast: 1 });
  px.tone(-17.5, -135.5 + hd.dy, -1, tie);

  // the ear (near side), small, one shade pixel
  px.part(); const ear = px._pid;
  px.ellipse(hx - 8.4, hy + 2.5, 2.2, 3.6, SKIN, 5.1, { cast: 1 });
  px.tone(hx - 8, hy + 3, -1, ear); px.tone(hx - 8, hy + 2, -1, ear);

  // the face: one flat-planed mask; the flat runs from about 5 px under the eye line
  const fid = faceMask(px, R(FACE), SKIN, 5.2, hy + 6);
  facePlanes(px, fid, hy - 9, hy + 19, hy + 8);
  const fx = hx - 4, fy = hy - 3;
  feat(px, fx, fy, [...CHEEK, ...EYES[hd.look], ...BROWS[hd.look], ...NOSE, ...MOUTH[hd.mouth]], FACE_LEG, 5.22);

  // the fringe: auburn hair swept across the brow from the near side to the far temple, a few strands loose
  px.part(); const fr = px._pid;
  px.poly(R([[-16, -11], [-4, -13], [10, -12], [18.5, -9.5], [17.5, -6], [12, -7.5], [6, -8.2], [0, -7.2], [-6, -4.5], [-10, 0], [-14, -2]]), HAIR, 5.3, { round: 0.7, cast: 1 });
  px.toneLine(hx - 8, hy - 5, hx + 6, hy - 9, -1, fr); px.toneLine(hx + 4, hy - 10, hx + 15, hy - 9, -1, fr);
  for (const [x, y0, y1] of [[2, -8, -6], [8, -8, -7], [12, -8, -6]]) px.line(hx + x, hy + y0, hx + x, hy + y1, HAIR, 5.31, { fix: 1 });

  // the hunting cap: small, soft, perched. The feather first (behind the crown), raked back to screen left
  px.part(); const fe = px._pid;
  const FP = [[-3, -155, 1.8], [-9, -162.5, 2.8], [-16, -168, 2.8], [-21, -171, 2.2], [-25, -172.5, 1]];
  for (let i = 0; i + 1 < FP.length; i++) px.capsule(FP[i][0], FP[i][1] + hd.dy, FP[i][2], FP[i + 1][0], FP[i + 1][1] + hd.dy, FP[i + 1][2], i >= 2 ? FLETCH_R : FLETCH, 5.55, { limb: false, cast: 1 });
  px.toneLine(-4, -156 + hd.dy, -23, -172 + hd.dy, -1, fe);                         // the quill
  for (const [ax, ay, bx, by] of [[-8, -160, -6, -165], [-13, -164, -12, -169]]) px.toneLine(ax, ay + hd.dy, bx, by + hd.dy, -1, fe);   // two barb splits
  // the crown: a soft peaked dome over the hair, a crease, a band line where it meets the brim
  px.part(); const cr = px._pid;
  px.poly(R([[-17, -13.5], [19, -13.5], [16, -20], [8, -25.5], [-1, -26], [-10, -23], [-16, -18]]), RANGER, 5.6, { round: 0.85, ny: -0.1 });
  px.toneLine(hx + 5, hy - 25, hx + 9, hy - 15, -1, cr); px.toneLine(hx + 3, hy - 24, hx + 6, hy - 15, 1, cr);
  // the brim: a long wedge from the back of the head to a point well past her forehead (it breaks the silhouette)
  px.part(); const br = px._pid;
  px.poly(R([[-18, -14.5], [-14, -15.5], [20, -15.5], [30, -8.2], [26, -8], [18, -9.6], [6, -10.2], [-8, -10.4], [-17, -11.2]]), RANGER, 5.7, { round: 0.6, bias: -1, cast: 2 });
  px.toneLine(hx - 16, hy - 15, hx + 20, hy - 15, 1, br);
  px.toneLine(hx - 16, hy - 11, hx + 18, hy - 10, -1, br);
  return neck;
};

// ---- the bow --------------------------------------------------------------------------------------
// A longbow, ~120 tip to tip: two limbs tapering 3.4 -> 1.6 from a leather grip, the stave bowed away from the string,
// the tips recurved. t runs -1 (lower tip) .. 1 (upper tip); the centre line bows `bow` px toward -side at the grip.
const drawBow = (px, b) => {
  const [gx, gy] = b.g, [dx, dy] = b.d, [sx, sy] = b.side, L = b.half, z = b.z;
  const C = (t) => { const a = Math.abs(t), back = b.brace * (1 - t * t), curl = a > 0.86 ? ((a - 0.86) / 0.14) ** 2 * 3.2 : 0;
    return [gx + dx * L * t - sx * (back - b.brace) + -sx * curl, gy + dy * L * t - sy * (back - b.brace) + -sy * curl]; };
  // C(0) is the grip; at the tips the stave has come `brace` toward the string side
  px.part(); const st = px._pid;
  // ONE smooth tube through the stave's centre line (no seams between pieces)
  const N = 16, ts = Array.from({ length: N + 1 }, (_, i) => -1 + (2 * i) / N), r = (t) => 1.6 + 1.8 * (1 - Math.abs(t)) ** 1.3;
  px.limb(ts.map(C), ts.map(r), BOW, z, {});
  // the lit face of the stave and its grain, a dark belly line on the string side
  for (const [t0, t1] of [[-0.95, -0.12], [0.12, 0.95]]) { const a = C(t0), c = C(t1); px.toneLine(a[0] + sx * 1.2, a[1] + sy * 1.2, c[0] + sx * 1.2, c[1] + sy * 1.2, -1, st); }
  // the leather grip and the nocks
  px.part(); const gp = px._pid;
  { const a = C(-0.09), c = C(0.09); px.capsule(...a, 3.9, ...c, 3.9, LEATHER, z + 0.02, { limb: false }); for (const t of [-0.05, 0, 0.05]) { const q = C(t); px.toneLine(q[0] - sy * 3.5, q[1] + sx * 3.5, q[0] + sy * 3.5, q[1] - sx * 3.5, -1, gp); } }
  const top = C(1), bot = C(-1);
  return { C, top, bot };
};

// ---- limbs ------------------------------------------------------------------------------------------
const drawLeg = (px, h, k, an, z, b, foot) => {
  px.part(); const id = px._pid;
  px.limb([h, k, an], [8.3, 7, 6.3], LEG_C, z, { bias: b });
  px.toneLine(k[0] - 3, k[1] - 22, k[0] - 3, k[1] - 6, 1, id);
  // the boot: from y -24 down, wrapped on the leg, a turned cuff, then the foot
  px.part(); const bt = px._pid;
  const bx = (y) => k[0] + (an[0] - k[0]) * ((y - k[1]) / (an[1] - k[1]));
  px.capsule(bx(-22), -22, 6.7, an[0], an[1], 6.6, BOOT, z + 0.01, { bias: b, limb: false });
  px.part(); const cf = px._pid;
  px.poly([[bx(-25) - 8, -26], [bx(-25) + 8, -26], [bx(-20) + 8.2, -20], [bx(-20) - 8.2, -20]], BOOT, z + 0.02, { bias: b, round: 0.8, cast: 2 });
  px.toneLine(bx(-25) - 7, -25.5, bx(-25) + 7, -25.5, 1, cf);
  const [fx, fy, len] = foot;
  px.part(); const ft = px._pid;
  px.poly([[fx - 6, fy - 9], [fx + 4, fy - 9], [fx + len * 0.55, fy - 6], [fx + len, fy - 3], [fx + len + 0.5, fy - 0.5], [fx + len - 2, fy + 0.5], [fx - 6.5, fy + 0.5], [fx - 7, fy - 4]], BOOT, z + 0.03, { bias: b, round: 0.7, ny: -0.3 });
  px.toneLine(fx - 6, fy - 1, fx + len - 2, fy - 1, -1, ft);
  px.toneLine(fx + 3, fy - 8, fx + len * 0.6, fy - 5, 1, ft);
};
// an arm: ONE tube (green sleeve), the shirt's cuff and the leather bracer wrapped on the forearm, then the hand
const drawArm = (px, sh, e, h, z, b) => {
  px.part(); const id = px._pid;
  px.limb([sh, e, h], [7.2, 6.8, 6.1], TUNIC, z, { bias: b, cast: 2 });
  const P = (t) => [e[0] + (h[0] - e[0]) * t, e[1] + (h[1] - e[1]) * t];
  // (a wrap keeps the tube's own bias and ADDS its own: so none here, or the far arm goes black)
  px.capsule(...P(0.12), 6.6, ...P(0.92), 5.9, SHIRT, z + 0.01, { wrap: true });
  px.capsule(...P(0.36), 6.8, ...P(0.84), 6.2, LEATHER, z + 0.02, { wrap: true });
  { const a = P(0.36), c = P(0.84), dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    for (const q of [a, c]) px.toneLine(q[0] - uy * 6, q[1] + ux * 6, q[0] + uy * 6, q[1] - ux * 6, -1, id); }
  // the elbow: a fold line in the sleeve
  px.toneLine(e[0] - 3, e[1] - 4, e[0] + 2, e[1] + 3, -1, id);
  return id;
};

// ---- the horn: her father's, at the near hip on the old king's blue ------------------------------------
const drawHorn = (px, z) => {
  // the cord from the belt to both ends of the horn
  px.part();
  px.capsule(-10.5, -80, 1.1, -19.5, -66, 1.1, CORD, z, { limb: false });
  px.capsule(-9.5, -80, 1.1, -3, -67.5, 1.1, CORD, z, { limb: false });
  px.ellipse(-10, -80.5, 2.2, 1.8, CORD, z + 0.01);
  // the horn: a curved cone sagging between its ends, pale, the sculptor's underside a tone down
  px.part(); const hn = px._pid;
  const HP = [[-1.5, -67.5, 1.4], [-5, -63, 1.9], [-10, -60.2, 2.6], [-15.5, -60.4, 3.3], [-20.5, -63.2, 4.3]];
  for (let i = 0; i + 1 < HP.length; i++) px.capsule(HP[i][0], HP[i][1], HP[i][2], HP[i + 1][0], HP[i + 1][1], HP[i + 1][2], HORN, z + 0.02, { limb: false, cast: 1 });
  px.toneLine(-4, -61.5, -16, -57.8, -1, hn);
  // a gold band at the bell and the gold mouthpiece; the bell's mouth a hole
  px.part(); px.capsule(-18.2, -65.6, 1.4, -15.6, -59.4, 1.4, GOLD, z + 0.04, { limb: false });
  px.part(); px.ellipse(-21.6, -63.6, 1.8, 2.8, HOLE, z + 0.05, { rot: 0.45, unlit: true, cast: 0 });
  px.part(); px.capsule(-0.8, -68.6, 1.5, 0.2, -70.2, 1.2, GOLD, z + 0.04, { limb: false });
};

// ---- the figure ------------------------------------------------------------------------------------
export const draw = (px, take) => {
  const T = typeof take === "string" ? TAKES.find((t) => t.id === take) : take;

  // the cloak down her back to a ragged hem, trailing to screen left; it shows beside the body and between the legs
  px.part(); const ck = px._pid;
  px.poly([[-19, -117], [15, -117], [17, -82], [14, -42], [7, -45], [0, -38], [-8, -43], [-15, -37], [-23, -42], [-31, -39], [-34, -46], [-31, -82], [-25, -106]], CLOAK, 0.5, { round: 0.85, floor: 1 });
  for (const [ax, ay, bx, by] of [[-25, -92, -30, -45], [-14, -80, -16, -42], [-3, -60, -2, -40], [8, -72, 9, -46]]) px.toneLine(ax, ay, bx, by, -1, ck);
  px.toneLine(-20, -86, -23, -44, 1, ck);

  // the quiver on her back, behind the near shoulder: leather, a gold rim, three cream fletchings standing out
  {
    const q0 = [-10, -101], q1 = [-23, -137], L = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]), u = [(q1[0] - q0[0]) / L, (q1[1] - q0[1]) / L], n = [-u[1], u[0]];
    px.part();
    for (const [o, len] of [[-3.6, 14], [0.4, 16.5], [4.2, 13]]) {
      const a = [q1[0] + n[0] * o, q1[1] + n[1] * o], c = [a[0] + u[0] * len, a[1] + u[1] * len];
      px.line(a[0], a[1], c[0] - u[0] * 6, c[1] - u[1] * 6, BOW, 0.76, { fix: 2 });
      px.capsule(c[0] - u[0] * 7, c[1] - u[1] * 7, 1.9, c[0], c[1], 1.3, FLETCH, 0.77, { limb: false });
    }
    px.part(); const qv = px._pid;
    px.capsule(...q0, 6.2, ...q1, 7, LEATHER, 0.8, { limb: false });
    px.toneLine(q0[0] + n[0] * 3, q0[1] + n[1] * 3, q1[0] + n[0] * 3.5, q1[1] + n[1] * 3.5, -1, qv);
    seam(px, q0[0] + u[0] * 12 - n[0] * 6.5, q0[1] + u[1] * 12 - n[1] * 6.5, q0[0] + u[0] * 12 + n[0] * 6.5, q0[1] + u[1] * 12 + n[1] * 6.5, qv, u);
    px.part(); px.capsule(q1[0] - n[0] * 7, q1[1] - n[1] * 7, 1.5, q1[0] + n[0] * 7, q1[1] + n[1] * 7, 1.5, GOLD, 0.82, { limb: false });
  }

  // the far (bow) arm, a tone down
  drawArm(px, SF, T.far.e, T.far.h, 1, -1);

  // legs: the far one a tone down; the weight on it, the near foot a half step out toward us
  drawLeg(px, HIPF, KNEEF, ANKF, 2, -1, [11, -2, 15]);
  drawLeg(px, HIPN, KNEEN, ANKN, 3, 0, [-9, 0, 15]);

  // the bow (w1: standing on its tip on her far side, so it goes in early; w2: across her front)
  const bow = drawBow(px, T.bow);

  // the tunic: belted, skirted to mid-thigh with a small notch at the front; a little swell at the chest
  px.part(); const tn = px._pid;
  px.poly([[-17, -117], [18, -117], [20.5, -104], [17, -88], [17.5, -72], [20.5, -60], [9, -59], [5, -63.5], [1, -59], [-18.5, -59], [-17.5, -72], [-16.5, -88], [-19.5, -104]], TUNIC, 4, { round: 0.92, ny: -0.1 });
  px.ellipse(2, -101, 15.5, 10.5, TUNIC, 4.01, { weld: 6 });
  for (const [ax, ay, bx, by] of [[-11, -78, -13, -60], [3, -78, 3, -64], [13, -77, 16, -61]]) px.toneLine(ax, ay, bx, by, -1, tn);
  px.toneLine(-4, -77, -6, -61, 1, tn); px.toneLine(9, -77, 11, -62, 1, tn);
  px.toneLine(-18, -60, 20, -60, 1, tn);
  // the quiver strap across the chest, near shoulder to far hip
  px.part(); px.poly([[-15, -113], [-10.5, -114], [18, -88], [15.5, -85]], LEATHER, 4.15, { round: 0.6, cast: 1 });
  // the belt and its gold buckle (a little to our right)
  px.part(); px.poly([[-16.8, -86], [17.4, -86], [17.6, -80], [-17, -80]], LEATHER, 4.25, { round: 0.9, cast: 1 });
  px.part(); px.rect(4, -87, 6, 8, GOLD, 4.3, { fix: 3 }); px.rect(6, -85, 2, 4, LEATHER, 4.31, { fix: 0 }); px.rect(4, -87, 6, 1, GOLD, 4.32, { fix: 4 });
  shade(px, -20, -59, 22, -54, -1, (k) => px.m[k] === LEG_C && px.z[k] < 4);   // the skirt's shade on the thighs

  // her father's horn at the near hip
  drawHorn(px, 4.35);

  // the head, over the mantle's collar
  const neck = drawHead(px, T.head);

  // the mantle: a short green cape over both shoulders, a round collar, to a point on the chest with a gold pin
  px.part(); const mt = px._pid;
  px.poly([[-20, -119.5], [-5, -119], [-2, -114.5], [5, -113.5], [11, -115], [13, -119.5], [20, -119.5], [25, -111], [23.5, -103], [13, -97], [2, -91.5], [-9, -97.5], [-21, -101.5], [-26.5, -109]], RANGER, 6.0, { round: 0.9, ny: -0.15, cast: 2 });
  for (const [ax, ay, bx, by] of [[-16, -114, -19, -103], [-7, -111, -6, -97], [14, -113, 17, -102]]) px.toneLine(ax, ay, bx, by, -1, mt);
  px.toneLine(-21, -101.5, -9, -97.5, -1, mt);
  px.part(); px.ellipse(2, -100, 2.6, 2.6, GOLD, 6.06, { cast: 1 }); px.dot(1, -101, GOLD, 6.07, { fix: 4 });
  // the mantle's top edge casts one row of shadow across the neck's foot
  for (let x = -6; x <= 16; x++) for (let y = -122; y <= -110; y++) {
    const k = (y + px.oy) * px.w + x + px.ox, kb = k + px.w;
    if (px.pid[k] === neck && px.m[k] === SKIN && px.pid[kb] === mt) { px.tone(x + 0.5, y + 0.5, -1, neck); break; }
  }

  // the string (and in w2 the arrow on it), then the hands
  if (T.bow.nock) {
    const [sx, sy] = T.bow.side, nk = [T.bow.g[0] + sx * T.bow.nock, T.bow.g[1] + sy * T.bow.nock];
    px.part(); px.line(...bow.top, ...nk, STRING, T.bow.z + 0.05, { unlit: true }); px.line(...nk, ...bow.bot, STRING, T.bow.z + 0.05, { unlit: true });
    // the arrow: from the nock across the grip, pointing at the ground to our right
    const ux = -sx, uy = -sy, A = T.bow.arrow, tip = [nk[0] + ux * A, nk[1] + uy * A];
    px.part(); px.capsule(...nk, 0.9, tip[0] - ux * 4, tip[1] - uy * 4, 0.9, BOW, T.bow.z + 0.06, { limb: false, fix: 3 });
    px.part(); px.poly([[tip[0], tip[1]], [tip[0] - ux * 5 - uy * 2.4, tip[1] - uy * 5 + ux * 2.4], [tip[0] - ux * 5 + uy * 2.4, tip[1] - uy * 5 - ux * 2.4]], STEEL, T.bow.z + 0.07, { round: 0.3 });
    px.part(); for (const s of [-1, 1]) px.poly([[nk[0] + ux * 2, nk[1] + uy * 2], [nk[0] + ux * 11, nk[1] + uy * 11], [nk[0] + ux * 9 + uy * 2.6 * s, nk[1] + uy * 9 - ux * 2.6 * s], [nk[0] + ux * 3 + uy * 2.8 * s, nk[1] + uy * 3 - ux * 2.8 * s]], s < 0 ? FLETCH : FLETCH_R, T.bow.z + 0.065, { round: 0.4 });
  } else {
    px.part(); px.line(...bow.top, ...bow.bot, STRING, T.bow.z - 0.05, { unlit: true });
  }
  // the far fist on the grip, at the stave's own angle
  fist(px, T.far.h[0], T.far.h[1], 4.6, 4.2, Math.atan2(T.bow.d[1], T.bow.d[0]), SKIN, T.bow.z + 0.3, { bias: -1 });

  // the near arm over everything at the waist (its own part: it drops its shadow on the tunic)
  const az = 5.5;
  drawArm(px, SN, T.near.e, T.near.h, az, 0);
  const [hx, hy] = T.near.h;
  px.part(); const hd = px._pid;
  if (T.near.hand === "belt") {
    // the hand hanging easy, the thumb hooked over the belt
    px.ellipse(hx, hy + 2.5, 4.6, 5.4, SKIN, az + 0.03, { cast: 2 });
    for (const x of [-2, 0.5, 3]) px.toneLine(hx + x, hy + 3, hx + x - 0.5, hy + 7, -1, hd);
    px.part(); px.capsule(hx + 2.5, hy - 1.5, 1.6, hx + 5.5, hy - 2, 1.4, SKIN, 4.2, { limb: false });   // the thumb, tucked behind the belt
  } else {
    // two fingers on the string at the nock, the rest curled
    px.ellipse(hx, hy, 4.8, 4.4, SKIN, az + 0.03, { cast: 2 });
    px.toneLine(hx + 1, hy - 3, hx + 1, hy + 3, -1, hd); px.toneLine(hx + 3.5, hy - 2.5, hx + 3.5, hy + 2.5, -1, hd);
  }
  return { bow };
};

// a take, sculpted and lit: { data, w, h, ox, oy } (no DOM: scripts can use it)
export const sculpt = (id) => { const px = newPix(BOX); draw(px, id); return finish(px); };
// the same as a canvas (browser)
export const canvas = (id) => canvasOf(sculpt(id));
