// The hero rig: CAPTAIN HALE (picked idle: concept/hero-new-hale-face-3.js) animated on the game's skeleton.
// Poses are the game's own: src/render/pix/fig-captain.js's CLIPS (idle, walk, attack, sweep, spin) are imported and only
// rescaled to this build (shorter legs, a longer body); the halberd's angle is the game's `haftAngle` read from
// THIS skeleton's near forearm, its far hand solved onto the haft (or onto the belt) with rig.js `ik`, as the game
// does. concept/hero-rig.js draws it. Brief: art/briefs/hero-rig-artist.md.
// Fourth pass: + idle (the game's, 8 f 1800 ms), sweep (the game's six-frame Halberd Sweep, 600 ms), levy (Sound the
// Levy, keyed here: the horn from his belt to his mouth in the free hand, chest filled, blown, lowered; 14 f 1300 ms).
// drawSide and the stamps are exported for the cutscene file (concept/hero-rig-hale-cut.js): it passes springs (o.S),
// late trunk stamps (o.dl) and the rolling boot (o.roll).
import { Sheet, R, bake, checkSide, viewPose, checkView, straightWalk } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-hale-face-3.js";
import { CLIPS as BK } from "./hero-new-hale-back.js";
import { CLIPS as GAME, haftAngle } from "../src/render/pix/fig-captain.js";

export const NAME = "Captain Hale on the game's skeleton";
// x / y: the blade's smear only (free-flying light, exempt from the loose-part check through FX)
// e / f / j: the levy horn (an ox horn: dark, body, lit), banded in the gold G / g at its bell and mouthpiece
// skin lightened (owner, Hale's session: "lets also lighten up his skin tone"): the same warm ramp a step lighter, a weathered man
// (was s #8a5a4c / S #b5836a / k #d2a486; Wren's lightened skin #b27a62 / #e2aa84 / #f0c69c for reference)
export const LEGEND = { ...L0, s: "#a87060", S: "#d6a07e", k: "#ecbf98", x: "#f2f6fc", y: "#c8d2e4", e: "#8a6a46", f: "#cfb486", j: "#efe0b8" };
export const FX = "xy";
// steel on a tube (legs, fists, halberd fittings): lit body, light patch, the dark tone only on the lower-right edge
// (owner, third pass: "lighten up his armor again")
const STEEL = { d: "d", b: "l", l: "w" }, STEEL_M = { d: "d", b: "m", l: "l" };
const F0 = IDLE.idle.frames[0], FBL = IDLE.idle.frames[4], B0 = BK.stand.frames[0];   // frame 4 = the idle's blink
// cut(rows, { row: [x0, x1] }): the cells in those ranges, "." elsewhere; column 0 = the smallest x0
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
const span = (y0, y1, f) => { const o = {}; for (let y = y0; y <= y1; y++) o[y] = f(y); return o; };

// ---- his bones, in this figure's pixels: hips 15 above the ground (the idle's short greaves under a long body),
// the shoulders 20 above the hips. Second pass: in the side view the hips sit 1.6 px either side of the centre (the
// game's walk: the feet's paths almost on one line, so the legs scissor and pass); the shoulders stay three-quarter wide.
// FRONT / BACK set their own hip width (viewPose hipW).
// Hale's session (owner: "his knees ... seem to sit really low"): the knee a little higher up the leg (thigh 6.8 / shin 6.5 ->
// 6.2 / 7.1, the same hip height), so the knee reads at about the middle of the leg below the tabard
export const BONES = { thigh: 6.2, shin: 7.1, ankle: 2.4, spine: 20, neck: 2, upper: 7.2, fore: 6.8, shN: -5.5, shF: 6.5, hipN: -1.6, hipF: 1.6 };
// STANDING (owner: "something about his posture in standing makes it look like hes about to pee himself. Maybe the knees read turned
// in?"): with the walk's narrow hips (+-1.6, so the side walk's feet pass on one line) and the guard's feet set apart, the legs ran in
// from the feet to the hips like an A, the knees closer together than the ankles. The standing clips (idle, attack, sweep, levy, the
// cutscene's standing clips) stand on Aldric's kind of hips: each foot under its own hip, the legs straight down, a gap between them.
export const STAND_BONES = { ...BONES, hipN: -3.1, hipF: 3.3 };
// his legs are 0.72 of the game figure's (13.3 vs 18.6); the first pass scaled strides by that and the walk read stiff at
// 1x, so strides and lifts keep 0.9 of the game's numbers (the hips' sink 0.8)
const LK = 1.0, DK = 0.8;
const adapt = (p, spread = true) => {
  const o = { ...p }, k = spread ? 0.85 : 0;
  if (o.fN) o.fN = [o.fN[0] * LK + BONES.hipN * k, o.fN[1] * LK];
  if (o.fF) o.fF = [o.fF[0] * LK + BONES.hipF * k, o.fF[1] * LK];
  if (typeof o.drop === "number") o.drop *= DK;
  if (typeof o.grip === "number") o.grip *= 0.9;
  return o;
};
const clipOf = (c, spread = true) => ({ ...c, pose: (ph) => adapt(c.pose(ph), spread) });

// ---- stamps cut from the picked idle (column 0 = idle x 11 for the head and torso) ----
const HEAD_R = { 4: [17, 20], 5: [15, 22], 6: [14, 23], 7: [14, 23], 8: [11, 26], 9: [11, 27], 10: [11, 26], 11: [12, 25], 12: [14, 23], 13: [14, 23], 14: [14, 23], 15: [14, 23], 16: [14, 23], 17: [15, 22] };
const HEAD = cut(F0, HEAD_R), HEAD_BLINK = cut(FBL, HEAD_R);
// the mouth (stamp row 13, columns 8-9: the rose "oo" under the moustache): open = dark red (art/HERO-DIRECTION.md "Draft
// face rules": an open mouth is dark red), half = one rose and one dark
const mouthed = (rows, m) => rows.map((r, j) => (j === 13 ? r.slice(0, 8) + m + r.slice(10) : r));
export const headOf = (blink, mouth = 0) => { const h = blink ? HEAD_BLINK : HEAD; return mouth > 0.66 ? mouthed(h, "rr") : mouth > 0.33 ? mouthed(h, "or") : h; };
// the CHEST with the arms painted out: gorget line, breastplate (two lames), belt. Pinned to C (idle x 18, row 20).
// The navy skirt below it is drawn as a poly on P that swings with the legs (skirt() below).
const CHEST = cut(F0, { ...span(18, 28, () => [14, 23]), 29: [13, 23], 30: [13, 23] });   // col 0 = idle x 13
const CHEST_B = cut(B0, { 20: [10, 20], ...span(21, 31, () => [10, 19]), 32: [10, 20], 33: [10, 21] });   // back row r = idle r - 2
// the gold LOZENGE on the skirt, as the picked idle draws it (1-3-5-3-1): never a cross (owner: no religious symbols)
const DIAMOND = ["..G..", ".GGG.", "GGGGg", ".GGg.", "..g.."];
const PAUL_N = cut(F0, { 18: [7, 14], 19: [7, 14], ...span(20, 24, () => [6, 14]) });   // anchor idle (10, 21)
const PAUL_F = cut(F0, span(19, 23, () => [23, 28]));                                   // anchor idle (25, 21)
const BOOT = ["anNNNna.", "annNNNNa", "aaaaaaaa"], BOOT_TOE = ["anNNa...", "aNNNNa..", ".annNNa.", "..aaaa.."], BOOT_HEEL = [".......a", "anNNNNNa", "annNNNa.", "aaaaa..."];
// THE FEET, toward us / away (owner: "the feet have some pixels that go towards the middle when his foot hits the ground. Makes him look
// pidgeon toed. Aldric has the same issue"). CAUSE: Aldric's planted stamps were 8 px wide on anchor column 4, so they reached 4 px to
// the screen-left of the shin's centre and 3 px to the right, and the SAME stamp was used for both feet: on the screen-right foot the
// extra column pointed in toward the middle, and it appeared only at footfall (the lifted stamps are 7 wide on column 3, centred).
// FIX: odd-width planted stamps centred on the shin (9 wide on column 4; since the slimmer views, 7 wide on column 3), so both feet
// point straight ahead / away, symmetric about each shin; the light stays on the upper left in the letters only.
const FOOT_F2 = [".aNNNa.", "aNNNNNa", "anNNNna", "aaaaaaa"], FOOT_F2U = [".aNNNa.", "anNNNNa", ".aaaaa."];   // toward us
const HEEL = [".annna.", "annnnna", "anNnnna", "aaaaaaa"], HEEL_U = [".annna.", "annnnna", ".aaaaa."];          // from behind
const BOOT_F = [".aNNNa.", "anNNNna", "aaaaaaa"], BOOT_B = [".annna.", "anNNNna", "aaaaaaa"];
// from behind (concept/hero-new-hale-back.js: its row r is the idle's r - 2): the helm's bowl, brim and coif; the back
// plate, belt and skirt with the arms painted out; both pauldrons
const HEAD_B = cut(B0, { 6: [13, 16], 7: [11, 18], 8: [10, 19], 9: [10, 19], 10: [7, 22], 11: [6, 23], 12: [7, 22], 13: [8, 21], 14: [10, 19], 15: [10, 19], 16: [10, 19], 17: [10, 19], 18: [10, 19], 19: [11, 18] });
// a TRUE FRONT head for the walk toward us (fourth pass): the kettle helm's dome and brim seen straight on (a ring lit on
// its left, the brim's underside dark steel over the face so the navy lashes stand clear), both eyes (2-px navy lash over a
// steel glint and the brown iris), the grey moustache and the rose mouth, the mail coif down both cheeks. In the idle's own
// letters, light from the upper left: the right half a tone darker (shaded skin, the iris without its glint row's light skin);
// never a mirrored half.
export const HEAD_F = [
  ".......aaaa.......",
  ".....aamlwmaa.....",
  "....amllwwmmda....",
  "....amllmmmdda....",
  "..aaamlmmmmddaaa..",
  ".amlwlaaaaaaammda.",
  "amlllllmmmmmmmddda",
  ".aammmmmmmmmdddaa.",
  "...adddddddddda...",
  "...amSaaSSaasda...",
  "...amSliSSlisda...",
  "...amSSSkSSssda...",
  "...amSllllllsda...",
  "....adsSoossda....",
];
const PAUL_BN = cut(B0, span(20, 26, () => [19, 26]));   // + its bottom navy row (owner: the dark line separating it from the arm / body from behind)   // the near (screen right) pauldron, anchor back (22, 22)
const PAUL_BF = cut(B0, span(21, 25, () => [3, 10]));    // the far one, anchor back (7, 22)

