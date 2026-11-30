// ============ HERO-HD: Ysolde the Stormcaller, at 3x ============
// Brief: art/briefs/hero-hd/ysolde.md (with the shared art/briefs/hero-hd/README.md); kit rules in
// art/briefs/hero-portraits-kit.md; worked example aldric.js. Look A (the owner's pick): the indigo robe to the
// ground with silver trim, long white hair, the grey mantle, the staff whose silver claw holds a pale-blue crystal.
// No hat, no hood, no armour. Story touch: the college's book, bound in oxblood leather.
// She faces OUR LEFT (toward Aldric, slot 5 of the lineup): the board figure as it looks walking left, so the
// geometry is mirrored (near side = screen RIGHT, the staff in the near hand) but the light is NOT: one sun, upper
// left (kit.SUN). The face is lit from its front; its hand-laid side plane is on the near (right) edge.
// Feet at (0, 0), y down. Takes differ by POSE and expression only (TAKES below).
import { mat, flat } from "../pix.js";
import { newPix, finish, canvasOf, BOX, feat, faceMask, fist, HOLE, EYE_WHITE, EYE_GLINT } from "./kit.js";

// The board figure's materials (fig-storm.js), hex for hex; mat() memoises by hex, so these ARE its materials.
const ROBE = mat("#3c3a7e"), SILVER = mat("#c8d0e4", { contrast: 1.15 }), SKIN = mat("#ecd0b4"), HAIR = mat("#dfe4f2", { contrast: 1.25 }), HAIR_D = mat("#aeb4cc");
const CAPE = mat("#6a7082"), WOOD = mat("#5e4a38", { contrast: 1.15 }), EYE = flat("#2a1c2c"), LIP = flat("#c07a76"), BOOT = mat("#2c2a40");
const CRYS = flat("#bfe6ff", { emis: true, line: "#6aa8d8" }), CRYS_C = flat("#ffffff", { emis: true, line: "#bfe6ff" }), SPARK = flat("#e8f8ff", { emis: true, line: "#7cc4f0" });
// hers alone (the brief): storm-blue iris; the college's book in oxblood leather, the friar's cream pages
const CRYS_D = flat("#9fd0f2", { emis: true, line: "#6aa8d8" });   // the crystal's deeper facet (review, round 2)
const IRIS = flat("#5a8fc0"), BOOK = mat("#7a2e36", { contrast: 1.15 }), PAGE = mat("#e4e0d4");

export { BOX };

// ---- the fixed body ---------------------------------------------------------------------------------
const H = [-3, -139];                    // the head's middle
const SN = [15, -111], SF = [-15, -111]; // shoulders: near (staff arm, screen right), far
const STAFF_X = 38;

// ---- the takes ----------------------------------------------------------------------------------------
// far: the far arm (elbow e, wrist w); book: c, rot, z; hand: the far hand; hairEnd / mantlePt; face
const TAKES_ = [
  {
    id: "y1", name: "Head of the College", note: "The scholar: the staff grounded in her near hand, the college's book cradled in the far arm, spine in the crook of the elbow, her fingers over its top edge. The cool, level gaze.",
    far: { e: [-31, -77], w: [-5, -93], r: [7.6, 8, 8.6] }, book: { c: [-14, -84], rot: 0.25, z: 5.0 },
    hand: { book: [-8, -96] }, hairEnd: [25, -86], mantlePt: [-2, -97], face: "level",
  },
  {
    id: "y2", name: "Stormcaller", note: "The mage: the far hand raised before her, palm up, a crackle of lightning standing in it; the book hangs at her hip from a strap. Chin up, enjoying it.",
    far: { e: [-28, -83], w: [-33, -97], r: [7.6, 8, 8.6] }, book: { c: [-25, -61], rot: -0.06, z: 4.5, strap: true },
    hand: { palm: [-36, -102.5] }, spark: [-36, -113], hairEnd: [24, -91], mantlePt: [-4, -99], face: "storm",
  },
];
export const TAKES = TAKES_;

