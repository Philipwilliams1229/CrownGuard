// The tower crews (art/briefs/crews-artist.md): THE BUILD CREW (game figure src/render/pix/fig-builder.js, drawn by
// src/render/builders.js for every new hall, and by buildanim.js `raiseLevel` for the mason on a LEVEL upgrade's
// scaffold: the same figure, `workerSprite("mason", ...)`) remastered in the new style (art/CHARACTER-DESIGN.md) at
// SOLDIER size (body ~41 rows) and animated on the game's skeleton. Built on the tower bowman's construction
// (concept/hero-rig-bowman.js: soldier bones, trunk stamps, sleeves welded at the root, legs, boots) and the kit.
// The still (concept/roster-builder.js) is this file's own frames written out.
//
// THE DESIGN (today's three, remastered): three tradesmen in a drab khaki tunic, belted, an apron over it, hose and dark
// boots, a 3/4 face (navy lash over glint + iris, a rose mouth).
//   the MASON   a cream linen COIF tied under the chin, falling over his shoulders as a short cape; a long LEATHER bib
//               apron on a neck strap; a wooden mallet always in the near fist
//   the HOD     a brown FLAT CAP with a short peak, dark hair; a short canvas WAIST apron; a plank on the shoulder
//   the SETTER  a red KNITTED CAP with a turned-up cuff, ginger hair; a canvas BIB apron; a dressed stone hugged
// The three differ in SHAPE (head, apron), so each clip is drawn for the man who plays it (the brief: gear that changes
// shape gets its own clips), and LOOKS swap the colours (LEGEND = the mason's).
//
// CLIPS (today's names, frame counts and ms; `hit` none: builders.js times every frame itself):
//   stand 1 (mason) + standHod, standSetter            idle 4 / 1600 ms (the mason: breath, blink; for the checker)
//   run 6 / 700 (the hod, empty-handed; old name) + runSetter (the setter, empty-handed); runM (mason, mallet carried),
//   runH (hod, plank on the shoulder), runS (setter, stone hugged): one stride, contacts on frames 0 and 3
//   hammer 3 / 400, jump 3 / 400, land 2 / 400, cheer 2 / 400, climb 4 / 600 (seen from behind): the mason
//   hand 4 / 400: the hod (the block from the knees, chest, overhead, let go)
//   pick 4 / 400: the setter (crouched reaching, holding, up with it, tossed)
// How the lead maps a hall's ask (builders.js clipOf(look, pose, load)): stand -> stand | standHod | standSetter by
// look; run unloaded -> run (hod) | runSetter; run loaded / the mason -> runM | runH | runS; the rest by name.
// MARKS[clip][frame] = { hand, far, head?, block? }: art px from the feet (+x ahead, +y down), the near / far fist, the
// mallet head's centre, the carried stone's or plank's centre.
import { R, bake, checkSide, straightWalk } from "./hero-rig.js";

export const NAME = "The build crew on the game's skeleton";
export const CREW = true;
export const LEGEND = {
  a: "#050824",
  // the cap / coif (dark, body, light) and the setter's cuff (dark, light)
  q: "#857a62", Q: "#bdb08c", U: "#d6cba8", b: "#857a62", B: "#bdb08c",
  // hair (dark, body)
  h: "#2e2018", H: "#4a3222",
  // skin, the eye's glint and iris, the rose mouth
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", c: "#c4bda9", i: "#4a3428", m: "#a85a56",
  // the tunic (dark, body, light)
  f: "#4e4632", F: "#73684a", v: "#958866",
  // the apron (the mason's leather)
  o: "#3e2418", O: "#643a22", y: "#8a5632",
  // the belt and its iron buckle
  e: "#2a2024", E: "#4a3a34", g: "#4d5e79", G: "#8592a5",
  // hose, boots
  p: "#423c36", P: "#665c50", t: "#857868", j: "#2a1e1c", J: "#4e3626", l: "#6e4e36",
  // the mallet's haft, its head; the dressed stone; the plank
  w: "#3a2618", W: "#6a4a2e", x: "#8c6a44", M: "#5e3e22", N: "#9a6a3a", n: "#c09658",
  r: "#57534c", R: "#8a8478", T: "#aca594", d: "#5e4428", D: "#93703f", L: "#b8935c",
};
const look = (o) => ({ ...LEGEND, ...o });
const CANVAS = { o: "#7a6a4e", O: "#b09a72", y: "#ccb68a" };
export const LOOKS = {
  mason: look({}),
  hod: look({ q: "#4a3420", Q: "#7a5634", U: "#9a7448", h: "#241812", H: "#3a281c", f: "#56503a", F: "#80755a", v: "#a09474", ...CANVAS,
    s: "#a06e56", S: "#d29a78", k: "#e6b48e" }),
  setter: look({ q: "#6e1a28", Q: "#a82c3a", U: "#cf4a54", b: "#a84448", B: "#d8706a", h: "#6a3518", H: "#9a5a2a",
    f: "#463e2e", F: "#685c44", v: "#8a7c5e", ...CANVAS }),
};
export const FX = "";
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: the soldier build (the bowman's); running, the hips straddle one line (the squire's walk) ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 5.8, fore: 5.4, shN: -5.3, shF: 4.9, hipN: -2.9, hipF: 2.9 };
const BR = { ...BONES, hipN: -1.5, hipF: 1.5 };
const ARM = BONES.upper + BONES.fore;