// ---- the halberd: one size in every pose. Hale's session (owner: "make the halberd more like the game today version, with the
// way he holds it too"): the GAME's halberd (src/render/pix/fig-captain.js): a long slim wooden haft, a small head (spear point,
// crescent axe blade, back hook, the red tassel at the collar), longer than he is tall; carried SLANTED across the body as the
// game's idle and march hold it (butt low by his back foot, the head up past his near shoulder, clear AHEAD of his face) ----
const LEN = 60, GRIP = 24, HK = 0.95;
// a point along the haft: t from the near fist toward the tip, s across it (+ = the blade's side)
const along = (hd, a, bs = 1) => { const d = [Math.sin(a), -Math.cos(a)], n = [-d[1] * bs, d[0] * bs]; return (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s]; };
// The head is drawn in the GAME's own coordinates (T(t, s): t along the pole, 31 = the tip; s across, + = the blade side), scaled
// by HK, so it is the game's drawing turned with the haft in every pose and view (never a turned bitmap).
const BLADE = { d: "m", b: "l", l: "l" }, IRON = { d: "d", b: "m", l: "l" }, WOOD = { d: "n", b: "N", l: "N" };
const halberd = (sh, hd, a, butt, z, o = {}) => {
  const len = o.len ?? LEN, B = along(hd, a, o.bs ?? 1), tipT = butt + len, T = (t, s = 0) => B(tipT - (31 - t) * HK, s * HK);
  sh.tube([B(butt), T(19)], 1.9, o.wood ?? WOOD, z, { lit: () => true });                                            // the slim haft
  sh.tube([B(butt), B(butt + 1.3)], 1.7, IRON, z + 0.01, { lit: () => true });                              // the butt's ferrule
  // (one solid pale blade and a short hook: at this size the game's thin crescent and long hook broke into a cross-like mark)
  sh.poly([T(19.6, -0.8), T(21.6, -0.8), T(21, -3.6), T(19.8, -4.4)], IRON, z + 0.05);                      // the back hook
  sh.poly([T(24.2, 0.8), T(25.8, 3.8), T(25, 7.4), T(21.4, 8.8), T(17, 7.6), T(17.6, 5.6), T(19, 3.4), T(18.4, 0.8)], BLADE, z + 0.06);   // the crescent axe blade
  sh.line(T(24.4, 3.4), T(23.8, 6.4), "w", z + 0.065);                                                     // its top edge in the light
  sh.tube([T(18), T(21.4), T(26), T(31)], [1.7, 1.5, 1.2, 0.5], IRON, z + 0.07, { lit: () => true });     // the socket and the spear point
  const w = R.clamp(o.tw ?? 0, -3, 3), t0 = T(14.6, 0.3), t1 = [t0[0] + w * 0.6 - 0.4, t0[1] + 3], t2 = [t0[0] + w * 1.1, t0[1] + 5.6];
  sh.tube([t0, t1, t2], [1.1, 1.4, 0.8], "rRP", z + 0.09);                                                // the red tassel at the collar
};
const fist = (sh, hd, z) => sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2.5, STEEL, z);

const W = 92, H = 80, OX = 36.5;
// ---- shared pieces of the second pass ----
// a leg: ONE steel tube that tapers (cuisse 3.3 > knee 3.0 > greave 2.6: 5-6 px of colour, the idle's width), the knee
// cop a separate plate over it, the leather boot (toe-off on a lifted, trailing foot)
// SIR ALDRIC'S LEGS (owner: "still dont love the knee pads actually, can you look at aldrics legs and take what you can from there?";
// concept/hero-rig-aldric.js `leg` / `legPoly`): ONE plated leg drawn as a polygon round hip, knee, mid-shin and ankle, its half-widths
// 3.5 / 3 / 3 / 3.5 (thigh wide, the knee narrower, the greave flaring a little to the ankle), in mid steel (d / m / l, lit on its
// upper-left edge), and a SMALL knee plate (r 1.8) welded into it (one harness: no line where they join), so the knee reads as a
// gentle bend with a glint, not a pad
// (owner, after the Aldric legs: "lighten up the steel"): Aldric's leg SHAPE, knee plate and feet, in Hale's own lighter steel (lit body,
// a light patch, the dark only on the lower-right edge), so the legs read about as light as his breastplate
const LEG_STEEL = { d: "d", b: "l", l: "w" };
const legPoly = (sh, pts, half, z, o) => {
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
  const ns = pts.map((pt, i) => { const a = nrm(pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, Math.max(1, i))]), b = nrm(pts[Math.min(i, pts.length - 2)], pts[Math.min(pts.length - 1, i + 1)]); const m = [a[0] + b[0], a[1] + b[1]], L = Math.hypot(...m) || 1; return [m[0] / L, m[1] / L]; });
  const L = pts.map((pt, i) => [pt[0] + ns[i][0] * half[i], pt[1] + ns[i][1] * half[i]]), Rr = pts.map((pt, i) => [pt[0] - ns[i][0] * half[i], pt[1] - ns[i][1] * half[i]]);
  return sh.poly([[pts[0][0] - half[0], pts[0][1] - 1.5], ...L.slice(1), ...Rr.slice(1).reverse(), [pts[0][0] + half[0], pts[0][1] - 1.5]], LEG_STEEL, z, o);
};
const plateLeg = (sh, h, k, an, z, kneeAt, half = [3.5, 3, 3, 3.5]) => {
  const mid = [k[0] * 0.45 + an[0] * 0.55, k[1] * 0.45 + an[1] * 0.55];
  legPoly(sh, [h, k, mid, an], half, z, { body: "harness", weld: 4, lit: () => true });
  if (kneeAt) sh.tube([kneeAt, [kneeAt[0] + 0.01, kneeAt[1]]], 1.8, LEG_STEEL, z + 0.05, { body: "harness", weld: 2.5, lit: () => true });
};
const legSide = (sh, h, k, an, z, lift, roll = null) => {
  plateLeg(sh, h, k, an, z, [k[0] + 0.9, k[1] - 0.2]);
  // the boot: heel first as the leading foot comes down (toe up), flat while planted, pushing off on the toe behind
  if (roll != null) return bootPoly(sh, an, roll, z + 0.2);
  const toe = lift > 0.5 && k[0] - an[0] > 1.5, heel = !toe && an[0] - h[0] > 3 && lift < 1.2;
  if (toe) sh.stamp(BOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 3 });
  else if (heel) sh.stamp(BOOT_HEEL, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 3 });
  else sh.stamp(BOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 2 });
};
// THE KNEE COP (owner, Hale's session: "his knees ... are square, and seem to sit really low"): a small ROUND plate (about 5-6 px)
// set ON the knee joint itself, riding with it: a steel disc in the navy line, a glint on its upper left, its lower right in shade
const kneeCop = (sh, at, z) => {
  sh.tube([at, [at[0] + 0.01, at[1]]], 2.6, { d: "d", b: "m", l: "l" }, z, { lit: () => true });
  sh.dot(at[0] - 0.7, at[1] - 0.8, "w", z + 0.01);
};
// the navy skirt from the belt to the knee: one cloth (body "skirt"), its hem carried by the knees so the stride swings it,
// a beat late at the back; the gold hem and diamond ride on it
const skirt = (sh, P, top, kA, kB, lagX, z, o = {}) => {
  const fw = Math.max(kA[0], kB[0]), bk = Math.min(kA[0], kB[0]), hy = P[1] - 0.6, w = o.w ?? 7.4;
  const front = Math.min(o.maxFront ?? 1e9, Math.max(P[0] + w, fw + 2.6)), back = Math.min(P[0] - w, bk - 2.6) + R.clamp(lagX, -2.5, 2.5);
  const open = R.clamp((fw - P[0]) * 0.35, 0, 1.6);   // the leading knee lifts the front of the hem and opens it
  const pts = [[top[0] - w + 0.2, top[1]], [top[0] + w - 0.2, top[1]], [front, hy - 0.4 - open], [(front + P[0]) / 2, hy + 0.4 - open * 0.5], [(back + P[0]) / 2, hy + 0.4], [back, hy - 0.4]];
  sh.poly(pts, "bBc", z, { body: "skirt" });
  sh.line([back + 2.2, hy - 1], [front - 2.2, hy - 1], "G", z + 0.01);
  // (owner: no gold diamond on the tabard; a plain blue tabard with its gold hem)
};
// the cloak: a chain hanging from the back of his shoulders whose tail lags the chest by two beats and overshoots
const soft = (v, lim) => lim * Math.tanh(v / lim);   // a soft limit: a tip is thrown far, never snapped flat at a wall
// THE HALF-CAPE (owner, v10, with art/briefs/ref/hale-cape-ref.png for the cut): worn off his LEFT shoulder only, covering that
// shoulder, its pauldron and the upper arm, hanging in long folds to about the knee, longer at the back; held by two leather straps
// crossing the chest to the other hip. The tabard's blue (b / B / c), the turned edge's lining a darker line inside it.
// SIDE VIEW (his left is the far side): the cloth behind him (z 0.5) shows past his back and ahead of his chest, its rear hem the
// longer; a cap of the same cloth (z 4.65) drapes over the far pauldron and upper arm; the straps run from under it across the chest.
const cloak = (sh, F, z, side = -1, throwX = 0, Cl = null, o = {}) => {
  const { sk, lag1, lag2 } = F, { P } = sk, C = Cl || sk.C;
  const v1 = sk.C[0] - lag1.C[0], v2 = lag1.C[0] - lag2.C[0], vy = P[1] - lag2.P[1];
  const lim = o.lim ?? 4, sway = (sk.p.sway || 0) * 0.7, tip = R.clamp(-(v1 * 1.6 + v2 * 2.2) + sway + throwX, -lim, lim), mid = R.clamp(-(v1 * 1.2 + v2 * 0.8) + sway * 0.5 + throwX * 0.35, -lim * 0.6, lim * 0.6);
  const lift = R.clamp(-vy * 1.2, -1.5, 1.5) - Math.min(3, Math.abs(throwX) * 0.45), X = (x) => C[0] - x, cu = o.cap ?? 0;   // a big throw flares the hem up
  // the body of the cape behind him: from the back of his neck over the far side, the back hem at the knee, the front hem shorter
  sh.poly([[X(2), C[1] - 1.2], [X(-9.5), C[1] + 0.6], [X(-10.6) + tip * 0.3, C[1] + 8], [X(-10.2) + tip * 0.7, P[1] + 2 + lift * 0.5], [X(-6) + tip * 0.8, P[1] + 3.6 + lift * 0.6],
    [X(4) + tip, P[1] + 5.4 + lift], [X(10.5) + tip, P[1] + 4.2 + lift], [X(11.4) + mid, P[1] - 3], [X(9.5) + mid * 0.5, C[1] + 6], [X(6), C[1] - 0.4]], "bBc", z, { body: "cape" });
  sh.line([X(-9.6) + tip * 0.3, C[1] + 7], [X(-9.4) + tip * 0.7, P[1] + 1.4], "b", z + 0.01);   // the lining where it turns at the front
  // the leather straps: from the cape's shoulder across his chest to the near hip
  sh.tube([[X(-6.5), C[1] + 1.4], [X(3.2), P[1] - 9]], 1.3, "nNN", 4.62, { lit: () => true });   // seen from the side the two read as one band
  // the cap over the far shoulder, pauldron and upper arm (the cloth of the same cape: no line where they join)
  // cu (the attack): the far hand has come OUT from under it: the cap's hem lifts off the arm and swings back over the shoulder
  sh.poly([[X(-2.6), C[1] - 2.2], [X(-7.6), C[1] - 2.4], [X(-10.2) + cu * 0.6, C[1] + 0.4 - cu], [X(-10.8) + mid * 0.3 + cu * 2.2, C[1] + 6.6 - cu * 3], [X(-7.2) + mid * 0.4 + cu * 2.6, C[1] + 8.4 - cu * 3.4], [X(-3.4) + cu * 1.6, C[1] + 6.2 - cu * 2.6], [X(-2.4), C[1] + 1]], "bBc", 4.65, { body: "cape" });
};
// the blade's smear on the fastest frames (fig-captain.js fx): a pale fan from where the haft was a beat ago to now
// dir "up": the attack's rising blade (the angle falls); "down": the Halberd Sweep coming round (the angle rises)
const smear = (sh, F, a, len, z, dir = "up") => {
  const L = dir === "up" ? F.at(F.ph - 0.1) : F.lag1, a0 = haftAngle(L), [hx, hy] = F.sk.hdN, [gx, gy] = L.hdN;
  if ((dir === "up" ? a0 - a : a - a0) < 0.5) return;
  const n = 8, at = (t, r) => { const q = a0 + (a - a0) * t; return [gx + (hx - gx) * t + Math.sin(q) * r, gy + (hy - gy) * t - Math.cos(q) * r]; };
  const out = [], inn = [];
  for (let i = 0; i <= n; i++) { const t = 0.3 + 0.7 * (i / n); out.push(at(t, len)); inn.unshift(at(t, len - len * 0.35 * ((i / n) ** 1.3) - 1)); }
  sh.poly([...out, ...inn], { d: "y", b: "x", l: "x" }, z, { noLine: true });
};

