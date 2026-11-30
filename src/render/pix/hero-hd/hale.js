// ============ HERO-HD: Captain Hale of the Watch, at 3x ============
// Brief: art/briefs/hero-hd/hale.md (with art/briefs/hero-hd/README.md); kit rules: art/briefs/hero-portraits-kit.md.
// A NEW sculpt in the pix sculptor, faithful to the board figure (fig-captain.js, look C WITHOUT the banner): the
// crested sallet with its tall red horsehair crest, an open weathered face with a grey moustache, steel plate with
// spiked pauldrons over a navy tabard and cloak, the halberd (crescent axe blade, back hook, top spike, red tassel).
// Story touch: the keys of the castle gate, three black iron keys on a brass ring at his far hip.
// He faces OUR LEFT, toward Aldric (slot 4 of the lineup): the board figure as it looks walking left, so the NEAR
// side is screen RIGHT (the big two-spiked pauldron, the halberd hand) and the features sit toward screen left. The
// sun does NOT mirror: it stays upper left, so it falls full on his face; far limbs still take bias -1.
// Feet at (0, 0), y down. Takes differ by POSE and expression only (TAKES below); everything else is one drawing.
import { mat, flat } from "../pix.js";
import { newPix, finish, canvasOf, BOX, feat, faceMask, seam, arcSeam, rivet, shade, fist, EYE_WHITE, EYE_GLINT, HOLE } from "./kit.js";

// The board figure's materials, hex for hex (copied from fig-captain.js, which keeps them private; mat() memoises by
// hex AND options, so these ARE the board's materials). His steel is the board captain's softer 1.05, not Aldric's 1.18.
const STEEL = mat("#98a2b6", { contrast: 1.05 }), STEEL_D = mat("#7a8296", { contrast: 1.05 }), MAIL = mat("#6c7488", { contrast: 1.05 }), GOLD = mat("#e0b84a", { contrast: 1.15 });
const NAVY = mat("#2e4a7a"), NAVY_D = mat("#24365c"), RED = mat("#c8383a"), RED_D = mat("#8a2630"), SKIN = mat("#e2b08a"), HAIR = mat("#b0aca4");
const LEATHER = mat("#5a3c28"), WOOD = mat("#7a5232", { contrast: 1.1 }), EYE = flat("#2a1c2c");
// New, his alone (the brief names them): the blue-grey iris; the gate keys' old black iron on a brass ring
// (the brass is the board friar's hex).
const IRIS = flat("#4a6078");
const KEY = mat("#3a3c44", { contrast: 1.25 }), BRASS = mat("#b88a3a");

export { BOX };

// ---- the fixed body (every take) ----------------------------------------------------------------
const H = [-3, -136];                    // the head's middle
const SN = [19, -108], SF = [-18, -109]; // shoulders: near (screen right, the halberd arm), far (screen left)
const PN = [21, -110], PF = [-20, -111]; // the pauldrons' middles
const HIPN = [6, -67], KNEEN = [9, -37], ANKN = [10, -8];
const HIPF = [-6, -67], KNEEF = [-10, -38], ANKF = [-12, -10];
const RING = [-17.5, -70];                 // the key ring at the far hip

// ---- the takes: pose and expression only --------------------------------------------------------
// near / far: elbow e and fist h of each arm (far.z: behind the body (1) or across it (4.6));
// halb: butt, d = the unit way the haft runs from the butt to the tip, sb = which side the blade is on (+1 = to the
// right of d turned clockwise), z; face: the expression.
// h2's haft: the brief's numbers were not on one line and put the haft across the near pauldron's spikes. Kept
// instead: it rises at ~38 degrees from the far foot to past the near shoulder, OUTSIDE the near pauldron (it crosses
// only its lower outer corner, 4 px clear of both spikes), the far fist low at the belt's middle, the near fist under
// the pauldron, the blade forward above the crest's tail, the keys left clear below the far forearm.
const D2 = [0.6175, -0.7866];
export const TAKES = [
  {
    id: "h1", name: "At the Gate", note: "At ease. The halberd grounded upright in his near hand, blade turned out, the far hand on his belt by the keys. A small smile under the moustache: the captain who knows every carter by name.",
    near: { e: [31, -89], h: [45, -88] }, far: { e: [-33, -94], h: [-16, -80], z: 1 },
    halb: { butt: [45, 0], d: [0, -1], sb: 1, z: 7.9 }, face: "smile",
  },
  {
    id: "h2", name: "None Shall Pass", note: "Barring the way: the halberd in both hands at port arms, slanting across his body, the blade forward over his shoulder. Brows down, jaw set: the same man, on duty.",
    near: { e: [36, -85], h: [22.95, -94] }, far: { e: [-13, -89], h: [7.2, -74], z: 4.6 },
    halb: { butt: [-36.14, -18.38], d: D2, sb: -1, z: 8.5 }, face: "set",
  },
];