// ---- stamps (hand-pixelled; heads 13 x 10, anchor col 6, the last row on the neck point N) ----
const HEADS = {
  // the cream coif, tied under the chin
  mason: [
    "...aaaaa.....",
    "..aUUUQQa....",
    ".aUUQQQQQa...",
    "aUQQQQQQQQa..",
    "aQQQqssssssa.",
    "aQQqsaaSSaSa.",
    "aQqqsciSSiSka",
    "aQqqsSSSmmSa.",
    ".aqqassSSSa..",
    "..aqqsssa....",
  ],
  // the flat cap, its peak forward, dark hair at the back
  hod: [
    "...aaaaa.....",
    "..aUUUQQaa...",
    ".aUQQQQQQQa..",
    "aQQQQQQQQQQaa",
    "ahqqqqqqqqqqa",
    "ahhhsaaSSaSa.",
    "ahHhsciSSiSka",
    "ahhhsSSSmmSa.",
    ".ahhassSSSa..",
    "..ahsssssa...",
  ],
  // the knitted cap slouched back, its turned-up cuff, ginger hair
  setter: [
    "....aaaa.....",
    "..aaUUQQa....",
    ".aUUQQQQQa...",
    ".aQQQQQQQqa..",
    "abBBBBBBBbba.",
    "ahhhsaaSSaSa.",
    "ahHhsciSSiSka",
    "ahhhsSSSmmSa.",
    ".ahhassSSSa..",
    "..ahsssssa...",
  ],
};
const blinkOf = (rows) => rows.map((r, j) => (j === 6 ? r.slice(0, 5) + "ssSSsSka" : r));
// the chest (13 wide, anchor col 6, row 2 on C): the mason's coif falls over his shoulders over the leather bib; the
// setter's bib hangs on a neck strap; the hod's tunic is plain
const CHESTS = {
  mason: [
    ".aaqQUaaaa...",
    "aqQQUUUQqqqa.",
    "aQQQQQQQqqqa.",
    ".aqqaaaqqqaa.",
    ".avFFFFayOoa.",
    ".aFFFFFaOOoa.",
    ".aFFFFaOOOoa.",
    ".aFfFFaOOOoa.",
    ".aFFFFaOOOoa.",
    ".avFFFaOOOoa.",
  ],
  setter: [
    "..aavFFFaa...",
    ".avFFFFeFFa..",
    "avFFFFFeFffa.",
    "aFFFFFFaaaaa.",
    ".aFFFFFayOoa.",
    ".aFFFFFaOOoa.",
    ".aFFFFaOOOoa.",
    ".aFfFFaOOOoa.",
    ".aFFFFaOOOoa.",
    ".avFFFaOOOoa.",
  ],
  hod: [
    "..aavFFFaa...",
    ".avFFFFfFFa..",
    "avFFFFFfFffa.",
    "aFFFFFFfFffa.",
    ".aFFFFFfFffa.",
    ".aFFFFFFFffa.",
    ".aFFFFFFFffa.",
    ".aFfFFFFFffa.",
    ".aFFFFFFFffa.",
    ".avFFFFFFffa.",
  ],
};
// the hips (12 wide, anchor col 6, row 5 on P): the belt; the top half rides P, the hem (from row 7) swings a beat late
const HIPS = {
  bib: [
    ".avFFaOOOoa.",
    ".aFFFaOOOoa.",
    ".aaaaaaaaaa.",
    ".aeEEEEgGea.",
    ".aaaaaaaaaa.",
    ".avFFayOOoa.",
    "avFFFaOOOooa",
    "aFFfFaOOOooa",
    "aaaFfaOOOooa",
    "...aaaOOOooa",
    "....aOOOooa.",
    "....aaaaaa..",
  ],
  waist: [
    ".avFFFFFFfa.",
    ".aFFFFFFffa.",
    ".aaaaaaaaaa.",
    ".aeEEEEgGea.",
    ".aaaaaaaaaa.",
    ".avFFayOOoa.",
    "avFFFaOOOooa",
    "aFFfFaOOOooa",
    "aaaFfaaaaaaa",
    "...aa.......",
  ],
};
const COAT = { body: "coat", fill: "fFv" };
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
// the dressed stone (9 x 7, anchor its middle), a tool mark on its face
const STONE = [
  "aaaaaaaaa",
  "aTTTTTRra",
  "aTRRRRRra",
  "aRRRRRRra",
  "aRRrRRRra",
  "arrrrrrra",
  "aaaaaaaaa",
];
export const BLOCK_ROWS = STONE;   // the block in flight (builders.js BLOCK), the same drawing
const LEG_R = [2.4, 2.1, 1.9], BOOT_R = [2.2, 2.1];
const boot = (sh, k, an, z) => { const c = [k[0] * 0.8 + an[0] * 0.2, k[1] * 0.8 + an[1] * 0.2]; sh.tube([c, an], BOOT_R, "jJl", z, { lit: (u) => u < 0.4 }); };
const leg = (sh, h, k, an, z) => { sh.tube([h, k, an], LEG_R, "pPt", z); boot(sh, k, an, z + 0.1); sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 }); };
const fist = (sh, hd, z) => sh.tube([hd, [hd[0] + 0.01, hd[1]]], 1.7, "sSk", z);
// an arm: the sleeve (one garment with the tunic: only its root welded, so an arm across the chest keeps its rim), the
// bare fist a pixel on past the wrist
const arm = (sh, s, e, hd, z, mat = "fFv") => {
  sh.tube([s, e], [2.6, 2.3], mat, z, { ...COAT, weld: 2.5 });
  sh.tube([e, hd], [2.3, 2.1], mat, z + 0.01);
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (d) => [hd[0] + ((hd[0] - e[0]) / L) * d, hd[1] + ((hd[1] - e[1]) / L) * d];
  sh.tube([on(0.6), on(1)], 1.8, "sSk", z + 0.1);
};
// the mallet in a fist: the haft through it, the head across the haft's end; `a` the screen angle (0 ahead, + down)
const mallet = (sh, hd, a, z) => {
  const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], at = (t, q = 0) => [hd[0] + u[0] * t + v[0] * q, hd[1] + u[1] * t + v[1] * q];
  sh.tube([at(-1.8), at(8.4)], 1.1, "wWx", z, { lit: () => true });
  sh.poly([at(8.2, -3.5), at(12.8, -3.5), at(12.8, 3.5), at(8.2, 3.5)], "MNn", z + 0.02, { lit: () => true });
  return at(10.5);
};
// the plank on his shoulder: 29 long, 4 deep, tilted `a`
const plank = (sh, c, a, z) => {
  const u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], at = (t, q) => [c[0] + u[0] * t + v[0] * q, c[1] + u[1] * t + v[1] * q];
  sh.poly([at(-14.5, -1.9), at(14.5, -1.9), at(14.5, 1.9), at(-14.5, 1.9)], "dDL", z, { lit: () => true });
  sh.line(at(-9, 0), at(-4, 0), "d", z + 0.01); sh.line(at(5, 0.4), at(10, 0.4), "d", z + 0.01);   // grain
};