// ---- the face --------------------------------------------------------------------------------------
// One flat-planed mask (kit faceMask), relative to H: an oval, a soft jaw corner, a narrow, smooth chin.
// Mirrored for a left-facer: the far cheek (screen left) is the narrow side, near the head's outline.
// Turned to our LEFT (round 2, Fable's review): the far cheek (screen left) a steep, short contour within ~2 px of the
// hair's edge, the near cheek broad, the chin's point 2 px left of the head's middle. Absolute art px.
const FACE_ABS = [[-17.5, -152], [-19, -146], [-19, -139], [-18, -132], [-15.5, -126], [-12, -122], [-10.5, -121], [-7, -121], [-3.5, -123], [-0.5, -127], [2.5, -133], [3.5, -140], [3, -147], [2, -152]];
// The features' grid: column c is x = GX + c, row r is y = GY + r (absolute art px).
const GX = -19, GY = -144;
const LEG = {
  b: { m: HAIR_D, fix: 2 }, B: { m: HAIR_D, fix: 1 },      // brows: thin and pale, the lower row a tone down
  k: { m: WOOD, fix: 2 },                                    // the lash line: one row, dark brown, never black
  w: { m: EYE_WHITE }, h: { m: EYE_GLINT }, I: { m: EYE }, i: { m: IRIS },
  s: { t: -1 }, n: { t: 1 },                                 // a plane a tone down / up
  d: { m: SKIN, fix: 0 },                                    // the nostrils
  m: { m: LIP },                                             // the mouth: the board's lip colour, a line set into the flat
};
// eyes: far (screen left, 4 wide, hard against the nose) and near (5 wide, two iris pixels); the glint stays upper
// left of the pupil (the sun does not mirror). Not mirrored halves: the far eye is a pixel narrower and sits a pixel lower.
const EYES = [
  [3, 3, "kkkk"], [3, 4, "hIiw"], [3, 5, "wIiw"], [4, 6, "ss"],
  [11, 3, "kkkkk"], [11, 4, "whIiw"], [11, 5, "wiIiw"], [12, 6, "sss"],
];
// the nose: a lit column, its shadow on the RIGHT, a wider lit tip toward the far side, two nostril pixels
const NOSE = [[7, 4, "ns"], [7, 5, "ns"], [7, 6, "ns"], [7, 7, "ns"], [7, 8, "ns"], [6, 9, "nns"], [5, 10, "nnns"], [5, 11, "sdds"], [9, 12, "s"]];
// the near side plane (screen right, toward the ear) and the shade under the chin
const PLANES = [
  [19, 4, "ss"], [19, 5, "sss"], [19, 6, "sss"], [19, 7, "sss"], [19, 8, "sss"], [18, 9, "sss"], [18, 10, "sss"], [18, 11, "sss"],
  [17, 12, "sss"], [17, 13, "sss"], [17, 14, "sss"], [17, 15, "sss"], [16, 16, "sss"], [16, 17, "ss"], [15, 18, "ss"], [14, 19, "ss"],
  [8, 22, "ssss"], [9, 23, "ss"],
];
const FACES = {
  // level: the brows arched HIGH with a clear row of skin under them, the mouth straight and level
  level: [[4, 0, "bb"], [2, 1, "BBBBB"], [12, 0, "bbb"], [10, 1, "BB"], [15, 1, "BB"], [12, 1, "BBB"],
    [5, 17, "s"], [6, 17, "mmmmm"], [11, 17, "s"], [7, 19, "sss"]],
  // storm: the brows a pixel lower at the nose, the near corner of the mouth a pixel up
  storm: [[3, 0, "bb"], [2, 1, "BBBB"], [6, 2, "B"], [13, 0, "bbb"], [11, 1, "BB"], [15, 1, "BB"], [13, 1, "BB"], [10, 2, "B"],
    [5, 17, "s"], [6, 17, "mmmm"], [10, 16, "m"], [11, 16, "s"], [7, 19, "sss"]],
};