// ---- the face ---------------------------------------------------------------------------------------
// ONE flat-planed mask (kit faceMask), the near side plane and the under-chin shade laid by hand on its near
// (screen RIGHT) edge, then the features. Grid origin (-21, -136): column c is x -21 + c, row r is y -136 + r.
// Far eye (4 wide) cols 3-6 hard against the nose (lit col 7, shadow col 8); near eye (5 wide) cols 11-15.
const FACE_POLY = [[8, -6], [-15, -6], [-17, -1], [-17.5, 4], [-16, 10], [-13, 16], [-8.5, 19.5], [-3, 19.5], [3, 16], [6.5, 12], [8.5, 4]];
const FACE_LEG = {
  b: { m: HAIR, fix: 2 }, B: { m: HAIR, fix: 0 },                     // brows: upper row lighter, lower row darker
  k: { m: LEATHER, fix: 0 },                                         // the lash line: dark brown
  w: { m: EYE_WHITE }, h: { m: EYE_GLINT }, I: { m: EYE }, i: { m: IRIS },
  s: { t: -1 }, S: { t: -2 }, n: { t: 1 },
  m: { m: HAIR, fix: 2 }, M: { m: HAIR, fix: 1 },                     // the moustache: lit top row, lower row a tone down
  l: { m: SKIN, fix: 0 }, d: { m: SKIN, fix: 0 },                     // the mouth line; the nostrils
};
const EYES = [
  [3, 3, "kkkk"], [3, 4, "hIiw"], [3, 5, "wIiw"], [4, 6, "ss"],      // far eye (screen left)
  [11, 3, "kkkkkk"], [11, 4, "whIiw"], [11, 5, "wiIiw"], [12, 6, "sss"], // near eye
  [2, 5, "s"], [1, 6, "s"], [17, 5, "s"], [18, 6, "s"],               // crow's feet at each outer corner
];
const NOSE = [[7, 3, "nS"], [7, 4, "nS"], [7, 5, "nS"], [7, 6, "nS"], [7, 7, "nS"], [6, 8, "nnS"], [5, 9, "nnn"], [5, 10, "SddS"], [8, 9, "S"], [9, 10, "s"]];
const FACES = {
  // level bushy brows; the moustache's ends lifted a pixel, the crow's feet deeper
  smile: [[1, 1, "bbbbbb"], [2, 2, "BBBBB"], [10, 1, "bbbbbbb"], [10, 2, "BBBBBBB"],
    [6, 11, "mmmmm"], [4, 12, "mmMMMMMmm"], [4, 13, "MMMMMMMMM"], [3, 12, "m"], [13, 12, "m"], [7, 15, "lll"], [6, 14, "l"], [10, 14, "l"], [7, 17, "sss"],
    [1, 4, "s"], [18, 4, "s"]],
  // brows drawn down at the nose (their inner ends lose the upper row), a crease between; the moustache drooping a
  // pixel past each corner, the jaw muscle set
  set: [[0, 1, "bbbb"], [1, 2, "BBBBB"], [5, 3, "BB"], [12, 1, "bbbbb"], [11, 2, "BBBBBB"], [10, 3, "BB"], [9, 2, "S"], [9, 3, "s"],
    [6, 11, "mmmmm"], [4, 12, "mmMMMMMmm"], [4, 13, "MMMMMMMMM"], [4, 14, "M"], [12, 14, "M"], [7, 15, "lll"], [7, 17, "sss"], [5, 16, "s"], [11, 16, "s"],
    [19, 13, "s"], [18, 14, "s"]],
};