// a raised arm: the near shoulder brought forward and up behind the fist (pose field dN), the arm re-solved from there
// with the rig's own two-bone ik (dN [0, 0] changes nothing)
const shiftNear = (sk) => {
  const d = sk.p.dN || [0, 0];
  if (!d[0] && !d[1]) return sk;
  const sN = [sk.sN[0] + d[0], sk.sN[1] + d[1]], [ang, reach, flip] = sk.p.aN;
  const r = R.ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * ARM, sN[1] + Math.cos(ang) * reach * ARM, BONES.upper, BONES.fore, flip > 0.5 ? -1 : 1);
  return { ...sk, sN, eN: r.mid, hdN: r.end };
};

// ---- the side view (facing right) ----
const W = 64, H = 68, OX = 26;
const drawSide = (sh, F, man) => {
  const { lag1 } = F, sk = shiftNear(F.sk), { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5);
  const br = p.breath || 0, Cb = [C[0], C[1] - br], Nb = [N[0], N[1] - br];
  const raisedF = hdF[1] < N[1] + 1, raisedN = hdN[1] < N[1] + 1;
  // the far arm, behind the trunk (a raised one behind the head too)
  arm(sh, sF, eF, hdF, 2, { d: "f", b: "f", l: "F" });   // a tone down: before his chest it reads apart from it
  // legs
  leg(sh, hF, kF, anF, 3); leg(sh, hN, kN, anN, 4);
  // the trunk: hips and hem on P, the chest on C
  const hips = man === "hod" ? HIPS.waist : HIPS.bib, hem = Math.round(cl(-vx * 0.6, -1, 1));
  sh.stamp(hips.slice(0, 7), P[0], P[1], 5, { ax: 6, ay: 5, ...COAT });
  sh.stamp(hips.slice(7), P[0] + hem, P[1] + 2, 5.02, { ax: 6, ay: 0, ...COAT });
  sh.stamp(CHESTS[man], Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...COAT });
  // the plank rides the near shoulder, behind his head
  let block = null, head = null;
  if (p.plank) { block = [sN[0] + 4.2, sN[1] - 3.3 - br]; plank(sh, block, p.plank, 5.5); }
  // the head on N, its bob a beat late
  const hN0 = [Nb[0], Nb[1] + Math.round(cl((lag1.N[1] - N[1]) * 0.8, 0, 1))];   // (only down: lifted it would leave his neck)
  sh.stamp(p.blink ? blinkOf(HEADS[man]) : HEADS[man], hN0[0], hN0[1], 6, { ax: 6, ay: 9 });
  // the stone between his fists (the far fist behind it, the near arm over it)
  if (p.stone) { block = p.stone; sh.stamp(STONE, p.stone[0], p.stone[1], raisedN ? 6.15 : 5.9, { ax: 4, ay: 3 }); }
  // the mallet in the near fist; a raised arm crosses IN FRONT of his head, never behind it
  const zN = raisedN ? 6.3 : 5.85;
  if (p.mal != null) head = mallet(sh, hdN, p.mal, zN - 0.05);
  arm(sh, [sN[0], sN[1] - br], eN, hdN, zN);
  if (raisedF && p.stone) fist(sh, hdF, 6.12);
  return { sk, head, block };
};

