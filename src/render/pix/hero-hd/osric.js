// ============ HERO-HD: Brother Osric, the battle chaplain, at 3x ============
// Brief: art/briefs/hero-hd/osric.md (+ README.md there); kit rules art/briefs/hero-portraits-kit.md; the worked
// example is aldric.js (take b1). Faithful to the board figure (fig-friar.js), look A: a plain brown habit to the
// ground, a rope belt with its knotted end hanging, a tonsure (bare crown, a ring of grey-brown hair), sandalled feet,
// the gold-headed mace with a short flanged head. No armour, no hood up, clean-shaven, NO religious symbol.
// An old soldier under the habit: a scar through the near brow, a nose broken once, heavy brows, a battered mace.
// Story touch: his prayer beads (the crown army's dark red: he was their chaplain), ending in a plain iron campaign token.
// He faces our RIGHT, nearly square to us: the near side (screen left) is in the sun. Feet at (0, 0), y down.
// Takes differ by what the hands do and the face's expression only (TAKES below); everything else is one drawing.
import { mat, flat } from "../pix.js";
import { newPix, finish, canvasOf, BOX, feat, rivet, shade, faceMask, fist, EYE_WHITE, EYE_GLINT, HOLE } from "./kit.js";

// The board figure's materials, hex for hex (copied from fig-friar.js, which keeps them private; mat() memoises by hex,
// so these ARE the same materials). If a colour changes there, change it here. (LIP is not used: too pink for him.)
const HABIT = mat("#86502f"), ROPE = mat("#e4dcc4"), CREAM = mat("#e4e0d4");
const SKIN = mat("#e8b48a"), HAIR = mat("#86705c"), GOLD = mat("#e8c860", { contrast: 1.15 }), WOOD = mat("#6a4424", { contrast: 1.15 });
const IRON = mat("#9aa2b0", { contrast: 1.2 }), EYE = flat("#2a1c2c");
// his alone (brief): grey-brown eyes; the beads in the crown army's dark red
const IRIS = flat("#5a4a3a");
const BEAD = mat("#7e2434", { contrast: 1.2 });

export { BOX };

// ---- the fixed body (every take) ----------------------------------------------------------------
const H = [3, -151];                       // the head's middle: bare crown at -172, chin -131
const SN = [-23, -112], SF = [21, -113];   // shoulders: near (the mace arm), far; low and sloping under the cowl

// ---- the takes: hands, mace and face only ----------------------------------------------------------
// near: { e elbow, f fist }   far: { e elbow, h hand, open: palm toward us | false: a fist on the haft }
// mace: { f the grip (the near fist), to: the head's middle }   beads: "hand" | "belt"   face: "warm" | "set"
export const TAKES = [
  {
    id: "o1", name: "O1: The Shepherd", note: "The chaplain: the mace rests on his near shoulder, the far hand raised before his chest with the beads wound round it. Brows open, the mouth's corners up.",
    near: { e: [-37, -99], f: [-20, -84] }, far: { e: [30, -86], h: [7, -104], open: true },
    mace: { f: [-20, -84], to: [-32, -139] }, beads: "hand", face: "warm",
  },
  {
    id: "o2", name: "O2: The Old Soldier", note: "The veteran: both hands on the mace held slanting across his body, its head up by the far shoulder. Brows drawn down, the mouth short and set.",
    near: { e: [-35, -97], f: [-14, -86] }, far: { e: [32, -97], h: [16, -106], open: false },
    mace: { f: [-14, -86], to: [28, -118] }, beads: "belt", face: "set",
  },
];