// the near side plane (screen right, toward the ear: a tone down, 3 px wide, high on the cheek for a leaner, lined
// face), the hollow under the near cheekbone, and the shade under the chin: laid on the mask's own pixels
const facePlanes = (px, fid) => {
  const at = (x, y) => { const i = x + px.ox, j = y + px.oy; const k = j * px.w + i; return px.pid[k] === fid && px.m[k] === SKIN; };
  for (let y = -136; y <= -117; y++) {
    let xr = -1e9; for (let x = -24; x <= 8; x++) if (at(x, y)) xr = x;
    if (xr < -100) continue;
    const w = y < -121 ? 3 : 2;
    for (let x = xr - w + 1; x <= xr; x++) px.tone(x + 0.5, y + 0.5, -1, fid);
  }
  for (let x = -24; x <= 8; x++) { let yb = -1e9; for (let y = -136; y <= -112; y++) if (at(x, y)) yb = y; if (yb > -120) { px.tone(x + 0.5, yb + 0.5, -1, fid); if (x > -12) px.tone(x + 0.5, yb - 0.5, -1, fid); } }
  px.toneLine(-4, -127, 0, -128, -1, fid);                          // the hollow under the near cheekbone
};

const drawHead = (px, face) => {
  const [hx, hy] = H, R = (pts) => pts.map(([x, y]) => [hx + x, hy + y]);
  // the padded collar round the jaw and neck (the board coif's colour, smooth: no mail), the gold gorget line under it
  px.part(); const col = px._pid;
  px.poly([[-16, -118.5], [-9, -116], [2, -119], [8, -123], [15, -123.5], [19.5, -118], [18, -111], [-15, -111], [-18.5, -114.5]], MAIL, 4.9, { round: 0.85, cast: 2 });
  px.toneLine(-13, -113.5, 16, -114, -1, col); px.toneLine(-12, -112.5, 15, -113, 1, col);
  px.line(-13, -111.5, 15, -111.5, GOLD, 4.95, { fix: 3 });
  // the crest first (behind the shell): heavy straight-ish horsehair rooted along the comb, streaming back and down
  px.part(); const cr = px._pid;
  const C = [[-10, -152, 3], [-5, -159.5, 4.5], [2, -163, 5], [11, -161.5, 4.8], [19, -157, 4], [25.5, -151.5, 3], [30, -147, 1.6]];
  for (let i = 0; i + 1 < C.length; i++) px.capsule(C[i][0], C[i][1], C[i][2], C[i + 1][0], C[i + 1][1], C[i + 1][2], RED, 4.85, { limb: false });
  px.capsule(24, -152, 1.6, 29.5, -145.5, 0.7, RED, 4.85, { limb: false });     // the ragged end: two loose locks
  px.capsule(27, -150, 1.4, 31.5, -148.5, 0.6, RED, 4.85, { limb: false });
  for (const [ax, ay, bx, by] of [[-6, -164, -2, -158], [0, -167, 4, -159], [6, -166, 10, -158], [12, -165, 16, -157], [18, -161, 22, -153], [23, -156, 27, -149]]) px.toneLine(ax, ay, bx, by, -1, cr);
  px.toneLine(-6, -163, 9, -166, 1, cr); px.toneLine(10, -166, 19, -161, 1, cr);   // the lit ridge
  // the face (its hand-laid tones must land on skin only), then the shell round it
  const fid = faceMask(px, R(FACE_POLY), SKIN, 5.2, -130);
  facePlanes(px, fid);
  feat(px, -21, -136, [...EYES, ...NOSE, ...FACES[face]], FACE_LEG, 5.22);
  // the sallet: the dome above the band and, behind the face, its side down over the ear to a short tail flaring over
  // the nape (screen right). One shell, lit by the sculptor; the cheeks stay open.
  px.part(); const sh = px._pid;
  const shell = [];
  for (let s = 0; s <= 16; s++) { const a = Math.PI + (Math.PI * s) / 16; shell.push([hx + Math.cos(a) * 20, hy - 1 + Math.sin(a) * 17.5]); }
  shell.push([18.5, -132], [19.5, -125.5], [16.5, -122], [9.5, -123.5], [5.5, -127.5], [5, -136.5]);
  px.poly(shell, STEEL, 5.0, { round: 0.95, ny: -0.1 });
  arcSeam(px, hx + 1, hy - 1, 19, 9.5, Math.PI + 0.35, 2 * Math.PI - 0.25, sh);   // a plate line over the dome
  // the low comb under the crest: a lit near face and a dark far face along the top
  px.line(-13, -151, -4, -154.5, STEEL, 5.04, { fix: 4 }); px.line(-4, -154.5, 9, -152, STEEL, 5.04, { fix: 4 });
  px.toneLine(-12, -150, 9, -151, -1, sh);
  seam(px, 6, -136, 18, -134, sh);                                            // where the side plate meets the dome
  px.line(5, -135.5, 5.5, -127.5, GOLD, 5.06, { fix: 3 });                    // the one gold line on the face opening
  px.line(5.5, -127.5, 9.5, -123.5, GOLD, 5.06, { fix: 3 });
  rivet(px, 12, -130, sh); rivet(px, 15, -126, sh);
  // the gold brow band, riding LOW (the brows just under it), riveted
  px.part(); const band = px._pid;
  const bp = [[-22.8, -139.6], [-12, -138.6], [0, -138.3], [10, -138.8], [17.8, -139.8]];
  for (let i = 0; i + 1 < bp.length; i++) px.capsule(...bp[i], i ? 2.1 : 1.7, ...bp[i + 1], i + 2 < bp.length ? 2.1 : 1.7, GOLD, 5.4, { limb: false, cast: 2 });
  for (const x of [-18, -11, -4, 3, 10, 15]) rivet(px, x, -139, band);
};