const drawHead = (px, T) => {
  const [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]);
  // the hair's back mass first: down her back behind the near shoulder to a tapering end (HAIR_D below and behind)
  const [ex, ey] = T.hairEnd;
  px.part(); const back = px._pid;
  px.limb([[7, -142], [16, -121], [23.5, -104], [ex, ey]], [12, 9.5, 6.5, 2], HAIR_D, 0.55, { round: 0.9 });
  px.limb([[5, -146], [13, -124], [20.5, -108], [ex - 2, ey - 8]], [11, 7.6, 4.4, 1.4], HAIR, 0.6, { round: 0.9 });
  px.toneLine(15, -122, 22, -102, -1, back); px.toneLine(19, -116, ex, ey - 3, -1, back);
  // the skull's hair, behind the face
  px.part(); const skull = px._pid;
  px.ellipse(hx, hy, 18.5, 19, HAIR, 5.0, { vb: 0.05 });
  // the slim neck in the jaw's shade
  px.part(); px.capsule(hx - 2, hy + 12, 5, hx - 1, hy + 23, 5.6, SKIN, 4.9, { bias: -1, limb: false });
  // the face: one flat-planed mask, then its planes and features
  faceMask(px, T.face === "storm" ? FACE_ABS.map(([x, y]) => [x, y > -127 ? y - 1 : y]) : FACE_ABS, SKIN, 5.2, hy + 7);   // storm: the chin a touch up
  feat(px, GX, GY, [...PLANES, ...EYES, ...NOSE, ...FACES[T.face]], LEG, 5.25);
  // the hair framing the face, parted off-centre (toward the near side): the far sweep over the brow and down the
  // far temple, the near sweep down over the ear; each meets the skin along a HAIR_D line
  px.part(); const farH = px._pid;
  px.poly([[-6, -159], [-12, -158.5], [-18, -155], [-22, -147], [-22.3, -136], [-21.2, -127], [-19.5, -121], [-18.6, -128], [-19.4, -138], [-18.6, -145], [-14, -150], [-7, -151.5]], HAIR, 5.4, { round: 0.7, ny: -0.2, cast: 2 });
  px.poly([[-22.5, -137], [-21.5, -126], [-19.5, -120], [-18.6, -128], [-19.4, -136]], HAIR_D, 5.405, { round: 0.6 });
  // strands: a few long tone lines from the parting, never per-hair noise
  const strand = (pts) => { for (let i = 0; i + 1 < pts.length; i++) px.toneLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], -2); };
  strand([[-8, -157], [-14, -154], [-18.5, -147], [-20.5, -140]]); strand([[-12, -158], [-18, -153], [-21, -144]]);
  for (const [a, b] of [[[-18.6, -128], [-19.4, -138]], [[-19.4, -138], [-18.6, -145]], [[-18.6, -145], [-14, -150]], [[-14, -150], [-7, -151.5]]]) px.line(a[0], a[1], b[0], b[1], HAIR_D, 5.42, { fix: 1 });
  px.part(); const nearH = px._pid;
  px.poly([[-6, -159], [4, -158], [12, -154], [16, -146], [16.5, -135], [15.5, -124], [12, -117], [7, -118], [4, -124], [3.2, -131], [4, -139], [3.6, -146], [0, -150.5], [-6, -151.5]], HAIR, 5.38, { round: 0.7, ny: -0.2, cast: 2, bias: -1 });
  strand([[-2, -157], [6, -154], [10, -147], [11, -137]]); strand([[3, -157.5], [11, -152], [14, -142], [14, -130]]);
  px.poly([[16.5, -135], [15.5, -124], [12, -117], [7, -118], [4, -124], [3.5, -130], [10, -134]], HAIR_D, 5.385, { round: 0.6 });
  px.toneLine(9, -132, 10, -120, -1, nearH);
  for (const [a, b] of [[[4, -124], [3.2, -131]], [[3.2, -131], [4, -139]], [[4, -139], [3.6, -146]], [[3.6, -146], [0, -150.5]], [[0, -150.5], [-6, -151.5]]]) px.line(a[0], a[1], b[0], b[1], HAIR_D, 5.4, { fix: 1 });
  px.line(-6, -158, -6.5, -152, HAIR_D, 5.43, { fix: 1 });     // the parting, a few px left of centre
  // the long lock in front of the far shoulder (lit), to about y -104
  px.part(); const lock = px._pid;
  px.limb([[-20.2, -129], [-20.6, -119], [-19.8, -110], [-18.2, -104]], [2.6, 3, 2.7, 1.3], HAIR, 5.5, { round: 0.85 });
  px.toneLine(-20, -125, -19.5, -108, -1, lock);
};