// ---- the face ---------------------------------------------------------------------------------------
// The flat-planed mask (kit faceMask), corners relative to H: wider than Aldric's (28), the jaw corner low and wide,
// a heavy square chin. Features by hand: columns from H.x - 4, rows from H.y - 5 (eye line at row 4, y -152).
const FACE_POLY = [[-8, -12], [18, -12], [20.5, -4], [21, 4], [19.5, 12], [16.5, 18.5], [10, 20.5], [3, 20], [-3, 16], [-7.5, 9], [-9, 1], [-9, -5]];
const FACE_LEG = {
  b: { m: HAIR, fix: 2 }, B: { m: HAIR, fix: 1 },      // brows: upper row lighter, lower row darker (grey-brown)
  k: { m: HAIR, fix: 0 },                              // the lash line (dark brown, never black)
  w: { m: EYE_WHITE }, h: { m: EYE_GLINT }, I: { m: EYE }, i: { m: IRIS },
  s: { t: -1 }, n: { t: 1 },                           // a plane a tone down / up
  c: { m: SKIN, fix: 4 },                              // the scar: a tone UP from the lit skin round it (old scars are pale)
  l: { m: SKIN, fix: 0 }, d: { m: SKIN, fix: 0 },      // the mouth's line (the skin's deepest tone); the nostrils
};
// the far side plane (a tone down, 2-3 px in from the outline), the shade under the jaw and the chin
const PLANES = [
  ...[2, 3, 4, 5, 6, 7, 8, 9].map((r) => [22, r, "ss"]), ...[10, 11, 12, 13, 14, 15].map((r) => [21, r, "sss"]),
  ...[16, 17, 18, 19].map((r) => [20, r, "sss"]), [18, 20, "sss"], [17, 21, "sss"], [15, 22, "ssss"], [8, 24, "sssssssssss"],
];
// the old cut: through the near brow and down onto the cheekbone, one pale pixel wide (a tone UP on the tone-3 temple);
// the brow is broken where it crosses
const SCAR = [[5, -2, "c"], [4, -1, "c"], [3, 0, "c"], [2, 1, "c"], [2, 2, "c"], [1, 3, "c"], [1, 4, "c"]];
const EYES = [
  [3, 3, "kkkkkk"], [4, 4, "whIiw"], [4, 5, "wiIiw"], [5, 6, "sss"], [3, 4, "s"],                 // near, 5 wide; outer-corner shade
  [16, 3, "kkkkk"], [16, 4, "whIw"], [16, 5, "wiIw"], [17, 6, "ss"], [20, 4, "s"], [16, 2, "sss"], // far, 4 wide, against the nose
];
// the nose, broken once: its lit column steps a pixel sideways halfway down; the wide lit tip, two nostrils
const NOSE = [[13, 2, "ns"], [13, 3, "ns"], [13, 4, "ns"], [13, 5, "ns"], [13, 6, "ns"], [12, 7, "ns"], [12, 8, "ns"], [11, 9, "nnns"], [11, 10, "sdds"], [14, 11, "s"],
  [9, 11, "s"], [8, 12, "s"], [16, 11, "s"], [17, 12, "s"]];                                       // a shade pixel each side running down toward the mouth's corners
const FACES = {
  // brows level and open, a clear row of skin over the lash; the mouth's corners a pixel up; crow's feet
  warm: [[2, -1, "bb.bbbb"], [1, 0, "BB.BBBBBB"], [16, -1, "bbbb"], [15, 0, "BBBBBb"],
    [10, 15, "llllll"], [9, 14, "s"], [16, 14, "s"], [11, 17, "sss"], [2, 6, "s"], [21, 3, "s"], [21, 5, "s"]],
  // brows drawn down a pixel at the nose; the mouth shorter (5 px) and set, its corners level
  set: [[2, -1, "bb.bbb"], [1, 0, "BB.BBBBB"], [6, 1, "BBBB"], [17, -1, "bbb"], [15, 0, "BBBBB"], [14, 1, "BBB"],
    [10, 15, "lllll"], [9, 15, "s"], [15, 15, "s"], [11, 17, "sss"], [10, 16, "s"], [14, 16, "s"]],
};

