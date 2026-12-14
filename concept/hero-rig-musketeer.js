// The tower crews (art/briefs/crews-artist.md): THE POWDER WORKS' MUSKETEER (game figure src/render/pix/fig-musketeer.js,
// drawn by src/render/halls/gunpowder.js: clips idle / shot, the gun as the variant "plain | sharp | grape", the aim as
// "@<deg>") remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size (body ~41 rows, the hat above) and
// animated on the game's skeleton. Built the way the pilot bowman was (concept/hero-rig-bowman.js: CREW, MARKS, a shot
// clip baked at every 10 degrees) on the follower build (the archer's bones) and the kit.
//
// THE DESIGN (today's musketeer, remastered): the broad dark hat with its tall crown and buff band (a gold stud), long
// brown hair to the collar, a chin beard and a rose mouth; a falling linen collar; the BLUE COAT skirted to mid thigh,
// belted in dark leather with a gold buckle; the buff cross-belt from the back shoulder to the front hip and the leather
// powder flask on the back hip; buff cuffs, dark grey-blue breeches, tall dark boots.
// THE GUN: one drawing in its own space (u down the barrel from the stock's wrist, v across, down positive), rasterised
// every frame from that shape (never a turned bitmap): a deep walnut butt, the wrist, the fore-stock under a steel barrel,
// a brass lock with its steel cock. ONE silhouette with the navy line round it; steel and wood meet by tone, not a line
// (a 3-4 px gun has no room for one). Gear clips by the hall's gun:
//   plain  the long gun (barrel 14)
//   Sharp  the Sharpshooters': a 22 px barrel with a brass scope, and the forked rest standing on the deck just before
//          his front foot (compact: today's rest stood well out, in front of the bombardier); the barrel lies in its fork
//          at the aim, the fork follows the barrel as it turns, its foot stays put
//   Grape  the Grapeshot Crew's: a 13 px barrel flared to a bell mouth with a dark bore
// HOW HE HOLDS IT (the pilot's lessons): at the aim the butt is IN the near shoulder, the stock runs under his chin and
// his CHEEK lies on it (the head drawn over the stock: the gun goes UNDER the head, never across the face); the near fist
// on the wrist before his chest, the forearm a bar rising from a low elbow; the far hand under the fore-stock. Loading,
// the gun stands on the deck before him, the far hand round the barrel under the muzzle, and the RAMROD is a bright 1-px
// steel rod with a navy shadow line and a knob in his fist, pulled up a full 6-7 px over the muzzle between strokes (the
// weak spot: today's rod barely showed); the fist on it never rises past his chin.
//
// THE AIM (art/briefs/aim-contract.md; the hall eases t.mDeg and asks for the nearest 10 degrees): `shot@<deg>` for
// deg -70 (up the screen) .. 70 (down). On the aim, the hold, the kick and the raise (the keys' weight `aw`) the gun and
// both hands turn: DOWN the screen about the near shoulder (the butt stays in it, he leans over the shot), UP the screen
// more and more about the near fist (the butt tucks under his arm as a man shooting up does, so the fist never rises
// over his face); the trunk leans into the shot (at most 8 degrees), the head tips back on a steep up shot. The far hand
// slides back along the fore-stock when the turned gun is out of its reach. Frames 5-12 (the loading) are the same at
// every angle. The engine reads MARKS (per clip, per frame), so the turn needs no single rigid pivot; AIM below is the
// old contract's numbers at aim 0 for reference.
//
// CLIPS (the hall's names and timing): idle 4 f / 2300 ms (the followers' middle ground: breath, blink; the gun at the
// port, diagonal before him); shot 16 f / 1900 ms, hit 0.13 (the kick on frame 2; frame 1, the aim with his cheek on
// the stock, is the one the hall holds); with the gear: idleSharp, idleGrape, shotSharp@<deg>, shotGrape@<deg>.
// `shot` / `shotSharp` / `shotGrape` (no @) = aim 0.
// LOOKS: the hall passes no colour variants for him (only the gun): LOOKS = { base }.
// MARKS[clip][frame] = { muzzle, bore, lock }: art px from the feet (+x ahead, +y down), read off the gun drawn in that
// very frame: muzzle the mouth (the bell's lip), bore 6 px back down the barrel (muzzle - bore is the way the shot
// goes; the hall's idle glint sits there), lock the pan.
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The Powder Works' musketeer on the game's skeleton";
export const CREW = true;
export const LEGEND = {
  a: "#050824",
  // the hat (dark / body / light), its buff band (dark / body / light) and the gold stud
  q: "#1c1a28", Q: "#2e2c40", O: "#4a4862", u: "#8a7448", U: "#b89c62", V: "#d6c08a", g: "#9c7426", G: "#d8ac40",
  // hair and beard
  r: "#3a2418", R: "#5e3c26", T: "#7e5634",
  // skin, the eye's glint and iris, the rose mouth
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", z: "#e8dcc0", i: "#3a2c30", m: "#a85a56",
  // the blue coat
  c: "#253456", B: "#3a5078", L: "#5a76a2",
  // the linen collar
  w: "#8e846f", W: "#bfb59d",
  // leather (belt, flask)
  e: "#2e2428", E: "#5a4440", N: "#7e6250",
  // breeches, boots
  p: "#232634", P: "#373c4e", t: "#4e5468", d: "#1c1a20", D: "#38323a", o: "#544a52",
  // the gun's wood (dark / body / light), steel (dark / body / light, the rod's bright), the bore
  f: "#3a2618", F: "#64442a", v: "#8a623c", x: "#4d5e79", X: "#8592a5", Y: "#b3c0ce", Z: "#e6ecf6", b: "#16141c",
  // the pan's flash on the kick (free-flying: FX)
  K: "#fff3d2", M: "#ffb347", I: "#d6d2c8",
};
export const LOOKS = { base: { ...LEGEND } };
export const FX = "KMI";
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const L2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