// ---- the staff: grounded, straight, the crystal in the silver claw ------------------------------------
const drawStaff = (px) => {
  const X = STAFF_X, z = 7.5;
  px.part(); const sh = px._pid;
  px.capsule(X, -4, 3.4, X, -149, 3.4, WOOD, z, { limb: false });
  px.toneLine(X + 1, -40, X + 1, -60, -1, sh); px.toneLine(X - 1, -118, X - 1, -132, -1, sh);   // a little grain
  px.part(); const cap = px._pid; px.rect(X - 3.8, -5, 7.6, 5, SILVER, z + 0.02, { round: 0.9, ny: 0.3 });   // the butt cap, on the ground
  px.toneLine(X + 1.5, -5, X + 1.5, -1, -1, cap); px.toneLine(X + 2.5, -5, X + 2.5, -1, -1, cap);
  px.part(); px.ellipse(X, -149, 5, 2.6, SILVER, z + 0.05, { vb: 0.2 });                           // the collar
  px.part(); px.ellipse(X, -152.5, 3.6, 2, SILVER, z + 0.04);
  // the crystal: three facets (each its own part, so the line falls between them), a white core up and to the left
  const C = [X, -167];
  px.part(); px.poly([[X, -178], [X - 7, -173], [X - 8.5, -165], [X - 4.5, -157.5], [X, -156], [X + 4.5, -157.5], [X + 8.5, -165], [X + 7, -173]], CRYS, z + 0.1);
  px.part(); px.poly([[X + 0.5, -167], [X + 8.5, -165], [X + 4.5, -157.5], [X, -156], [X - 1, -160]], CRYS_D, z + 0.11);   // the lower-right facet, deeper
  px.line(X, -177, X, -168, CRYS_D, z + 0.12); px.line(X, -168, X - 7.5, -164.5, CRYS_D, z + 0.12);                  // two facet lines
  px.part(); px.rect(C[0] - 5, C[1] - 4, 3, 3, CRYS_C, z + 0.12);
  // the claw: two silver prongs flaring from the collar and curling in over the crystal
  px.part(); px.limb([[X - 2.5, -151], [X - 10, -160], [X - 9, -171], [X - 5.5, -178.5]], [2, 1.9, 1.6, 1.1], SILVER, z + 0.2, { round: 0.9 });
  px.part(); px.limb([[X + 2.5, -151], [X + 10, -160], [X + 9, -171], [X + 5.5, -178.5]], [2, 1.9, 1.6, 1.1], SILVER, z + 0.2, { round: 0.9 });
};

// ---- the college's book (oxblood, silver corners and clasp, cream pages on its right side) -----------
const drawBook = (px, b) => {
  const [cx, cy] = b.c, cs = Math.cos(b.rot), sn = Math.sin(b.rot), z = b.z;
  const S = (x, y) => [cx + x * cs - y * sn, cy + x * sn + y * cs];
  // the pages' edge: the book's thickness on its right side, four rows of cream with a ruled line
  px.part(); const pg = px._pid;
  px.poly([S(10, -13), S(14.5, -11), S(14.5, 15), S(10, 14)], PAGE, z - 0.01, { n: [0.45, 0, 0.9] });
  { const a = S(12, -11.5), c = S(12, 14); px.toneLine(a[0], a[1], c[0], c[1], -1, pg); }
  px.part(); const cov = px._pid;
  px.poly([S(-11, -14), S(11, -14), S(11, 14), S(-11, 14)], BOOK, z, { round: 0.35, cast: 1 });
  // the spine at the foot: a rounded band, its upper lip lit
  { const a = S(-10.5, 11), c = S(10.5, 11); px.toneLine(a[0], a[1], c[0], c[1], -1, cov); const a2 = S(-10.5, 10), c2 = S(10.5, 10); px.toneLine(a2[0], a2[1], c2[0], c2[1], 1, cov); }
  // a tooled border a tone down
  { const q = [S(-8, -11), S(8, -11), S(8, 8), S(-8, 8)]; for (let i = 0; i < 4; i++) px.toneLine(q[i][0], q[i][1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], -1, cov); }
  // silver corners
  for (const [x, y, dx, dy] of [[-11, -14, 1, 1], [11, -14, -1, 1], [-11, 14, 1, -1], [11, 14, -1, -1]]) {
    px.part();
    const a = S(x, y), p = S(x + dx * 4.5, y), q = S(x, y + dy * 4.5);
    px.poly([a, p, S(x + dx * 2, y + dy * 2), q], SILVER, z + 0.02, { cast: 0, bias: -1 });
  }
  // the clasp: a silver strap over the fore-edge, a plain lozenge on the cover
  px.part(); px.poly([S(8, -2.5), S(14.8, -2.5), S(14.8, 2.5), S(8, 2.5)], SILVER, z + 0.03, { round: 0.6, bias: -1 });
  px.part(); px.poly([S(5, 0), S(7.5, -2.8), S(10, 0), S(7.5, 2.8)], SILVER, z + 0.04, { cast: 1 });
  return S;
};