// THE LEVEL SWEEP (Hale's session, owner: "instead of thrusting up ... more of a horizontal sweep"): the halberd held level in both
// hands and swung round him at waist height. p.yaw = its heading on the ground (0 = ahead / screen right, +pi/2 = toward us,
// pi = behind him / screen left, -pi/2 = away), seen from the board's camera as an ellipse (YS of the width); p.tilt blends it
// back to the standing slant. Returns the haft's screen angle, its length factor and a depth (+1 toward us, -1 away).
const YS = 0.38;
const levelHaft = (p, aG) => {
  const th = p.yaw, dx = Math.cos(th), dy = YS * Math.sin(th), kL = Math.hypot(dx, dy), aL = Math.atan2(dx, -dy), tl = R.clamp(p.tilt ?? 0, 0, 1);
  let dA = aL - aG; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
  return { a: aG + dA * (1 - tl), k: kL + (1 - kL) * tl, dep: Math.sin(th) * (1 - tl) };
};
// away from us the halberd passes behind his body but OVER the cape hanging at his back (owner: on the wind-up "it looks like it goes
// under his cape"): z 0.7, above the cape (0.5), under the legs and torso
const depZ = (dep) => (dep > 0.25 ? 7.6 : dep < -0.25 ? 0.7 : 5.4);
// the sweep's smear: a pale band along the ellipse the head travels, from its heading a beat ago (prev) to now, in front of him
// where that arc comes toward us, behind him where it runs away (FX letters, no line)
const levelSmear = (sh, hd, th0, th1, r, z0) => {
  if (Math.abs(th1 - th0) < 0.7) return;
  const n = 10, at = (t, rr) => { const q = th0 + (th1 - th0) * t; return [hd[0] + Math.cos(q) * rr, hd[1] + YS * Math.sin(q) * rr]; };
  const out = [], inn = [];
  for (let i = 0; i <= n; i++) { const t = 0.15 + 0.85 * (i / n); out.push(at(t, r)); inn.unshift(at(t, r * (0.82 - 0.3 * (i / n) ** 1.2))); }
  const mid = Math.sin((th0 + th1) / 2), z = z0 ?? (mid > 0 ? 7.55 : 0.25);   // under the halberd either way
  sh.poly([...out, ...inn], { d: "y", b: "x", l: "x" }, z, { noLine: true });
};
// THE EDGE LEADS (owner: "the blade looks like its not facing the right way ... like hes striking them with the back of it"):
// p.edge = which side of the haft the axe blade is on (+1 the standing hold's, -1 the level swing's, where its cutting edge leads
// the sweep and the hook trails). Keyed through 0 where the haft turns (gather, settle), so the head ROLLS edge-on (the blade drawn
// narrower) instead of popping across; never thinner than 0.3. A mirrored frame flips it back (the drawing is flipped).
const edgeBs = (e, mir = false) => { const v = e == null ? 1 : Math.sign(e || 1) * Math.max(0.3, Math.abs(e)); return mir ? -v : v; };
// the levy horn: a small curved ox horn held at `hd` (the far fist), its mouthpiece end `back` px behind the fist along `ang`
// (0 = straight forward, negative = up), curling up toward the bell; a gold band at the bell and at the mouthpiece
const horn = (sh, hd, ang, z, o = {}) => {
  const u = [Math.cos(ang), Math.sin(ang)], n = [u[1], -u[0]], bk = o.back ?? 3.2, L = o.len ?? 6.4, cu = o.curl ?? 1.4;
  const at = (t, s = 0) => [hd[0] + u[0] * t + n[0] * s, hd[1] + u[1] * t + n[1] * s];
  const pts = [at(-bk, -0.3 * cu), at(-bk * 0.3, 0.1 * cu), at(L * 0.45, 0.45 * cu), at(L, cu)];
  sh.tube(pts, [1.3, 1.8, 2.5, 3.3], "efj", z, { lit: (q) => q < 0.7 });
  sh.line(at(L + 0.4, cu - 3), at(L + 0.4, cu + 3), "G", z + 0.01);   // the gold rim across the bell's mouth
  sh.dot(...at(-bk * 0.55, -0.2 * cu), "G", z + 0.02);
  return at(L + 0.6, cu * 1.1);   // the bell's mouth
};
// where the horn hangs: the front of his belt (the levy's hand takes it from here)
const HORN_AT = (P) => [P[0] + 4.4, P[1] - 7], HANG = 1.75, HANG_O = { back: 1.4, len: 4.6, curl: 1 };
// THE BLUE FEATHER (owner: "can you add a blue feather to hale?"): one feather set in the helm's band at the back of the crown,
// on his LEFT (away from the halberd), sweeping up and back, ~8 px, 2-3 px wide at its widest; the tabard's blues (b / B / c) in the
// navy line, lit on its upper-left edge, a pale quill down it ending short of the tapered tip. R0 = its root on the crown, [vx, vy]
// its rest line, [tx, ty] the tip's throw (lag or spring). One design projected per view by the caller.
const feather = (sh, R0, vx, vy, tx, ty, z) => {
  // a gentle curve: the vane bows out (up / forward of its line) and the tip carries the throw; 3 px of colour at its widest
  const L = Math.hypot(vx, vy) || 1, nx = -vy / L, ny = vx / L, bow = 1.3;
  const at = (t) => [R0[0] + vx * t + tx * t * t + nx * bow * Math.sin(Math.PI * t), R0[1] + vy * t + ty * t * t + ny * bow * Math.sin(Math.PI * t)];
  const pts = [at(0), at(0.28), at(0.55), at(0.82), at(1.08)];
  // light blue over its upper / outer half, mid blue the rest, the dark blue only as the 1-px shade on its lower edge
  sh.tube(pts, [1.5, 3.3, 3, 1.7, 0.4], { d: "b", b: "B", l: "c" }, z, { lit: () => true, tone: (i, j, ch, T) => {
    if (ch === T.d) return null;   // the 1-px shade on its lower edge stays
    const A = [sh.gx(pts[0][0]), sh.gy(pts[0][1])], Bq = [sh.gx(pts[4][0]), sh.gy(pts[4][1])];
    return (Bq[0] - A[0]) * (j - A[1]) - (Bq[1] - A[1]) * (i - A[0]) < 0 ? T.l : T.b; } });   // light over the upper / outer half
  { const q = (t) => { const p = at(t); return [p[0] + nx * 0.3, p[1] + ny * 0.3]; }; sh.line(q(0.3), q(0.74), "w", z + 0.01); }   // the quill, toward the shaded edge so the light half reads   // the pale quill, short of the tip
};
// the feather's throw from the head's motion a beat ago (the board's lag skeletons), or from the cutscene's head spring
const featherThrow = (F, S, gain = 1) => {
  const { sk, lag1, lag2 } = F, sway = sk.p.sway || 0;
  if (S && S.n) return [R.clamp(Math.tanh((S.n[0] * 1.8 * gain + sway * 0.6) / 3) * 3, -3, 3), R.clamp(Math.tanh((S.n[1] * 1.5 * gain) / 2) * 2, -2, 2)];
  const v1 = sk.N[0] - lag1.N[0], v2 = lag1.N[0] - lag2.N[0], w1 = sk.N[1] - lag1.N[1];
  return [R.clamp(-(v1 * 1.6 + v2 * 1.2) + sway * 0.6, -3, 3), R.clamp(-w1 * 1.4, -2, 2)];
};
// the horn's blast: two or three pale arcs leaving the bell (free-flying FX letters), opening as they travel
const blast = (sh, bell, ang, k, z) => {
  for (let i = 0; i < 3; i++) {
    const t = (k * 1.6 + i * 0.34) % 1, r = 2 + t * 6, sp = 0.3 + t * 0.25, a0 = ang - sp, a1 = ang + sp;
    if (k <= 0 || t > 0.95) continue;
    const pts = []; for (let q = 0; q <= 4; q++) { const a = a0 + ((a1 - a0) * q) / 4; pts.push([bell[0] + Math.cos(a) * r, bell[1] + Math.sin(a) * r]); }
    for (let q = 0; q < 4; q++) sh.line(pts[q], pts[q + 1], t < 0.5 ? "x" : "y", z);
  }
};
// the boot as a polygon rolled about the ball (ang > 0: heel up) or the heel (ang < 0: toe up), on a whole-pixel origin
// (the cutscene clips: one shape rolling, not three stamps swapping). Points in grid cells round BOOT's 8 x 3 cells.
const BOOT_PTS = [[-3.45, -2.45], [1.45, -2.45], [3.45, -1.45], [4.45, -0.55], [4.45, 0.45], [-3.45, 0.45]];
const bootPoly = (sh, an, ang, z) => {
  const c0 = Math.round(sh.gx(an[0])), r0 = Math.round(sh.gy(an[1] + BONES.ankle) - 0.0001);
  const pv = ang >= 0 ? [3.2, 0] : [-3, 0], cs = Math.cos(ang), sn = Math.sin(ang);
  const pts = BOOT_PTS.map(([x, y]) => { const dx = x - pv[0], dy = y - pv[1]; return [c0 + pv[0] + dx * cs + dy * sn, r0 + pv[1] - dx * sn + dy * cs]; });
  sh.poly(pts.map(([gx, gy]) => [gx - sh.ox, gy - (sh.h - 0.5)]), "nNN", z, { lit: () => false });
};
// o (all optional): smear (the attack's / sweep's fan), S = spring throws { c: chest, n: head, h: near hand } from the cutscene
// file, dl = [chest, head] delays in ms (the trunk's stamps move on later frames than the hips), ms = the clip's length,
// roll = (F) => [near, far] boot angles (the rolling boot), gain = [cloak, tassel] spring gains
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, hdN, hN, hF, kN, kF, anN, anF } = sk;
  const S = o.S || null, G2 = o.gain || [1, 1];
  // late trunk stamps (cutscene): the chest on C a beat late, the helm on N later still; on the board both are on time
  const late = (ms) => (o.dl ? F.at(F.ph - ms / o.ms) : sk);
  const Cl = late(o.dl ? o.dl[0] : 0).C, Nl0 = late(o.dl ? o.dl[1] : 0).N;
  // the helm SITS on the collar (owner, cutscene walk: "his head being removed"): its height is the late chest's, rounded with
  // it, plus the neck as posed (hy, a nod) - only its x trails; a separately lagged height opened a row between chin and gorget
  const Nl = [Nl0[0], Math.round(sh.gy(Cl[1]) - 0.0001) + Math.round(N[1] - C[1]) - (sh.h - 0.5) + 0.00005];
  // the attack's cape flow: p.cape read a beat late (it swings out with the turn of the sweep, then settles)
  const capeT = p.cape != null ? (F.at(F.ph - 0.09).p.cape ?? 0) : 0;
  cloak(sh, F, 0.5, -1, (S ? soft(S.c[0] * G2[0], 3.5) : 0) + capeT, Cl, { lim: p.cape != null ? 6.5 : 4, cap: p.farOut >= 0.5 ? 1 : 0 });
  // the halberd: the game's grip (angle from the near forearm; butt raised, or planted at rest), or level in the whirlwind
  // The MARCH (owner, third pass: "hold the lance with one hand while walking. More upright"): p.upright = the haft's
  // angle, held nearly vertical in the near fist, its butt kept ~1.5 px off the ground so it bobs with the step
  // p.upK (0..1) blends the derived angle toward the upright one (the attack leaving and returning to the standing guard)
  const LV = p.yaw != null && (p.tilt ?? 0) < 0.999 ? levelHaft(p, p.upright ?? HOLD) : null;
  const a = LV ? LV.a : p.upK != null ? haftAngle(sk) + ((p.upright ?? 0.05) - haftAngle(sk)) * p.upK : p.upright != null ? p.upright : p.level != null ? p.level : haftAngle(sk);
  const lvK = LV ? LV.k : 1, hz = LV ? depZ(LV.dep) : 5.4;
  const plantedButt = R.clamp(hdN[1] / Math.max(0.3, Math.cos(a)) + 0.6, -30, -8), pl = R.clamp(p.plant || 0, 0, 1);
  const butt = LV ? -14 * lvK + (hdN[1] / Math.cos(p.upright ?? HOLD) + 0.6 + 14 * lvK) * R.clamp(p.tilt ?? 0, 0, 1) ** 2 : p.upright != null && p.upK == null ? hdN[1] / Math.cos(a) + 2.5 - 1.9 * pl : p.buttT != null ? p.buttT * 0.9 : -GRIP + (plantedButt + GRIP) * pl;
  // the far arm: on his belt (the march), solved onto the haft (both hands on it), as fig-captain does, FREE (the rig's own
  // far arm from aF: a hail, a point), or carrying the levy horn from the belt (p.horn 0) to his mouth (p.horn 1)
  const hipK = R.clamp(p.hip ?? 0, 0, 1), g0 = along(hdN, a)((p.grip ?? -10) * lvK), belt = [P[0] + 5, P[1] - 9];
  // the attack's far hand: OUT from under the cape and on the haft (farOut >= 0.5), or back under it on his far hip: every frame
  // is one or the other, never half-showing
  const fOut = p.farOut != null ? p.farOut >= 0.5 : null;
  let gp = [g0[0] + (belt[0] - g0[0]) * hipK, g0[1] + (belt[1] - g0[1]) * hipK], side = hipK > 0.5 ? -1 : 1;
  // the acting clips (cutscene file): p.ft = the free hand's target [x, y] from the chest C, its elbow fold p.fs (+1 back)
  if (p.ft) { gp = [Cl[0] + p.ft[0], Cl[1] + p.ft[1]]; side = p.fs ?? 1; }
  if (fOut === false) { gp = [P[0] + 2.5, P[1] - 9.5]; side = -1; }
  else if (fOut) side = 1;
  const hk = p.horn != null ? R.clamp(p.horn, 0, 1) : null;
  if (hk != null) {
    // the mouth: stamp column 8.5, row 13 of the helm (on N); the fist holds the horn 3 px ahead of it, a little low
    // second look (lead): the free arm comes ACROSS IN FRONT of the chest, elbow dropped, the fist at the mouth from the near-front
    // side, so the horn's bell points up and forward clear of the haft and the brim
    const mouth = [Nl[0] + 4.6, Nl[1] - 1], hb = HORN_AT(P);
    const e = hk * hk * (3 - 2 * hk), arc = Math.sin(Math.PI * hk) * 3;   // the hand rises on an arc out in front of the chest
    gp = [hb[0] + (mouth[0] - hb[0]) * e + arc, hb[1] + (mouth[1] - hb[1]) * e]; side = hk < 0.15 ? 1 : -1;   // the fold turns over while the arm is near straight
  }
  const sF2 = [sF[0], sF[1] + 0.4], fa = p.free ? { mid: sk.eF, end: sk.hdF } : R.ik(sF2[0], sF2[1], gp[0], gp[1], BONES.upper, BONES.fore, side);
  // lifting the horn, only the FOREARM comes in front of the chest (from the elbow, low and hidden behind his front, up to the
  // mouth): a whole arm drawn across the breastplate read as a band cutting his trunk in two (owner: "his body separates")
  if (hk != null && hk > 0.3) { sh.tube([sF2, fa.mid], [3.2, 2.8], "bBc", 1, { body: "sleeveF", weld: true }); const vm = [fa.mid[0] + (fa.end[0] - fa.mid[0]) * 0.35, fa.mid[1] + (fa.end[1] - fa.mid[1]) * 0.35];
    sh.tube([fa.mid, vm], [2.8, 2.6], "bBc", 4.5, { body: "sleeveF", weld: true }); sh.tube([vm, fa.end], [2.6, 2.3], STEEL, 4.55); }   // the steel vambrace up to the fist reads apart from the navy and the plate
  else if (fOut) { sh.tube([sF2, fa.mid], [3.2, 2.8], "bBc", 1, { body: "sleeveF", weld: true }); sh.tube([fa.mid, fa.end], [2.8, 2.4], "bBc", 4.5, { body: "sleeveF", weld: true }); }   // the forearm comes out past his chest, under the lifted cape
  else sh.tube([sF2, fa.mid, fa.end], [3.2, 2.8, 2.4], "bBc", fOut === false ? 0.4 : 1, { body: "sleeveF", weld: true });   // under the cape: drawn, hidden
  // lifted, the fist and horn are in FRONT of his face's lower half (held from the near-front side), over the haft
  const fz = fOut === false ? 0.4 : fOut ? Math.max(5.5, hz + 0.1) : hk != null ? (hk > 0.55 ? 6.05 : 5.3) : p.ft ? (p.fz ?? (p.ft[0] < 8 && p.ft[1] > 6 ? 5.3 : 1.2)) : p.free ? (p.fz ?? 1.2) : hipK > 0.5 ? 5.3 : 5.6;
  if (hk != null) {
    // the horn: hanging bell-down from the belt at rest, turned bell-up and forward at the mouth
    const eh = hk * hk * (3 - 2 * hk), ang = HANG + ((p.hornA ?? -0.5) - HANG) * eh;
    const bell = horn(sh, fa.end, ang, hk > 0.05 ? fz - 0.01 : 4.15, { back: HANG_O.back + (3.6 - HANG_O.back) * eh, len: HANG_O.len + (7 - HANG_O.len) * eh, curl: 1 + 0.4 * eh });   // lifted, the mouthpiece reaches back past the fist into his mouth
    if (p.blow) blast(sh, bell, -1.4, p.blow, 5.39);   // up (and a touch forward) from the bell, between the brim and the haft; under the halberd
  }
  // (owner: the horn appears ONLY when he sounds the levy: no horn on his belt in any other clip; levy's first and last frames show it
  // at the belt, in the hand that takes it and puts it back)
  if (p.finger > 0.5) {   // a pointing finger: one steel finger on along the forearm
    const e = fa.mid, h = fa.end, L = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1;
    sh.tube([h, [h[0] + ((h[0] - e[0]) / L) * 3.2, h[1] + ((h[1] - e[1]) / L) * 3.2]], [1.3, 1.1], STEEL, fz);
  }
  if (p.palm > 0.5 && (p.free || p.ft)) {   // the open hand: the fingers carry on past the gauntlet along the forearm
    const e = fa.mid, h = fa.end, L = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, ux = (h[0] - e[0]) / L, uy = (h[1] - e[1]) / L;
    sh.tube([h, [h[0] + ux * 2.4 + (p.palmUp ?? 0) * 0.6, h[1] + uy * 2.4 - (p.palmUp ?? 0)]], [2, 1.5], STEEL, fz);
  }
  fist(sh, fa.end, fz);
  const roll = o.roll ? o.roll(F) : null;
  legSide(sh, hF, kF, anF, 2, p.fF[1], roll && roll[1]); legSide(sh, hN, kN, anN, 3, p.fN[1], roll && roll[0]);
  // the trunk in pieces: skirt on the hips, chest on C (leading or trailing the hips with lean / rx), pauldrons on the
  // shoulders (they counter-swing with the twist), helm on N
  const vx = C[0] - lag1.C[0];
  // in the march the skirt's front stays behind the carried haft (at least 2 px of clear between them)
  const haftX = (y) => hdN[0] - Math.tan(a) * (y - hdN[1]);
  const sc = S ? soft(S.c[0] * 1.6, 2) : -vx * 1.5;
  // the skirt's top always meets the belt under the chest stamp (a big breath lifts the chest 2 px: the skirt stretches up to
  // it, never a hole between belt and skirt: owner, levy "his body separates")
  skirt(sh, P, [C[0] * 0.35 + P[0] * 0.65, Math.min(P[1] - 9.5, Cl[1] + 9.2)], kN, kF, sc, 3.9, { diamond: true, maxFront: p.upright != null && p.upK == null && Math.abs(a) < 0.2 ? haftX(P[1]) - 2.5 : undefined });
  const dC = [Math.round(sh.gx(Cl[0])) - Math.round(sh.gx(C[0])), Math.round(sh.gy(Cl[1])) - Math.round(sh.gy(C[1]))];
  // his bulk (owner: "too thin"): the back plate's edge seen past the breastplate, so the trunk is as deep as the idle's is broad
  sh.poly([[Cl[0] - 4.5, Cl[1] - 1.5], [Cl[0] - 7.6, Cl[1] - 0.6], [Cl[0] - 8, Cl[1] + 4], [Cl[0] - 7.2, Cl[1] + 9.4], [Cl[0] - 4.5, Cl[1] + 9.4]], STEEL_M, 4.1);
  sh.stamp(CHEST, Cl[0], Cl[1], 4.2, { ax: 5, ay: 2 });
  // the breastplate's curve forward (owner: "even thinner now"): the plate swells 2-3 px past the stamp's front at the chest,
  // so chest + pauldron are 16-17 px deep front to back, as stocky as the idle reads
  sh.poly([[Cl[0] + 4.5, Cl[1] - 1], [Cl[0] + 6.6, Cl[1] + 0.6], [Cl[0] + 7.6, Cl[1] + 3.6], [Cl[0] + 7, Cl[1] + 6.4], [Cl[0] + 5.2, Cl[1] + 8.4], [Cl[0] + 4.5, Cl[1] + 8.4]], STEEL_M, 4.15, { lit: (i, j) => true });
  // the top of the far sleeve, drawn over the chest's far edge and under the pauldron, so the pauldron always sits on an
  // arm (it read as a loose fist on the attack's coil, where the rest of that arm is behind his back)
  { const fx = R.clamp(sF[0] + dC[0], Cl[0] + 5, Cl[0] + 7), d = Math.hypot(fa.mid[0] - sF2[0], fa.mid[1] - sF2[1]) || 1, k = Math.min(1, 4 / d);
    sh.tube([[fx, sF2[1] + dC[1]], [fx + (fa.mid[0] - sF2[0]) * k, sF2[1] + dC[1] + (fa.mid[1] - sF2[1]) * k]], [2.6, 2.4], "bBc", 4.45, { body: "sleeveF", weld: true });
    sh.stamp(PAUL_F, fx, sF[1] + dC[1], 4.6, { ax: 2, ay: 2 }); }   // the twist swings it, the chest's edge holds it
  if (o.smear && LV && F.ph > 0.4 && F.ph < 0.72) { const th0 = F.lag1.p.yaw; if (th0 != null) levelSmear(sh, hdN, th0, p.yaw, LEN * 0.72); }   // only the sweep's fast frames
  else if (o.smear && !LV && p.yaw == null && !(p.upK > 0.3)) smear(sh, F, a, butt + LEN - 2, 5.3, o.smear);
  // the tassel trails the hand two beats and overshoots (or is thrown by the hand's spring)
  const tw = S ? soft(S.h[0] * G2[1], 3) + (p.sway || 0) * 0.6 : -((hdN[0] - lag1.hdN[0]) * 1.6 + (lag1.hdN[0] - lag2.hdN[0]) * 1.4) + (p.sway || 0) * 0.6;
  halberd(sh, hdN, a, butt, hz, { tw, len: LV ? Math.max(22, LEN * lvK) : LEN, bs: edgeBs(p.edge, o.mirror) });
  sh.stamp(headOf(p.blink, p.mouth || 0), Nl[0], Nl[1], 6, { ax: 7, ay: 14 });
  { const [ftx, fty] = featherThrow(F, S); feather(sh, [Nl[0] - 3.2, Nl[1] - 10.8], -5.2, -6.4, ftx, fty, 5.95); }   // behind the crown, sweeping back
  // the near arm: one gambeson sleeve shoulder to wrist (no line at the elbow), the steel gauntlet on the haft, the pauldron
  const sNs = [sN[0] + dC[0], sN[1] + dC[1]];
  sh.tube([sNs, eN, hdN], [3.3, 2.9, 2.4], "bBc", 7, { body: "sleeveN", weld: true });
  if (p.upright != null && p.yaw == null) { const Bq = along(hdN, a); sh.tube([Bq(-3.5), Bq(3.5)], 1.6, WOOD, 7.15, { lit: () => true }); }   // the haft over the forearm, under the fist
  fist(sh, hdN, Math.max(7.2, hz + 0.1));
  sh.stamp(PAUL_N, sNs[0], sNs[1], 7.5, { ax: 3, ay: 3 });
  return p.free ? sk : { ...sk, eF: fa.mid, hdF: fa.end, sF: sF2, p: { ...p, aF: [0, 1, side < 0 ? 1 : 0] } };
};