// ---- his bones: the follower archer's (a soldier's build) ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 5.8, fore: 5.4, shN: -5.3, shF: 4.9, hipN: -2.9, hipF: 2.9 };
const L_ARM = BONES.upper + BONES.fore;
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });
const standTall = (p) => KIT.standTall(spread(p), 173, BONES);

// ---- stamps (hand-pixelled) ----
// the head, three-quarter to screen-right, under the broad hat: the tall crown lit upper left, the buff band and its gold
// stud, the brim (its underside dark); long hair hanging at the back to the collar; the face: a navy lash over a cream
// glint and a dark iris (the far eye one pixel), the nose out on the right, a rose mouth, the chin beard.
// Anchor col 7, the last row (the beard's foot / the collar) on the neck point N.
const HEAD = [
  ".......aaaa......",
  "......aOQQqa.....",
  ".....aOQQQqqa....",
  ".....aOQQQqqa....",
  ".....aOQQQqqa....",
  ".....aVUUUGua....",
  "..aaaOQQQQQqqaaa.",
  ".aOOQQQQQQQQQqqqa",
  ".aaaRaaaaaaaaaaa.",
  "...aRRRsSSSSSSa..",
  "...aRRrsaaSSaSa..",
  "...aRRrSziSSiSka.",
  "...aRRrsSSSSSSa..",
  "...aRrrsSRmmRa...",
  "...aRraasRRRa....",
];
const HEAD_AX = 8, HEAD_AY = 14;
const HEAD_BLINK = HEAD.map((r, j) => (j === 11 ? "...aRRrSssSSsSka." : r));
// the chest: the falling linen collar, the blue coat, the buff cross-belt from the back shoulder down to the front.
// Anchor col 6, row 2 = C.
const CHEST = [
  "...awWWWWa...",
  ".aaWWWWWWwaa.",
  "aLBawwwwwaBca",
  "aLBVUBBBBBcca",
  "aBBBVUBBBBcca",
  "aBBBBVUBBBcca",
  "aLBBBBVUBBcca",
  "aBBBBBBVUBcca",
  "aBBBBBBBVUcca",
  "aBBBBBBBBVuca",
];
// the hips: the coat's lower half, the leather belt and gold buckle, the skirt to mid thigh. P = row 5, col 6
const HIPS = [
  ".aLBBBBBBUca",
  ".aBBBBBBBBca",
  ".aaaaaaaaaaa",
  ".aeEEgGEEeea",
  ".aaaaaaaaaaa",
  ".aLBBBBBBcca",
  "aLBBBBBBBcca",
  "aBBcBBBBccca",
  "aaaBcaaBccaa",
  "...aa..aaa..",
];
const COAT = { body: "coat", fill: "cBL" };
// the powder flask on the back hip, its brass cap
const FLASK = [".aga.", "aENea", "aEEea", "aeEea", ".aaa."];
const FOOT = ["aDDDa..", "aDDDDDa", "addddda", ".aaaaa."];
const LEG_R = [2.4, 2.1, 1.9], BOOT_R = [2.25, 2.15];
const SLEEVE = "cBL", CUFF = "cLL", SKIN = "sSk";   // (the cuffs a lighter blue turned back: buff cuffs crossed the buff belt into a "+")

