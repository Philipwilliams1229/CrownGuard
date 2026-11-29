// ============ HERO-HD: Sir Aldric, the king's knight, at 3x ============
// The pilot of the hero portraits (art/briefs/hero-portraits.md, kit rules in hero-portraits-kit.md).
// A NEW sculpt at about 170 art px, faithful to the board figure (fig-knight.js): steel plate and gold,
// a red surcoat skirt, a dark red cape, a red plume, an open helm over a mail coif, clean-shaven, the
// kite shield with the gold crown on his left arm, the longsword in his right fist. Story touch: a sash
// of the old king's colours (the crown's blue, gold-edged) knotted at his hip.
// He stands three-quarter to the viewer, turned a little to OUR right: his sword arm is the near one
// (screen left, in the sun), the shield arm the far one (screen right). Feet at (0, 0), y down.
// Takes differ by POSE only (TAKES below); everything else is one drawing.
import { mat, flat } from "../pix.js";
import { newPix, finish, canvasOf, BOX, feat, seam, arcSeam, rivet, shade, mailTex, EYE_WHITE, EYE_GLINT } from "./kit.js";

// The board figure's materials, hex for hex (fig-knight.js keeps them private; mat() memoises by hex, so
// these ARE the same materials). If a colour changes there, change it here.
const STEEL = mat("#98a2b6", { contrast: 1.18 }), MAIL = mat("#6c7488", { contrast: 1.1 }), GOLD = mat("#d8b34a", { contrast: 1.15 });
const RED = mat("#b03440"), RED_D = mat("#7e2434"), SKIN = mat("#e8b990"), HAIR = mat("#6a4a30"), LEATHER = mat("#5a3c28");
const BLADE = mat("#d4dae4", { contrast: 1.35 }), EYE = flat("#2a1c2c");
// the old king's colours: the crown's blue (style guide, "The three armies' colours") and gold
const IRIS = flat("#6b4526");
const KING = mat("#3a5474", { contrast: 1.1 }), JEWEL = flat("#4a78b4");

export { BOX };

// ---- the fixed body (every take) ----------------------------------------------------------------
const H = [3, -138];                    // the head's middle
const SN = [-20, -109], SF = [19, -109]; // shoulders: near (sword arm), far (shield arm)
const HIPN = [-9, -66], KNEEN = [-11, -37], ANKN = [-12, -10];
const HIPF = [8, -66], KNEEF = [11, -38], ANKF = [13, -12];

// ---- the takes: pose only ------------------------------------------------------------------------
// near: elbow and fist of the sword arm;  sword: p0 = the pommel, d = the way the blade runs from it;
// shield: c its middle, tilt, kx how much of its width we see, z;  far: elbow and fist of the shield arm
export const TAKES = [
  {
    id: "oath", name: "The Oath", note: "Sword planted point-down before him, his hand on the pommel; shield at his side. Calm, earnest: the knight at the king's door.",
    near: { e: [-28, -92], h: [-1, -89] }, sword: { p0: [-1, -85], d: [0, 1], z: 7, fist: "pommel" },
    shield: { c: [32, -83], tilt: 0.07, kx: 0.8, z: 6 }, far: { e: [27, -92], h: [31, -80] }, face: "earnest",
  },
  {
    id: "shoulder", name: "Sword on the Shoulder", note: "The blade resting on his shoulder, shield lowered at his side, the hint of a smile: the warm one, off duty for a breath.",
    near: { e: [-32, -86], h: [-17, -93] }, sword: { p0: [-12.8, -83.9], d: [-0.42, -0.907], z: 8.5, fist: "grip" },
    shield: { c: [32, -83], tilt: 0.07, kx: 0.8, z: 6 }, far: { e: [27, -92], h: [31, -80] }, face: "smile",
  },
  {
    id: "ready", name: "Shield Forward", note: "The crown on his shield brought before him, the sword upright at his side, brows set: the king's knight on guard.",
    near: { e: [-32, -90], h: [-44, -86] }, sword: { p0: [-41.4, -76.3], d: [-0.26, -0.966], z: 7, fist: "grip" },
    shield: { c: [14, -89], tilt: -0.07, kx: 1, z: 8.3 }, far: { e: [27, -93], h: [16, -90] }, face: "resolute",
  },
];