// ---- the halberd ------------------------------------------------------------------------------------------
// local (u along the haft from the butt, v out on the blade's side); W turns it into art px
const drawHalberd = (px, hb) => {
  const [bx, by] = hb.butt, [dx, dy] = hb.d, n = [-dy * hb.sb, dx * hb.sb], z = hb.z;
  // n for sb = 1 and d = (0, -1) is (1, 0): the blade to our right
  const W = (u, v = 0) => [bx + dx * u + n[0] * v, by + dy * u + n[1] * v];
  const P = (pts) => pts.map(([u, v]) => W(u, v));
  const sunSide = (n[0] * -0.6 + n[1] * -0.62) > 0 ? 1 : -1;               // which v side faces the sun
  // the shaft: wood, a steel butt cap
  px.part();
  px.capsule(...W(4.5), 3.6, ...W(134), 3.4, WOOD, z, { limb: false, cast: 2 });
  px.part(); px.capsule(...W(4.2), 4.1, ...W(8), 4, STEEL_D, z + 0.02, { limb: false });
  // the top spike: two flat planes meeting at a ridge, the sunward one lit, a bright line on the ridge. It stands
  // ~19 px proud of the blade's top horn (h2's blade must stay above the near pauldron's spikes, which caps how far
  // down the haft the head can sit)
  px.part();
  const lit = [-0.5, -0.45, 0.74], dark = [0.55, 0.35, 0.76];
  px.poly(P([[140, 0], [143, 2.6 * sunSide], [188, 0]]), STEEL, z + 0.06, { n: lit, cast: 1 });
  px.poly(P([[140, 0], [143, -2.6 * sunSide], [188, 0]]), STEEL, z + 0.06, { n: dark, cast: 1 });
  { const a = W(146, 0), b = W(186, 0); px.line(a[0], a[1], b[0], b[1], STEEL, z + 0.07, { fix: 4 }); }
  // the CRESCENT axe blade (29 tall, 24 out): a narrow neck (10 tall) off the socket, concave top and bottom edges
  // sweeping out to two horns that stand proud of the convex cutting edge. Planes with fixed normals: the body the
  // mid tone, its lower third a tone down, a lit bevel 4-5 px wide along the edge with a one-pixel highlight on it
  const BODY = [[149, 2], [159, 2], [159, 6], [161, 9], [165, 14], [168, 17], [169.5, 19.6], [166.5, 21.4], [161, 23.4], [154.5, 24], [148, 23.4], [142.5, 21.4], [139.5, 19.6], [141, 17], [144, 14], [147, 9], [149, 6]];
  const LOW = [[149, 2], [150, 2], [150, 24], [148, 23.4], [142.5, 21.4], [139.5, 19.6], [141, 17], [144, 14], [147, 9], [149, 6]];
  const EDGE = [[169.5, 19.6], [166.5, 21.4], [161, 23.4], [154.5, 24], [148, 23.4], [142.5, 21.4], [139.5, 19.6]];
  const INNER = [[143.5, 17.4], [148, 19], [154.5, 19.6], [161, 19], [165.5, 17.4]];
  px.part(); const bl = px._pid;
  px.poly(P(BODY), STEEL, z + 0.05, { n: [0.3, 0.3, 0.9], cast: 2 });
  px.poly(P(LOW), STEEL, z + 0.051, { n: [0.62, 0.45, 0.64], cast: 2 });
  px.poly(P([...EDGE, ...INNER]), STEEL, z + 0.052, { n: [-0.4, -0.4, 0.82], cast: 2 });
  { const e = P(EDGE); for (let i = 0; i + 1 < e.length; i++) px.line(e[i][0], e[i][1], e[i + 1][0], e[i + 1][1], STEEL, z + 0.07, { fix: 4 }); }
  { const e = P([[149, 6], [147, 9], [144, 14], [141, 17], [139.5, 19.6]]); for (let i = 0; i + 1 < e.length; i++) px.line(e[i][0], e[i][1], e[i + 1][0], e[i + 1][1], STEEL, z + 0.07, { fix: 1 }); }
  rivet(px, ...W(154, 5).map(Math.round), bl);
  // the back hook (about 15 out, 3 px thick), hooked DOWN at its point: one plane and a lit upper edge. It sits
  // across from the blade's upper half so in h1 it stays clear of the crest's tail
  px.part();
  px.poly(P([[167, -2], [166.5, -6], [165, -10], [162.5, -13], [158.5, -15], [160, -12], [161.5, -9], [162.5, -5.5], [163, -2]]), STEEL, z + 0.05, { n: [0.1, -0.2, 0.97], cast: 2 });
  { const e = P([[167, -2], [166.5, -6], [165, -10], [162.5, -13], [158.5, -15]]); for (let i = 0; i + 1 < e.length; i++) px.line(e[i][0], e[i][1], e[i + 1][0], e[i + 1][1], STEEL, z + 0.06, { fix: 4 }); }
  // the socket and its langets (dark steel), two rivets
  px.part(); const so = px._pid;
  px.capsule(...W(128), 4.4, ...W(146), 4.1, STEEL_D, z + 0.08, { limb: false });
  seam(px, ...W(136, -4), ...W(136, 4), so, [dx, dy]);
  for (const sd of [-2.6, 2.6]) { const a = W(114, sd), b = W(128, sd); px.line(a[0], a[1], b[0], b[1], STEEL_D, z + 0.03, { fix: 1 }); }
  rivet(px, ...W(131).map(Math.round), so); rivet(px, ...W(141).map(Math.round), so);
  // the red tassel under the head: it hangs straight down (screen) from beside the socket, 22 long
  const r0 = W(127); const t0 = [r0[0] + 4.2, r0[1]];
  px.part(); const ts = px._pid;
  px.capsule(t0[0], t0[1], 1.3, t0[0] + 0.5, t0[1] + 5, 1.3, RED, z + 0.1, { limb: false });
  px.ellipse(t0[0] + 0.6, t0[1] + 6.4, 2.7, 2.2, RED, z + 0.11, { cast: 1 });
  px.poly([[t0[0] - 1.8, t0[1] + 7.5], [t0[0] + 3, t0[1] + 7.5], [t0[0] + 4.6, t0[1] + 20], [t0[0] + 2.4, t0[1] + 22], [t0[0] + 0.8, t0[1] + 20.5], [t0[0] - 1, t0[1] + 22], [t0[0] - 3, t0[1] + 20]], RED_D, z + 0.1, { round: 0.6, cast: 1 });
  px.toneLine(t0[0] + 0.6, t0[1] + 9, t0[0] + 0.8, t0[1] + 20, 1, ts); px.toneLine(t0[0] + 2.6, t0[1] + 9, t0[0] + 3.2, t0[1] + 19, -1, ts);
};

