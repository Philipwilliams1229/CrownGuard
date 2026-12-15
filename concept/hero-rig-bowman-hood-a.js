// The tower crews (art/briefs/crews-bowman.md), the pilot: THE ARCHER HALL'S BOWMAN (game figure
// src/render/pix/fig-bowman.js, the hall's clips idle / stow / shoot / shootLong) remastered in the new style
// (art/CHARACTER-DESIGN.md) at SOLDIER size (body ~41 rows) and animated on the game's skeleton. Built on Wren's
// follower archer (concept/hero-rig-archer.js: the soldier build, its bones, the bow handling, the draw) and the kit.
// The still (concept/roster-bowman.js) is this file's own idle written out (scratchpad bowman/still.mjs).
//
// THE DESIGN (today's tower bowman, remastered; plainer than Wren, his own man beside her archer):
// the Archery's COWL, a short rounded hood (round 5: its long point trailing off the crown is gone, owner's note);
// the cowl falls over his shoulders; a belted JERKIN to mid thigh in the hall's coat colour (the archer is green, the
// bowman base is a moss-green cowl over a BROWN jerkin: the archer's colours turned round); a leather quiver on his back,
// three fletchings over his shoulder; a leather BRACER on the bow arm, a plain sleeve and bare fist on the string arm;
// trousers and dark boots. No cape, no feather, no cuff.
// HOW THE BOW IS CARRIED: at ease (idle) upright in the far (bow) fist at his side, string toward his body, no arrow out,
// the string hand easy at his side. At the ready (the shoot's first and last frames, the stow's first) an arrow on the
// string, the bow held low before him and canted, the arrow pointing at the deck in front of his feet (compact: it never
// pokes out past the parapet, today's weak spot).
//
// THE AIM (art/briefs/aim-contract.md; the hall eases each bowman's aim at 240 deg/s and asks for the nearest 10 deg):
// one shot pose function `shot(deg)` makes every `shoot@<deg>` clip, deg = -70 (up the screen) ... 70 (down). On the
// raise, the draw, the hold and the loose (the keys' aim weight `aw`), the bow hand is turned about the BOW SHOULDER
// (rotated on the skeleton, then the bow arm re-solved by the rig), the bow rolls with it, the string hand is placed on
// the turned arrow line at the key's draw length and the drawing arm re-solved from its (turned) shoulder by the rig's ik;
// the trunk leans into the shot (back for up, forward for down, at most 8 degrees). Nothing is a turned bitmap: the bow
// is a tube through points turned about its grip, the string and arrow 1-px lines between the drawn points.
// Frames 0 and 9-15 (ready, the reach for the quiver, the reload) are the same at every angle.
//
// CLIPS (the hall's own names and timing): idle 4 f / 1600 ms (the followers' middle ground: breath, blink; the cowl has
// no point now); stow 9 f / 700 ms; shoot@<deg> 16 f / 900 ms, hit 0.40 (the loose on frame 6; frame 5 is full draw, the
// frame the hall holds); idleLong, stowLong, shootLong@<deg> the same with the Master Longbowman's war bow (a taller bow,
// a longer arrow, the same man), shootLong 1500 ms. `shoot` / `shootLong` (no @) = aim 0.
// LOOKS: palette swaps of the one drawing, by the hall's livery key (base, a, b, aa, ab, bb) and the castle wall's crimson.
// MARKS[clip][frame] = { hand, nock }: art px from the feet (+x ahead, +y down), the bow-hand grip where the arrow leaves
// and the nock, read off the drawn skeleton of that very frame.
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The Archer hall's bowman on the game's skeleton";
export const CREW = true;   // a tower crewman: no walk, front or back (scripts/hero-rig-check.mjs)
// LEGEND = the base livery (a moss-green cowl, a brown jerkin, a dark leather belt)
export const LEGEND = {
  a: "#050824",
  // the cowl (dark / body / light)
  q: "#2c4228", Q: "#466434", U: "#688a46",
  // the jerkin and sleeves
  f: "#4a3422", F: "#74503a", v: "#966f4a",
  // the belt (the hall's trim) and the buckle
  e: "#2a2024", E: "#4a3a34", g: "#9c7426", G: "#d8ac40",
  // leather: quiver, bracer
  n: "#3e3238", N: "#6e5446", r: "#8c6c56",
  // the bow (dark / body / light; d D h the war bow's), its string, the arrow's shaft, head, fletchings (two colours)
  w: "#33221a", W: "#5c3f2e", B: "#7d573c", d: "#33221a", D: "#5c3f2e", h: "#7d573c", c: "#8f8a8c", C: "#c4bda9", b: "#d0ad7c", x: "#b3c0ce", z: "#c4bda9", Z: "#a04a3f",
  // skin, his eye, the rose mouth
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", i: "#4a3428", m: "#a85a56",
  // trousers and boots
  p: "#2f2b2e", P: "#544a4a", t: "#72655f", j: "#2a1e1c", J: "#4e3626", l: "#6e4e36",
};
// ---- the looks: each a map of LEGEND letters to new colours, pulled to the new style's darkness ----
// (base green cowl / brown coat; a forest cowl / tan coat; b navy; aa wine cowl / green coat; ab cream cowl / blue coat;
// bb red with gold trim and a red yew bow; wall the castle's crimson jerkin and gold, a brown cowl)
const look = (o) => ({ ...LEGEND, ...o });
export const LOOKS = {
  base: look({}),
  a: look({ q: "#1e3c28", Q: "#325a32", U: "#4e7a42", f: "#5e4a30", F: "#8a6c44", v: "#ad8c5c", e: "#1e3020", E: "#2f4a2a" }),
  b: look({ q: "#1a2438", Q: "#2b3d56", U: "#43597a", f: "#222e46", F: "#34496a", v: "#4f6a90", e: "#161e2c", E: "#25334a",
    w: "#211a18", W: "#3a2a20", B: "#544030", j: "#1e1e24", J: "#34343c", l: "#4c4c56", p: "#26262c", P: "#3e3e48", t: "#5a5a66" }),
  aa: look({ q: "#38182a", Q: "#562838", U: "#763a4c", f: "#23402a", F: "#386034", v: "#55804a", e: "#1c2c1c", E: "#2c4426",
    s: "#a8987a", S: "#cebe98", k: "#dccfae", j: "#1e2418", J: "#363e2a", l: "#4e5a3c" }),
  ab: look({ q: "#77725f", Q: "#a19b86", U: "#c2bba4", f: "#263e5a", F: "#3c5e84", v: "#5a80a6", e: "#22303c", E: "#3a4c5a",
    z: "#8eb2cc", j: "#1e1e24", J: "#34343c", l: "#4c4c56", p: "#26262c", P: "#3e3e48", t: "#5a5a66" }),
  bb: look({ q: "#6e1a28", Q: "#a82c3a", U: "#cf4a54", f: "#4a1c22", F: "#723030", v: "#94483e", e: "#9c7426", E: "#d8ac40",
    w: "#4e1a1a", W: "#842e26", B: "#a8463a", z: "#d8ac40", Z: "#d8ac40", j: "#1e1e24", J: "#34343c", l: "#4c4c56", p: "#26262c", P: "#3e3e48", t: "#5a5a66" }),
  wall: look({ q: "#3a3028", Q: "#5a4a3a", U: "#7a6650", f: "#4a2030", F: "#743848", v: "#94505e", e: "#9c7426", E: "#d8ac40",
    d: "#26262e", D: "#3a3a44", h: "#565664" }),
};
// the war bow (the `Long` clips) wears its own letters d / D / h: the hall's stave colours, but the castle's is dark steel-grey
for (const L of Object.values(LOOKS)) if (L.d === LEGEND.d && L.w !== LEGEND.w) Object.assign(L, { d: L.w, D: L.W, h: L.B });
// the forester's hood and capelet (y lining, o dark, O body, u light / the rim): a step lighter and warmer than each
// look's cowl (q Q U), so the head parts from the coat at 1x
const mix = (h1, h2, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h1.slice(i, i + 2), 16) * (1 - t) + parseInt(h2.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const lift = (h, k) => "#" + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, "0")).join("");
const greenish = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return g > r && g > b; };
// a green cowl is warmed toward olive (it must not melt into the grass); any other colour is lifted in its own hue
const hoodOf = (L) => greenish(L.U)
  ? { y: mix(L.q, "#0a0c14", 0.35), o: mix(L.Q, "#c8a040", 0.06), O: mix(mix(L.Q, L.U, 0.6), "#c8a040", 0.15), u: mix(L.U, "#f4e4a8", 0.4) }
  : { y: mix(L.q, "#0a0c14", 0.35), o: L.Q, O: mix(L.Q, L.U, 0.6), u: lift(L.U, 1.22) };