// ---- the gun ----
// u down the barrel from the stock's wrist (the grip), v across (+ down); BUTT = the point of the butt that sits in the
// shoulder; FOOT_PT = the butt's heel that stands on the deck. L the barrel's end, F the fore-stock's end, lip the bell.
const GUNS = { plain: { L: 14, F: 9, lip: 0 }, sharp: { L: 22, F: 12, lip: 0, scope: true }, grape: { L: 13, F: 8, lip: 1.6, bell: true } };
const BUTT = [-8.2, 0.6], HEEL = [-8.6, 2.6], GRIP = [-0.6, 2.4], PAN = [-2.6, -1.8], FORE_V = 2.4;
// the silhouette: what material each point of the gun's space is (null = outside)
const gunAt = (G, u, v) => {
  const L = G.L + (G.lip || 0);
  // the cock, standing over the breech
  if (u >= -3.6 && u <= -2.2 && v >= -2.8 && v < -1.2) return "X";
  if (G.scope && u >= 1 && u <= 10.5 && v >= -3.9 && v < -1.2) return u < 1.8 || u > 9.6 || v < -3.1 || v > -1.6 ? "S" : "s";   // the brass scope (S rim, s body)
  if (G.bell && u > G.L - 4.5 && u <= L) { const k = (u - (G.L - 4.5)) / (L - (G.L - 4.5)), h = 1.45 + 1.7 * k * k; if (Math.abs(v + 0.05) <= h) return u > L - 1.2 && Math.abs(v) < h - 1.2 ? "o" : "X"; }
  if (u >= -2.8 && u <= G.L && Math.abs(v) <= 1.45) return u < G.F && v > 0.55 ? "W" : "X";   // the barrel (the fore-stock's wood under it)
  if (u >= -2.8 && u <= G.F && v > 0 && v <= 2.45) return "W";
  if (u >= -4.8 && u < -2.8 && v >= -1.3 && v <= 2.3) return "W";                             // the wrist
  if (u >= -8.6 && u < -4.8) { const k = (-4.8 - u) / 3.8; if (v >= -1.4 - 0.2 * k && v <= 2.3 + 1.8 * k) return "W"; }     // the butt, deepening
  return null;
};
// paint the gun at grip o, angle a (radians, 0 = level ahead, - = up): one part, the navy line round its silhouette,
// tones inside (wood dark / body / light by its rim; steel one row; the brass lock; a glint on the barrel)
const gunPaint = (sh, G, o, a, z) => {
  const c = Math.cos(a), s = Math.sin(a), w = sh.w, L = G.L + (G.lip || 0);
  const corners = [[-9, -4.5], [-9, 4.6], [L + 1, -4.5], [L + 1, 4.6]].map(([u, v]) => [o[0] + u * c - v * s, o[1] + u * s + v * c]);
  const xs = corners.map((q) => q[0]), ys = corners.map((q) => q[1]);
  const mat = new Map(), uv = new Map();
  for (let j = Math.floor(sh.gy(Math.min(...ys))) - 1; j <= Math.ceil(sh.gy(Math.max(...ys))) + 1; j++) for (let i = Math.floor(sh.gx(Math.min(...xs))) - 1; i <= Math.ceil(sh.gx(Math.max(...xs))) + 1; i++) {
    if (i < 0 || j < 0 || i >= w || j >= sh.h) continue;
    const dx = i - sh.ox - o[0], dy = j - sh.h + 0.5 - o[1], u = dx * c + dy * s, v = -dx * s + dy * c, m = gunAt(G, u, v);
    if (m) { mat.set(j * w + i, m); uv.set(j * w + i, [u, v]); }
  }
  const has = (i, j) => mat.has(j * w + i);
  const rim = (i, j) => has(i, j) && !(has(i - 1, j) && has(i + 1, j) && has(i, j - 1) && has(i, j + 1));
  const p = sh._part(z);
  for (const [k, m] of mat) {
    const i = k % w, j = (k - i) / w, [u, v] = uv.get(k);
    let ch;
    if (rim(i, j) || m === "S") ch = "a";
    else if (m === "o") ch = "b";
    else if (m === "s") ch = "G";
    else if (m === "X") ch = u > G.L - 3.2 && u < G.L - 1.8 && !G.bell ? "Y" : "X";
    else if (u >= -3.4 && u <= -0.6 && v > 0.5 && v < 1.7) ch = v < 1.1 ? "G" : "g";                // the brass lock plate
    else ch = rim(i + 1, j) || rim(i, j + 1) ? "f" : rim(i - 1, j) || rim(i, j - 1) ? "v" : "F";
    sh._set(p, i, j, ch);
  }
  const at = (u, v) => [o[0] + u * c - v * s, o[1] + u * s + v * c];
  return { at, muzzle: at(L + 0.4, 0), bore: at(L - 5.6, 0), lock: at(PAN[0], PAN[1]) };
};
const gunPt = (o, a, q) => { const c = Math.cos(a), s = Math.sin(a); return [o[0] + q[0] * c - q[1] * s, o[1] + q[0] * s + q[1] * c]; };
// the grip from a point of the gun put at a place
const gripFrom = (place, a, q) => { const c = Math.cos(a), s = Math.sin(a); return [place[0] - (q[0] * c - q[1] * s), place[1] - (q[0] * s + q[1] * c)]; };
const rot = (pv, q, ang) => { const c = Math.cos(ang), s = Math.sin(ang), x = q[0] - pv[0], y = q[1] - pv[1]; return [pv[0] + x * c - y * s, pv[1] + x * s + y * c]; };
const toArm = (sh, t, flip = 0) => { const dx = t[0] - sh[0], dy = t[1] - sh[1]; let a = Math.atan2(dx, dy); if (a < 0) a += TAU; return [a, Math.min(0.99, Math.hypot(dx, dy) / L_ARM), flip]; };