// ---- toward us (s +1) and away (s -1): viewPose on the side walk; the halberd carried upright in the near fist,
// out at his side as the idle holds it, its blade turned outboard; the far hand on his belt (the side walk's pose) ----
// toward / away (owner: "his legs also need some work in the front and back walking views"): Wren's liftLegs
// (concept/hero-rig-wren.js), the walk on viewPose's timing: the lifted leg bends, its knee a pixel out and its boot rising up
// to 3-4 px; the planted leg straight under its hip; the hips (and the body over them) shift over the planted foot
const liftLegs = (V) => {
  const [a, b] = V.legs, d = a.lift - b.lift, plant = d > 0 ? b : a, shift = plant.side * R.clamp(Math.abs(d) / 2.5, 0, 1) * 0.4;   // a heavy captain: at most half a px over the planted foot
  for (const l of V.legs) {
    l.hip = [l.hip[0] + shift, l.hip[1]];
    const up = Math.min(3.6, l.lift * 1.15);
    l.foot = [l.foot[0] + shift, l.foot[1] - up];   // the foot rises straight up under its own hip (the feet rule: no tuck, no flare)
    const k = 0.42 + Math.min(0.1, l.lift * 0.04), out = Math.min(1, l.lift * 0.4);   // the knee at the middle of the leg (owner: "sit really low")
    l.knee = [l.hip[0] + (l.foot[0] - l.hip[0]) * k + l.side * out, l.hip[1] + (l.foot[1] - l.hip[1]) * k];
  }
  V.sx += shift; V.N = [V.N[0] + shift, V.N[1]];
  for (const arm of V.arms) {
    const same = V.legs.find((l) => l.side === arm.side), other = V.legs.find((l) => l.side !== arm.side);
    const dy = R.clamp((same.lift - other.lift) / 3, -1, 1) * 2;
    arm.hd = [arm.hd[0], arm.hd[1] - dy]; arm.el = [arm.el[0], arm.el[1] - dy * 0.5];
  }
  return V;
};
const drawView = (sh, F, s) => {
  const V = liftLegs(viewPose(F, BONES, s, { sway: 0.1, hipW: 3.4, footW: 3.4 }))   /* (owner, after round seven: "i want his body to sway still", the legs back under the skirt): the sway, the weight shift and the 3.4 stance restored */   /* owner: "a little less wide overall", then "narrower still": the stance 4.3 -> 3.4 a side (slimmer legs, 7-px feet), the arms and pauldrons ~2 px in, the trunk block 15.2 -> 12 px, the cape ~2 px slimmer */   /* the legs close together under him, as the idle stands */, { sk } = F, { P, C } = sk, sx = V.sx, rs = V.rs, ls = V.ls;
  // the near (halberd) arm HANGS from a pauldron seated level with the other one, down to the fist on the haft at his hip
  const bob = C[1], tx = sx * 0.8, hd = [tx + rs * (s > 0 ? 9.8 : 9.0), bob + 10.5], el = [tx + rs * (s > 0 ? 9.2 : 7.6), bob + 5.6], hh = [tx + rs * (s > 0 ? 11.2 : 11.5), bob + 10.5], shN = [tx + rs * (s > 0 ? 9 : 6.2), bob + 0.9];   /* (owner: "the shoulder needs to come out more"): toward us the armored shoulder sits proud of the body's corner at 9, the sleeve hanging straight from it to the fist; the pole beside the wider foot (12.2 toward us, 11.5 away), passing IN FRONT of the pauldron's edge toward us */   /* toward us the ARMORED shoulder sits a px further out on the shoulder corner (owner: "too close in on the body ... screen left, the armored shoulder"); the sleeve hangs from it straight down */   /* the fist carries the haft OUT past the foot (owner: its lower end ran over the outer edge of the foot and read pigeon-toed): at x 11 with the haft straight up, a px of grass between haft and foot */   /* owner (v8, the halberd side): the upper arm hangs against the trunk, the haft close beside him, the fist at the end of a short forearm, no gap */   // the idle's span: pauldrons stand out past the chest
  // the far arm swings free, as in the side march (viewPose's arm: the hand rises and falls with its swing)
  const fA = V.arms.find((q) => !q.near), shF = [tx + ls * 5.7, bob + 0.9], elF = [tx + ls * 6.9, (bob + 0.9 + fA.hd[1]) / 2 - 0.2], hdF = [tx + ls * 6.8, fA.hd[1]];   // the free arm hangs AGAINST his side (owner, v8: no green between arm and trunk)
  const a = 0, front = s > 0, p = sk.p;   // the haft straight up toward us / away: leaning out at the top put its butt in over the foot   // the game's views: the slanted haft seen end-on, leaning a touch out past the near shoulder
  // the 360 Halberd Sweep's turned frames: the halberd held out LEVEL in both hands at his waist (p.yaw, as in the side view), his
  // left hand out from under the cape on it
  const LVv = p.yaw != null && (p.tilt ?? 0) < 0.999 ? levelHaft(p, a) : null;
  // owner (cape preview): the caped LEFT arm is fully hidden toward us (its fist under the cape too), and the halberd is IN FRONT of the
  // right arm and fist toward us (haft over sleeve and knuckles)
  const Z = front ? { cloak: 0.5, halb: 7.6, legs: 3, fistF: 5.1, skirt: 4.9, torso: 5, armF: 1.8, paulF: 5.2, head: 6, armN: 7, fistN: 7.2, paulN: 7.5 }
                  : { cloak: 5.1, halb: 1, legs: 2, fistF: 3.6, skirt: 3.9, torso: 4, armF: 4.3, paulF: 5.2, head: 6, armN: 4.3, fistN: 3.6, paulN: 5.2 };
  // the cloak panel behind the far shoulder: its tail lags the sway two beats and overshoots
  const sw = (ph) => 0.9 * Math.sin(ph * Math.PI * 2), tip = p.cape != null ? R.clamp(F.at(F.ph - 0.09).p.cape ?? 0, -5, 5) : R.clamp(-(sw(F.ph) - sw(F.ph - 0.18)) * 2.6, -3.5, 3.5);
  // THE HALF-CAPE toward us / away: over his LEFT shoulder (screen side ls), drawn over the far pauldron and arm so that NOTHING of the
  // pauldron shows outside the cloth (owner, v10 on the back view); long folds to about the knee, the inner corner lower (the cape is
  // longer at the back), a fold line down it, the lining a darker line inside the inner edge; the straps cross the chest / back
  // from that shoulder to the other hip
  const knee = P[1] * 0.45, zc = Math.max(Z.paulF, Z.armF, Z.fistF * (front ? 0 : 1)) + 0.1;
  const cw = 2;   // (owner, after Hale was done: "make his cape like 2 pixels wider? makes him look like hs got a gimp arm. forward and away views": the outer edge 2 px out top to hem)
  sh.poly([[tx + ls * 2.8, bob - 2.2], [tx + ls * (6.7 + cw), bob - 2.6], [tx + ls * (9.8 + cw), bob - 0.4], [tx + ls * (10.6 + cw) + tip * 0.4, bob + 6], [tx + ls * (10.9 + cw) + tip, knee - 1 + Math.abs(tip) * 0.2],
    [tx + ls * (8.0 + cw) + tip, knee + 0.6], [tx + ls * 4.8 + tip * 0.6, knee + 2], [tx + ls * 4.0 + tip * 0.3, bob + 8], [tx + ls * 3.0, bob + 2]], "bBc", zc, { body: "cape" });
  sh.line([tx + ls * 4.8, bob + 3], [tx + ls * 5.1 + tip * 0.5, knee + 0.6], "b", zc + 0.01);              // the lining inside the turned edge
  sh.line([tx + ls * (7.6 + cw * 0.6), bob + 2], [tx + ls * (7.9 + cw * 0.6) + tip * 0.7, knee - 0.6], "b", zc + 0.01);              // a fold
  for (const d of [0, 3.4]) sh.tube([[tx + ls * 3.8, bob + 1 + d], [tx + rs * 4.5, P[1] - 8.4 + d]], 1.3, "nNN", Z.torso + 0.06, { lit: () => true });
  const tw = R.clamp((sw(F.ph - 0.1) - sw(F.ph - 0.25)) * 3, -3.5, 3.5);
  let lv = null;
  if (LVv) {
    const M = [tx, bob + 10.5], Bq = along(M, LVv.a), hn = Bq(2), hf = Bq(-5 * LVv.k), zh = LVv.dep > 0.25 ? 7.6 : LVv.dep < -0.25 ? 0.3 : (front ? 7.6 : 0.3);
    halberd(sh, M, LVv.a, -14 * LVv.k, zh, { len: Math.max(22, LEN * LVv.k), tw: tw * rs, bs: edgeBs(p.edge) });
    lv = { hn, hf, zh };
  } else halberd(sh, hh, a, -GRIP, Z.halb, { len: front ? LEN * 0.82 : LEN * 0.88, bs: rs, tw: tw * rs, wood: { d: "N", b: "N", l: "N" } }   /* (lead's review) the arm hangs straight against the body, the fist (x 8.6) closed over the haft's inner side; the haft at 10.5 (whole columns either side), 1 px of grass outside the foot; seen end-on its one-px core is the wood's brown, not the dark tone */   /* foreshortened: it leans toward us (front) / away (back) as in the side's slant */);
  // THE FEET (pigeon-toe fix, owner: "just make them symmetrical"): each foot's x is snapped to a whole grid column BEFORE its leg and
  // stamp are drawn, so the 7-px stamp (anchor column 3) and the greave are both centred on that one column: neither foot gains a
  // column toward the middle, however the sway and the weight shift move the two feet
  for (const l of V.legs) l.foot = [Math.round(sh.gx(l.foot[0])) - sh.ox, l.foot[1]];
  for (const l of [...V.legs].sort((p, q) => (q.fwd - p.fwd) * s)) {
    const z = Z.legs + (l.fwd * s < 0 ? 0.5 : 0);
    // Aldric's plated leg toward us (his small welded knee plate); from behind no knee plate (owner): a 1-px line where thigh meets calf
    plateLeg(sh, l.hip, l.knee, l.foot, z, front ? [l.knee[0], l.knee[1] + 0.3] : null, [3.5, 3.0, 3.0, 3.4]);   /* (owner: "legs are still too skinny brah"): Aldric's thickness, ~7 / 6 / 6 / 7 px */   // toward us / away (the ankle's half-width 2.9 so the greave is 5 whole columns either side of the foot's column)
    if (!front) sh.line([l.knee[0] - 2, l.knee[1]], [l.knee[0] + 2, l.knee[1]], "a", z + 0.05);
    const up = l.lift > 0.8;   // Aldric's feet: toward us the rounded toe cap wider than the greave, from behind the heel
    sh.stamp(front ? (up ? FOOT_F2U : FOOT_F2) : (up ? HEEL_U : HEEL), l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: up ? 2 : 3 });   /* planted and lifted both 7 wide on column 3, centred on the shin's column (owner: the 9-wide planted feet were too wide) */   // centred on the shin: 7 wide on column 3 (the slimmer legs: one px past the greave each side)
  }
  // the skirt: its two hem corners ride the knees (a lifted knee lifts its side of the hem)
  const [lA, lB] = V.legs, hem = (l) => P[1] - 0.6 - Math.min(2, l.lift * 0.5);
  const left = lA.side < 0 ? lA : lB, right = lA.side < 0 ? lB : lA, w = 6.0;   // (was 7.2: the narrower front / back)
  sh.poly([[tx - w + 0.4, P[1] - 9.5], [tx + w - 0.4, P[1] - 9.5], [sx * 0.5 + w + 1.3, hem(right) - 0.4], [sx * 0.5 + 1.5, hem(right) + 0.4], [sx * 0.5 - 1.5, hem(left) + 0.4], [sx * 0.5 - w - 1.3, hem(left) - 0.4]]   /* the hem flares a px more a side, over the thicker legs */, "bBc", Z.skirt, { body: "skirt" });
  sh.line([sx * 0.5 - w, hem(left) - 0.6], [sx * 0.5 + w, hem(right) - 0.6], "G", Z.skirt + 0.01);
  // the TRUNK BLOCK (owner, v8: "his left side ... goes in a lot, makes him look skinny"; "his back should be the same width as his
  // waist ... make his upper back a bit wider ... the shoulders don't float off"): plate 15 px wide from under the pauldrons straight
  // down to the tabard, under the chest / back stamp, so the silhouette from shoulder to hip is one solid block and the pauldrons
  // sit on its top corners
  { const tl = front ? 6 : 5.6, tr = front ? 6 : 6.6;   // (the back plate stamp sits a column right of centre)
    sh.poly([[tx - tl, bob - 0.6], [tx + tr, bob - 0.6], [tx + tr, P[1] - 8.6], [tx - tl, P[1] - 8.6]], STEEL_M, Z.torso - 0.05); }
  if (front) {
    sh.stamp(CHEST, tx, bob, Z.torso, { ax: 5, ay: 2 });
    sh.stamp(PAUL_F, shF[0], shF[1], Z.paulF, { ax: 2, ay: 2 });
    sh.stamp(HEAD_F, V.N[0], V.N[1], Z.head, { ax: 9, ay: 14 });
    { const [, fty] = featherThrow(F, null); feather(sh, [V.N[0] + ls * 3, V.N[1] - 11.6], ls * 2.4, -7.4, ls * Math.abs(fty) * 0.5, fty * 0.6, Z.head - 0.05); }   // rises behind the helm on his left
    sh.stamp(PAUL_N, shN[0], shN[1], Z.paulN, { ax: 3, ay: 2 });   // its top level with the far pauldron's
  } else {
    sh.stamp(CHEST_B, tx, bob, Z.torso, { ax: 4, ay: 2 });
    sh.stamp(PAUL_BF, shF[0], shF[1], Z.paulF, { ax: 4, ay: 1 });
    sh.stamp(HEAD_B, V.N[0], V.N[1], Z.head, { ax: 8, ay: 14 });
    { const [, fty] = featherThrow(F, null); feather(sh, [V.N[0] + ls * 3, V.N[1] - 11.6], ls * 2.4, -7.4, ls * Math.abs(fty) * 0.5, fty * 0.6, Z.head + 0.05); }   // over the crown on his left, seen from behind
    sh.stamp(PAUL_BN, shN[0], shN[1], Z.paulN, { ax: 3, ay: 2 });
  }
  if (lv) {
    // both fists on the level haft before his belly: toward us the near arm over the chest, the far forearm out from under the
    // cape's edge; from behind both forearms and fists are hidden in front of him (the upper arms show at his sides)
    const eN2 = [shN[0] + rs * 1.6, (shN[1] + lv.hn[1]) / 2 + 0.6], eF2 = [shF[0] + ls * 1.6, (shF[1] + lv.hf[1]) / 2 + 0.6];
    if (front) {
      sh.tube([shN, eN2, lv.hn], [3.6, 3.2, 2.8], "bBc", 7, { body: "sleeveN", weld: true }); fist(sh, lv.hn, Math.max(7.2, lv.zh + 0.1));
      sh.tube([shF, eF2], [3.6, 3.2], "bBc", Z.armF, { body: "sleeveF", weld: true });
      sh.tube([eF2, lv.hf], [3.2, 2.8], "bBc", zc + 0.2, { body: "sleeveF", weld: true }); fist(sh, lv.hf, Math.max(zc + 0.25, lv.zh + 0.1));
    } else {
      sh.tube([shN, eN2], [3.6, 3.2], "bBc", Z.armN, { body: "sleeveN", weld: true }); sh.tube([eN2, lv.hn], [3.2, 2.8], "bBc", 0.8); fist(sh, lv.hn, 0.85);
      sh.tube([shF, eF2, lv.hf], [3.6, 3.2, 2.8], "bBc", 0.8); fist(sh, lv.hf, 0.85);
    }
    return V;
  }
  sh.tube([shF, elF, hdF], [3.6, 3.2, 2.8], "bBc", Z.armF, { body: "sleeveF", weld: true }); fist(sh, hdF, Z.fistF);
  sh.tube([shN, el, hd], [3.6, 3.2, 2.8], "bBc", Z.armN, { body: "sleeveN", weld: true });
  // toward us the fist is WRAPPED round the haft (owner: "he has no hand. I should be able to see it holding the halberd"): a steel fist
  // over the haft (the sleeve stays under it), the haft showing above and below, a dark finger line across the grip
  if (front) { fist(sh, hd, Z.halb + 0.05); sh.line([hd[0] - 1.5, hd[1] + 0.6], [hd[0] + 1.5, hd[1] + 0.6], "d", Z.halb + 0.06); }
  else fist(sh, hd, Z.fistN);
  return V;
};