// ---- the climb, seen from behind (the figure centred on x 0; the ladder's rails a fist either side of his head) ----
const BACK_HEAD = [
  "...aaaaa...",
  ".aaUUUQQaa.",
  "aUUUQQQQQqa",
  "aUQQQQQQQqa",
  "aQQQQQQQQqa",
  "aQQQQQQQqqa",
  "aQQQQQQqqqa",
  ".aqQQQQqqa.",
  "..aqqqqqa..",
];
const BACK_CHEST = [
  ".aaqQUUQqqaa.",
  "aqQQUUUQQqqqa",
  "aQQQQQQQQqqqa",
  ".aqqaqqqaqqa.",
  ".avFeFFFeffa.",
  ".aFFeFFFeffa.",
  ".aFFeFFFeffa.",
  ".aFFeFFFeffa.",
  ".avFeFFFeffa.",
  ".aFFeFFFeffa.",
];
const BACK_HIPS = [
  ".aaaaaaaaaaa.",
  ".aeEEoOyEEea.",
  ".aaaaaaaaaaa.",
  ".avFFFFFFffa.",
  "avFFFFFFFfffa",
  "aFFFFFFFFfffa",
  "aaaaFfaFfaaaa",
  "....aa.aa....",
];
const HEEL = { down: [".aJJa.", "aJJJja", "ajjjja", ".aaaa."], up: [".aJJa.", "aJJJja", ".aaaa."] };
const drawClimb = (sh, F) => {
  const { cs: sd, cm: mid } = F.sk.p, footUp = mid ? 2.6 : 5.2, P = [0, -15.6], C = [0, -27.6], hands = {};
  // arms up to the rails either side of his head, one hand a rung higher (behind his back and head: he reaches away)
  for (const s of [-1, 1]) {
    const hi = s === -sd, hd = [s * 6, hi ? -40.5 : -36], shp = [s * 4.4, C[1] + 0.6];
    const r = R.ik(shp[0], shp[1], hd[0], hd[1], BONES.upper, BONES.fore, s);
    hands[s > 0 ? "hand" : "far"] = hd;
    arm(sh, shp, r.mid, hd, 1, s < 0 ? "fFv" : "fFf");
  }
  // legs: one boot on a rung, the other lifted to the next
  for (const s of [-1, 1]) {
    const up = s === sd, ft = [s * 2.6, -BONES.ankle - (up ? footUp : 0)], hp = [s * 2.6, P[1]];
    const r = R.ik(hp[0], hp[1], ft[0], ft[1], BONES.thigh, BONES.shin, -1), kn = [hp[0] + (r.mid[0] - hp[0]) * 0.15 + s * 0.4, r.mid[1]];
    const z = up ? 3 : 2.5;
    sh.tube([hp, kn, ft], LEG_R, "pPt", z);
    boot(sh, kn, ft, z + 0.1);
    sh.stamp(up ? HEEL.up : HEEL.down, ft[0], ft[1] + BONES.ankle, z + 0.2, { ax: 2, ay: up ? 2 : 3 });
  }
  sh.stamp(BACK_HIPS, P[0], P[1], 5, { ax: 6, ay: 1, ...COAT });
  sh.stamp(BACK_CHEST, C[0], C[1], 5.1, { ax: 6, ay: 2, ...COAT });
  // the mallet stuck through his belt while both hands are on the rungs
  const head = mallet(sh, [4.6, -18.2], 1.28, 5.3);
  sh.stamp(BACK_HEAD, 0, C[1] - 2.5, 6, { ax: 5, ay: 8 });
  return { sk: F.sk, head, block: null, hands };
};