for (const L of [LEGEND, ...Object.values(LOOKS)]) Object.assign(L, hoodOf(L));
export const FX = "";
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: the follower archer's (a soldier's build, body ~41 rows) ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 5.8, fore: 5.4, shN: -5.3, shF: 4.9, hipN: -2.9, hipF: 2.9 };
const L_ARM = BONES.upper + BONES.fore, BRACE = 3.2, CHIN_Y = 0.4, CHEST_Y = 3;
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });
const standTall = (p) => KIT.standTall(spread(p), 173, BONES);

// ---- the bows: the hall's bow (32 tip to tip, Wren's archer's) and the master's war bow (40) ----
const BOWS = { std: { L: 16, AL: 17, R: [1.2, 1.6, 1.8, 1.6, 1.2] }, long: { L: 20, AL: 20, R: [1.2, 1.6, 1.9, 1.6, 1.2] } };

// ---- stamps (hand-pixelled) ----
// the head, three-quarter to screen-right, in the cowl: the face in its opening (one navy lash over a cream glint and a
// brown eye, a 2-px rose mouth), the cowl lit upper left. Round 5 (owner: "i dont like his long little hoody thing ...
// shorten it ... still clearly be a hood"): no pointed tail; the cowl's back is a short ROUNDED hood two pixels behind
// his head, rising off the crown and curving down onto his shoulders (rows 10-11 hang below the collar, over the chest's
// cowl: one cloth, no line). Anchor col 9, row 9 (the collar) on the neck point N.
// OPTION A, THE FORESTER'S HOOD (art/briefs/crews-bowman-hood.md): a close-fitting hood with a crisp lit RIM round a
// wide face opening (the lining dark just inside it, the brow in the hood's shade), a small upright point at the crown and
// a seam running back off it; the hood closes under the chin and falls into a short shoulder CAPELET (the `CAPE` stamp on
// the chest, under the arms) whose hem is cut in dags. Hood and capelet are their own cloth (y o O u), a step lighter and
// warmer than the look's cowl tones, so head and body part at 1x. Anchor col 9, row 10 (the collar) on the neck point N.
export const HEAD = [
  "......a.........",
  ".....aua........",
  "....auuOaaaaa...",
  "...auoOOOOOOOa..",
  "..aOoOOuuuuuuua.",
  ".aOoOOussssssya.",
  ".aOoousSaaSSaSa.",
  ".aOoousSCiSSiSka",
  ".aooOusSSSSmmSa.",
  ".aooOOusssSSSa..",
  ".aoooOuuuuyaa...",
  "..aooOOOOO......",
  "...aoOOO........",
];
export const HEAD_AX = 9, HEAD_AY = 10;
export const HEAD_BLINK = HEAD.map((r, j) => (j === 7 ? r.slice(0, 8) + "ssSSsSka" : r));
// the capelet: over the chest's cowl rows (it covers them whole), on the chest's anchor, under the arms; its dagged hem
// is edged in the lining's dark `y`, not the line, so no little closed line islands sit on the jerkin (they would stay navy)
const CAPE = [
  ".aOuuOooyya..",
  "aOuuuOOoooya.",
  "aOOOOOoOoooa.",
  "aoOOOOoOooya.",
  "aoooOooooOoa.",
  "aOoyyOoyyOoa.",
  ".yy..yy..yy..",
];
const CHEST = [
  ".aaqQUUQqaa..",
  "aqQQUUUQQqqa.",
  "aQQQQQQQqqqa.",
  ".aqqaaaqqqaa.",
  ".avFFFFnFffa.",
  ".aFFFFFFnffa.",
  ".aFFFFFFFnfa.",
  ".aFfFFFFFfna.",
  ".aFFFFFFFffa.",
  ".avFFFFFFffa.",
];
// the hips: the jerkin's lower half, the belt and buckle, the skirt to mid thigh. P = row 5, col 6
const HIPS = [
  ".avFFFFFFfa.",
  ".aFFFFFFffa.",
  ".aaaaaaaaaa.",
  ".aeEEgGEEea.",
  ".aaaaaaaaaa.",
  ".avFFFFFFfa.",
  "avFFFFFFFffa",
  "aFFfFFFfffa.",
  "aaaFfaaFfaa.",
  "...aa..aa...",
];
const COAT = { body: "coat", fill: "fFv" };
// the quiver on his back, leaning back, three fletchings over the shoulder. Anchor col 4, row 12 (its foot)
const QUIVER = [
  ".aza.a..",
  "azaaZa..",
  ".azaza..",
  ".aaaaaa.",
  "arNNnna.",
  "aNnnnna.",
  ".aNnnna.",
  ".aNnnna.",
  ".aNnnna.",
  "..aNnna.",
  "..aNnna.",
  "..aNnna.",
  "...aaaa.",
];
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
const LEG_R = [2.4, 2.1, 1.9], BOOT_R = [2.2, 2.1];
const boot = (sh, k, an, z) => { const c = [k[0] * 0.8 + an[0] * 0.2, k[1] * 0.8 + an[1] * 0.2]; sh.tube([c, an], BOOT_R, "jJl", z, { lit: (u) => u < 0.4 }); };
// the bow arm: the sleeve welded to the jerkin, a leather bracer on the forearm, the fist
const bowArm = (sh, s, e, hd, z) => {
  const m = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  sh.tube([s, e], [2.6, 2.3], "fFf", z, COAT);
  sh.tube([e, m(0.3)], [2.3, 2.2], "fFf", z + 0.01, COAT);
  sh.tube([m(0.3), hd], [2.2, 2.05], "nNr", z + 0.06, { lit: (u) => u < 0.5 });
};
// the string arm: the sleeve to the wrist, the bare fist a pixel on past it
const strArm = (sh, s, e, hd, z) => {
  // only the shoulder's root is welded into the jerkin: the rest of the arm keeps its navy rim, so an arm crossing his
  // chest (the draw, the reload) stands apart from the coat of the same cloth instead of melting into it
  sh.tube([s, e], [2.6, 2.3], "fFv", z, { ...COAT, weld: 2.5 });
  sh.tube([e, hd], [2.3, 2.1], "fFv", z + 0.01);
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (d) => [hd[0] + ((hd[0] - e[0]) / L) * d, hd[1] + ((hd[1] - e[1]) / L) * d];
  sh.tube([on(0.6), on(1)], 1.8, "sSk", z + 0.1);
};

