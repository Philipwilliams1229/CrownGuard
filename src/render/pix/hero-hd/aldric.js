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
// ROUND 2 (owner, 2026-11-29): ONE pose, the Oath's planted sword with the shield held forward. The shield arm must
// read as an arm: the upper arm comes down from the far pauldron, the ELBOW shows past the shield's rim, the forearm
// lies behind the shield in its straps. No mail anywhere. The takes differ in helmet and face build only.
const POSE = {
  near: { e: [-28, -92], h: [-1, -89] }, sword: { p0: [-1, -85], d: [0, 1], z: 8.5, fist: "pommel" },
  shield: { c: [16, -80], tilt: -0.05, kx: 0.92, z: 8.3 }, far: { e: [35, -91], h: [12, -84], cop: true },
};
// ROUND 3 (owner, 2026-11-29): "drop the face altogether and go for a closed helmet", after their reference (a Gothic
// close helmet: art/briefs/ref/aldric-helm-ref-*.png). Same pose; the takes differ in the helm's dress only.
// ROUND 4 (owner, 2026-11-29): "B for sure" (plume and gold). Two polishes of it: the visor turned to a true
// three-quarter (the keel down its front, the point at the TOP of the keel, just past the far outline) and the neck
// plates flared and overlapping. b1 a modest point, b2 a stronger beak.
// APPROVED (owner, 2026-11-29): "B1." Sir Aldric's portrait figure is take b1; the other heroes match it.
export const APPROVED = "b1";
const B_HEAD = { close: true, plume: true, gold: true };
export const TAKES = [
  { id: "b1", name: "B1: modest point", note: "The visor's keel runs down its front, a little right of centre; its point only just breaks the far outline.", ...POSE, head: { ...B_HEAD, beak: [22, 0.8], knee: [16.5, 5] } },
  { id: "b2", name: "B2: stronger beak", note: "The same helm with the point drawn further out and the keel raked back to the chin.", ...POSE, head: { ...B_HEAD, beak: [25.6, 2.6], knee: [17.5, 7.5] } },
];
// round 3's takes (the first close helms), kept for the record
export const OLD3_TAKES = [
  { id: "plain", name: "Plain steel", note: "The reference, faithfully: a combed skull, a beaked visor with a dark sight and breaths, bevor and gorget lames. No plume, no gold.", ...POSE, head: { close: true } },
  { id: "plumed", name: "Plume and gold", note: "The same helm with his red plume rising from the back of the comb, gold on the visor's edges, a gold pivot.", ...POSE, head: { close: true, plume: true, gold: true } },
  { id: "crowned", name: "The king's knight", note: "A gold circlet with small points round the brow and the king's blue stone, a taller comb, the plume: the boldest read.", ...POSE, head: { close: true, plume: true, gold: true, crown: true, crest: 3 } },
];
// round 2's takes (open helms, three faces), kept for the record
export const OLD2_TAKES = [
  { id: "bascinet", name: "Round helm", note: "Closest to the board figure: a round skull, hinged cheek plates, the gold band with a blue stone. A square, earnest face.", ...POSE, head: { helm: 1, face: 1 } },
  { id: "barbute", name: "Barbute", note: "A taller one-piece helm whose sides come down to the jaw, gold round the face opening. A leaner, older face, set.", ...POSE, head: { helm: 2, face: 2 } },
  { id: "crested", name: "Crested helm", note: "A comb over the crown, a short peak over the brow, an ear disc and chin strap. A younger face with some warmth.", ...POSE, head: { helm: 3, face: 3 } },
];
// round 1's takes (three poses, the mail coif), kept for the record: draw(px, OLD_TAKES[n]) still works
export const OLD_TAKES = [
  {
    id: "old-a", name: "The Oath", note: "Sword planted point-down before him, his hand on the pommel; shield at his side. Calm, earnest: the knight at the king's door.",
    near: { e: [-28, -92], h: [-1, -89] }, sword: { p0: [-1, -85], d: [0, 1], z: 7, fist: "pommel" },
    shield: { c: [32, -83], tilt: 0.07, kx: 0.8, z: 6 }, far: { e: [27, -92], h: [31, -80] }, face: "earnest",
  },
  {
    id: "old-b", name: "Sword on the Shoulder", note: "The blade resting on his shoulder, shield lowered at his side, the hint of a smile: the warm one, off duty for a breath.",
    near: { e: [-32, -86], h: [-17, -93] }, sword: { p0: [-12.8, -83.9], d: [-0.42, -0.907], z: 8.5, fist: "grip" },
    shield: { c: [32, -83], tilt: 0.07, kx: 0.8, z: 6 }, far: { e: [27, -92], h: [31, -80] }, face: "smile",
  },
  {
    id: "old-c", name: "Shield Forward", note: "The crown on his shield brought before him, the sword upright at his side, brows set: the king's knight on guard.",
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

const drawHeadOld = (px, face) => {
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


// ---- round 2: the head without mail ----------------------------------------------------------------
// THE FACE IS A FLAT-PLANED MASK, NOT A BALL. Round 1 lit the skull and jaw as two welded balls and the lower
// one came out as a raised, shiny muzzle (owner: "like Thomas the train engine"). Now the face is ONE polygon
// with corners (temple, cheekbone, jaw corner, chin) and a low curve, so it has only a lit near side and a
// shaded far side; every other plane is laid by hand: the lit cheekbone, the flat lower cheek a tone down, the
// far side plane, the shadow under the jaw. The mouth is a short line SET INTO that flat, with no lit lip.
const FACE_POLY = {
  1: [[-7, -9], [15, -9], [17, -2], [17.5, 4], [15.5, 12], [12.5, 18.5], [8, 20.2], [2.5, 19], [-5, 13], [-8, 5], [-8, -2]],     // square jaw
  2: [[-6.5, -9], [15, -9], [17, -2], [17, 4], [14.5, 12], [12, 19.5], [8, 21.2], [3.5, 20], [-4, 12.5], [-7.5, 5], [-7.5, -2]],  // leaner, longer
  3: [[-7, -9], [15, -9], [17, -2], [17.5, 4], [16, 12], [13, 18], [8, 19.8], [2, 18.6], [-5.5, 13.5], [-8.5, 5], [-8, -2]],     // younger, a touch fuller
};
const PLANES = [
  [20, 3, "ss"], [20, 4, "ss"], [20, 5, "ss"], [19, 7, "sss"], [19, 8, "sss"], [18, 9, "sss"], [18, 10, "sss"], [17, 11, "sss"], [17, 12, "sss"], [16, 13, "sss"], [15, 14, "sss"],   // the far side plane
  [7, 21, "ssss"],                                                                                  // under the chin
];
const FACES2 = {
  1: [[5, -1, "bbbb"], [2, 0, "bbbBBBBB"], [15, -1, "bbb"], [14, 0, "BBBBb"], [8, 13, "slllll"], [14, 13, "s"], [10, 15, "sss"]],
  2: [[2, 0, "bbbbbb"], [3, 1, "BBBBBB"], [15, 0, "bbbb"], [14, 1, "BBBBB"], [9, 13, "lllll"], [8, 14, "s"], [14, 14, "s"], [10, 15, "sss"],
    [-2, 8, "sssss"], [-3, 9, "sssssss"], [18, 8, "s"]],                                             // hollower cheeks: the shade starts higher
  3: [[5, -1, "bbbb"], [2, 0, "bbbBBBBB"], [15, -1, "bbb"], [14, 0, "BBBBb"], [8, 12, "s"], [9, 13, "lllll"], [14, 12, "s"], [10, 15, "sss"]],
};

const plume = (px, x, y) => {
  px.part(); const pl = px._pid;
  px.capsule(x, y, 4.5, x - 7, y - 11, 6.6, RED, 4.85, { limb: false });
  px.capsule(x - 7, y - 11, 6.6, x - 18, y - 9, 5.6, RED, 4.85, { limb: false });
  px.capsule(x - 18, y - 9, 5.6, x - 26, y, 3.2, RED, 4.85, { limb: false });
  px.capsule(x - 26, y, 3.2, x - 29, y + 8, 1.2, RED, 4.85, { limb: false });
  for (const [ax, ay, bx, by] of [[-4, -12, -9, -6], [-11, -14, -15, -6], [-17, -13, -21, -5], [-23, -7, -25, 1]]) px.toneLine(x + ax, y + ay, x + bx, y + by, -1, pl);
  px.toneLine(x - 5, y - 15, x - 14, y - 14, 1, pl);
  // its seat: a gold tube riveted to the crown, a collar round the quills
  px.part(); px.capsule(x + 0.5, y + 2, 2.6, x - 1, y - 3, 3, GOLD, 5.5, { limb: false });
};
// the gold brow band: capsules through pts (relative to the head), rivets, an optional boss with the king's blue stone
const browBand = (px, pts, r, z, boss) => {
  const [hx, hy] = H; px.part(); const band = px._pid;
  for (let i = 0; i + 1 < pts.length; i++) px.capsule(hx + pts[i][0], hy + pts[i][1], i ? r : r * 0.75, hx + pts[i + 1][0], hy + pts[i + 1][1], i + 2 < pts.length ? r : r * 0.75, GOLD, z, { limb: false, cast: 2 });
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; for (const t of [0.3, 0.75]) rivet(px, Math.round(hx + a[0] + (b[0] - a[0]) * t), Math.round(hy + a[1] + (b[1] - a[1]) * t), band); }
  if (boss) { px.part(); px.ellipse(hx + boss[0], hy + boss[1], 3.3, 3.1, GOLD, z + 0.02); px.rect(hx + boss[0] - 1, hy + boss[1] - 1, 2, 2, JEWEL, z + 0.03, { cast: 0 }); }
};
const goldEdge = (px, pts, z) => { const [hx, hy] = H; for (let i = 0; i + 1 < pts.length; i++) px.line(hx + pts[i][0], hy + pts[i][1], hx + pts[i + 1][0], hy + pts[i + 1][1], GOLD, z, { fix: 3 }); };

const drawHead = (px, hd) => {
  const [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]);
  // the face first (its hand-laid tones must fall on skin only), then everything round it
  px.part();
  px.poly(R(FACE_POLY[hd.face]), SKIN, 5.2, { round: 0.5, ny: -0.08 });
  // below the cheekbone line the face is ONE flat plane facing us (the mid tone, edge to edge): no lit patch low on
  // the face, so nothing there can read as a raised muzzle. The far side plane (PLANES) then drops a tone from it.
  { const fid = px._pid; for (let y = hy + 8; y <= hy + 22; y++) for (let x = hx - 9; x <= hx + 18; x++) { const k = (y + px.oy) * px.w + x + px.ox; if (px.pid[k] === fid && px.m[k] === SKIN) { px.nx[k] = 0.15; px.ny[k] = 0; px.nz[k] = 0.99; } } }
  feat(px, hx - 4, hy - 2, [...PLANES, ...EYES, ...NOSE, ...FACES2[hd.face]], FACE_LEG, 5.22);
  // the neck in the jaw's shade, and a standing steel collar on the gorget, gold at its lip
  px.part(); px.capsule(hx + 4, hy + 11, 6.6, hx + 3.5, hy + 16, 6.6, SKIN, 4.7, { bias: -1, limb: false });
  px.part(); const col = px._pid;
  px.poly(R([[-10, 17.5], [15, 17.5], [17, 25.5], [-12, 25.5]]), STEEL, 4.8, { round: 0.9 });
  px.line(hx - 10, hy + 17.5, hx + 15, hy + 17.5, GOLD, 4.82, { fix: 3 });
  rivet(px, hx - 6, hy + 21, col); rivet(px, hx + 11, hy + 21, col);

  if (hd.helm === 1) {
    // a round skull, a plate line over the dome, a comb; hinged cheek plates; the band with the king's stone
    plume(px, hx + 2, hy - 22);
    px.part(); const helm = px._pid;
    px.ellipse(hx, hy - 7, 20, 16.5, STEEL, 5.0, { vb: 0.04 });
    seam(px, hx + 1, hy - 23, hx + 8, hy - 10, helm, [-1, 0]);
    arcSeam(px, hx, hy - 6, 19.4, 10.5, Math.PI + 0.3, 2 * Math.PI - 0.3, helm);
    px.part(); const ck = px._pid;
    px.poly(R([[-19.5, -5], [-9, -5], [-7.5, 5], [-8.5, 12], [-12.5, 16], [-18, 11], [-20, 3]]), STEEL, 5.35, { round: 0.7, cast: 1 });
    seam(px, hx - 19, hy - 2, hx - 9, hy - 2, ck); rivet(px, hx - 16, hy - 4, ck); rivet(px, hx - 12, hy - 4, ck); rivet(px, hx - 13, hy + 11, ck);
    goldEdge(px, [[-9, -4], [-7.5, 5], [-8.5, 12]], 5.36);
    px.part(); px.poly(R([[17.5, -5], [21, -5], [21, 5], [19.5, 9], [17.5, 7]]), STEEL, 5.35, { bias: -1 });
    browBand(px, [[-18.4, -9.5], [-10, -8], [2, -7.2], [12, -8], [18.6, -9.7]], 2.3, 5.4, [8, -7.4]);
  } else if (hd.helm === 2) {
    // a barbute: tall, one piece, the sides down to the jaw and flared at the foot; gold round the opening
    plume(px, hx - 2, hy - 26);
    px.part(); const helm = px._pid;
    px.ellipse(hx, hy - 9, 19.5, 19, STEEL, 5.0, { vb: 0.04 });
    seam(px, hx + 1, hy - 28, hx + 7, hy - 10, helm, [-1, 0]);
    px.part(); const sd = px._pid;
    px.poly(R([[-19.5, -9], [-8, -7], [-7, 3], [-8.5, 13], [-11, 18], [-21.5, 19.5], [-20.5, 5]]), STEEL, 5.35, { round: 0.75, cast: 1 });
    seam(px, hx - 20, hy + 14, hx - 10, hy + 14, sd); for (const x of [-18, -14]) rivet(px, hx + x, hy + 16, sd);
    px.part(); px.poly(R([[17.5, -7], [20.5, -9], [21.5, 6], [22.5, 18.5], [16.5, 17.5], [18, 8]]), STEEL, 5.35, { bias: -1 });
    goldEdge(px, [[-8, -6], [-7, 3], [-8.5, 13]], 5.36); goldEdge(px, [[17.5, -6], [18, 8], [17, 14]], 5.36);
    browBand(px, [[-19, -10], [-10, -8.6], [2, -8], [12, -8.6], [19.6, -10]], 2, 5.4, null);
  } else {
    // a crested helm: a comb over the crown, the band, a short peak over the brow, an ear disc and chin strap
    plume(px, hx, hy - 25);
    px.part(); const helm = px._pid;
    px.ellipse(hx, hy - 8, 20.5, 18, STEEL, 5.0, { vb: 0.04 });
    arcSeam(px, hx, hy - 8, 19.6, 11, Math.PI + 0.3, 2 * Math.PI - 0.3, helm);
    px.part(); const cr = px._pid;
    { const c = R([[-13, -20], [-2, -25], [8, -21], [11, -14.5]]); for (let i = 0; i + 1 < c.length; i++) px.capsule(...c[i], 2.2, ...c[i + 1], 2.2, STEEL, 5.05, { limb: false, bias: 1, edge: true }); for (const q of c) rivet(px, Math.round(q[0]), Math.round(q[1]), cr); }
    px.part(); px.ellipse(hx - 15.5, hy + 1, 6.6, 8.4, STEEL, 5.3, { cast: 1 });   // the tail over the nape
    px.part(); px.poly(R([[17.5, -5], [21, -5], [20.5, 4], [18, 7]]), STEEL, 5.35, { bias: -1 });
    browBand(px, [[-18.8, -11.5], [-8, -12.6], [4, -12.9], [14, -12.6], [19.2, -11.6]], 2, 5.4, [7, -12.8]);
    px.part(); px.poly(R([[-9, -9.6], [19, -9.6], [22, -6], [-8, -5.4]]), STEEL, 5.45, { n: [-0.1, -0.2, 0.97], cast: 2 });   // the peak
    px.line(hx - 8, hy - 5, hx + 22, hy - 6, STEEL, 5.46, { fix: 0 });
    px.part(); px.capsule(hx - 8, hy + 10, 1.1, hx + 2, hy + 19, 1.1, LEATHER, 5.25, { limb: false });                              // chin strap
    px.dot(hx - 4, hy + 14, GOLD, 5.27, { fix: 4 });
    px.part(); const ro = px._pid; px.ellipse(hx - 10.5, hy + 6, 5.2, 5.2, STEEL, 5.5, { vb: 0.2, edge: true });
    px.rect(hx - 11.5, hy + 5, 2, 2, GOLD, 5.52, { fix: 3 }); arcSeam(px, hx - 10.5, hy + 6, 3.6, 3.6, 0.3, Math.PI * 2 - 0.3, ro, [0, 1], false);
  }
};

// ---- round 3: the close helm (visor down, no face) ---------------------------------------------------
// Built of FLAT PLANES with fixed normals, so each has one tone and the planes meet in hard edges, as polished plate
// does: the visor is two planes meeting at a keel (near plane lit, far plane two tones down), the comb is a ridge with
// a lit near face and a shaded far face. The sight is a flat near-black band at least 3 px tall under an overhanging
// brow plate; the breaths are 1 x 2 dark pixels in staggered rows. Three-quarter: the keel stands at KX, right of middle.
const DARK = flat("#17111c");
const drawCloseHelm = (px, hd) => {
  const [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]), KX = 9, up = hd.crest || 0;
  const TIP = [24.5, 7];                                   // the beak's point, pushed toward us and to our right
  const hi = (a, b, z, t = 4) => px.line(hx + a[0], hy + a[1], hx + b[0], hy + b[1], STEEL, z, { fix: t });
  // gorget: two flaring lames on the breastplate (a tone down, a lit lip each), rivets along the lower edge
  const lame = (pts, z) => { px.part(); const id = px._pid; px.poly(R(pts), STEEL, z, { round: 0.85, bias: -1, cast: 2 }); hi(pts[0], pts[1], z + 0.01); hi(pts[1], pts[2], z + 0.01, 3); const b = pts.slice(3); for (let i = 0; i + 1 < b.length; i++) { const A = b[i], B = b[i + 1]; for (const t of [0.25, 0.75]) rivet(px, Math.round(hx + A[0] + (B[0] - A[0]) * t), Math.round(hy + A[1] + (B[1] - A[1]) * t - 2), id); } return pts; };
  const l2 = lame([[-19, 21.5], [KX, 26], [22, 21.5], [25, 26.5], [KX, 31], [-22, 26.5]], 4.85);
  lame([[-17, 17], [KX, 21], [20, 17], [22, 22], [KX, 26.5], [-19, 22]], 4.95);
  if (hd.gold) goldEdge(px, [l2[5], l2[4], l2[3]], 4.87);
  // the bevor under the visor, in its shade: near plane mid, far plane dark
  px.part();
  px.poly(R([[-15, 10], [KX, 15], [KX, 23], [-13, 19]]), STEEL, 5.1, { n: [-0.2, 0.3, 0.93], cast: 2 });
  px.poly(R([[KX, 15], [18.5, 12], [17.5, 19.5], [KX, 23]]), STEEL, 5.1, { n: [0.7, 0.2, 0.69], cast: 2 });
  // the plume behind the skull, from the back of the comb
  if (hd.plume) plume(px, hx - 7, hy - 24 - up * 0.6);
  // the skull: a tall polished dome, a plate line over it
  px.part(); const sk = px._pid;
  px.ellipse(hx, hy - 9, 20, 19, STEEL, 5.0, { vb: 0.02 });
  arcSeam(px, hx - 1, hy - 7, 19, 12, Math.PI + 0.35, 2 * Math.PI - 0.5, sk);
  // the comb: a ridge from the back of the crown over a pointed apex and down the brow to the keel.
  // Three pixels wide: a lit near face (tone 4), a shaded far face (tone 1, two pixels), so it reads on the bright dome.
  px.part();
  const cb = R([[-4, -26.5 - up * 0.8], [2, -30 - up], [6, -25.5 - up * 0.5], [KX - 0.5, -18], [KX, -12]]);
  for (let i = 0; i + 1 < cb.length; i++) px.capsule(...cb[i], 2, ...cb[i + 1], 2, STEEL, 5.12, { limb: false, cast: 2, fix: 1 });
  for (let i = 0; i + 1 < cb.length; i++) { px.line(cb[i][0] - 1, cb[i][1] - 1, cb[i + 1][0] - 1, cb[i + 1][1] - 1, STEEL, 5.14, { fix: 4 }); px.line(cb[i][0] - 2, cb[i][1] - 1, cb[i + 1][0] - 2, cb[i + 1][1] - 1, STEEL, 5.14, { fix: 4 }); }
  // the sight: a deep dark band; the brow plate overhangs it, drawn down to a point at the keel
  px.part(); px.poly(R([[-18, -6], [KX, -4], [20.5, -6], [20.8, -1], [KX, 1.5], [-18, -1]]), DARK, 5.25, { unlit: true });
  px.part(); const bw = px._pid;
  px.poly(R([[-19.5, -11], [KX, -13.5], [KX, -3.5], [-19, -5.5]]), STEEL, 5.3, { n: [-0.3, -0.2, 0.93], cast: 2 });
  px.poly(R([[KX, -13.5], [20.5, -11], [20.8, -5.5], [KX, -3.5]]), STEEL, 5.3, { n: [0.6, -0.25, 0.76], cast: 2 });
  hi([-19.5, -11], [KX, -13.5], 5.32); hi([-19, -6], [KX, -4], 5.32, 1); hi([KX, -4], [20, -6], 5.32, 0);
  rivet(px, hx + KX - 5, hy - 8, bw); rivet(px, hx + KX + 4, hy - 8, bw); rivet(px, hx - 14, hy - 8, bw);
  // the visor: FOUR facets round the beak's point (near upper lit, near lower mid, far upper mid, far lower dark)
  px.part(); const vz = px._pid;
  px.poly(R([[-18, -1], [KX, 1.5], TIP, [-17.5, 5]]), STEEL, 5.35, { n: [-0.3, -0.1, 0.95], cast: 2 });
  px.poly(R([[-17.5, 5], TIP, [KX + 1, 17.5], [-15.5, 12.5]]), STEEL, 5.35, { n: [-0.3, 0.35, 0.89], cast: 2 });
  px.poly(R([[KX, 1.5], [20.8, -1], TIP]), STEEL, 5.35, { n: [0.5, -0.3, 0.81], cast: 2 });
  px.poly(R([TIP, [19, 13.5], [KX + 1, 17.5]]), STEEL, 5.36, { n: [0.7, 0.2, 0.69], cast: 2 });
  hi([-18, -1], [KX, 1.5], 5.37); hi([-17.5, 5], TIP, 5.37); hi([KX, 1.5], TIP, 5.37, 3);
  // breaths: two staggered rows under the crease on the near side, a foreshortened set on the far side
  for (const [x, y] of [[-12, 7], [-7, 7.4], [-2, 7.8], [3, 8.2], [8, 8.6], [13, 9], [-9.5, 10.8], [-4.5, 11.6], [0.5, 12.4], [5.5, 13.2]]) px.rect(hx + x, Math.round(hy + y), 1, 2, DARK, 5.38, { unlit: true });
  for (const [x, y] of [[14, 12.4], [17, 10.6]]) px.rect(hx + x, Math.round(hy + y), 1, 2, DARK, 5.38, { unlit: true });
  for (const [x, y] of [[-15, 2], [-6, 2.8], [3, 3.6]]) rivet(px, hx + x, Math.round(hy + y), vz);
  if (hd.gold) { goldEdge(px, [[-15.5, 12.5], [KX + 1, 17.5], [19, 13.5]], 5.39); goldEdge(px, [[-18, -1], [KX, 1.5], [20.8, -1]], 5.39); }
  // the pivot boss at the near temple, a smaller stud under it
  px.part(); px.ellipse(hx - 17, hy - 3, 3.6, 3.6, hd.gold ? GOLD : STEEL, 5.5, { vb: 0.25, edge: true, cast: 2 });
  px.part(); px.ellipse(hx - 17.4, hy + 3.4, 1.9, 1.9, STEEL, 5.5, { vb: 0.25, edge: true });
  // the king's knight: a gold circlet round the brow with small points, the blue stone over the keel
  if (hd.crown) {
    browBand(px, [[-19.6, -12.2], [-8, -14.6], [KX, -15.6], [16, -14.4], [20.6, -12.4]], 2.1, 5.45, [KX, -15.4]);
    px.part();
    for (const [x, y] of [[-15, -15.5], [-7, -17.4], [1, -18.3], [15, -17]]) { px.poly(R([[x - 2, y], [x, y - 4.5], [x + 2, y]]), GOLD, 5.44, { round: 0.5 }); px.dot(hx + x, hy + y - 5, GOLD, 5.46, { fix: 4 }); }
  }
};