const drawHead = (px, face) => {
  const [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]);
  // the neck: about 60% of the jaw's width, in the jaw's shade; the cowl hides its foot (4-6 px of it show)
  px.part(); px.capsule(hx + 3, hy + 18, 8, hx + 3, hy + 26, 8, SKIN, 3.9, { bias: -1, limb: false });
  // the skull: a big round ball, bare at the crown; the sculptor lights it from the upper left (one highlight)
  px.part(); const sk = px._pid;
  px.ellipse(hx, hy - 5, 20, 16, SKIN, 5.1, { cast: 0 });
  // the tonsure's ring: a band from the near temple round the back at ear level, a sliver on the far side
  px.part(); const hr = px._pid;
  px.poly([[-6, -160], [-11, -162], [-16, -160.5], [-18.8, -156], [-19, -149], [-17.5, -141.5], [-14, -139.5], [-10, -142], [-7, -146.5], [-5.5, -152]], HAIR, 5.15, { round: 0.6, cast: 1 });
  px.toneLine(-9, -159, -17, -152, -1, hr); px.toneLine(-8, -155, -16, -146, -1, hr); px.toneLine(-13, -160, -18, -156, -1, hr);
  px.toneLine(-7, -160, -12, -161, 1, hr);
  px.part(); const hf = px._pid;
  px.poly([[21, -161], [23.5, -158], [24, -152], [22.5, -149.5], [21, -151.5]], HAIR, 5.25, { bias: -1, round: 0.4 });
  px.toneLine(22, -159, 23, -153, -1, hf);
  // the face: one flat-planed mask, its lower part a single flat tone (nothing bulbous round the mouth)
  faceMask(px, R(FACE_POLY), SKIN, 5.2, hy + 7);
  feat(px, hx - 4, hy - 5, [...PLANES, ...EYES, ...NOSE, ...FACES[face], ...SCAR], FACE_LEG, 5.22);
  // the near ear: 4 x 7, one shade pixel, in front of the hair's tuft, level with the eyes
  px.part(); const ear = px._pid;
  px.ellipse(-8.5, -151.5, 2.1, 3.6, SKIN, 5.3, { cast: 1 });
  px.tone(-8.5, -151, -1, ear);
  return sk;
};