// the march's carry (Fable's fix): the game's aN [0.8, 0.8] put this build's fist only 2 px ahead of the neck, so the
// haft grazed the face; the fist is carried higher and further forward (6.5 px ahead of the neck), the wrist straight
const carry = (c) => ({ ...c, pose: (ph) => { const a = Math.cos(ph * Math.PI * 2); return { ...c.pose(ph), aN: [1.25 + 0.05 * a, 0.95, 0], wrist: 0 }; } });
// the side march (third pass): the near fist forward at the side, the halberd upright in it (8 degrees forward, rocking a
// degree with the step), the far arm FREE, swinging against the legs; the game's legs, bob and twist unchanged
// owner (fourth-pass notes): "his body moves ... a lot when walking": a heavy captain bobs about 1 px. straightWalk's height swing
// comes from how far the feet reach from under the hips at contact, so the march's steps are 0.8 of the game's (still a clear
// stride at 1x); the standing knee stays straight (>= 165 degrees, checked)
export const STEP = 0.8;
// Hale's session (owner: "standing straight, no hunch"): no forward lean (the game walk's 0.07 tipped chest and head ahead of the
// hips), the shoulders' twist offset 0.9 -> 0.25 (it carried the near shoulder ~1.5 px forward), the halberd in the game's slant
const march = (c) => ({ ...c, pose: (ph) => { const q = c.pose(ph), a = Math.cos(ph * Math.PI * 2), sc = (f) => [f[0] * STEP, f[1]];
  return straightWalk({ ...q, fN: sc(q.fN), fF: sc(q.fF), lean: 0, twist: (q.twist || 0) * 0.8 + 0.25, aN: [0.95 + 0.03 * a, 0.86, 0], wrist: 0, upright: MARCH_HOLD + 0.015 * Math.sin(ph * Math.PI * 4), free: 1, hip: 0, aF: [-0.1 + 0.3 * a, 0.9, 0] }, BONES); } });