// ---- pieces ------------------------------------------------------------------------------------------------
const drawLeg = (px, h, k, an, z, b, foot) => {
  px.part(); const id = px._pid;
  px.capsule(h[0], h[1], 9, k[0], k[1], 8, NAVY_D, z, { bias: b, floor: 1, limb: false });
  // the greave: tapering 7 -> 5.5, a lit ridge down the shin's front (screen left), a strap under the knee and at the ankle
  px.capsule(k[0], k[1], 7, an[0], an[1], 5.5, STEEL_D, z + 0.01, { bias: b, limb: false });
  px.toneLine(k[0] - 3.5, k[1] + 7, an[0] - 3, an[1] - 3, 1, id);
  seam(px, k[0] - 6.5, k[1] + 8, k[0] + 6.5, k[1] + 8, id);
  seam(px, an[0] - 5.5, an[1] - 3, an[0] + 5.5, an[1] - 3, id);
  // the knee cop: a small plate on the FRONT of the knee, riveted
  px.part(); const cop = px._pid;
  px.ellipse(k[0] - 2.5, k[1], 6.5, 5.5, STEEL, z + 0.02, { bias: b, vb: 0.25, cast: 1 });
  rivet(px, Math.round(k[0] - 4), Math.round(k[1] - 1), cop);
  // the shoe: plain leather, low and long (8 tall, ~21 long), the toe to our left, a dark sole line
  const [fx, fy, fk] = foot, F = (x, y) => [fx + x * fk, fy + y];
  px.part(); const sh = px._pid;
  px.poly([F(4.5, 1), F(0, 0), F(-6, 0.6), F(-12, 3), F(-15.5, 5.4), F(-16, 7), F(-14, 8), F(4.5, 8), F(5.5, 5)], LEATHER, z + 0.03, { bias: b, round: 0.75, ny: -0.3 });
  { const a = F(-14.5, 6.6), c = F(5, 6.6); px.toneLine(a[0], a[1], c[0], c[1], -1, sh); }
  { const a = F(-4, 0.6), c = F(-2.5, 5); px.toneLine(a[0], a[1], c[0], c[1], -1, sh); }
};