// ---- the mace: WOOD haft, ROPE grip wrap, GOLD ball pommel, a GOLD head on a short IRON collar with two flanges a
// side and an IRON spike. Battered: one flange dented, two cuts on the head, the rope frayed. f = the grip (fist),
// to = the head's middle.  z: the haft's depth.
const drawMace = (px, f, to, z) => {
  const L = Math.hypot(to[0] - f[0], to[1] - f[1]), u = [(to[0] - f[0]) / L, (to[1] - f[1]) / L], n = [-u[1], u[0]];
  const P = (t, s = 0) => [f[0] + u[0] * t + n[0] * s, f[1] + u[1] * t + n[1] * s];
  px.part(); const haft = px._pid;
  px.capsule(...P(-17), 3.7, ...P(L - 8), 3.4, WOOD, z, { edge: true, limb: false });
  { const a = P(-15, -1.6), b = P(L - 12, -1.6); px.toneLine(a[0], a[1], b[0], b[1], 1, haft); }   // the haft's lit edge
  // the grip's rope wrap, a twist every 3 px, one loose strand
  px.part(); const wr = px._pid;
  px.capsule(...P(-8.5), 4.3, ...P(6.5), 4.3, ROPE, z + 0.02, { limb: false });
  for (let t = -7; t <= 6; t += 3) { const a = P(t, -4), b = P(t + 1.5, 4); px.toneLine(a[0], a[1], b[0], b[1], -1, wr); }
  { const q = P(-9.5, 4.6); px.dot(q[0], q[1], ROPE, z + 0.03, { fix: 1 }); const q2 = P(-10.5, 5.2); px.dot(q2[0], q2[1], ROPE, z + 0.03, { fix: 2 }); }
  // the pommel
  px.part(); px.ellipse(...P(-19.5), 4.2, 4.2, GOLD, z + 0.04, { vb: 0.15 });
  // the collar and the spike
  px.part(); const col = px._pid;
  px.capsule(...P(L - 10.5), 4.9, ...P(L - 8), 4.9, IRON, z + 0.06, { limb: false });
  rivet(px, Math.round(P(L - 9.5, -2)[0]), Math.round(P(L - 9.5, -2)[1]), col);
  px.part(); px.capsule(...P(L + 7), 2.3, ...P(L + 13), 0.5, IRON, z + 0.06, { edge: true, limb: false });
  // the flanges first, BEHIND the ball (its edge line parts them from it): two short plates a side, standing out
  // along the haft (two fins a side, a notch between them, so the head reads as a flanged mace, never a star); the sunward side lit, the far side shaded; the near upper one is dented (a notch at its tip)
  for (const s of [-1, 1]) for (const t of [-3.4, 3.4]) {
    px.part(); const fl = px._pid;
    px.poly([P(L + t - 2.7, s * 4.5), P(L + t + 2.7, s * 4.5), P(L + t + 2.2, s * 9.5), P(L + t - 2.2, s * 9.5)], GOLD, z + 0.08, { fix: s < 0 ? 3 : 1, cast: 1 });
    { const a = P(L + t - 2.2, s * 9.1), b = P(L + t + 2.2, s * 9.1); px.toneLine(a[0], a[1], b[0], b[1], s < 0 ? 1 : -1, fl); }
    if (s < 0 && t > 0) { const q = P(L + t + 0.5, -9.1), q2 = P(L + t + 0.5, -8.1); px.tone(q[0], q[1], -3, fl); px.tone(q2[0], q2[1], -2, fl); }
  }
  // the head: a gold ball (long along the haft), its shaded half pushed down a tone so it reads as a ball
  px.part(); const hd = px._pid;
  px.ellipse(to[0], to[1], 7.6, 8.3, GOLD, z + 0.1, { rot: Math.atan2(n[1], n[0]), cast: 2, edge: true });
  shade(px, to[0] - 9, to[1] - 9, to[0] + 9, to[1] + 9, -1, (k, x, y) => px.pid[k] === hd && (x - to[0]) * 0.65 + (y - to[1]) * 0.6 > 1.5);
  { const a = P(L - 2, -4), b = P(L + 2, -1.5); px.toneLine(a[0], a[1], b[0], b[1], -1, hd); }      // two old cuts
  { const a = P(L + 3, 2), b = P(L + 5, 4.5); px.toneLine(a[0], a[1], b[0], b[1], -1, hd); }
  return { u, n, P };
};

// a sleeve: one wide tube from the shoulder through the elbow to the cuff, the cuff's mouth dark, the bare wrist coming out
const drawSleeve = (px, s, e, hand, z, b) => {
  const dx = hand[0] - e[0], dy = hand[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l];
  const w = [hand[0] - d[0] * 9, hand[1] - d[1] * 9];
  px.part(); const sl = px._pid;
  px.limb([s, e, w], [10, 10.5, 9], HABIT, z, { bias: b, cast: 2 });
  // the forearm's shadow on the robe under it: robe pixels just below its lower edge a tone down, so the sleeve
  // stands off the habit of the same brown (the arm must read as one whole limb)
  { const fx = w[0] - e[0], fy = w[1] - e[1], fl = Math.hypot(fx, fy) || 1;
    shade(px, Math.min(e[0], w[0]) - 14, Math.min(e[1], w[1]) - 14, Math.max(e[0], w[0]) + 14, Math.max(e[1], w[1]) + 16, -1, (k, x, y) => {
      if (px.m[k] !== HABIT || px.z[k] >= z - 0.2) return false;
      const t = Math.max(0, Math.min(1, ((x - e[0]) * fx + (y - e[1]) * fy) / (fl * fl))), cx = e[0] + fx * t, cy = e[1] + fy * t;
      const r = 10.5 + (9 - 10.5) * t, dd = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      return y + 0.5 > cy && dd > r && dd < r + 3.2;
    }); }
  // a fold or two along the sleeve
  px.toneLine(s[0] + (e[0] - s[0]) * 0.3 + 3, s[1] + (e[1] - s[1]) * 0.3, e[0] + 2, e[1] - 2, -1, sl);
  px.toneLine(e[0], e[1] + 4, e[0] + (w[0] - e[0]) * 0.7, e[1] + (w[1] - e[1]) * 0.7 + 4, -1, sl);
  // the cuff's mouth
  px.part(); px.ellipse(w[0] + d[0] * 1.5, w[1] + d[1] * 1.5, 2, 5.4, HOLE, z + 0.05, { rot: Math.atan2(d[1], d[0]), unlit: true });
  // the bare wrist, out of the dark
  px.part(); px.capsule(w[0] + d[0] * 1.5, w[1] + d[1] * 1.5, 3.4, hand[0] - d[0] * 3, hand[1] - d[1] * 3, 3.6, SKIN, z + 0.08, { bias: b, limb: false });
  return d;
};