// ---- pieces ----------------------------------------------------------------------------------------
const CROWN = [
  "..o....o....o..",
  ".GLG..GLG..GLG.",
  ".GGG..GGG..GGG.",
  ".GGGG.GGG.GGGG.",
  ".LLLLLLLLLLLLL.",
  ".GjGGGGjGGGGjG.",
  ".DDDDDDDDDDDDD.",
];
const CROWN_LEG = { G: { m: GOLD, fix: 3 }, L: { m: GOLD, fix: 4 }, D: { m: GOLD, fix: 1 }, o: { m: GOLD, fix: 4 }, j: { m: JEWEL } };

const drawShield = (px, s) => {
  const cs = Math.cos(s.tilt), sn = Math.sin(s.tilt), [cx, cy] = s.c, k = s.kx, z = s.z;
  const S = (x, y) => [cx + x * k * cs - y * sn, cy + x * k * sn + y * cs];
  px.part(); const rim = px._pid;
  px.poly([S(-16, -22), S(16, -22), S(17, 2), S(10, 18), S(0, 29), S(-10, 18), S(-17, 2)], GOLD, z, { round: 0.6, cast: 2 });
  px.part(); const field = px._pid;
  px.poly([S(-12.5, -18.5), S(12.5, -18.5), S(13.3, 1.4), S(7.4, 14.6), S(0, 23.6), S(-7.4, 14.6), S(-13.3, 1.4)], RED, z + 0.02, { round: 0.6, cast: 1 });
  // the king's crown on the field (hand-pixelled, whole pixels), three blue stones in its band
  px.stamp(CROWN, Math.round(cx - sn * -7) - 7, Math.round(cy - 11), CROWN_LEG, z + 0.05, { cast: 0 });
  // rivets round the rim, a lit top lip
  for (const [x, y] of [[-14.4, -11], [14.4, -11], [-14.8, 0], [14.8, 0], [-8, -20.4], [0, -20.4], [8, -20.4], [-9.6, 13.2], [9.6, 13.2], [0, 26]]) { const q = S(x, y); rivet(px, Math.round(q[0]), Math.round(q[1]), rim); }
  // years of service: two old cuts in the paint, a nick in the rim
  let a = S(-9, 4), b = S(-4, 10); px.toneLine(a[0], a[1], b[0], b[1], -1, field);
  a = S(6, 7); b = S(9, 3); px.toneLine(a[0], a[1], b[0], b[1], -1, field);
  a = S(2, 14); px.tone(a[0], a[1], 1, field);
};