// THE DRAWING ARM'S SHOULDER: three-quarter, his near shoulder sits ~5 px behind the chest, so a hand at the chin is only
// reached with the shoulder brought forward (as Wren's archer does): a pose carries `dN`, the near shoulder's shift, and
// the near arm is re-solved from there with the rig's own two-bone ik. dN [0, 0] changes nothing (idle, the reload).
const shiftNear = (sk) => {
  const d = sk.p.dN || [0, 0];
  if (!d[0] && !d[1]) return sk;
  const sN = [sk.sN[0] + d[0], sk.sN[1] + d[1]], [ang, reach, flip] = sk.p.aN;
  const r = R.ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * L_ARM, sN[1] + Math.cos(ang) * reach * L_ARM, BONES.upper, BONES.fore, flip > 0.5 ? -1 : 1);
  return { ...sk, sN, eN: r.mid, hdN: r.end };
};
const rot = (pv, q, deg) => { const a = deg * RAD, c = Math.cos(a), s = Math.sin(a), x = q[0] - pv[0], y = q[1] - pv[1]; return [pv[0] + x * c - y * s, pv[1] + x * s + y * c]; };
const toArm = (sh, t, flip = 0) => { const dx = t[0] - sh[0], dy = t[1] - sh[1]; let a = Math.atan2(dx, dy); if (a < 0) a += TAU; return [a, Math.min(0.995, Math.hypot(dx, dy) / L_ARM), flip]; };
// where the arrow lies on the bow: the rest just over the grip, in the bow's own frame
const REST = [0.8, -0.8], NOCK_Y = -0.8;
// steep shots: the extra waist bend (radians at 70 degrees) and how much of the aim the bow's roll gives up to its cant
const DN_LEAN = 0.22, UP_LEAN = 0.12, DN_CANT = 0.75, UP_CANT = 0.9, DN_ARM = 0.2, UP_ARM = 0.15;
// (the bow arm also turns a little less than the aim, the bow standing further out before him)
const onBow = (g, bw, q) => [g[0] + q[0] * Math.cos(bw) - q[1] * Math.sin(bw), g[1] + q[0] * Math.sin(bw) + q[1] * Math.cos(bw)];