const drawPauldron = (px, c, rx, ry, M, z, b, spikes, lipK = 1) => {
  px.part(); px.ellipse(c[0], c[1] + 2, rx * 0.96, ry, GOLD, z - 0.02, { bias: b });
  px.part(); const id = px._pid;
  px.ellipse(c[0], c[1], rx, ry, M, z, { vb: 0.08, bias: b, cast: 2 });
  arcSeam(px, c[0], c[1] + 1, rx * 0.9, ry * 0.72, 0.4, Math.PI - 0.4, id);
  rivet(px, Math.round(c[0] - rx * 0.5), Math.round(c[1] - 1), id); rivet(px, Math.round(c[0] + rx * 0.45), Math.round(c[1] - 1), id);
  // the spikes: two flat planes each (the sunward half lit), a bright line up the sunward edge
  for (const [a, bb, tip] of spikes) {
    const mid = [(a[0] + bb[0]) / 2, (a[1] + bb[1]) / 2];
    px.part();
    px.poly([a, mid, tip], M, z + 0.03, { n: [-0.55, -0.4, 0.73], bias: b, cast: 1 });
    px.poly([mid, bb, tip], M, z + 0.03, { n: [0.78, 0.25, 0.58], bias: b, cast: 1 });
    px.line(a[0] + 0.5, a[1], tip[0], tip[1] + 1, M, z + 0.04, { fix: b < 0 ? 3 : 4 });
  }
  void lipK;
};