const drawSword = (px, s) => {
  const [dx, dy] = s.d, nx = -dy, ny = dx, z = s.z;
  const B = (t, w = 0) => [s.p0[0] + dx * t + nx * w, s.p0[1] + dy * t + ny * w];
  px.part(); const blade = px._pid;
  px.capsule(...B(21), 4.1, ...B(77), 3.3, BLADE, z, { edge: true, round: 0.8, limb: false });
  px.capsule(...B(77), 3.3, ...B(86), 0.5, BLADE, z, { edge: true, round: 0.8, limb: false });
  // the fuller: a dark groove down two thirds of the blade, its far wall lit
  let a = B(23), b = B(62); px.toneLine(a[0], a[1], b[0], b[1], -1, blade);
  const far = nx * -0.6 + ny * -0.62 > 0 ? -1 : 1;       // the side of the blade away from the sun
  a = B(23, far); b = B(60, far); px.toneLine(a[0], a[1], b[0], b[1], 1, blade);
  for (const w of [1.6, 2.6, 3.6]) { a = B(22, far * w); b = B(80 - w * 2, far * w * 0.8); px.toneLine(a[0], a[1], b[0], b[1], -1, blade); }
  a = B(64, 0); b = B(84, 0); px.toneLine(a[0], a[1], b[0], b[1], -1, blade);
  px.part(); const grip = px._pid;
  px.capsule(...B(5), 2.5, ...B(17), 2.5, LEATHER, z + 0.02, { limb: false });
  for (const t of [7.5, 10.5, 13.5]) { a = B(t, -2.4); b = B(t + 1, 2.4); px.toneLine(a[0], a[1], b[0], b[1], -1, grip); }
  px.part();
  px.capsule(...B(19, -10), 2.5, ...B(19, 10), 2.5, GOLD, z + 0.25, { edge: true, limb: false });
  px.ellipse(...B(19, -10.8), 3.2, 3.2, GOLD, z + 0.26);
  px.ellipse(...B(19, 10.8), 3.2, 3.2, GOLD, z + 0.26);
  px.ellipse(...B(19.4), 4.2, 3.6, GOLD, z + 0.27, { rot: Math.atan2(ny, nx) });
  px.part();
  px.ellipse(...B(1), 4.7, 4.7, GOLD, z + 0.05);
  px.ellipse(...B(1), 1.7, 1.7, RED, z + 0.06, { cast: 0 });
  return B;
};

const drawLeg = (px, h, k, an, z, b, foot) => {
  px.part(); const id = px._pid;
  px.limb([h, k, an], [8.6, 7, 5.8], STEEL, z, { bias: b });
  // the greave's ridge down the shin, a strap line under the knee and at the ankle
  px.toneLine(k[0] - 2, k[1] + 9, an[0] - 2, an[1] - 5, 1, id);
  seam(px, k[0] - 7, k[1] + 9, k[0] + 7, k[1] + 9, id);
  seam(px, an[0] - 6, an[1] - 4, an[0] + 6, an[1] - 4, id);
  seam(px, k[0] - 7.5, k[1] - 9, k[0] + 7.5, k[1] - 9, id);
  // the knee cop and its wing
  px.part(); const cop = px._pid;
  px.ellipse(k[0] - 6.6, k[1] + 0.5, 3.2, 4.2, STEEL, z + 0.015, { bias: b });
  px.ellipse(k[0] + 0.6, k[1], 6.8, 5.9, STEEL, z + 0.02, { bias: b, vb: 0.25, cast: 1 });
  rivet(px, Math.round(k[0] - 7), Math.round(k[1]), cop);
  // the sabaton: dark, three lames and a toe cap
  px.part(); const sab = px._pid;
  // a wedge: heel under the ankle, the instep sloping to a toe that points to our right and a little at us
  const [fx, fy, fk] = foot, Fp = (x, y) => [fx + x * fk, fy + y * fk];
  px.poly([Fp(-6.5, -1), Fp(-2, -4), Fp(5, -4), Fp(13, 1), Fp(18, 6), Fp(18.5, 9), Fp(16, 10.5), Fp(-6, 10.5), Fp(-7.5, 8)], MAIL, z + 0.03, { bias: b, round: 0.75, ny: -0.3 });
  for (const t of [4, 8.5, 13]) { const p0 = Fp(t + 1.5, t * 0.62 - 3.5), p1 = Fp(t - 1.5, 10); seam(px, p0[0], p0[1], p1[0], p1[1], sab, [1, 0]); }
  { const p0 = Fp(-6, 8.6), p1 = Fp(17, 8.6); px.toneLine(p0[0], p0[1], p1[0], p1[1], -1, sab); }   // the sole
};