// ---- a pose from its INTENT: where the hands are (from the chest C), the bow's roll, the aim ----
// k: { rx, lean, twist, rise, fN, fF, bh: bow hand from C, bow: roll, sh: string hand from C, nk: 0..1 the string hand
//      on the braced string's nock instead, fl: the drawing arm's fold (0 / 1), fw: 0..1 the near shoulder brought
//      forward behind the string hand, aw: aim weight, draw / arrow / carry / aa (the carried arrow's angle) / open /
//      breath / blink / tail }
const intent = (k, deg = 0) => {
  const d = deg * (k.aw || 0), dn = cl(d / 70, 0, 1), up = cl(-d / 70, 0, 1);
  // a steep shot bends him at the waist: forward over a shot down the screen (so the bow stands out before his legs),
  // back under a shot up it (so the bow stands clear of his head)
  // (only while the shot is held: gone by the follow-through, so the reload frames are the same at every aim)
  const hw = cl(((k.aw || 0) - 0.6) / 0.4, 0, 1), lean = (k.lean || 0) + d * (8 / 70) * RAD + hw * (dn * DN_LEAN - up * UP_LEAN);
  const body = { rx: k.rx || 0, lean, twist: k.twist || 0, rise: k.rise || 0, fN: k.fN, fF: k.fF };
  const s = R.solve(standTall(body), BONES), C = s.C, sF = s.sF;
  const at = (v) => [C[0] + v[0], C[1] + v[1]];
  // aim 0: the bow hand, the rest, the string hand (on the nock, or where the key puts it)
  const g0 = at(k.bh), rest0 = onBow(g0, k.bow, REST), nock0 = onBow(g0, k.bow, [-BRACE, NOCK_Y]);
  const sh0 = [R.lerp(C[0] + k.sh[0], nock0[0], k.nk || 0), R.lerp(C[1] + k.sh[1], nock0[1], k.nk || 0)];
  // the aim: the bow hand turned about the bow shoulder, the bow rolled with it; the string hand on the turned arrow line
  // the bow is CANTED on a steep shot (rolled about the arrow): it turns less than the aim, so its limbs stay clear of
  // his head (up) and his legs (down) and the string makes a clean V from the nock to each tip
  const dnA = cl((d - 30) / 40, 0, 1), upA = cl((-d - 30) / 40, 0, 1);
  const g = rot(sF, g0, d * (1 - dnA * DN_ARM - upA * UP_ARM)), bow = k.bow + d * RAD * (1 - dn * DN_CANT - up * UP_CANT), rest = onBow(g, bow, REST);
  const L0 = Math.hypot(rest0[0] - sh0[0], rest0[1] - sh0[1]), a0 = Math.atan2(rest0[1] - sh0[1], rest0[0] - sh0[0]) + d * RAD;
  // on the string (held or on the brace) the hand rides the turned arrow line; free (the loose, the follow-through) it only
  // leans a little with the aim, so a hand flying back never ends over his face or down at his belt
  const onString = (k.draw || 0) > 0.12 || (k.nk || 0) > 0.5;
  let sh1 = !d ? sh0 : onString ? [rest[0] - L0 * Math.cos(a0), rest[1] - L0 * Math.sin(a0)] : rot(sF, sh0, Math.min(d, 0) * 0.25);
  // (down the screen the loosed hand stays low and forward on his chest where the draw held it, the shoulder back, so
  // the arm lies across his chest instead of folding up behind his head)
  if (!onString && d > 0) sh1 = [sh1[0] + 8 * dn * (1 - cl(k.fz || 0, 0, 1)), sh1[1] + 1.5 * dn * (1 - cl(k.fz || 0, 0, 1))];
  // a steep shot: the drawing hand stays between the chin and the chest (slid along the arrow toward the bow, a shorter
  // draw), so it never rises over his face (down the screen) nor sinks to his belly (up the screen)
  if (d && (k.draw || 0) > 0.12) {
    // (down the screen he leans over the shot and his chin comes down with it: the hand's ceiling drops with the aim)
    const ux = Math.cos(a0), uy = Math.sin(a0), lo = C[1] + CHEST_Y, hi = C[1] + CHIN_Y + dn * 2.4;
    const want = cl(sh1[1], hi, lo);
    if (want !== sh1[1] && Math.abs(uy) > 0.05) { const t = (want - sh1[1]) / -uy; sh1 = [sh1[0] - ux * t, want]; }
  }
  // the near shoulder: brought forward to just behind the string hand (weight fw), never out past the chest's front
  // (a shot down the screen keeps the shoulder back: the hand lies low and forward on his chest, and a shoulder brought
  // up to it would fold the elbow up into his chin)
  const fw = (k.fw || 0) * (1 - cl(d / 12, 0, 1));
  const fwd = fw * Math.min(sh1[0] - 0.4, C[0] + 2.5) - fw * s.sN[0], dN = [fwd, -fwd * 0.08];
  const sN = [s.sN[0] + dN[0], s.sN[1] + dN[1]];
  // the head turns a pixel toward a steep shot
  const hx = d < -35 ? -1 : d > 35 ? 1 : 0, hy = d > 35 ? 1 : 0;
  return {
    ...standTall(body), hx, hy, aF: toArm(sF, g, 0), aN: toArm(sN, sh1, (k.fl || 0) > 0.5 ? 1 : 0), dN,
    bow, aw: k.aw || 0, deg: d, draw: k.draw || 0, arrow: k.arrow || 0, carry: k.carry || 0, aa: (k.aa || 0) + (k.carry ? 0 : 0), open: k.open || 0, fz: k.fz || 0,
    breath: k.breath || 0, blink: k.blink || 0, tail: k.tail || 0,
  };
};