// beads: a string of 2 x 2 dark red beads with one lit pixel and a 1 px gap, along the points given
const beadString = (px, pts, z) => {
  let carry = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay);
    let t = carry;
    for (; t <= L; t += 3) {
      const x = Math.round(ax + ((bx - ax) * t) / L - 0.5), y = Math.round(ay + ((by - ay) * t) / L - 0.5);
      px.part(); px.rect(x, y, 2, 2, BEAD, z, { fix: 1, cast: 1 }); px.dot(x, y, BEAD, z + 0.01, { fix: 3, cast: 0 });
    }
    carry = t - L;
  }
};
// the plain iron campaign token (a disc with a rim, no device on it) and a short tassel
const token = (px, x, y, z) => {
  px.part(); const tk = px._pid;
  px.ellipse(x, y, 2.6, 2.8, IRON, z, { cast: 1 });
  px.tone(x - 1, y - 1, 1, tk); px.tone(x + 1, y + 1, -1, tk);
  px.part(); for (const dx of [-1, 0, 1]) px.line(x + dx, y + 3, x + dx * 1.5, y + 7, BEAD, z, { fix: dx ? 1 : 2 });
};

const drawFoot = (px, c, y0, k, z, b) => {
  const F = (x, y) => [c + x * k, y0 + y * k];
  px.part(); const ft = px._pid;
  px.poly([F(-11, -8), F(-6, -11), F(2, -10.5), F(8, -7.5), F(11, -4), F(11.5, -1), F(9.5, 0), F(-10, 0), F(-11.5, -3)], SKIN, z, { bias: b, round: 0.7, ny: -0.3 });
  for (const t of [5, 7.3, 9.4]) { const a = F(t, -6), q = F(t + 1, -1.5); px.toneLine(a[0], a[1], q[0], q[1], -1, ft); }   // the toes
  { const q = F(10.6, -3.5); px.tone(q[0], q[1], 1, ft); const q2 = F(8.3, -5); px.tone(q2[0], q2[1], 1, ft); }               // the big toe's lit tip
  px.part();
  { const a = F(-1, -10.5), q = F(1, -0.8); px.line(a[0], a[1], q[0], q[1], WOOD, z + 0.02, { bias: b, fix: 1 }); }               // the straps
  { const a = F(3.5, -9.5), q = F(4, -0.8); px.line(a[0], a[1], q[0], q[1], WOOD, z + 0.02, { bias: b, fix: 1 }); }
  { const a = F(-10.5, -0.6), q = F(10.5, -0.6); px.line(a[0], a[1], q[0], q[1], WOOD, z + 0.02, { bias: b, fix: 0 }); }     // the sole
};