// ---- a bell sleeve: one limb from the shoulder to its mouth, a silver cuff, the dark mouth --------------
const sleeve = (px, s, e, w, radii, z, zb, bias) => {
  px.part(); const id = px._pid;
  px.limb([s, e, w], radii, ROBE, z, { zb, bias, floor: 1 });
  const dx = w[0] - e[0], dy = w[1] - e[1], l = Math.hypot(dx, dy) || 1, d = [dx / l, dy / l], n = [-d[1], d[0]], r = radii[2];
  // the fold at the elbow's inside, and a long fold down the upper arm
  px.toneLine(s[0] * 0.5 + e[0] * 0.5, s[1] * 0.5 + e[1] * 0.5, e[0] + d[0] * 2, e[1] + d[1] * 2, -1, id);
  // the cuff: two silver rows across the sleeve near its mouth
  for (const t of [3.2, 4.4]) { const c = [w[0] - d[0] * t, w[1] - d[1] * t]; px.line(c[0] - n[0] * (r - 0.6), c[1] - n[1] * (r - 0.6), c[0] + n[0] * (r - 0.6), c[1] + n[1] * (r - 0.6), SILVER, zb + 0.02, { fix: t < 4 ? 3 : 2 }); }
  // the mouth
  px.part(); px.ellipse(w[0] - d[0] * 0.8, w[1] - d[1] * 0.8, 1.9, r - 1.8, HOLE, zb + 0.03, { rot: Math.atan2(d[1], d[0]), unlit: true });
  return d;
};