// ---- a pose from its INTENT: the body, where the gun is, where the hands are on it, the aim ----
// k: { rx, lean, twist, rise, hx, hy, fN, fF, aw aim weight,
//      ga the gun's angle; gs 0..1 shouldered (its BUTT at the near shoulder + [bx, by]); gb 0..1 grounded (its HEEL on
//      the deck at x gfx); otherwise carried (its grip at C + [gx, gy]);
//      fu the far hand's place along the fore-stock; ram 0..1 the near hand on the rod's knob, rod its height over the
//      muzzle; prime 0..1 the near hand at the pan; kick the shot's lift; breath, blink }
const UP_OUT = [2.8, -0.8], UP_HEAD = 2.2, DN_OUT = [3.2, 2.6];
const intent = (k, deg = 0, G = GUNS.plain) => {
  const d = deg * (k.aw || 0), dn = cl(d / 70, 0, 1), up = cl(-d / 70, 0, 1), st = dn + up;
  const lean = (k.lean || 0) + d * (8 / 70) * RAD + dn * 0.14, twist = (k.twist || 0) + st * 0.7 * (k.aw || 0);
  const body = { rx: k.rx || 0, lean, twist, rise: k.rise || 0, fN: k.fN, fF: k.fF };
  const s = R.solve(standTall(body), BONES), C = s.C, sN = s.sN, sF = s.sF;
  // (the kick's lift of the barrel is less on a steep shot up the screen: it would throw the barrel back over his face)
  const a0 = (k.ga || 0) * (1 - 0.75 * up * (k.gs || 0));
  // (a long gun stood on its heel leans further forward, so its muzzle stays out in front of his face)
  const aG = a0 + (k.gb || 0) * Math.max(0, G.L - 14) * 0.024;
  const oS = gripFrom([sN[0] + (k.bx || 0), sN[1] + (k.by || 0)], a0, BUTT);
  const oG = gripFrom([k.gfx || 0, -0.4], aG, HEEL);
  const oC = [C[0] + (k.gx || 0), C[1] + (k.gy || 0)];
  const gs = k.gs || 0, gb = k.gb || 0;
  const o0 = [oC[0] * (1 - gs - gb) + oS[0] * gs + oG[0] * gb, oC[1] * (1 - gs - gb) + oS[1] * gs + oG[1] * gb];
  // the aim: more and more about the near fist (the butt tucks under his arm), the fist pushed out before his face going
  // up the screen, out and down before his belly going down it
  const pv = L2(sN, gunPt(o0, aG, GRIP), Math.min(1, up + dn));
  // (up the screen he also pushes the gun out before his face and tips his head back, so the barrel climbs clear of it)
  const o1 = d ? rot(pv, o0, d * RAD) : o0, o = [o1[0] + up * UP_OUT[0] + dn * DN_OUT[0], o1[1] + up * UP_OUT[1] + dn * DN_OUT[1]], a = aG + d * RAD;
  // the near hand: the grip, the pan (priming) or the rod's knob (ramming)
  const rodTop = gunPt(o, a, [G.L + (G.lip || 0) + (k.rod || 0) + 1, 0]);
  const nh = L2(L2(gunPt(o, a, GRIP), gunPt(o, a, [PAN[0] + 0.4, PAN[1] - 1]), k.prime || 0), [rodTop[0], rodTop[1]], k.ram || 0);
  // the far hand: under the fore-stock at fu (or round the barrel), slid back toward the lock until it is in reach
  let fu = k.fu ?? 7, fh = gunPt(o, a, [fu, FORE_V]);
  for (let i = 0; i < 30 && Math.hypot(fh[0] - sF[0], fh[1] - sF[1]) > L_ARM * 0.95 && fu > 0.5; i++) { fu -= 0.5; fh = gunPt(o, a, [fu, FORE_V]); }
  // the head: the cheek down on the stock at the aim; back a pixel on a steep shot up the screen
  const hx = (k.hx || 0) - up * UP_HEAD, hy = (k.hy || 0) - up * 0.6;
  return {
    ...standTall(body), hx, hy, aN: toArm(sN, nh, k.fl || 0), aF: toArm(sF, fh, 0),
    gun: { o, a }, aw: k.aw || 0, deg: d, ram: k.ram || 0, rod: k.rod || 0, kick: k.kick || 0, breath: k.breath || 0, blink: k.blink || 0,
  };
};