// the cowl collar: a thick rolled fold of the habit lying round the base of the neck from shoulder to shoulder, dipping
// 5-6 px at the front (NOT a hood: nothing rises behind the head). Over the near sleeve's top (z 8.2 there) so the
// sleeve starts under it; under the o2 mace's head at the far side (z 5.5 there). One part: no seams between its pieces.
const COWL = [[-29, -110, 8.2], [-20, -121, 8.2], [-9, -126, 5.5], [6, -121, 5.5], [18, -125, 5.5], [28, -112, 5.5]];
const drawCowl = (px) => {
  px.part(); const cw = px._pid;
  for (let i = 0; i + 1 < COWL.length; i++) {
    const [ax, ay, az] = COWL[i], [bx, by, bz] = COWL[i + 1], ra = i === 0 ? 3 : 3.9, rb = i + 2 === COWL.length ? 3 : 3.9;
    px.capsule(ax, ay, ra, bx, by, rb, HABIT, az, { zb: bz, limb: false, cast: 2, round: 0.9 });
  }
  for (let i = 0; i + 1 < COWL.length; i++) {
    const [ax, ay] = COWL[i], [bx, by] = COWL[i + 1];
    if (i > 0 && i < COWL.length - 2) px.toneLine(ax, ay - 3.2, bx, by - 3.2, 1, cw);   // the lit top edge
    px.toneLine(ax + 1, ay + 1, bx - 1, by + 1, -1, cw);                                  // the fold along the roll
  }
};