// ---- poses: today's keys (fig-builder.js) re-posed in this build's own units (art px from the feet), every fist within
// the arm's reach (11.2) so the rig never pulls a hand short across his face ----
const aim = (s, t, flip = 0) => { const dx = t[0] - s[0], dy = t[1] - s[1]; return [Math.atan2(dx, dy), cl(Math.hypot(dx, dy) / ARM, 0.2, 0.995), flip]; };
// standing legs straight (a foot up to 1.5 px off the ground counts as planted: on his toes the hips rise instead)
const tall = (p, B) => { const s = straightWalk(p, B, { knee: 173, planted: 1.5 }); return s === p ? p : { ...s, drop: s.drop + (p.drop || 0) }; };
const spread = (p, B) => ({ ...p, fN: [p.fN[0] + B.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + B.hipF * 0.85, p.fF[1]] });
// b: the body (rx, lean, twist, rise, drop, fN, fF), dN the near shoulder's shift, the fists n / f, the gear
const hold = (b) => {
  const B = BONES, body = { rx: b.rx || 0, lean: b.lean || 0, twist: b.twist || 0, rise: b.rise || 0, drop: b.drop || 0, fN: b.fN, fF: b.fF };
  const p = tall(spread(body, B), B), s = R.solve(p, B), d = b.dN || [0, 0], sN = [s.sN[0] + d[0], s.sN[1] + d[1]];
  return { ...p, dN: d, aN: aim(sN, b.n, b.nf || 0), aF: aim(s.sF, b.f, b.ff || 0), mal: b.mal, stone: b.stone,
    open: b.open, blink: b.blink, breath: b.breath };
};
// the run: one stride, six frames; the hips straddle one line, the standing leg straight; the loads ride the chest
const RUN = { stride: 5.6, lift: 3.4, swing: 0.5, bob: 1.2, lean: 0.22 };
const runAt = (f, kind) => {
  const ph = f / 6, w = R.walkPose(ph, RUN), a = Math.cos(ph * TAU);
  const p = straightWalk({ ...w, twist: w.twist * 0.5 }, BR, { knee: 172 }), s = R.solve(p, BR), C = s.C, at = (v) => [C[0] + v[0], C[1] + v[1]];
  // arms pumping against the legs, the forearms folded: forward and up, back and low (the far one swings less: it is
  // in front of his chest)
  let n = at([-0.5 - 3.5 * a, 7 + 1.5 * a]), fh = at([3.6 + 1.6 * a, 8 - 0.8 * a]);
  const x = {};
  if (kind === "mason") { n = at([3.2, 8.4 + 0.4 * a]); x.mal = -0.55 - 0.08 * a; }
  if (kind === "plank") { n = at([1.6, -1.2]); x.plank = -0.06 + 0.012 * a; }
  if (kind === "stone") { n = at([5.2, 10.6]); fh = at([8.6, 8.2]); x.stone = at([7, 9.4]); }
  return { ...p, ...x, aN: aim(s.sN, n), aF: aim(s.sF, fh) };
};
const runClip = (kind) => ({ n: 6, ms: 700, loop: true, lag: 0.12, pose: (ph) => runAt(Math.round(ph * 6) % 6, kind) });
const FT = { fN: [-2.1, 0], fF: [2.3, 0] };
const K = (keys, ms = 400) => ({ n: keys.length, ms, loop: false, lag: 0.05, pose: (ph) => hold(keys[Math.round(ph * (keys.length - 1))]) });
// standing: the mason's mallet hangs in his near fist, its head by his knee; the others' fists at their sides
const STAND = { mason: { ...FT, lean: 0.03, twist: 0.2, n: [-4, -16.6], f: [4.6, -17], mal: 1.42 },
  hod: { ...FT, lean: 0.03, twist: 0.2, n: [-4.4, -16.8], f: [4.6, -17] }, setter: { ...FT, lean: 0.03, twist: 0.2, n: [-4.4, -16.8], f: [4.6, -17] } };