// ---- the drawing ----
const W = 64, H = 64, OX = 26.5;
export const drawSide = (sh, F, o = {}) => {
  const { lag1 } = F, sk = shiftNear(F.sk), { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const BW = o.long ? BOWS.long : BOWS.std;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vy = cl(lag1.C[1] - C[1], -2, 2);
  const by = Math.round(P[1]) - P[1];
  const br = p.breath || 0, Cb = [C[0], C[1] - br], Nb = [N[0], N[1] - br];
  // the quiver on his back
  sh.stamp(QUIVER, C[0] - 8, C[1] + 8 + Math.round(vy * 0.5) + by - br, 1.5, { ax: 4, ay: 12 });
  // the far (bow) arm and the bow in its fist; the limbs bend back as the string is drawn
  bowArm(sh, sF, eF, hdF, 2);
  const bw = p.bow, Rb = (x, y) => onBow(hdF, bw, [x, y]), L = BW.L;
  const dr = p.draw || 0, flex = dr * 2.4, top = Rb(-BRACE - flex, -L + flex * 0.4), bot = Rb(-BRACE - flex, L - flex * 0.4);
  sh.tube([top, Rb(0.8 - flex * 0.3, -L * 0.56 + flex * 0.2), Rb(1.5, 0), Rb(0.8 - flex * 0.3, L * 0.56 - flex * 0.2), bot], BW.R, o.long ? "dDh" : "wWB", 2.4, { lit: (u) => u < 0.45 });
  const held = dr > 0.12, nock = held ? hdN : Rb(-BRACE, NOCK_Y);
  // held: through the string fingers, behind the head; a half whose tip is behind his chest (a steep shot) goes behind him
  // (a shot down the screen: the canted bow's string runs down before his coat, in front, so the V reads whole)
  const zStr = (tip) => (tip[0] < C[0] + 4 && !(p.deg > 15) ? 4.95 : 5.5);
  if (held) { sh.line(top, nock, "C", zStr(top)); sh.line(nock, bot, "C", zStr(bot)); } else sh.line(top, bot, "c", 2.2);
  // the arrow on the string: from the nock out over the bow hand, its whole length
  if (p.arrow > 0.5) {
    const r = Rb(REST[0], REST[1]), l = Math.hypot(r[0] - nock[0], r[1] - nock[1]) || 1, ux = (r[0] - nock[0]) / l, uy = (r[1] - nock[1]) / l, AL = BW.AL;
    const pt = (dd) => [nock[0] + ux * dd, nock[1] + uy * dd], z = held ? 5.6 : 2.5;
    // a shot down the screen lays the shaft over his coat: a navy line on its body side keeps it apart from the coat
    if (held && p.deg > 15) { const o = Math.abs(uy) > Math.abs(ux) ? [-1, 0] : [0, 1]; sh.line([pt(1)[0] + o[0], pt(1)[1] + o[1]], [pt(AL - 1)[0] + o[0], pt(AL - 1)[1] + o[1]], "a", z - 0.01); }
    sh.line(pt(0.5), pt(AL), "b", z);
    sh.line(pt(AL), pt(AL + 1.5), "x", z + 0.01);
    // the fletching just ahead of the nock, so it shows past the string fingers
    const f0 = held ? 1.6 : 0;
    sh.line(pt(f0), pt(f0 + 1.6), "z", z + 0.01);
    sh.dot(...pt(f0 + 2.6), "Z", z + 0.01);
  }
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.7, "sSk", 2.6);
  // legs
  const leg = (h, k, an, z) => { sh.tube([h, k, an], LEG_R, "pPt", z); boot(sh, k, an, z + 0.1); sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 }); };
  leg(hF, kF, anF, 3); leg(hN, kN, anN, 4);
  // the trunk: hips and skirt on P, the chest and cowl on C
  const hem = Math.round(cl(-vx * 0.6, -1, 1));
  sh.stamp(HIPS.slice(0, 7), P[0], P[1], 5, { ax: 6, ay: 5, ...COAT });
  sh.stamp(HIPS.slice(7), P[0] + hem, P[1] + 2, 5.02, { ax: 6, ay: 0, ...COAT });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...COAT });
  sh.stamp(CAPE, Cb[0], Cb[1], 5.12, { ax: 6, ay: 2 });
  // the head on N, its bob a beat late (the cowl's back is part of the head stamp)
  const hN0 = [Nb[0], Nb[1] + Math.round(cl((lag1.N[1] - N[1]) * 0.8, -1, 1))];
  sh.stamp(p.blink ? HEAD_BLINK : HEAD, hN0[0], hN0[1], 6, { ax: HEAD_AX, ay: HEAD_AY });
  // an arrow carried in the string hand (to and from the quiver): head first, behind the head, over the chest
  if (p.carry > 0.5) {
    const a = p.aa || 0, ux = Math.cos(a), uy = Math.sin(a), a0 = [hdN[0] - ux * 3, hdN[1] - uy * 3], AL = BW.AL, pt = (dd) => [a0[0] + ux * dd, a0[1] + uy * dd];
    const za = p.fz > 0.5 ? 6.2 : 5.7;
    sh.line(pt(0.5), pt(AL), "b", za);
    sh.line(pt(AL), pt(AL + 1.5), "x", za + 0.01);
    sh.line(pt(0), pt(1.6), "z", za + 0.01);
  }
  // the string arm, in front of the trunk; from the loose to the quiver (fz) in front of his head too: it comes up
  // across his face between him and us, outlined all the way (owner's note #3)
  strArm(sh, [sN[0], sN[1] - br], eN, hdN, p.fz > 0.5 ? 6.25 : 5.85);
  return { ...sk, nock };
};