// ---- the figure ----------------------------------------------------------------------------------------
export const draw = (px, take) => {
  const T = typeof take === "string" ? TAKES_.find((t) => t.id === take) : take;
  const MP = T.mantlePt;

  // the head (its hair down the back is drawn far behind everything)
  drawHead(px, T);

  // the boots' toes under the hem (toes to our left; the near foot a little lower)
  px.part(); px.ellipse(-12.5, -2.3, 7.6, 2.7, BOOT, 3.6, { bias: -1, ny: -0.3 });
  px.part(); px.ellipse(6.5, -1.7, 8.2, 2.9, BOOT, 3.7);

  // the robe: one column to the ground, flaring to the hem; folds from hip to hem, a lit ridge
  px.part(); const rb = px._pid;
  px.poly([[-12, -121], [10, -121], [18, -114], [20, -100], [18, -75], [21, -50], [25, -24], [28, -8], [26, -5], [19, -4], [13, -3.3], [4, -2.8], [-4, -3], [-11, -4.6], [-20, -4.2], [-26, -5], [-28, -8], [-25, -24], [-21, -50], [-18, -75], [-20, -100], [-18, -114]], ROBE, 4, { round: 0.9, floor: 1 });
  for (const [ax, ay, bx, by] of [[-11, -72, -17, -9], [2, -70, 5, -6], [13, -71, 19, -9]]) px.toneLine(ax, ay, bx, by, -1, rb);
  px.toneLine(8, -66, 11, -9, 1, rb);
  // silver: the hem's two lines following its curve, the line down her front (4 px toward screen left)
  const hem = (dy) => [[-27.5, -8], [-20, -4.2], [-11, -4.6], [-4, -3], [4, -2.8], [13, -3.3], [19, -4], [27.5, -8]].map(([x, y]) => [x * (1 - Math.abs(dy) * 0.006), y + dy]);
  for (const [dy, f] of [[-4, 3], [-15, 2]]) { const h = hem(dy); for (let i = 0; i + 1 < h.length; i++) px.line(h[i][0], h[i][1], h[i + 1][0], h[i + 1][1], SILVER, 4.2, { fix: f, noLine: true }); }
  px.line(MP[0] - 3, MP[1] - 1, -3.5, -4, SILVER, 4.22, { fix: 2, noLine: true });

  // the strap of the hanging book (y2): from the far hip up over the near shoulder, a silver buckle
  if (T.book.strap) {
    px.part(); const st = px._pid;
    px.capsule(T.book.c[0] + 3, T.book.c[1] - 13, 1.2, 15, -104, 1.2, BOOT, 4.3, { limb: false, cast: 1 });
    px.toneLine(T.book.c[0] + 3, T.book.c[1] - 14, 15, -105, 1, st);
    px.part(); px.rect(-2, -93, 4, 5, SILVER, 4.35, { round: 0.6 }); px.dot(-0.5, -91, BOOT, 4.36);
  }

  // the far arm and the book
  const F = T.far;
  if (T.hand.book) {
    // y1: the book cradled against her far side, spine in the crook; the forearm behind it, the hand over its top
    sleeve(px, SF, F.e, F.w, F.r, 4.2, 4.9, -1);
    drawBook(px, T.book);
    px.part(); const hd = px._pid; const [bx, by] = T.hand.book;
    px.capsule(F.w[0], F.w[1], 2.4, bx + 1, by - 1, 2.6, SKIN, 4.95, { limb: false, bias: -1 });
    px.ellipse(bx, by, 4.2, 3, SKIN, 5.1, { rot: 0.25, cast: 2 });
    for (const t of [-2, 0, 2]) px.toneLine(bx + t, by - 1, bx + t - 0.6, by + 2.4, -1, hd);
  } else {
    // y2: the book hangs at her far hip; the far hand raised before her, palm up, a crackle standing in it
    drawBook(px, T.book);
    sleeve(px, SF, F.e, F.w, F.r, 4.4, 6.2, -1);
    // the bell's loose cloth hanging below the raised forearm
    px.part(); const dr = px._pid;
    px.poly([[F.w[0] - 8, F.w[1] + 2], [F.e[0] - 6, F.e[1] + 2], [F.e[0] - 4, F.e[1] + 12], [F.e[0] + 2, F.e[1] + 9], [F.e[0] + 3, F.e[1] - 2]], ROBE, 4.3, { round: 0.6, bias: -1, floor: 1 });
    px.toneLine(F.e[0] - 4, F.e[1] - 2, F.e[0] - 3, F.e[1] + 9, -1, dr);
    const [pxx, pyy] = T.hand.palm;
    px.part(); const hd = px._pid;
    px.capsule(F.w[0], F.w[1], 2.6, pxx + 2, pyy + 0.5, 2.8, SKIN, 6.3, { limb: false });
    px.ellipse(pxx, pyy, 5.2, 2.5, SKIN, 6.35, { rot: -0.08 });
    px.capsule(pxx - 4, pyy - 0.5, 1.4, pxx - 6, pyy - 2.6, 1.2, SKIN, 6.36, { limb: false });   // the fingertips curling up
    px.capsule(pxx + 3.5, pyy - 1, 1.3, pxx + 4.8, pyy - 4, 1.2, SKIN, 6.37, { limb: false });   // the thumb
    px.toneLine(pxx - 3, pyy + 1, pxx + 3, pyy + 1.4, -1, hd);
    // the crackle: short jagged spark lines round a white knot
    const [sx, sy] = T.spark;
    px.part();
    for (const seg of [[[0, 0], [-3, -3], [-2, -5], [-5, -8]], [[0, 0], [3, -2], [2, -5], [5, -8]], [[0, 0], [0, -4], [1, -6], [-1, -9]], [[0, 0], [-4, 1], [-7, 0]], [[0, 0], [4, 1], [6, 3]]]) {
      for (let i = 0; i + 1 < seg.length; i++) px.line(sx + seg[i][0], sy + seg[i][1], sx + seg[i + 1][0], sy + seg[i + 1][1], SPARK, 9);
    }
    px.part(); px.rect(sx - 1, sy - 1, 2, 2, CRYS_C, 9.1);
  }

  // the mantle over the shoulders, a silver edge, a round clasp at the throat
  // a short shoulder cape: a chest piece with a rounded ball welded over each shoulder, so the sculptor bands it
  px.part(); const mt = px._pid;
  px.poly([[-12, -123], [8, -123], [13, -118], [10, -104], [8, -99.5], MP, [-10, -99.5], [-17, -104], [-17, -118]], CAPE, 4.6, { round: 0.55, ny: -0.15, cast: 2 });
  px.ellipse(-14.5, -110.5, 9.8, 9.3, CAPE, 4.6, { weld: 4, cast: 2 });
  px.ellipse(13.5, -110.5, 9, 8.6, CAPE, 4.6, { weld: 4, cast: 2 });
  // folds fanning from the clasp to the lower edge, one lit ridge
  for (const [bx, by] of [[-19, -104], [-10, -101], [4, -100.5], [15, -104]]) px.toneLine(-3.5 + (bx + 3.5) * 0.25, -115 + (by + 115) * 0.25, bx, by, -1, mt);
  px.toneLine(-6, -112, -14, -102.5, 1, mt);
  // the underside a tone down, then the silver line along the lower edge, following its curve
  { const bot = []; for (let x = -25; x <= 23; x++) { let yb = null; for (let y = -96; y >= -125; y--) { const k = (y + px.oy) * px.w + x + px.ox; if (px.pid[k] === mt) { yb = y; break; } } if (yb !== null) bot.push([x, yb]); }
    for (const [x, yb] of bot) { px.dot(x, yb - 1, SILVER, 4.62, { fix: 3, cast: 2 }); px.tone(x + 0.5, yb - 1.5, -1, mt); } }
  px.part(); px.poly([[-10, -121.5], [3, -121.5], [3.5, -119.5], [-10.5, -119.5]], SILVER, 4.95, { round: 0.9, ny: 0.45, bias: -1 });   // the collar
  // the clasp: about 5 px, its lower half shaded
  px.part(); const cl = px._pid; px.ellipse(-3.5, -115, 2.6, 2.5, SILVER, 4.97, { cast: 1, bias: -1 });
  for (const x of [-5.5, -4.5, -3.5, -2.5, -1.5]) px.tone(x, -114.5, -1, cl); px.tone(-2.5, -113.5, -1, cl); px.tone(-3.5, -113.5, -1, cl);

  // the near arm, the staff in its fist
  sleeve(px, SN, [24, -82], [33, -90], [8.5, 8.8, 10], 3.5, 7.2, 0);
  drawStaff(px);
  px.part(); px.capsule(33, -90, 2.5, 36, -92, 2.7, SKIN, 7.35, { limb: false });
  fist(px, STAFF_X, -93, 4.8, 4.1, Math.PI / 2, SKIN, 7.9);
};

const lightsOf = (T) => {
  const L = [{ x: STAFF_X, y: -167, r: 46, col: "#8ad8ff", k: 0.35 }];
  if (T.spark) L.push({ x: T.spark[0], y: T.spark[1], r: 26, col: "#8ad8ff", k: 0.3 });
  return L;
};
// a take, sculpted and lit: { data, w, h, ox, oy } (no DOM: scripts can use it)
export const sculpt = (id) => { const T = typeof id === "string" ? TAKES_.find((t) => t.id === id) : id; const px = newPix(BOX); draw(px, T); return finish(px, lightsOf(T)); };
// the same as a canvas (browser)
export const canvas = (id) => canvasOf(sculpt(id));