const drawPauldron = (px, cx, cy, rx, ry, z, b = 0) => {
  px.part();
  px.ellipse(cx, cy + 1.8, rx, ry, GOLD, z - 0.02, { bias: b });
  px.part(); const id = px._pid;
  px.ellipse(cx, cy, rx, ry, STEEL, z, { vb: 0.08, bias: b, cast: 2 });
  arcSeam(px, cx, cy - 1, rx * 0.98, ry * 0.52, 0.2, Math.PI - 0.2, id);
  arcSeam(px, cx, cy + 1.5, rx * 0.9, ry * 0.8, 0.45, Math.PI - 0.45, id);
  rivet(px, Math.round(cx - rx * 0.55), Math.round(cy - 1), id);
  rivet(px, Math.round(cx + rx * 0.5), Math.round(cy - 1), id);
};

// ---- the face ---------------------------------------------------------------------------------------
// Sculpted planes (the sculptor lights the skull as a ball: near cheek lit, far cheek in shade), then the
// features by hand over them. Columns run from H.x - 4, rows from H.y - 2. Three-quarter: the features sit
// two or three pixels toward the far side, the far eye is a pixel narrower and hard against the nose.
const FACE_LEG = {
  b: { m: HAIR, fix: 2 }, B: { m: HAIR, fix: 1 },      // brows: upper row lighter, lower row darker
  k: { m: HAIR, fix: 0 },                              // the lash line
  w: { m: EYE_WHITE }, h: { m: EYE_GLINT }, I: { m: EYE }, i: { m: IRIS },   // white, glint, pupil, iris
  s: { t: -1 }, n: { t: 1 },                           // a plane a tone down / up
  l: { m: SKIN, fix: 0 }, d: { m: SKIN, fix: 0 },      // the lip line; the nostril
  r: { m: SKIN, fix: 1 },                              // the lower lip's own colour
};
const EYES = [
  [2, 3, "kkkkkk"], [3, 4, "whIiw"], [3, 5, "wiIiw"], [4, 6, "sss"],
  [15, 3, "kkkkk"], [15, 4, "whIw"], [15, 5, "wiIw"], [16, 6, "ss"], [15, 2, "sss"],
];
const NOSE = [[12, 3, "ns"], [12, 4, "ns"], [12, 5, "ns"], [12, 6, "ns"], [12, 7, "nns"], [11, 8, "nnns"], [11, 9, "sdds"], [14, 10, "s"]];
const FACES = {
  // level brows, a straight mouth with soft corners
  earnest: [[5, -1, "bbbb"], [2, 0, "bbbBBBBB"], [15, -1, "bbb"], [14, 0, "BBBBb"], [7, 12, "slllllls"], [9, 13, "rrrr"], [9, 14, "ssss"]],
  // the same brows, the mouth's corners a pixel up, the cheeks lifting under the eyes
  smile: [[5, -1, "bbbb"], [2, 0, "bbbBBBBB"], [15, -1, "bbb"], [14, 0, "BBBBb"], [7, 11, "l"], [15, 11, "l"], [8, 12, "lllllll"], [9, 13, "rrrrr"], [10, 14, "sss"], [3, 7, "nnn"], [5, 10, "s"], [17, 10, "s"]],
  // brows drawn down to the nose, the mouth shorter and set
  resolute: [[2, 0, "bbbb"], [3, 1, "BBBBBb"], [7, 2, "BBB"], [16, 0, "bbb"], [15, 1, "BBBB"], [14, 2, "BB"], [9, 12, "lllll"], [8, 13, "s"], [14, 13, "s"], [9, 13, "rrrr"], [10, 14, "sss"]],
};