// ---- round 4: the close helm, polished (take B) ---------------------------------------------------------
// hd.beak = the visor's point, relative to the head: the TOP of the keel. The keel runs from it down to the chin, so
// the visor is two planes: the near one broad and lit, the far one a narrow shaded strip. No crease across the visor
// (round 3's mid-height crease out to a far point is what read as a duck's bill).
const drawCloseHelm4 = (px, hd) => {
  const [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]), KX = 9, TIP = hd.beak, KNEE = hd.knee, CHIN = [13.5, 17.5], FAR = [20.6, -1.5];
  const hi = (a, b, z, t = 4) => px.line(hx + a[0], hy + a[1], hx + b[0], hy + b[1], STEEL, z, { fix: t });
  // the bevor under the visor, in its shade
  px.part();
  px.poly(R([[-15, 10], [13, 15], [13, 24], [-13, 20]]), STEEL, 5.1, { n: [-0.2, 0.3, 0.93], cast: 2 });
  px.poly(R([[13, 15], [19, 12], [18, 20.5], [13, 24]]), STEEL, 5.1, { n: [0.7, 0.2, 0.69], cast: 2 });
  if (hd.plume) plume(px, hx - 7, hy - 24);
  px.part(); const sk = px._pid;
  px.ellipse(hx, hy - 9, 20, 19, STEEL, 5.0, { vb: 0.02 });
  arcSeam(px, hx - 1, hy - 7, 19, 12, Math.PI + 0.35, 2 * Math.PI - 0.5, sk);
  px.part();
  const cb = R([[-4, -26.5], [2, -30], [6, -25.5], [KX - 0.5, -18], [KX, -12]]);
  for (let i = 0; i + 1 < cb.length; i++) px.capsule(...cb[i], 2, ...cb[i + 1], 2, STEEL, 5.12, { limb: false, cast: 2, fix: 1 });
  for (let i = 0; i + 1 < cb.length; i++) { px.line(cb[i][0] - 1, cb[i][1] - 1, cb[i + 1][0] - 1, cb[i + 1][1] - 1, STEEL, 5.14, { fix: 4 }); px.line(cb[i][0] - 2, cb[i][1] - 1, cb[i + 1][0] - 2, cb[i + 1][1] - 1, STEEL, 5.14, { fix: 4 }); }
  // the sight and the brow plate over it
  px.part(); px.poly(R([[-18, -6], [KX, -4], [20.5, -6], [20.8, 1], [KX, 3], [-18, 0]]), DARK, 5.25, { unlit: true });
  px.part(); const bw = px._pid;
  px.poly(R([[-19.5, -11], [KX, -13.5], [KX, -3.5], [-19, -5.5]]), STEEL, 5.3, { n: [-0.3, -0.2, 0.93], cast: 2 });
  px.poly(R([[KX, -13.5], [20.5, -11], [20.8, -5.5], [KX, -3.5]]), STEEL, 5.3, { n: [0.6, -0.25, 0.76], cast: 2 });
  hi([-19.5, -11], [KX, -13.5], 5.32); hi([-19, -6], [KX, -4], 5.32, 1); hi([KX, -4], [20, -6], 5.32, 0);
  rivet(px, hx + KX - 5, hy - 8, bw); rivet(px, hx + KX + 4, hy - 8, bw); rivet(px, hx - 14, hy - 8, bw);
  // the visor: near plane | keel | far plane; its upper edge runs out to the point
  px.part(); const vz = px._pid;
  // (the keel: out to the point at the top, then nearly straight down the front from KNEE to the chin)
  px.poly(R([[-18, -1], TIP, KNEE, CHIN, [-15.5, 12.5]]), STEEL, 5.35, { n: [-0.3, -0.1, 0.95], cast: 2 });
  px.poly(R([TIP, [20.6, KNEE[1] + 1], [19.4, 13.5], CHIN, KNEE]), STEEL, 5.36, { n: [0.72, 0.15, 0.68], cast: 2 });
  px.poly(R([FAR, TIP, [20.6, KNEE[1] + 1]]), STEEL, 5.36, { n: [0.55, -0.3, 0.78], cast: 2 });
  hi([-18, -1], TIP, 5.37); hi([TIP[0] - 2, TIP[1] + 1], [KNEE[0] - 1, KNEE[1]], 5.37); hi([KNEE[0] - 1, KNEE[1]], [CHIN[0] - 1, CHIN[1] - 1], 5.37);   // the lit lip under the sight; the keel
  const kx = (y) => (y < KNEE[1] ? KNEE[0] : KNEE[0] + ((CHIN[0] - KNEE[0]) * (y - KNEE[1])) / (CHIN[1] - KNEE[1]));   // the keel's x at height y
  // breaths: three short slanted rows on the near plane, toward the keel; two on the far strip
  for (const [dx, y] of [[-16, 5.4], [-12, 5.8], [-8, 6.2], [-4, 6.6], [-17, 9], [-13, 9.4], [-9, 9.8], [-5, 10.2], [-13, 12.6], [-9, 13], [-5, 13.4]]) px.rect(Math.round(hx + kx(y) + dx), Math.round(hy + y), 1, 2, DARK, 5.38, { unlit: true });
  for (const [dx, y] of [[2.4, 7.5], [2, 11.5]]) px.rect(Math.round(hx + kx(y) + dx), Math.round(hy + y), 1, 2, DARK, 5.38, { unlit: true });
  for (const [x, y] of [[-15, 3], [-14.5, 8], [-8, 2.6], [0, 3]]) rivet(px, hx + x, Math.round(hy + y), vz);
  if (hd.gold) { goldEdge(px, [[-15.5, 12.5], CHIN, [19.4, 13.5]], 5.39); goldEdge(px, [[-18, -1], TIP, FAR], 5.39); }
  px.part(); px.ellipse(hx - 17, hy - 3, 3.6, 3.6, hd.gold ? GOLD : STEEL, 5.5, { vb: 0.25, edge: true, cast: 2 });
  px.part(); px.ellipse(hx - 17.4, hy + 3.4, 1.9, 1.9, STEEL, 5.5, { vb: 0.25, edge: true });
};
// the gorget, drawn AFTER the pauldrons' depth: two flaring lames, V-fronted at the keel line, each a lit near plane and a
// shaded far plane, a bright lip on top, a dark underside that casts on the plate below, rivets along the lower edge.
// The lower lame spreads onto the breastplate in front of the pauldrons' inner edges.
const drawGorget = (px, hd) => {
  const [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]), KX = 9;
  const lame = (L, C, Rt, Lb, Cb, Rb, z) => {
    px.part(); const id = px._pid;
    px.poly(R([L, C, Cb, Lb]), STEEL, z, { n: [-0.3, -0.35, 0.89], cast: 2 });
    px.poly(R([C, Rt, Rb, Cb]), STEEL, z, { n: [0.6, -0.3, 0.74], cast: 2 });
    px.line(hx + L[0], hy + L[1], hx + C[0], hy + C[1], STEEL, z + 0.01, { fix: 4 }); px.line(hx + C[0], hy + C[1], hx + Rt[0], hy + Rt[1], STEEL, z + 0.01, { fix: 3 });
    px.line(hx + Lb[0], hy + Lb[1], hx + Cb[0], hy + Cb[1], STEEL, z + 0.01, { fix: 1 }); px.line(hx + Cb[0], hy + Cb[1], hx + Rb[0], hy + Rb[1], STEEL, z + 0.01, { fix: 0 });
    for (const [A, B] of [[Lb, Cb], [Cb, Rb]]) for (const t of [0.2, 0.5, 0.8]) rivet(px, Math.round(hx + A[0] + (B[0] - A[0]) * t), Math.round(hy + A[1] + (B[1] - A[1]) * t - 2.5), id);
  };
  lame([-16, 23.5], [12, 27.5], [19, 23.5], [-20, 28.5], [12, 33.5], [23, 28.5], 8.15);
  if (hd.gold) goldEdge(px, [[-20, 28.5], [12, 33.5], [23, 28.5]], 8.17);
  lame([-13.5, 19.5], [12, 23.5], [16.5, 19.5], [-16.5, 24], [12, 28], [19.5, 24], 8.2);
};