// the keys of the castle gate: a brass ring on a strap from the belt, three big black iron keys fanned a little
const drawKeys = (px) => {
  const [cx, cy] = RING, z = 4.5;
  px.part(); px.capsule(cx + 1.5, -77.5, 1.2, cx, cy - 3.6, 1.2, LEATHER, z - 0.02, { limb: false });
  for (const a of [-0.78, -0.38, -0.02]) {
    const d = [Math.sin(a), Math.cos(a)], p = [-d[1], d[0]], o = [cx + d[0] * 4.4, cy + d[1] * 4.4];
    px.part(); const id = px._pid;
    // the bow: a round iron loop the ring runs through, a dark hole in it
    px.ellipse(o[0] + d[0] * 2.4, o[1] + d[1] * 2.4, 2.9, 2.7, KEY, z + 0.01, { cast: 0, rot: a });
    px.dot(o[0] + d[0] * 2.4, o[1] + d[1] * 2.4, HOLE, z + 0.02, { unlit: true });
    px.capsule(o[0] + d[0] * 4.5, o[1] + d[1] * 4.5, 1.05, o[0] + d[0] * 14, o[1] + d[1] * 14, 1.05, KEY, z + 0.01, { limb: false, cast: 1 });
    // the bit: two teeth out to the left of the shank
    for (const [t, L] of [[11.2, 3.4], [13.6, 2.6]]) px.capsule(o[0] + d[0] * t, o[1] + d[1] * t, 0.8, o[0] + d[0] * t + p[0] * -L, o[1] + d[1] * t + p[1] * -L, 0.8, KEY, z + 0.012, { limb: false });
    px.line(o[0] + d[0] * 5 - 0.5, o[1] + d[1] * 5, o[0] + d[0] * 11 - 0.5, o[1] + d[1] * 11, KEY, z + 0.015, { fix: 3 });
    px.dot(o[0] + d[0] * 2.4 - 1.6, o[1] + d[1] * 2.4 - 1.4, KEY, z + 0.015, { fix: 4 });
    void id;
  }
  // the ring over the bows
  px.part();
  const N = 14; for (let i = 0; i < N; i++) { const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2; px.capsule(cx + Math.cos(a0) * 4.4, cy + Math.sin(a0) * 4.4, 0.9, cx + Math.cos(a1) * 4.4, cy + Math.sin(a1) * 4.4, 0.9, BRASS, z + 0.03, { limb: false, cast: 0 }); }
};

// one arm: ONE limb tube (shoulder, elbow, wrist), dark steel; the near forearm gets its lit vambrace and gold band
const drawArm = (px, s, e, h, z, near) => {
  px.part(); const arm = px._pid;
  px.limb([s, e, h], near ? [7.8, 7.4, 6.4] : [7.4, 7, 6], STEEL_D, z, { bias: near ? 0 : -1 });
  const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  if (near) {
    px.part(); const vb = px._pid;
    px.capsule(e[0] + ux * 3, e[1] + uy * 3, 6.6, h[0] - ux * 2, h[1] - uy * 2, 5.8, STEEL, z + 0.01, { limb: false });
    const c = [h[0] - ux * 5, h[1] - uy * 5];
    px.line(c[0] + uy * 5.6, c[1] - ux * 5.6, c[0] - uy * 5.6, c[1] + ux * 5.6, GOLD, z + 0.02, { fix: 3 });
    void vb;
  } else {
    const c = [h[0] - ux * 5, h[1] - uy * 5]; seam(px, c[0] + uy * 5.4, c[1] - ux * 5.4, c[0] - uy * 5.4, c[1] + ux * 5.4, arm, [ux, uy]);
  }
  px.part(); const cop = px._pid;
  px.ellipse(e[0], e[1], near ? 7 : 6.5, near ? 7 : 6.5, near ? STEEL : STEEL_D, z + 0.03, { bias: near ? 0 : -1, vb: 0.25, cast: 1 });
  rivet(px, Math.round(e[0]), Math.round(e[1]), cop);
};