// ---- the drawing ----
const W = 72, H = 70, OX = 26.5;
const arm = (sh, s, e, hd, z, near) => {
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  sh.tube([s, e], [2.5, 2.25], SLEEVE, z, near ? { ...COAT, weld: 2.5 } : { body: "coat", weld: true });
  sh.tube([e, on(0.62)], [2.25, 2.1], SLEEVE, z + 0.01);
  sh.tube([on(0.55), on(0.86)], [2.2, 2.1], CUFF, z + 0.02, { lit: (u) => u < 0.5 });
  const ext = (dd) => [hd[0] + ((hd[0] - e[0]) / L) * dd, hd[1] + ((hd[1] - e[1]) / L) * dd];
  sh.tube([ext(-0.2), ext(0.5)], 1.75, SKIN, z + 0.1);
};
export const drawSide = (sh, F, o = {}) => {
  const { lag1 } = F, sk = F.sk, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const G = GUNS[o.gun || "plain"], br = p.breath || 0, Cb = [C[0], C[1] - br], Nb = [N[0], N[1] - br];
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5);
  // the far arm behind him, its fist under the fore-stock
  arm(sh, sF, eF, hdF, 2, false);
  // the Sharpshooters' rest: its foot on the deck just before his front foot, its fork under the barrel (at the aim) or
  // where the barrel lies at the aim (loading: empty), behind his legs
  if (o.gun === "sharp") {
    const top = p.fork, foot = [REST_FOOT, -0.6];
    sh.tube([foot, top], [1.1, 0.9], "fFv", 2.3, { lit: () => true });
    const ux = top[0] - foot[0], uy = top[1] - foot[1], l = Math.hypot(ux, uy) || 1, nx = -uy / l, ny = ux / l;
    sh.line(top, [top[0] - nx * 2 + (ux / l) * 2.2, top[1] - ny * 2 + (uy / l) * 2.2], "F", 2.31);
    sh.line(top, [top[0] + nx * 2 + (ux / l) * 2.2, top[1] + ny * 2 + (uy / l) * 2.2], "F", 2.31);
  }
  // legs: breeches, tall boots, feet
  const leg = (h, k, an, z) => {
    sh.tube([h, k, an], LEG_R, "pPt", z);
    const m = [k[0] * 0.55 + an[0] * 0.45, k[1] * 0.55 + an[1] * 0.45];
    sh.tube([m, an], BOOT_R, "dDo", z + 0.1, { lit: (u) => u < 0.4 });
    sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  };
  leg(hF, kF, anF, 3); leg(hN, kN, anN, 4);
  // the trunk: hips and skirt on P (the hem a beat behind), the chest on C; the flask on the back hip
  const hem = Math.round(cl(-vx * 0.6, -1, 1));
  sh.stamp(HIPS.slice(0, 7), P[0], P[1], 5, { ax: 6, ay: 5, ...COAT });
  sh.stamp(HIPS.slice(7), P[0] + hem, P[1] + 2, 5.02, { ax: 6, ay: 0, ...COAT });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...COAT });
  sh.stamp(FLASK, P[0] - 5, P[1] - 1, 5.15, { ax: 2, ay: 0 });
  // the gun: over the trunk, UNDER the head (his cheek lies on the stock); the rod with it
  const g = p.gun, info = gunPaint(sh, G, g.o, g.a, 5.6);
  if (p.ram > 0.5) {
    // the ramrod: a bright steel rod from the muzzle up to the knob in his fist, a navy shadow line on its lower right
    const m = info.at(G.L + (G.lip || 0) - 0.4, 0), top = info.at(G.L + (G.lip || 0) + p.rod + 1, 0);
    const ux = top[0] - m[0], uy = top[1] - m[1], l = Math.hypot(ux, uy) || 1, sx = Math.abs(ux) > Math.abs(uy) ? 0 : 1, sy = sx ? 0 : 1;
    sh.line([m[0] + sx, m[1] + sy], [top[0] + sx, top[1] + sy], "a", 5.64);
    sh.line([m[0] - sx, m[1] - sy], [top[0] - sx, top[1] - sy], "a", 5.64);
    sh.line(m, top, "Z", 5.65);
  }
  // the head on N, the cheek down on the stock at the aim
  const hN0 = [Nb[0], Nb[1] + Math.round(cl((lag1.N[1] - N[1]) * 0.8, -1, 1))];
  sh.stamp(p.blink ? HEAD_BLINK : HEAD, hN0[0], hN0[1], 6, { ax: HEAD_AX, ay: HEAD_AY });
  // the near arm over the gun (its fist on the wrist, the pan or the rod), under the head
  arm(sh, [sN[0], sN[1] - br], eN, hdN, 5.8, true);
  // the pan's flash on the kick (free-flying)
  if (p.kick > 0.5) {
    const [lx, ly] = info.lock;
    sh.dot(lx, ly - 1, "K", 5.95); sh.dot(lx + 1, ly - 2, "M", 5.95); sh.dot(lx - 1, ly - 3, "I", 5.95); sh.dot(lx, ly - 3, "I", 5.95); sh.dot(lx + 1, ly - 4, "K", 5.95);
  }
  return { ...sk, info };
};