// ---- the figure ------------------------------------------------------------------------------------
export const draw = (px, take) => {
  const T = typeof take === "string" ? [...TAKES, ...OLD3_TAKES, ...OLD2_TAKES, ...OLD_TAKES].find((t) => t.id === take) : take;

  // the cape: down the back to the calves, showing between the legs and at either side
  px.part(); const cape = px._pid;
  px.poly([[-21, -114], [21, -114], [26, -72], [25, -22], [19, -15], [11, -20], [3, -14], [-7, -20], [-16, -14], [-25, -20], [-28, -62]], RED_D, 0.5, { round: 0.85, floor: 1 });
  for (const [ax, ay, bx, by] of [[-24, -70, -22, -18], [-2, -50, -1, -16], [22, -70, 21, -18], [8, -48, 9, -19]]) px.toneLine(ax, ay, bx, by, -1, cape);
  px.toneLine(-12, -46, -11, -16, 1, cape);

  // the far (shield) arm, a tone down
  px.part();
  px.limb([SF, T.far.e, T.far.h], [7, 6.6, 5.8], STEEL, 1, { bias: -1 });
  if (T.far.cop) { px.part(); const fc = px._pid; px.ellipse(T.far.e[0], T.far.e[1], 6.6, 6.6, STEEL, 1.02, { bias: -1, vb: 0.25, cast: 1 }); rivet(px, T.far.e[0], T.far.e[1], fc); }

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

  if (T.head && T.head.beak) { drawCloseHelm4(px, T.head); drawGorget(px, T.head); } else if (T.head && T.head.close) drawCloseHelm(px, T.head); else if (T.head) drawHead(px, T.head); else drawHeadOld(px, T.face);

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