// ---- the figure ------------------------------------------------------------------------------------
export const draw = (px, take) => {
  const T = typeof take === "string" ? TAKES.find((t) => t.id === take) : take;
  // the cloak down his back: it shows at screen right of the body and between the legs
  px.part(); const ck = px._pid;
  px.poly([[-19, -115], [21, -115], [29, -82], [31, -34], [26, -24], [19, -28], [11, -23], [3, -28], [-5, -23], [-13, -27], [-20, -26], [-24, -60], [-24, -96]], NAVY_D, 0.5, { round: 0.85, floor: 1 });
  for (const [ax, ay, bx, by] of [[25, -80, 28, -30], [14, -60, 12, -26], [-2, -55, -3, -26], [-17, -70, -18, -30]]) px.toneLine(ax, ay, bx, by, -1, ck);
  px.toneLine(20, -76, 22, -32, 1, ck);
  // the far arm behind the body (h1) or across it (h2)
  if (T.far.z < 4) drawArm(px, SF, T.far.e, T.far.h, T.far.z, false);
  // legs: the far one a tone down; the near foot a little lower on screen than the far
  drawLeg(px, HIPF, KNEEF, ANKF, 2, -1, [ANKF[0], ANKF[1], 0.95]);
  drawLeg(px, HIPN, KNEEN, ANKN, 3, 0, [ANKN[0], ANKN[1], 1]);
  // the tabard behind the plate (it shows a pixel or two at the sides), the breastplate over it
  px.part(); px.poly([[-18.5, -114], [19.5, -114], [24, -100], [20.5, -79], [-19.5, -79], [-23.5, -100]], NAVY, 4.1, { round: 0.85, floor: 1 });
  px.part(); const chest = px._pid;
  px.poly([[-16, -113.5], [17, -113.5], [21.5, -100], [18, -82], [-17, -82], [-21, -100]], STEEL, 4.3, { round: 0.92, ny: -0.12, cast: 1 });
  px.ellipse(-1, -100, 19, 13, STEEL, 4.31, { weld: 6 });
  px.line(-14, -109, -13, -86, STEEL, 4.33, { fix: 4 });            // the board's lit line down the sunward side
  px.line(15.5, -108, 14.5, -86, STEEL, 4.33, { fix: 1 });          // and its dark line down the other
  seam(px, -4, -111, -4.5, -84, chest, [1, 0]);                     // the keel
  rivet(px, -16, -104, chest); rivet(px, 16, -104, chest); rivet(px, -13, -86, chest); rivet(px, 14, -86, chest);
  // the tabard's skirt: navy to the hem, split at the front, the gold line down it, three folds
  px.part(); const sk = px._pid;
  px.poly([[-18, -80], [19, -80], [23.5, -59], [15, -56], [4, -58], [-1, -60], [-3.5, -55.5], [-13, -56], [-22.5, -59]], NAVY, 4.2, { round: 0.9, cast: 2 });
  for (const [ax, ay, bx, by] of [[-11, -76, -15, -58], [8, -76, 11, -58], [15, -75, 19, -60]]) px.toneLine(ax, ay, bx, by, -1, sk);
  px.toneLine(-1, -70, -1.5, -59, -1, sk); px.toneLine(3, -74, 5, -59, 1, sk);
  px.line(-3, -77, -3.5, -57, GOLD, 4.22, { fix: 3 });
  shade(px, -24, -56, 25, -51, -1, (k) => px.z[k] < 4 && px.m[k] === NAVY_D);   // the hem's shade on the thighs
  // the belt and its buckle (left of centre)
  px.part(); px.poly([[-17.5, -82.5], [19, -82.5], [19.4, -76.5], [-17.9, -76.5]], LEATHER, 4.25, { round: 0.9, cast: 1 });
  px.part(); px.rect(-8, -83, 7, 7, GOLD, 4.3, { fix: 3 }); px.rect(-6, -81, 3, 3, LEATHER, 4.31, { fix: 0 }); px.rect(-8, -83, 7, 1, GOLD, 4.32, { fix: 4 });
  drawKeys(px);
  drawHead(px, T.face);
  // the far pauldron (dark steel, one spike leaning outward)
  drawPauldron(px, PF, 10.5, 9.5, STEEL_D, 4.65, -1, [[[-27.5, -116.6], [-20.5, -119.6], [-31, -138]]]);
  if (T.far.z >= 4) drawArm(px, SF, T.far.e, T.far.h, T.far.z, false);
  // the halberd, then the near arm, the great two-spiked pauldron, and the fists ON the haft
  drawHalberd(px, T.halb);
  drawArm(px, SN, T.near.e, T.near.h, 8, true);
  drawPauldron(px, PN, 13.5, 11, STEEL, 8.1, 0, [[[21.5, -120], [28, -117.6], [26, -141]], [[28.6, -117.2], [33.6, -113.4], [36, -133]]]);
  const ha = Math.atan2(T.halb.d[1], T.halb.d[0]);
  const ffz = T.far.z < 4 ? 4.7 : T.halb.z + 0.2;
  // the far hand: on the haft (h2), or a fist resting on the belt by the key ring (h1)
  fist(px, T.far.h[0], T.far.h[1], 6.2, 5.2, T.far.z < 4 ? 0.3 : ha, STEEL_D, ffz, { bias: -1 });
  fist(px, T.near.h[0], T.near.h[1], 6.6, 5.4, ha, STEEL_D, T.halb.z + 0.4);
};

// a take, sculpted and lit: { data, w, h, ox, oy } (no DOM: scripts can use it)
export const sculpt = (id) => { const px = newPix(BOX); draw(px, id); return finish(px); };
// the same as a canvas (browser)
export const canvas = (id) => canvasOf(sculpt(id));