const drawHead = (px, face) => {
  const [hx, hy] = H;
  // the plume first (behind the helm): red, rooted on the crown, streaming back
  px.part(); const pl = px._pid;
  px.capsule(hx + 2, hy - 21, 4.5, hx - 5, hy - 32, 6.6, RED, 4.85, { limb: false });
  px.capsule(hx - 5, hy - 32, 6.6, hx - 16, hy - 30, 5.6, RED, 4.85, { limb: false });
  px.capsule(hx - 16, hy - 30, 5.6, hx - 24, hy - 21, 3.2, RED, 4.85, { limb: false });
  px.capsule(hx - 24, hy - 21, 3.2, hx - 27, hy - 13, 1.2, RED, 4.85, { limb: false });
  for (const [ax, ay, bx, by] of [[-2, -33, -7, -27], [-9, -35, -13, -27], [-15, -34, -19, -26], [-21, -28, -23, -20]]) px.toneLine(hx + ax, hy + ay, hx + bx, hy + by, -1, pl);
  px.toneLine(hx - 3, hy - 36, hx - 12, hy - 35, 1, pl);
  // the coif's drape on the shoulders, the helm's dome, the coif round the face
  px.part(); px.ellipse(hx, hy + 19, 15, 8, MAIL, 4.9);
  px.part(); const helm = px._pid;
  px.ellipse(hx, hy - 6, 20.5, 17, STEEL, 5.0, { vb: 0.04 });
  seam(px, hx + 1, hy - 23, hx + 8, hy - 9, helm, [-1, 0]);          // the comb, crown to brow
  px.part(); px.ellipse(hx + 1, hy + 10, 18, 14, MAIL, 5.1);
  mailTex(px, hx - 22, hy - 5, hx + 24, hy + 28, MAIL);
  // the face: skull and jaw, one part
  px.part();
  px.ellipse(hx + 4.5, hy + 3.5, 12.3, 12.6, SKIN, 5.2);
  px.ellipse(hx + 6.5, hy + 12, 8.6, 8, SKIN, 5.2, { weld: 3 });
  feat(px, hx - 4, hy - 2, [...EYES, ...NOSE, ...FACES[face]], FACE_LEG, 5.22);
  // the gold brow band, riveted, over helm and forehead
  px.part(); const band = px._pid;
  const pts = [[hx - 18.4, hy - 8], [hx - 10, hy - 6.4], [hx + 2, hy - 5.6], [hx + 12, hy - 6.4], [hx + 18.6, hy - 8.2]], br = [1.7, 2.3, 2.3, 2.3, 1.7];
  for (let i = 0; i + 1 < pts.length; i++) px.capsule(...pts[i], br[i], ...pts[i + 1], br[i + 1], GOLD, 5.3, { limb: false, cast: 2 });
  for (const x of [-15, -9, -3, 3, 9, 15]) rivet(px, hx + x, Math.round(hy - 6.6 - Math.abs(x - 2) * 0.13), band);
  // the plume's gold socket on the crown
  px.part(); px.ellipse(hx + 2, hy - 21.5, 3.4, 2.6, GOLD, 5.4);
};