// ---- the keys ----
// the idle: the bow upright in the far fist at his side, the string hand easy at his side
const EASE_K = { bh: [6.2, 11.6], bow: 0.3, sh: [-3.4, 13.6], fN: [-1.6, 0], fF: [1.8, 0] };
// the ready: an arrow on the string, the bow held low before him and canted, the arrow pointing at the deck before his
// feet; the string hand on the nock
const READY_K = { bh: [6.5, 9.5], bow: 0.48, sh: [0, 0], nk: 1, fl: 0, arrow: 1, fN: [-1.6, 0], fF: [1.8, 0] };
const IDLE_KEYS = [{ breath: 0, tail: 0, blink: 0 }, { breath: 0, tail: 1, blink: 0 }, { breath: 1, tail: 0, blink: 0 }, { breath: 1, tail: 1, blink: 1 }];
const FEET = { fN: [-2.1, 0], fF: [2.3, 0] };
// the shot (16 frames; t = frame / 15): raise, draw, HOLD (frame 5), loose (frame 6 = hit 0.40), the hand flies back,
// over the shoulder to the quiver, the arrow brought round and nocked; aw = how much of the aim each key takes
const SHOT_KEYS = [
  { t: 0, p: { ...READY_K, aw: 0 } },
  // set: the bow raised and the arm straightening, the string hand straight out on the nock (the fold changes here, the arm straight)
  { t: 1 / 15, e: "io", p: { aw: 0.45, bh: [13.6, 2.4], bow: 0.2, sh: [0, 0], nk: 1, fl: 0, arrow: 1, draw: 0.05, twist: -0.25, ...FEET } },
  { t: 1.6 / 15, e: "lin", p: { aw: 0.6, bh: [14.6, 1.4], bow: 0.14, sh: [0, 0], nk: 1, fl: 1, arrow: 1, draw: 0.1, twist: -0.35, ...FEET } },
  // the draw: the string hand back to the jaw, the near shoulder brought forward behind it
  { t: 3 / 15, e: "io", p: { aw: 0.9, rx: -0.4, lean: -0.03, twist: -0.55, rise: 0.4, bh: [16.2, 1.6], bow: 0.03, sh: [3.2, 0.8], fl: 1, fw: 1, arrow: 1, draw: 0.6, fN: [-2.3, 0], fF: [2.5, 0] } },
  // full draw, and the hold (frame 5: the frame the hall waits on)
  { t: 4 / 15, e: "out", p: { aw: 1, rx: -0.6, lean: -0.05, twist: -0.7, rise: 0.6, bh: [16.5, 1.4], bow: 0, sh: [-0.6, 0.6], fl: 1, fw: 1, arrow: 1, draw: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
  { t: 5 / 15, e: "io", p: { aw: 1, rx: -0.7, lean: -0.06, twist: -0.75, rise: 0.8, bh: [16.5, 1.4], bow: 0, sh: [-0.9, 0.6], fl: 1, fw: 1, arrow: 1, draw: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
  // the loose: the string gone, the hand flies back along the jaw, the bow arm drives on and the bow rolls
  { t: 6 / 15, e: "in3", p: { aw: 1, rx: -0.2, lean: -0.02, twist: -0.95, rise: 0.6, bh: [16.8, 1.6], bow: 0.18, sh: [0.4, -3.2], fl: 1, fw: 0.9, open: 1, fz: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
  // the follow-through: the hand past the ear, the bow settling
  { t: 7 / 15, e: "out", p: { aw: 0.6, twist: -0.8, rise: 0.3, bh: [15.6, 2.4], bow: 0.32, sh: [0.6, -6.6], fl: 1, fw: 0.7, open: 1, fz: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
  // up over the shoulder: the hand to the fletchings behind the nape; the bow arm eases down
  { t: 9 / 15, e: "io", p: { aw: 0, twist: -0.4, rise: 0.2, bh: [12.4, 4.6], bow: 0.36, sh: [-8.4, -6.4], fl: 1, fz: 1, fN: [-2.1, 0], fF: [2.3, 0] } },
  // the arrow drawn up out of the quiver
  { t: 10 / 15, e: "out", p: { aw: 0, twist: -0.3, rise: 0.5, bh: [11.6, 5.6], bow: 0.4, sh: [-7.4, -10], fl: 1, carry: 1, aa: -1.25, fz: 1, fN: [-2.1, 0], fF: [2.3, 0] } },
  // brought round over the shoulder and down to his collar, IN FRONT of him (under the chin, never behind the head),
  // the arrow laid forward along it
  { t: 11 / 15, e: "io", p: { aw: 0, twist: -0.1, rise: 0.4, bh: [10.6, 7.4], bow: 0.46, sh: [-1.5, -1.2], fl: 1, carry: 1, aa: 0.05, ...FEET } },
  // round before him at the chest
  { t: 12 / 15, e: "io", p: { aw: 0, twist: 0.05, rise: 0.3, bh: [7.6, 8.8], bow: 0.56, sh: [4.4, 2.6], fl: 0, carry: 1, aa: 0.3, ...FEET } },
  // onto the string
  { t: 13 / 15, e: "io", p: { aw: 0, twist: 0.05, rise: 0.2, bh: [6, 9.6], bow: 0.64, sh: [0, 0], nk: 1, fl: 0, arrow: 1, ...FEET } },
  { t: 1, e: "io", p: { ...READY_K, aw: 0 } },
];
// standing down (9 frames): the arrow off the string, over the shoulder into the quiver, the hand down to his side
const STOW_KEYS = [
  { t: 0, p: { ...READY_K } },
  { t: 1 / 8, e: "io", p: { bh: [5.4, 10.2], bow: 0.56, sh: [4.4, 2.6], fl: 0, carry: 1, aa: 0.3, ...FEET } },
  { t: 2 / 8, e: "io", p: { bh: [5.8, 10.6], bow: 0.5, sh: [-1.5, -1.2], fl: 1, carry: 1, aa: 0.05, rise: 0.3, ...FEET } },
  { t: 3 / 8, e: "io", p: { bh: [6, 11], bow: 0.44, sh: [-7.4, -10], fl: 1, carry: 1, aa: -1.25, rise: 0.4, fz: 1, ...FEET } },
  { t: 4 / 8, e: "io", p: { bh: [6.1, 11.3], bow: 0.38, sh: [-8.4, -6.4], fl: 1, rise: 0.2, fz: 1, ...FEET } },
  { t: 5.5 / 8, e: "io", p: { bh: [6.2, 11.5], bow: 0.33, sh: [-6, 2], fl: 0, rise: 0.1, ...FEET } },
  { t: 1, e: "out", p: { ...EASE_K } },
];

// every key names every field (a key with none would inherit its neighbour's in the rig's mixPose)
const KEY0 = { fz: 0, rx: 0, lean: 0, twist: 0, rise: 0, nk: 0, fl: 0, fw: 0, aw: 0, draw: 0, arrow: 0, carry: 0, aa: 0, open: 0 };
for (const K of [SHOT_KEYS, STOW_KEYS]) for (const k of K) k.p = { ...KEY0, ...k.p };
const clipShot = (ms, deg) => ({ n: 16, ms, loop: false, lag: 0.05, hit: 0.4, pose: (ph) => intent(R.sampleKeys(SHOT_KEYS, ph), deg) });
const clipIdle = () => ({ n: 4, ms: 1600, loop: true, lag: 0.1, pose: (ph) => intent({ ...EASE_K, ...IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))] }) });
const clipStow = () => ({ n: 9, ms: 700, loop: false, lag: 0.06, pose: (ph) => intent(R.sampleKeys(STOW_KEYS, ph)) });
export const AIMS = Array.from({ length: 15 }, (_, i) => -70 + i * 10);
export const SIDE = { idle: clipIdle(), stow: clipStow(), idleLong: clipIdle(), stowLong: clipStow() };
for (const a of AIMS) { SIDE[`shoot@${a}`] = clipShot(900, a); SIDE[`shootLong@${a}`] = clipShot(1500, a); }

// the drawing arm never upside down, and at full draw the elbow lies back level with the hand (Wren's archer's checks)
const upsideDown = (sk) => {
  const s = sk.sN, e = sk.eN, h = sk.hdN;
  if (h[1] >= s[1] - 1) return [];
  const d = [h[0] - s[0], h[1] - s[1]]; let n = [d[1], -d[0]];
  if (n[1] > 1e-6 || (Math.abs(n[1]) <= 1e-6 && n[0] > 0)) n = [-n[0], -n[1]];
  const side = ((e[0] - s[0]) * n[0] + (e[1] - s[1]) * n[1]) / (Math.hypot(...n) || 1);
  return side < -0.3 && !(sk.p.carry > 0.5) && (sk.p.draw || 0) > 0.12 ? [`the drawing arm is upside down (${side.toFixed(1)})`] : [];
};
const checkArm = (sk, B) => [...checkSide(sk, B), ...upsideDown(sk)];

const out = {}, pivots = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, clip] of Object.entries(SIDE)) {
  const long = /Long/.test(name), shoot = /^shoot/.test(name), marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkArm, draw: (sh, F) => { const sk = drawSide(sh, F, { long }); marks.push({ hand: r2(sk.hdF), nock: r2(sk.nock) }); if (marks.length === 7) pivots[name] = r2(sk.sF); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames, ...(shoot ? { hit: 0.4 } : {}) }; PROBLEMS.push(...b.problems);
  if (shoot) MARKS[name] = marks;
}
out.shoot = out["shoot@0"]; out.shootLong = out["shootLong@0"]; MARKS.shoot = MARKS["shoot@0"]; MARKS.shootLong = MARKS["shootLong@0"];
export const CLIPS = out;
// the old aim contract's numbers, for an engine still reading them: the bow shoulder and the bow hand at the loose, aim 0
export const AIM = { pivot: pivots["shoot@0"], muzzle: MARKS.shoot[6].hand }, AIM_LONG = { pivot: pivots["shootLong@0"], muzzle: MARKS.shootLong[6].hand };