// ---- the keys ----
// one stance through every clip: the feet never slide between the aim, the loading and the port
const BRACE = { fN: [-2.8, 0], fF: [3.4, 0] }, FEET = BRACE;
// the aim: the butt in the shoulder, the gun level, his cheek down on the stock
const AIM_K = { aw: 1, gs: 1, ga: 0, bx: 0.6, by: 1.5, fu: 7, rx: 0.2, lean: 0.04, twist: -0.1, hx: 0.6, hy: 1, ...BRACE };
// the port (idle): the gun diagonal before him, the fist on the wrist at his belly, the far hand up the fore-stock
const PORT_K = { gx: 3.6, gy: 6.2, ga: -1.0, fu: 5.5, rx: 0, twist: 0.1, ...FEET };
// grounded to load: the heel on the deck before his front foot, the gun upright, a forward lean over it
const GND = { gb: 1, gfx: 12.4, ga: -1.56, fu: 18.5, rx: 1.6, lean: 0.2, twist: 1.1, hy: 1, ...BRACE };
const KEY0 = { aw: 0, gs: 0, gb: 0, ga: 0, bx: 0, by: 0, gx: 0, gy: 0, gfx: 0, fu: 7, ram: 0, rod: 0, prime: 0, kick: 0, rx: 0, lean: 0, twist: 0, rise: 0, hx: 0, hy: 0, breath: 0, blink: 0, fl: 0 };
const K = (f, e, p) => ({ t: f / 15, e, p: { ...KEY0, ...p } });
const SHOT_KEYS = [
  K(0, "io", { ...AIM_K }),
  K(1, "io", { ...AIM_K, rise: 0.2 }),
  // the kick (hit): the barrel thrown up, the butt driven back into him, his head back off the stock, the pan flashes
  K(2, "in3", { ...AIM_K, ga: -0.24, bx: -0.6, by: 1.0, rx: -0.6, lean: -0.04, hx: -0.4, hy: 0, kick: 1 }),
  K(3, "out", { ...AIM_K, ga: -0.1, bx: 0.2, by: 1.2, rx: -0.2, lean: 0.01, hx: 0.2, hy: 0.6 }),
  // down off the shoulder to the port
  K(4, "io", { ...PORT_K, aw: 0.35, gx: 4.4, gy: 3.6, ga: -0.85, fu: 6 }),
  // grounded, the rod drawn: up, down, up, down, up (the knob never over his chin)
  K(5, "io", { ...GND, ram: 1, rod: 5.2 }),
  K(6, "out", { ...GND, ram: 1, rod: 1.2, lean: 0.15, rise: -0.3 }),
  K(7, "io", { ...GND, ram: 1, rod: 5.2 }),
  K(8, "out", { ...GND, ram: 1, rod: 1.2, lean: 0.15, rise: -0.3 }),
  K(9, "io", { ...GND, ram: 1, rod: 5.2, hy: 0.6 }),
  // up off the deck to the port, the rod home
  K(10, "io", { ...PORT_K, gx: 4.2, gy: 3.8, ga: -0.95, fu: 6 }),
  // priming: the gun brought down level before his belt, the fist to the pan
  K(11, "io", { ...FEET, gx: 2.6, gy: 6.4, ga: -0.32, fu: 6, prime: 1, lean: 0.06, hy: 1 }),
  K(12, "io", { ...FEET, gx: 2.8, gy: 6.0, ga: -0.36, fu: 6, prime: 0.6, lean: 0.06, hy: 0.6 }),
  // up to the shoulder and on to the aim
  K(13, "io", { ...AIM_K, aw: 0.6, gs: 0.75, ga: -0.4, by: 3.2, hx: 0.2, hy: 0.2, ...FEET }),
  K(14, "out", { ...AIM_K, ga: -0.04, rise: 0.2 }),
  K(15, "io", { ...AIM_K }),
];
const IDLE_KEYS = [{ breath: 0, blink: 0 }, { breath: 0, blink: 0, hy: 0 }, { breath: 1, blink: 0 }, { breath: 1, blink: 1 }];
// the rest's foot (just before his front foot); its fork stands where the barrel lies at the aim for this angle, in every
// frame (the gun lifts off it on the kick and to load, and comes back down into it)
const REST_FOOT = 8.2, FORK_U = [10.6, 1.6], FORKS = {};
const forkAt = (deg) => FORKS[deg] || (FORKS[deg] = (() => { const p = intent({ ...KEY0, ...AIM_K }, deg, GUNS.sharp); return gunPt(p.gun.o, p.gun.a, FORK_U); })());
// (past 30 degrees either way the barrel leaves the fork: the rest holds at its 30-degree height, never a pole up to his hat)
const withFork = (p, kind, deg = 0) => (kind === "sharp" ? { ...p, fork: forkAt(cl(deg, -30, 30)) } : p);
const clipShot = (deg, kind) => ({ n: 16, ms: 1900, loop: false, lag: 0.04, hit: 2 / 15, pose: (ph) => withFork(intent(R.sampleKeys(SHOT_KEYS, ph), deg, GUNS[kind]), kind, deg) });
const clipIdle = (kind) => ({ n: 4, ms: 2300, loop: true, lag: 0.1, pose: (ph) => withFork(intent({ ...KEY0, ...PORT_K, ...IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))] }, 0, GUNS[kind]), kind) });
export const AIMS = Array.from({ length: 15 }, (_, i) => -70 + i * 10);
const CAP = { plain: "", sharp: "Sharp", grape: "Grape" };
export const SIDE = {};
for (const kind of Object.keys(GUNS)) {
  SIDE[`idle${CAP[kind]}`] = { clip: clipIdle(kind), kind };
  for (const a of AIMS) SIDE[`shot${CAP[kind]}@${a}`] = { clip: clipShot(a, kind), kind };
}

const out = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, { clip, kind }] of Object.entries(SIDE)) {
  const marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: (sk, B) => checkSide(sk, B), draw: (sh, F) => { const sk = drawSide(sh, F, { gun: kind }); marks.push({ muzzle: r2(sk.info.muzzle), bore: r2(sk.info.bore), lock: r2(sk.info.lock) }); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames, ...(/^shot/.test(name) ? { hit: 2 / 15 } : {}) }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks;
}
for (const k of ["", "Sharp", "Grape"]) { out[`shot${k}`] = out[`shot${k}@0`]; MARKS[`shot${k}`] = MARKS[`shot${k}@0`]; }
export const CLIPS = out;
// the old aim contract's numbers at aim 0 (the near shoulder; the muzzle on the kick), one a gun; the engine should read MARKS
export const AIM = { muzzle: MARKS.shot[2].muzzle }, AIMS_OF = { plain: AIM, sharp: { muzzle: MARKS.shotSharp[2].muzzle }, grape: { muzzle: MARKS.shotGrape[2].muzzle } };