const standClip = (man) => ({ n: 1, ms: 2000, loop: true, lag: 0.1, pose: () => hold(STAND[man]) });

export const SIDE = {
  stand: [standClip("mason"), "mason"],
  standHod: [standClip("hod"), "hod"],
  standSetter: [standClip("setter"), "setter"],
  idle: [{ n: 4, ms: 1600, loop: true, lag: 0.1, pose: (ph) => { const f = Math.min(3, Math.floor(ph * 4 + 1e-6)); return hold({ ...STAND.mason, breath: f >= 2 ? 1 : 0, blink: f === 3 }); } }, "mason"],
  run: [runClip("light"), "hod"],
  runSetter: [runClip("light"), "setter"],
  runM: [runClip("mason"), "mason"],
  runH: [runClip("plank"), "hod"],
  runS: [runClip("stone"), "setter"],
  // hammer: wound up, the mallet raised over his crown and back (the arm up the back of his coif, his face clear); the
  // stroke coming down before his face; struck, leaning into it
  hammer: [K([
    { ...FT, rx: -0.5, lean: -0.12, twist: -0.1, dN: [1, -1.5], n: [-5, -39.5], f: [4, -18.5], mal: -2.0 },
    { ...FT, lean: 0.1, twist: 0.4, dN: [3, -1], n: [9.6, -30], f: [5.5, -19], mal: -1.1 },
    { fN: [-1.3, 0], fF: [3.1, 0], rx: 0.6, lean: 0.3, twist: 0.7, drop: 1, dN: [1, 0], n: [9.6, -20], f: [6.5, -18], mal: 0.5 },
  ]), "mason"],
  // the hod: the stone from the knees, up to the chest, overhead (his arms up the back of his cap), let go
  hand: [K([
    { fN: [-1.5, 0], fF: [2.5, 0], rx: -0.8, drop: 5.5, lean: 0.65, n: [6.5, -10.5], f: [10.5, -11], stone: [8.5, -9.5] },
    { ...FT, drop: 0.6, lean: 0.1, twist: 0.5, n: [6, -21.5], f: [10, -23], stone: [8, -22] },
    { fN: [-1.5, 1], fF: [2.5, 1], lean: -0.15, rise: 0.8, dN: [1, -2], n: [-7, -41.5], f: [0, -40], stone: [-4, -45.5] },
    { fN: [-1.5, 1], fF: [2.5, 1], lean: -0.1, rise: 0.8, dN: [1.5, -2], n: [-6, -42], f: [0.5, -40.5], open: 1 },
  ]), "hod"],
  // the setter: crouched reaching, crouched holding, up with it, pitched forward from the shoulder
  pick: [K([
    { fN: [-2.5, 0], fF: [2.4, 0], rx: -1.1, drop: 7, lean: 0.7, n: [6.5, -8], f: [10, -8.5] },
    { fN: [-2.5, 0], fF: [2.4, 0], rx: -1.1, drop: 6.5, lean: 0.62, n: [6.5, -9.5], f: [10.5, -10.5], stone: [8.5, -10] },
    { ...FT, drop: 0.3, lean: 0.06, twist: 0.5, n: [5, -21], f: [9.5, -22], stone: [7.5, -21] },
    { fN: [-1.3, 0], fF: [3.1, 0], rx: 0.6, lean: 0.25, twist: 0.7, dN: [2, -1], n: [12, -31], f: [10, -27], open: 1 },
  ]), "setter"],
  // the mason's hop: crouched with the mallet swung back, up with it raised, coming down
  jump: [K([
    { fN: [-1.5, 0], fF: [2, 0], rx: -0.7, drop: 3.6, lean: 0.4, n: [-5, -12.5], f: [4, -14], mal: 2.3 },
    { fN: [-1.8, 3], fF: [1.5, 4], drop: -0.8, lean: 0.02, n: [-5, -39], f: [8.5, -30], mal: -1.2 },
    { fN: [-1, 0.8], fF: [1.5, 1.3], lean: -0.04, n: [-4.5, -38.5], f: [9, -28], mal: -1.45 },
  ]), "mason"],
  land: [K([
    { fN: [-2.4, 0], fF: [2.6, 0], rx: 0.5, drop: 4.8, lean: 0.5, n: [10.5, -17], f: [6, -12.5], mal: 0.2 },
    { fN: [-2.1, 0], fF: [2.4, 0], rx: 0.25, drop: 2.1, lean: 0.22, n: [6.5, -19], f: [5.5, -15], mal: 0.6 },
  ]), "mason"],
  cheer: [K([
    { ...FT, drop: 0.5, lean: -0.06, dN: [0.5, -1.5], n: [-4.5, -39], f: [8, -27.5], mal: -1.75 },
    { fN: [-1.1, 1], fF: [2.1, 1], drop: -0.5, lean: -0.06, dN: [0.5, -1.5], n: [-4.3, -40], f: [8.5, -29], mal: -1.75 },
  ]), "mason"],
  climb: [{ n: 4, ms: 600, loop: false, pose: (ph) => { const f = Math.round(ph * 3); return { fN: [-2.5, 0], fF: [2.5, 0], back: 1, cs: f < 2 ? 1 : -1, cm: f % 2 }; } }, "mason"],
};