// SOUND THE LEVY (no game poses: keyed here in the manner of the game's attack keys). He stands in his guard (the game's idle
// pose, halberd planted in the near fist), sinks a touch and takes the horn from his belt with the free hand (anticipation),
// lifts it on an arc to his mouth as the chest fills and the head tips back (overshoot), blows (the chest empties, pale arcs
// leave the bell), and lowers it past the belt before settling back into the guard. 14 frames, 1300 ms.
// THE STANDING GUARD in this build (owner, earlier passes: "the haft never up the middle of him or over his face"): the
// game's GUARD leans the planted halberd across his chest and past his face here, so the near fist holds it forward of his
// chest instead (the march's carry, a little lower) with the haft UPRIGHT and its butt on the ground; the far hand stays on
// his belt. Everything else in the idle (breath, sway, blink, feet) is the game's.
// (owner notes: the haft must stand clear AHEAD of him, not over his skirt and legs: the arm reaches down and forward to it)
// Hale's session (owner: "the halberd more like the game today version, with the way he holds it too"): the GAME's guard slant
// (fig-captain's idle: the haft leaning forward across his body, butt planted by the back foot, head up past the near shoulder);
// the fist is carried a little forward of the game's so the haft passes 6-7 px AHEAD of his face (it crossed it in the game's
// pose on this build's bigger head). HOLD = the haft's lean from upright.
export const HOLD = 0.42, MARCH_HOLD = 0.48;   // the march: fist lower at the chest / belt, elbow dropped, as the game walk (owner: "drop his elbow a bit ... hold the halberd a bit lower")
const guard = (q, k = 0) => ({ ...q, aN: [1.04 + 0.02 * k, 0.97 - 0.01 * k, 0], wrist: 0, upright: HOLD + 0.01 * k, plant: 1 });
// STANDING STRAIGHT (owner: "a bit more standing straight, no hunch", "in standing too his knees look realy low"): the standing
// knees nearly straight (Wren's standTall: the hips set from the planted feet at ~172 degrees, the pose's own drop added on top)
export const standTall = (p, knee = 172, B = STAND_BONES) => { const s = straightWalk(p, B, { knee }); return { ...s, drop: (s.drop ?? 0) + (p.drop || 0) }; };
const GD = (() => { const q = GAME.idle.pose(0); delete q.blink; return guard({ ...q, rise: 0.5, sway: 0 }); })();
const LEVY = {
  n: 14, ms: 1300, loop: false, lag: 0.07,
  pose: (ph) => {
    const q = R.sampleKeys([
      { t: 0, p: { ...GD, horn: 0 } },
      { t: 0.13, e: "io", p: { ...GD, horn: 0.04, drop: 0.7, lean: 0.05, hy: 0.5, twist: -0.12, rise: 0.2 } },
      { t: 0.3, e: "out", p: { ...GD, aN: [1.4, 0.96, 0], horn: 1, drop: 0, lean: -0.05, hx: -0.8, twist: 0.12, rise: 1.4, hornA: -1, upright: HOLD } },
      // the breath in: chest up, the head tipped well back (2 px past the lift), the bell up
      { t: 0.38, e: "over", p: { ...GD, aN: [1.42, 0.97, 0], horn: 1, lean: -0.1, hx: -2, twist: 0.2, rise: 2.4, hornA: -1.25, upright: HOLD } },
      { t: 0.45, e: "io", p: { ...GD, aN: [1.42, 0.97, 0], horn: 1, lean: -0.09, hx: -1.9, twist: 0.19, rise: 2.2, hornA: -1.22, upright: HOLD } },
      // the held blow (~0.37 s): only the chest empties
      { t: 0.74, e: "lin", p: { ...GD, aN: [1.4, 0.96, 0], horn: 1, lean: -0.06, hx: -1.5, twist: 0.15, rise: 0.3, hornA: -1.15, upright: HOLD } },
      { t: 0.82, e: "io", p: { ...GD, horn: 0.9, lean: -0.02, hx: -0.4, twist: 0.08, rise: 0.3, hornA: -0.8, upright: HOLD } },
      { t: 0.91, e: "out", p: { ...GD, horn: -0.06, drop: 0.5, lean: 0.04, hy: 0.4, twist: -0.06, rise: 0.3 } },
      { t: 1, e: "io", p: { ...GD, horn: 0 } },
    ], ph);
    const blow = ph > 0.44 && ph < 0.77 ? (ph - 0.44) / 0.33 : 0;
    // while he blows the effort shakes the horn a little (a quarter pixel of the head, every other frame)
    return { ...q, blow, hx: q.hx + (blow ? 0.2 * Math.sin(ph * 90) : 0) };
  },
};
// THE ATTACK (Hale's session, owner: "the hand leaves the cloak to grab the halberd for a swing. And instead of thrusting up like
// he does, id like it to be more of a horizontal sweep. We can have the cape flow as well"): the game's 12 frames / 900 ms.
// From the standing guard his left hand comes OUT from under the half-cape to take the haft (the cape lifts off the arm), the
// halberd is lowered level and wound back round the far side, the chest coiling back (anticipation); then the fast level sweep
// round in front of him at waist height (smeared), the chest and head driving into it, the back foot digging in; an overshoot past
// ahead; the settle; the hand goes back under the cape and he is in his guard. The cape (p.cape, read a beat late) swings out
// with the turn and settles. yaw runs one way all through (wind-up via the far side, the sweep through the front).
const GA = (() => { const q = GAME.idle.pose(0); delete q.blink; return guard({ ...q, rise: 0.5, sway: 0 }); })();
const ST = { ...GA, fN: [-2.6, 0], fF: [4.2, 0], plant: 0, hip: 0, wrist: 0, grip: -8, farOut: 1 };
const ATTACK = {
  n: 12, ms: 900, loop: false, lag: 0.07,
  pose: (ph) => R.sampleKeys([
    { t: 0, p: { edge: 1, ...GA, yaw: 0, tilt: 1, farOut: 0, cape: 0, grip: -8 } },
    // the gather: the far hand out to the haft, the halberd lowered toward level, a small sink
    { t: 0.1, e: "out", p: { edge: 0.2, ...ST, yaw: -0.6, tilt: 0.5, aN: [0.95, 0.95, 0], drop: 0.5, twist: -0.15, cape: 0.6 } },
    // the wind-up: round the far side to behind him, hands drawn back to the rear hip, the chest coiled back, the head following
    { t: 0.3, e: "io", p: { edge: -1, ...ST, yaw: -2.6, tilt: 0, aN: [0.35, 0.82, 0], drop: 1.3, rx: -0.9, lean: -0.05, twist: -0.85, hx: -0.5, cape: 2.4 } },
    { t: 0.38, e: "over", p: { edge: -1, ...ST, yaw: -2.95, tilt: 0, aN: [0.3, 0.82, 0], drop: 1.4, rx: -1.1, lean: -0.06, twist: -0.95, hx: -0.6, cape: 2.8 } },
    // the sweep: fast, level, round in front of him (toward us) to ahead
    { t: 0.47, e: "in", p: { edge: -1, ...ST, yaw: -4.0, tilt: 0, aN: [0.75, 0.92, 0], drop: 1.5, rx: 0.2, lean: 0.04, twist: -0.1, hx: 0.2, cape: -1 } },
    { t: 0.55, e: "lin", p: { edge: -1, ...ST, yaw: -5.45, tilt: 0, aN: [1.02, 0.98, 0], drop: 1.6, rx: 1.3, lean: 0.1, twist: 0.75, hx: 0.6, fF: [4.8, 0], cape: -6 } },
    // the overshoot past ahead, then the settle back toward the standing hold
    { t: 0.64, e: "out", p: { edge: -1, ...ST, yaw: -6.6, tilt: 0, aN: [1.15, 0.97, 0], drop: 1.3, rx: 1.7, lean: 0.11, twist: 0.95, hx: 0.6, fF: [4.8, 0], cape: -5 } },
    { t: 0.73, e: "over", p: { edge: -1, ...ST, yaw: -6.85, tilt: 0.05, aN: [1.18, 0.97, 0], drop: 1.1, rx: 1.5, lean: 0.08, twist: 0.85, hx: 0.4, fF: [4.8, 0], cape: -3 } },
    { t: 0.83, e: "io", p: { edge: -1, ...ST, yaw: -6.4, tilt: 0.4, aN: [1.1, 0.97, 0], drop: 0.6, rx: 0.7, lean: 0.03, twist: 0.35, hx: 0.2, cape: 1.5 } },
    // the hand goes back under the cape, the haft back in his guard
    { t: 0.91, e: "io", p: { edge: 0, ...GA, yaw: -6.28, tilt: 0.85, farOut: 0, drop: 0.2, cape: 0.4, grip: -8 } },
    { t: 1, e: "io", p: { edge: 1, ...GA, yaw: -6.28, tilt: 1, farOut: 0, cape: 0, grip: -8 } },
  ], ph),
};
// THE HALBERD SWEEP as a 360 SPIN (owner: "with halberd sweep id like to see it be more of a 360 spin move"): 14 frames, 1100 ms.
// From his guard the left hand comes out from under the cape to the haft, he sinks and turns a little toward us (anticipation the
// other way), the halberd comes down level, then he whirls once round on the spot (facing phi: right -> away -> left -> toward us
// -> right), the halberd held out level a little behind the turn (heading phi + 0.9), a level smear ring round him on the fast part,
// the cape flaring out with the turn a beat late; an overshoot, the settle, the hand back under the cape. Each frame is drawn in the
// view its facing is nearest: the side (facing right), the back walk's drawing (away), the side MIRRORED (facing left: one
// drawing flipped for that fast beat, so its light comes from the upper right), the front drawing (toward us).
const TAU = Math.PI * 2;
const spinView = (phi) => { const q = ((phi % TAU) + TAU) % TAU; return q < Math.PI / 4 || q >= (7 * Math.PI) / 4 ? "R" : q < (3 * Math.PI) / 4 ? "F" : q < (5 * Math.PI) / 4 ? "L" : "B"; };
const wrapPi = (v) => { while (v > Math.PI) v -= TAU; while (v < -Math.PI) v += TAU; return v; };
const SPIN360 = {
  n: 14, ms: 1100, loop: false, lag: 0.06,
  pose: (ph) => {
    const k = R.sampleKeys([
      { t: 0, p: { edge: 1, ...GA, phi: 0, tilt: 1, farOut: 0, cape: 0, grip: -8 } },
      { t: 0.09, e: "out", p: { edge: 0.2, ...ST, phi: 0.45, tilt: 0.45, aN: [0.9, 0.92, 0], drop: 1, lean: -0.03, hx: 0.3, cape: 1 } },
      { t: 0.17, e: "io", p: { edge: -1, ...ST, phi: 0.35, tilt: 0, aN: [0.85, 0.9, 0], drop: 1.6, lean: 0.02, cape: 1.5 } },
      { t: 0.24, e: "in", p: { edge: -1, ...ST, phi: -0.4, tilt: 0, aN: [0.9, 0.92, 0], drop: 1.6, cape: 0 } },
      { t: 0.7, e: "lin", p: { edge: -1, ...ST, phi: -5.9, tilt: 0, aN: [0.95, 0.92, 0], drop: 1.6, cape: -5 } },
      { t: 0.78, e: "out", p: { edge: -1, ...ST, phi: -6.75, tilt: 0, aN: [1.0, 0.94, 0], drop: 1.3, lean: 0.06, cape: -5 } },
      { t: 0.86, e: "io", p: { edge: -1, ...ST, phi: -6.35, tilt: 0.35, aN: [1.0, 0.95, 0], drop: 0.7, cape: 1.2 } },
      { t: 0.93, e: "io", p: { edge: 0, ...GA, phi: -6.28, tilt: 0.85, farOut: 0, drop: 0.2, cape: 0.3, grip: -8 } },
      { t: 1, e: "io", p: { edge: 1, ...GA, phi: -6.28, tilt: 1, farOut: 0, cape: 0, grip: -8 } },
    ], ph);
    const v = spinView(k.phi), wy = k.phi + 0.9, psi = v === "R" ? wrapPi(k.phi) : v === "L" ? wrapPi(Math.PI - k.phi) : 0;
    return { ...k, view: v, wyaw: wy, yaw: v === "L" ? Math.PI - wy : wy, twist: (k.twist || 0) - R.clamp(psi, -0.8, 0.8) };
  },
};
// the side drawn into a scratch sheet and flipped about x = 0 (the spin's facing-left beat)
const drawSideMirrored = (sh, F, o) => {
  const t = new Sheet(sh.w, sh.h, sh.ox), r = drawSide(t, F, o), c0 = Math.round(sh.gx(0));
  const fl = (k) => { const i = k % sh.w, j = (k - i) / sh.w, i2 = 2 * c0 - i; return i2 >= 0 && i2 < sh.w ? j * sh.w + i2 : -1; };
  for (const q of t.parts) {
    const p = sh._part(q.z); p.body = q.body; p.fill = q.fill; p.weld = q.weld; p.root = q.root ? [2 * c0 - q.root[0], q.root[1]] : null;
    for (const [k, ch] of q.cells) { const k2 = fl(k); if (k2 >= 0) p.cells.set(k2, ch); }
    for (const [k, ch] of q.soft) { const k2 = fl(k); if (k2 >= 0) p.soft.set(k2, ch); }
  }
  return r;
};
const drawSpin = (sh, F) => {
  const p = F.sk.p, v = p.view;
  if (v === "F" || v === "B") {
    // turned toward / away from us: the feet planted under him (the side stance's stride would put a foot off the ground line)
    const G = { ...F, sk: { ...F.sk, p: { ...p, fN: [-0.6, 0], fF: [0.6, 0] } } };
    const V = drawView(sh, G, v === "F" ? 1 : -1); for (const m of checkView(V)) PROBLEMS.push(`sweep ph ${F.ph.toFixed(2)}: ${m}`);
  } else if (v === "L") drawSideMirrored(sh, F, { mirror: true });
  else drawSide(sh, F, {});
  // the smear ring round him on the fast turn (world headings, so it is one ring whichever view the frame is drawn in)
  const w0 = F.lag1.p.wyaw, P = F.sk.P;
  if (F.ph > 0.2 && F.ph < 0.8 && w0 != null && (F.sk.p.tilt ?? 0) < 0.5) levelSmear(sh, [0, P[1] - 4.5], w0, p.wyaw, LEN * 0.74);
};
const SIDE = {
  walk: march(clipOf(GAME.walk)),
  // the high finish: the same fist carried a little further out (reach up to +0.13 round t 0.72) so the upright haft
  // stands clear of the brim; the sweep's keys and timing are the game's
  // Fourth pass: it starts from and settles back into the standing guard of the idle (the haft upright before him, not the
  // game's GUARD, which leans it across his chest and face in this build): the guard's near arm and haft angle blend into the
  // game's keys over the first 0.2 and back over the last 0.15 of the clip
  attack: { ...ATTACK, pose: (ph) => standTall(adapt(ATTACK.pose(ph))) },
  spin: { ...clipOf(GAME.spin), pose: (ph) => ({ ...clipOf(GAME.spin).pose(ph), edge: -1 }) },   // the whirl's blade leads too (the 360's turn)
  // the game's idle (GUARD: the halberd planted, the far hand on his belt; a breath, a sway, a blink)
  idle: { ...GAME.idle, pose: (ph) => standTall(adapt(guard(GAME.idle.pose(ph), Math.sin(ph * Math.PI * 2)))) },
  // the game's Halberd Sweep, its six poses at the game's 600 ms (guard, wind-up, coming round, strike, follow-through, recover)
  sweep: { ...SPIN360, pose: (ph) => standTall(adapt(SPIN360.pose(ph))) },
  levy: { ...LEVY, pose: (ph) => standTall(adapt(LEVY.pose(ph))) },
};
const VIEW_WALK = march(clipOf(GAME.walk, false));   // toward / away from us: the feet's x is the stride, no side spread
const out = {}; export const PROBLEMS = [];
const STANDING = new Set(["idle", "attack", "sweep", "levy"]);
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 52, h: H, ox: 25.5, clip: VIEW_WALK, bones: BONES, name, check: null, draw: (sh, F) => { sh.gy = (y) => sh.h - 3.5 + y; /* the ground 3 rows up: a foot stepping toward us (or the back foot from behind) comes down the screen below the ground line */ const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const wide = name === "attack" || name === "sweep";   // the level sweep reaches ~45 px either side of his hands: a wider sheet
  const b = bake({ w: wide ? W + 24 : W, h: H, ox: wide ? OX + 12 : OX, clip, bones: STANDING.has(name) ? STAND_BONES : BONES, name, check: checkSide, draw: (sh, F) => (name === "sweep" ? drawSpin(sh, F) : drawSide(sh, F, { smear: name === "attack" ? "level" : null })) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, attack: out.attack, sweep: out.sweep, spin: out.spin, levy: out.levy };
// for the cutscene file
export { SIDE, LEVY, GD, march, clipOf, adapt, W, H, OX, STEEL };