// ---- the figure ------------------------------------------------------------------------------------
export const draw = (px, take) => {
  const T = typeof take === "string" ? TAKES.find((t) => t.id === take) : take;

  // the feet: bare toes in sandals under the hem, far a tone down and a little higher on screen
  drawFoot(px, 11.5, -2, 0.95, 2.9, -1);
  drawFoot(px, -9, 0, 1, 3, 0);

  // the far arm, when it hangs behind the mace (o2) or before the chest (o1): over the robe, a tone down
  // the habit: one robe from the shoulders to the ground: the chest's barrel, the belly's swell over the belt, the hem
  px.part(); const rb = px._pid;
  px.poly([[-10, -127], [14, -127], [22, -122], [27, -114], [28, -107], [26, -95], [24, -84], [27, -60], [31, -30], [34, -5], [33, -2], [24, -3], [23, -8], [17, -11.5], [10, -10.5], [5.5, -6], [3, -4.5], [0, -7.5], [-5, -10.5], [-12, -10], [-18, -7], [-23, -3], [-32, -2], [-32.5, -5], [-30, -30], [-26, -60], [-24, -84], [-26, -95], [-28, -107], [-27, -114], [-20, -122]], HABIT, 4, { round: 0.9, ny: -0.12, cast: 2 });
  px.ellipse(2, -107, 25, 16, HABIT, 4.01, { weld: 6 });
  px.ellipse(3, -71, 23, 12, HABIT, 4.01, { weld: 6 });
  // two long folds from the belt to the hem, a lit ridge between; a gather under the chest
  px.toneLine(-8, -79, -13, -9, -1, rb); px.toneLine(13, -79, 19, -10, -1, rb); px.toneLine(3, -77, 4, -6, 1, rb);
  px.toneLine(-20, -60, -25, -8, -1, rb); px.toneLine(24, -58, 29, -8, -1, rb);
  shade(px, -34, -10, 36, -1, -1, (k) => px.m[k] === HABIT);                                    // the hem's shade band
  // the undershirt: only a small crescent showing inside the cowl's dip (the cowl is drawn after the sleeves)
  px.part(); px.poly([[-1, -127], [13, -127], [11, -124], [6, -123.5], [1, -124]], CREAM, 4.45, { round: 0.6 });
  // the rope belt (two rows, a twist every 4 px), its knotted end hanging
  px.part(); const bt = px._pid;
  px.capsule(-24, -84.5, 1.6, 0, -82.5, 1.6, ROPE, 4.4, { limb: false, cast: 1 }); px.capsule(0, -82.5, 1.6, 24.5, -84.5, 1.6, ROPE, 4.4, { limb: false, cast: 1 });
  for (let x = -22; x <= 22; x += 4) { const y = -83.5 + Math.abs(x) * 0.08; px.tone(x, y - 1, -1, bt); px.tone(x + 1, y, -1, bt); }
  px.part(); const kn = px._pid;
  px.ellipse(11, -81.5, 3, 2.6, ROPE, 4.45, { cast: 1 });
  px.capsule(11, -80, 1.4, 11.8, -58, 1.3, ROPE, 4.42, { limb: false, cast: 1 });
  px.ellipse(11.6, -68, 2.3, 2, ROPE, 4.44, { cast: 1 });
  px.ellipse(12, -57, 2.4, 2.2, ROPE, 4.44, { cast: 1 });
  for (const dx of [-1, 0, 1]) px.line(12 + dx, -55, 12 + dx * 1.6, -51, ROPE, 4.43, { fix: dx ? 1 : 2 });
  px.tone(11, -69, -1, kn);

  // the head
  drawHead(px, T.face);

  // the beads at the belt (o2): looped from the rope at the near hip, a drop with the token
  if (T.beads === "belt") {
    beadString(px, [[-11, -82], [-9, -76], [-5.5, -72], [-1.5, -75], [0, -81]], 4.6);
    beadString(px, [[-5.5, -69.5], [-5.5, -66]], 4.6);
    token(px, -5, -62, 4.62);
  }

  // the far arm: the sleeve over the robe, a tone down
  const fz = T.far.open ? 4.7 : 4.6;
  drawSleeve(px, SF, T.far.e, T.far.h, fz, -1);

  if (T.far.open) {
    // o1: the far hand raised before his chest, palm toward us, the beads wound twice round it and hanging below
    const [hx, hy] = T.far.h;
    px.part(); const pm = px._pid;
    px.ellipse(hx, hy, 5.4, 6, SKIN, 4.9, { cast: 1 });
    px.part(); const fg = px._pid;
    for (const [i, x] of [-3.6, -1.2, 1.2, 3.6].entries()) px.capsule(hx + x * 0.95, hy - 4, 1.55, hx + x * 1.1 - 0.3, hy - 11.5 + (i === 0 || i === 3 ? 1.5 : 0), 1.4, SKIN, 4.92, { limb: false, cast: 1 });
    for (const x of [-2.4, 0, 2.4]) px.toneLine(hx + x, hy - 10, hx + x, hy - 5, -1, fg);
    px.part(); px.capsule(hx + 4.5, hy + 1, 1.7, hx + 8, hy - 4.5, 1.5, SKIN, 4.95, { limb: false, cast: 1 });   // the thumb, out to his side
    px.tone(hx - 1, hy + 1, -1, pm); px.tone(hx, hy + 2, -1, pm);                                                 // the palm's hollow
    beadString(px, [[hx - 5.5, hy + 1.5], [hx + 6, hy + 0.5]], 5);
    beadString(px, [[hx - 5, hy + 5.5], [hx + 6.5, hy + 5]], 5);
    beadString(px, [[hx + 5.5, hy + 7], [hx + 7.5, hy + 11], [hx + 8, hy + 13]], 5);   // the hanging end, clear of the belt's knot
    token(px, hx + 8, hy + 16.5, 5.02);
  }

  // the mace: o1 over the near shoulder (z above the near sleeve), o2 across the body (in front of the far arm)
  const mz = T.far.open ? 8.5 : 6;
  drawMace(px, T.mace.f, T.mace.to, mz);
  const mu = [T.mace.to[0] - T.mace.f[0], T.mace.to[1] - T.mace.f[1]], ma = Math.atan2(mu[1], mu[0]);

  if (!T.far.open) {
    // o2: the far hand under the haft, just below the head
    fist(px, T.far.h[0], T.far.h[1], 5.6, 4.8, ma, SKIN, mz + 0.3, { bias: -1 });
  }

  // the near arm over the robe and (o2) the mace's foot; the fist on the grip over everything
  drawSleeve(px, SN, T.near.e, T.near.f, 8, 0);
  drawCowl(px);
  fist(px, T.near.f[0], T.near.f[1], 6.2, 5.4, ma, SKIN, 9);
  return {};
};

// a take, sculpted and lit: { data, w, h, ox, oy } (no DOM: scripts can use it)
export const sculpt = (id) => { const px = newPix(BOX); draw(px, id); return finish(px); };
// the same as a canvas (browser)
export const canvas = (id) => canvasOf(sculpt(id));