const out = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => v && [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
// the let-go frame of a throw (hand 3, pick 3) has no stone drawn: its `block` (where builders.js starts the flying
// block) is the stone's place on the frame before, carried by how far the two fists moved between them
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
for (const [name, [clip, man]] of Object.entries(SIDE)) {
  const marks = [], back = name === "climb";
  let held = null;   // the last frame's stone, as an offset from the middle of its fists
  const b = bake({ w: W, h: H, ox: OX, clip, bones: /^run/.test(name) ? BR : BONES, name,   // (running, the hips straddle one line)
    check: back ? null : checkSide, draw: (sh, F) => {
    const d = back ? drawClimb(sh, F) : drawSide(sh, F, man), sk = d.sk;
    const m = back ? { hand: r2(d.hands.hand), far: r2(d.hands.far) } : { hand: r2(sk.hdN), far: r2(sk.hdF) };   // (from behind: hand = screen right, far = screen left)
    if (d.head) m.head = r2(d.head); if (d.block) m.block = r2(d.block);
    if (!back && (name === "hand" || name === "pick")) {
      const c = mid(sk.hdN, sk.hdF);
      if (d.block) held = [d.block[0] - c[0], d.block[1] - c[1]];
      else if (held) { m.block = r2([c[0] + held[0], c[1] + held[1]]); held = null; }
    }
    marks.push(m); return back ? null : sk;
  } });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems); MARKS[name] = marks;
}
export const CLIPS = out;