// ---- the figure ------------------------------------------------------------------------------------
export const draw = (px, take) => {
  const T = typeof take === "string" ? TAKES.find((t) => t.id === take) : take;

  // the cape: down the back to the calves, showing between the legs and at either side
  px.part(); const cape = px._pid;
  px.poly([[-21, -114], [21, -114], [26, -72], [25, -22], [19, -15], [11, -20], [3, -14], [-7, -20], [-16, -14], [-25, -20], [-28, -62]], RED_D, 0.5, { round: 0.85, floor: 1 });
  for (const [ax, ay, bx, by] of [[-24, -70, -22, -18], [-2, -50, -1, -16], [22, -70, 21, -18], [8, -48, 9, -19]]) px.toneLine(ax, ay, bx, by, -1, cape);
  px.toneLine(-12, -46, -11, -16, 1, cape);

  // the far (shield) arm, a tone down
  px.part();
  px.limb([SF, T.far.e, T.far.h], [7, 6.6, 5.8], STEEL, 1, { bias: -1 });

  // legs: far a tone down
  drawLeg(px, HIPF, KNEEF, ANKF, 2, -1, [13, -12, 0.9]);
  drawLeg(px, HIPN, KNEEN, ANKN, 3, 0, [-12, -10, 1]);

  // the breastplate: a barrel with the chest's swell welded on, a keel, the plackart's edge, the gorget
  px.part(); const chest = px._pid;
  px.poly([[-17, -115], [18, -115], [22, -99], [18, -77], [-15, -77], [-20, -99]], STEEL, 4, { round: 0.92, ny: -0.12 });
  px.ellipse(2, -100, 19, 13, STEEL, 4.01, { weld: 6 });
  seam(px, 8, -111, 7, -80, chest, [-1, 0]);
  { let p = null; for (const q of [[-18, -91], [-8, -86], [5, -84.5], [13, -86], [20, -91]]) { if (p) seam(px, p[0], p[1], q[0], q[1], chest); p = q; } }
  rivet(px, -15, -103, chest); rivet(px, 18, -103, chest); rivet(px, -12, -82, chest); rivet(px, 15, -82, chest);
  px.part(); px.poly([[-10, -117], [14, -117], [13, -113], [-9, -113]], GOLD, 4.3, { round: 0.7 });   // gold at the collar
  px.part(); px.ellipse(3, -117, 13, 4.6, STEEL, 4.5);

  // the old king's colours: a blue sash from the far shoulder to the near hip, gold-edged, knotted, two tails
  {
    const A = [15, -113], Bq = [-15, -79], L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), u = [(Bq[0] - A[0]) / L, (Bq[1] - A[1]) / L], n = [-u[1] * 3.6, u[0] * 3.6];
    px.part(); const sash = px._pid;
    px.poly([[A[0] + n[0], A[1] + n[1]], [Bq[0] + n[0], Bq[1] + n[1]], [Bq[0] - n[0], Bq[1] - n[1]], [A[0] - n[0], A[1] - n[1]]], KING, 4.4, { round: 0.5, cast: 1 });
    px.line(A[0] + n[0], A[1] + n[1], Bq[0] + n[0], Bq[1] + n[1], GOLD, 4.42, { fix: 3 });
    px.line(A[0] - n[0], A[1] - n[1], Bq[0] - n[0], Bq[1] - n[1], GOLD, 4.42, { fix: 3 });
    for (const t of [0.3, 0.62]) { const c = [A[0] + (Bq[0] - A[0]) * t, A[1] + (Bq[1] - A[1]) * t]; px.toneLine(c[0] + n[0] * 0.7, c[1] + n[1] * 0.7, c[0] - n[0] * 0.7 + u[0] * 2, c[1] - n[1] * 0.7 + u[1] * 2, -1, sash); }
  }

  // the surcoat's skirt: red, split at the front, folds, a gold line above the hem; the belt and buckle
  px.part(); const skirt = px._pid;
  px.poly([[-16, -78], [18, -78], [23, -53], [15, -49], [6, -52], [3, -47], [0, -52], [-10, -49], [-21, -53]], RED, 4.2, { round: 0.9, cast: 2 });
  for (const [ax, ay, bx, by] of [[-8, -73, -11, -50], [3, -73, 3, -49], [11, -73, 15, -50], [18, -70, 21, -54]]) px.toneLine(ax, ay, bx, by, -1, skirt);
  px.toneLine(-3, -72, -5, -52, 1, skirt); px.toneLine(7, -70, 9, -53, 1, skirt);
  for (const [ax, ay, bx, by] of [[-20, -56, -10, -52], [-10, -52, 0, -55], [6, -55, 15, -52], [15, -52, 22, -56]]) px.line(ax, ay, bx, by, GOLD, 4.22, { fix: 3 });
  shade(px, -22, -52, 24, -46, -1, (k) => px.m[k] === STEEL && px.z[k] < 4);   // the hem's shade on the thighs
  px.part();
  px.poly([[-16, -80], [18, -80], [18.4, -74], [-16.4, -74]], LEATHER, 4.25, { round: 0.9, cast: 1 });
  px.part();
  px.rect(5, -81, 7, 8, GOLD, 4.3, { fix: 3 }); px.rect(7, -79, 3, 4, LEATHER, 4.31, { fix: 0 }); px.rect(5, -81, 7, 1, GOLD, 4.32, { fix: 4 });
  // the sash's knot and tails at the near hip (over the skirt), gold fringe
  px.part(); const tails = px._pid;
  px.poly([[-19, -78], [-14, -78], [-12, -58], [-18, -56]], KING, 4.5, { round: 0.6, cast: 1 });
  px.poly([[-14, -78], [-10, -78], [-6, -63], [-11, -60]], KING, 4.45, { round: 0.6, cast: 1 });
  px.toneLine(-16, -74, -15, -60, -1, tails);
  px.line(-18, -57, -12, -59, GOLD, 4.52, { fix: 3 }); px.line(-11, -61, -6, -64, GOLD, 4.47, { fix: 3 });
  px.part(); px.ellipse(-15, -79, 4.6, 4, KING, 4.6, { cast: 1 });

  drawHead(px, T.face);

  // the shield on the far arm
  drawShield(px, T.shield);

  // the sword, then the near arm over it: vambrace, elbow cop, the gauntlet's fist on the hilt
  const B = drawSword(px, T.sword);
  const { e, h } = T.near, az = 8;
  px.part(); const arm = px._pid;
  px.limb([SN, e, h], [7.6, 7.2, 6.2], STEEL, az);
  { const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; const c = [h[0] - ux * 8, h[1] - uy * 8]; seam(px, c[0] + uy * 6.5, c[1] - ux * 6.5, c[0] - uy * 6.5, c[1] + ux * 6.5, arm, [ux, uy]); }
  px.part(); const cop = px._pid;
  px.ellipse(e[0], e[1], 6.9, 6.9, STEEL, az + 0.02, { vb: 0.25, cast: 1 });
  rivet(px, Math.round(e[0]), Math.round(e[1]), cop);
  // the fist: dark gauntlet, long axis along the hilt, knuckle lines
  const fa = Math.atan2(T.sword.d[1], T.sword.d[0]), fz = Math.max(az, T.sword.z) + 0.3;
  px.part(); const fist = px._pid;
  if (T.sword.fist === "pommel") {
    px.ellipse(h[0], h[1], 6.8, 5.2, MAIL, fz, { cast: 2 });
    for (const x of [-2.5, 0.5, 3.5]) px.toneLine(h[0] + x, h[1] - 1, h[0] + x, h[1] + 4.5, -1, fist);
    px.toneLine(h[0] - 4, h[1] - 2, h[0] + 4, h[1] - 2, 1, fist);
  } else {
    px.ellipse(h[0], h[1], 6.8, 5.6, MAIL, fz, { rot: fa, cast: 2 });
    const nx = -T.sword.d[1], ny = T.sword.d[0];
    for (const t of [-3, 0, 3]) px.toneLine(h[0] + T.sword.d[0] * t - nx * 1, h[1] + T.sword.d[1] * t - ny * 1, h[0] + T.sword.d[0] * t + nx * 5, h[1] + T.sword.d[1] * t + ny * 5, -1, fist);
  }
  // pauldrons: near big and lit, far smaller; a gold lip under each
  drawPauldron(px, SN[0] - 1, SN[1] - 2, 12.6, 10.6, 8.1);
  drawPauldron(px, SF[0] + 1, SF[1] - 2, 10, 9, 8.1, 0);
  return { B };
};

// a take, sculpted and lit: { data, w, h, ox, oy } (no DOM: scripts can use it)
export const sculpt = (id) => { const px = newPix(BOX); draw(px, id); return finish(px); };
// the same as a canvas (browser)
export const canvas = (id) => canvasOf(sculpt(id));
