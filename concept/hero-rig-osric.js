// The hero rig: BROTHER OSRIC (picked idle: concept/hero-new-osric-eyes.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-friar.js: GUARD, the march, the attack's nine keys, the mace's GRIP
// derived from the solved forearm), scaled to this figure; concept/hero-rig.js draws them. Brief:
// art/briefs/hero-rig-artist.md. The habit: the legs walk on the skeleton under it; the skirt is a poly whose hem
// follows the ankles, so the stride shows as the cloth swinging with the sandals stepping out below it.
// From behind: head and torso cut from concept/hero-new-osric-back.js (drawings only, none of its motion).
// Fourth pass: + idle (the game's, 8 f 1800 ms), sanctuary (14 f 1250 ms: the mace raised, a plain ring of light breaking
// out round him, its light on him), consecrate (16 f 1300 ms: the mace brought down level over the ground ahead, a glow
// spreading on the ground under it, lighting him from below), and a FRONT-facing head (HEAD_F) on the walk toward us.
// No religious symbols: plain light, a ring, a glow; nothing crosses to make a cross. Cutscene clips: hero-rig-osric-cut.js.
// Osric's own session (2026-12-14, owner: "he looks kinda barefoot can you give himn some sandals? for his walking and
// standing pose, lets change the mace and arm position. something more relaxed"): SANDALS in every clip and view (leather
// B / E / F: sole, strap, toes; drawn over the hem's edge so each shows whole), and THE RELAXED CARRY in walk / front / back
// / idle: the near arm hangs, the mace hangs head-down from the fist and trails its swing a beat (carryAngle, p.carry).
// Then THE COWL (Ysolde's mantle logic, Osric's own shape kept toward us): toward us / away the chest and cowl ride the head's
// whole-pixel column (eye to clasp fixed every frame); from the side its back is tucked to 1 px past his back (CHEST / TORSO
// `tuck`); the arms stay over it. The attack blends in from and back out to the relaxed idle (fromIdle, a backswing out of
// the carry). Sanctuary and consecrate unchanged (only their sandals).
import { Sheet, R, bake, BAKED, checkSide, viewPose, checkView, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-osric-eyes.js";
import { CLIPS as BACKREF } from "./hero-new-osric-back.js";

export const NAME = "Brother Osric on the game's skeleton";
// third pass: his skin a clear step lighter so face and hands stand off the brown habit (owner: "lighten his skin abit
// too he blends in with his robe"); the same warm hue family, still muted. x / y are the smear's and flash's light,
// letters used for nothing else (FX: the loose-parts check lets them fly free)
// fourth pass: u / v / w are the holy light falling ON him (lit habit, lit skin, the warm outline on his lit side);
// e an open mouth (dark red, art/HERO-DIRECTION.md face rules); z / j the light's brightest core and its dithered glow
// Osric's session (owner: "he looks kinda barefoot can you give himn some sandals?"): the SANDALS' leather, three
// muted dark browns of their own, redder and darker than the habit (k h H) and well off the skin (s S T):
// B the straps (darkest), E the sole, F the sole's lit edge
export const BOOK_COVER = { o: "#1e2a4f", p: "#31497a", P: "#4f6c9e" };
export const LEGEND = { ...L0, s: "#a87560", S: "#d6a283", T: "#ebc4a0", x: "#e4dcc4", y: "#f1dc8c", z: "#fff6d2", j: "#e8c860", u: "#d4ab7e", v: "#fbe0b6", w: "#8c6436", e: "#6e2530", L: "#b4bfcf", V: "#e8eef6",
  B: "#3f2214", E: "#6b3a1b", F: "#93562a",
  // (owner: "lets change his book to a new color, it blends in too well with his robes. A blue? or green") the BOOK's cover
  // only, a muted dark blue of its own: o dark, p body, P lit (the pages and gold corner keep their letters)
  ...BOOK_COVER };
export const FX = "xyzj";
const F0 = IDLE.idle.frames[0], B0 = BACKREF.stand.frames[0];
// cut rows y0..y1, columns x0..x1 of a grid; keep(x, y, ch) -> a letter ("." drops it)
const cutBox = (rows, y0, y1, x0, x1, keep = (x, y, ch) => ch) => {
  const out = [];
  for (let y = y0; y <= y1; y++) { let s = ""; for (let x = x0; x <= x1; x++) s += keep(x, y, rows[y][x]) ?? "."; out.push(s); }
  return out;
};

// ---- his bones, in this figure's pixels: hips 21 above the ground (under the belt), chest 14.5 above the hips,
// the shoulders as wide as the idle's capelet. The game's poses were drawn for the 40 px Osric and grown x1.4 for
// the 56 px one; this figure stands 49, so lengths in the poses grow by K = 1.2.
// Osric's session (owner: "his left arm ... the shoulder just comes out too much ... Just pin it to his torso better"): the
// far (book) shoulder 4.5 ahead of the chest, not 7.5, so the upper arm hangs close against his side inside the cowl's line
export const BONES = { thigh: 10.3, shin: 9.4, ankle: 2, spine: 14.5, neck: 3, upper: 7, fore: 6.5, shN: -5.5, shF: 4.5, hipN: -2, hipF: 2 };
export const K = 1.2;
const SK = ["rx", "drop", "rise", "hx", "hy"];
export const grow = (p) => { const o = { ...p }; for (const k of SK) if (typeof o[k] === "number") o[k] *= K; if (o.fN) o.fN = [o.fN[0] * K, o.fN[1] * K]; if (o.fF) o.fF = [o.fF[0] * K, o.fF[1] * K]; return o; };
// the feet's paths under their own hips (three-quarter stance)
// second pass: in the walk the feet's paths lie almost on one line (+-1.5) so the legs scissor; the attack keeps a
// wider stance (+-2.6)
export const spread = (p, k = 0.75) => ({ ...p, fN: [p.fN[0] + BONES.hipN * k, p.fN[1]], fF: [p.fF[0] + BONES.hipF * k, p.fF[1]] });

// ---- THE GRIP (fig-friar.js): the mace's angle is the forearm's + GRIP + a wrist of at most +-0.35 ----
export const GRIP = -1.7, WRIST = 0.35;
const forearm = (e, h) => { const f = Math.atan2(h[0] - e[0], -(h[1] - e[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
// (p.grip: a raised mace held overhead turns in the fist so it leans forward, the elbow staying down under it)
export const maceAngle = (sk) => forearm(sk.eN, sk.hdN) + (sk.p.grip ?? GRIP) + R.clamp(sk.p.wrist || 0, -WRIST, WRIST);
// THE NEAR ELBOW NEVER TURNS OVER WHILE BENT (owner: "the arm also bends the wrong way on the sanctuary"): an arm's fold may
// change only where it is nearly straight, so a near elbow above the shoulder-hand line (the wrong side for this build)
// while the arm is bent is a problem in every side clip
export const checkArm = (sk, B) => {
  const { sN: s, eN: e, hdN: h } = sk, c = (h[0] - s[0]) * (e[1] - s[1]) - (h[1] - s[1]) * (e[0] - s[0]);
  const d = Math.hypot(h[0] - s[0], h[1] - s[1]) / (B.upper + B.fore);
  return c < -0.05 && d < 0.97 ? [`near elbow turned over above the shoulder-hand line while bent (${c.toFixed(1)}, reach ${d.toFixed(2)})`] : [];
};
export const checkSideArm = (sk, B) => [...checkSide(sk, B), ...checkArm(sk, B)];
// THE RELAXED CARRY (Osric's session; owner: "for his walking and standing pose, lets change the mace and arm position.
// something more relaxed"): walking and standing, the near arm hangs at his side with a loose elbow and the mace hangs
// from the fist by its haft, head DOWN, a little ahead of the hand (CARRY_SLANT from straight down). It follows the
// forearm a beat late (`lagSk`: the skeleton a beat ago), so the head trails the hand's swing and catches up
// (follow-through). p.carry 0..1 blends the guard's grip into the carry (a one-shot leaving / coming back to the idle).
// The haft turns in the loose grip: it follows the forearm's swing (as it was a beat ago) by FOLLOW, so the head stays
// ahead of the hand at an easy slant through the whole stride instead of whipping back under him.
export const CARRY_SLANT = 0.62, FOLLOW = 0.6;
export const CARRY = { f0: Math.PI };   // set below, once the idle exists: the standing forearm's angle
export const carryAngle = (sk, lagSk) => { const fl = forearm((lagSk || sk).eN, (lagSk || sk).hdN); return Math.PI - CARRY_SLANT + FOLLOW * (fl - CARRY.f0); };
// p.backswing: leaving the carry for a wind-up, the head swings on round BACK and up (a backswing) instead of over the front
export const maceAt = (sk, lagSk) => { const c = R.clamp(sk.p.carry || 0, 0, 1); let g = maceAngle(sk); if ((sk.p.backswing || 0) > 0.5 && c > 0 && c < 1 && g < carryAngle(sk, lagSk)) g += Math.PI * 2; return c <= 0 ? g : c >= 1 ? carryAngle(sk, lagSk) : g + (carryAngle(sk, lagSk) - g) * c; };
// a hanging sleeve's lip hangs down and a little BEHIND the arm (never flipping to the front as the arm swings past upright)
export const HANG = [-0.4, 1];

// ---- stamps cut from the picked idle (side and FRONT) ----
// Osric's session (the cowl): from the side the cowl's back no longer stands off his back like a hump: it is tucked in
// to 1 px past the habit's back line (idle column 11; the habit below runs at column 11), its edge a straight navy line
const tuck = (x, y, ch) => (y > 22 ? ch : x < 10 ? "." : x === 10 && ch !== "." ? "a" : ch);
// the head: idle rows 7-16, columns 12-21 (the cowl's edge on its left left out). Anchor: column 17, row 17 (the neck)
export const HEAD = cutBox(F0, 7, 16, 12, 21, (x, y, ch) => (y >= 15 && x === 12 ? "." : ch));
// the blink (the picked idle's own frame 4: the lash drops a row over the eye)
export const HEAD_BLINK = HEAD.map((r, j) => (j === 4 ? "aQQQSssssa" : j === 5 ? "aqQqSaaSaa" : r));
// the torso, arms and book painted out: idle rows 14-34, columns 6-28. Anchor: column 17, row 20 (the chest C)
export const TORSO = cutBox(F0, 14, 34, 6, 28, (x, y, ch) => {
  if (y <= 22 && x <= 10) return tuck(x, y, ch);                      // the cowl's back tucked in (as CHEST)
  if (y <= 16 && x >= 13) return x <= 20 ? "k" : ".";                // behind the head: the cowl's dark inside
  if (y >= 23 && x <= 10) return y === 23 && x === 10 ? "a" : ".";   // the near sleeve, cuff and fist
  if (y >= 23 && y <= 30 && x >= 23) return y === 23 && x === 23 ? "a" : ".";   // the far sleeve
  if (y === 30 && x >= 23) return ".";
  if (y >= 31 && x >= 24) return ".";                                // the book and the far hand
  return ch;
});
// the capelet and cowl alone, laid again OVER the near upper arm so the sleeve comes out from under it
export const CAPE = cutBox(F0, 14, 23, 6, 28, (x, y, ch) => {
  if (y <= 16 && x >= 13) return ".";
  if (y === 17 && x >= 14 && x <= 18) return ".";
  if (y === 23 && (x < 10 || x > 23)) return ".";
  return ch;
});
// the book in the far fist (idle rows 30-37, columns 23-29): anchor the hand, column 24, row 31
// the cover's letters swapped to the book's own: the idle's lit cover N -> P, its body n -> p, the bottom row's n -> o (the
// shade), so the blue reads against the navy line
const cover = (rows, low) => rows.map((r, j) => [...r].map((ch) => (ch === "N" ? "P" : ch === "n" ? (j === low ? "o" : "p") : ch)).join(""));
export const BOOK = cover(cutBox(F0, 30, 37, 23, 29, (x, y, ch) => (y === 30 && x === 23 ? "." : ch)), 6);
export const FOOT = ["aannNa.", "anNNNNa", ".aaaaaa"], FOOT_TOE = ["aNna...", "anNNa..", ".anNNa.", "..aaaa."];
const FOOT_F = ["aNNNNa", "anNNna", ".aaaa."];
// ---- from behind (concept/hero-new-osric-back.js's standing drawing) ----
const HEAD_B = cutBox(B0, 7, 14, 12, 21);                                // the bald crown in its ring of hair
const TORSO_B = cutBox(B0, 15, 34, 6, 28, (x, y, ch) => {               // the cowl on his back, the belt; arms out
  if (y >= 20 && x <= 9) return ".";
  if (y >= 20 && x >= 24) return ".";
  return ch;
});
const BOOK_B = cover(cutBox(B0, 31, 37, 4, 9), 5);                                 // the book in the near (left) hand, anchor column 8 row 31
const FOOT_B = ["aSSssa", "aNNNna", "aaaaaa"];

// ---- the mace, drawn every frame from the fist along angle a (from upright, + toward screen right) ----
export const drawMace = (sh, hd, a, z) => {
  if (globalThis.OSRIC_MACE) return globalThis.OSRIC_MACE(sh, hd, a, z);   // a mace design trial (concept/hero-rig-osric-mace-<x>.js) swaps the drawing in
  // Osric's session, mace round (owner, 2026-12-14: "go with the morning star, but make the spikes just like 1 px shorter,
  // and put one in the middle facing us as well"; art/briefs/osric-mace.md, design B, record concept/hero-rig-osric-mace-b.js):
  // a SPIKED MORNING STAR in today's gold and white. Today's pale steel ball (m / L / V, light on the upper left) with five
  // gold cone spikes (g / G, Y points; ~2 px out of the ball, 2-3 px wide at the root) on uneven diagonals, a sixth seen
  // end-on in the middle of the ball's face (a gold point, Y lit upper left, g shade and the navy line on its lower right),
  // a gold collar, the wooden haft, the gold butt. Navy line round ball and spikes.
  // Spike angles from the head's outward axis: -42, 22, 64, 116, -114. Odd count, none within 20 deg of the haft's line or
  // square to it, no two near-opposite pairs at right angles: no "+" or "x" at any swing angle (no religious marks). The
  // ball is round, so the head is the same from the side, toward us and away.
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(11), "Ni", z);                                      // the haft: brown wood, through the fist
  sh.tube([B(-3.9), B(-3.8)], 1.4, "gGY", z + 0.01);                    // the gold butt below the fist
  sh.tube([B(10.6), B(11.8)], 1.7, "gGY", z + 0.02);                    // the short gold collar
  const c = B(15.2);
  for (const deg of [-42, 22, 64, 116, -114]) {
    const q = (deg * Math.PI) / 180, u = [Math.cos(q) * d[0] + Math.sin(q) * n[0], Math.cos(q) * d[1] + Math.sin(q) * n[1]];
    const at = (r) => [c[0] + u[0] * r, c[1] + u[1] * r];
    const side = (r, w) => [c[0] + u[0] * r + u[1] * w, c[1] + u[1] * r - u[0] * w];   // w across the spike
    sh.poly([side(2.2, -2.1), side(2.2, 2.1), at(6.3)], "aaa", z + 0.022, { noLine: true });   // the spike's navy line
    sh.poly([side(2.8, -1.25), side(2.8, 1.25), at(5.5)], "gGG", z + 0.025, { noLine: true }); // its gold cone
    sh.dot(...at(4.7), "Y", z + 0.026);                                                        // its pale gold point
    sh.dot(...at(5.3), "Y", z + 0.026);
  }
  const ci = Math.round(sh.gx(c[0])), cj = Math.round(sh.gy(c[1]) - 0.0001);
  const STUD = { "0,0": "Y", "1,0": "G", "0,1": "G", "1,1": "g", "2,1": "a", "1,2": "a", "2,2": "a" };   // the spike toward us, end-on
  sh.tube([c, [c[0] + 0.01, c[1]]], 3.6, "mLL", z + 0.03, { lit: () => true, tone: (i, j, ch) => {
    if (ch === "a") return ch;
    const st = STUD[`${i - ci},${j - cj}`]; if (st) return st;
    const gx = sh.gx(c[0]), gy = sh.gy(c[1]);                            // the steel ball: its light on the upper left
    return i - gx < -0.4 && j - gy < -0.4 && i - gx > -2.9 && j - gy > -2.9 ? "V" : ch; } });
  return B(15.4);
};


const W = 68, H = 64, OX = 35.5;
export const HABIT = "khH", HAB = { body: "habit" };
// ---- the trunk in three pieces (second pass): chest + capelet + cowl on C, the rope belt on P, the head on N ----
const chestCut = (x, y, ch) => {
  if (y <= 16 && x >= 13) return x <= 20 ? "k" : ".";
  if (y >= 23 && x <= 10) return y === 23 && x === 10 ? "a" : ".";
  if (y >= 23 && y <= 30 && x >= 23) return y === 23 && x === 23 ? "a" : ".";
  if (y >= 30 && x >= 23) return ".";
  return ch;
};
// toward us the cowl keeps the shape the owner likes ("very monkish"): CHEST_FRONT is the untucked cut
export const CHEST = cutBox(F0, 14, 31, 6, 28, (x, y, ch) => (y <= 22 && x <= 10 ? tuck(x, y, ch) : chestCut(x, y, ch)));
export const CHEST_FRONT = cutBox(F0, 14, 31, 6, 28, chestCut);
// THE COWL OVER BOTH SHOULDERS (owner: "that hood should be wider across the top, same length as ... last time ... make
// sure it stays over his shoulder unless his arm is raised fully up. It should drape over both shoulders"): the side view's
// cowl and capelet, rows 3-9 of CHEST (C = column 11, row 3), the idle's own drawing widened across the top: squared over
// the near shoulder (back to column 2, over the near upper arm's root, no hump past it) and over the far one (to column 21),
// hanging to v13's hem (row 9). It is laid OVER the near upper arm, which comes out from under its hem.
// (lead: not a flat square shelf: cloth) its top falls away over each shoulder in 1-2 px steps, the near end rounding
// over the shoulder cap onto the upper arm, the outer bottom corners stepped soft, a dark fold down from the neck each side
export const CAPE_S = [
  "....ahkkassssaaaa.....",
  "...aHhhhhaaaahhhhaa...",
  "..aHHHkHhhahhaHHkhhha.",
  ".aHHHkHhhhahhaHhhkkkka",
  ".ahHHkhkkkhaahhkkkkkka",
  "..ahhkkkkkhhhhhkkkkka.",
  "...aaaaaaaaaaaaaaaaa..",
];
// THE COWL DEFORMS WITH THE NEAR ARM (owner: "the cowl needs to deform with the close arm when hes doing those raising
// animations. Its too still"): the cowl is drawn in two parts. CAPE_S from column 8 on (round the neck and over the far
// shoulder) stays a stamp, anchored as before. The near-shoulder part (columns 0-8) is a cloth polygon (FLAP) whose points
// ride with the near upper arm: each point moves by the arm's lift times its weight w (0 at the neck, 1 at the outer edge),
// so as the elbow rises above the shoulder the near edge lifts and tilts toward the elbow, its hem rising with it, the part
// at the neck staying put; it settles back as the arm comes down. Hanging (walks, idle) it is the stamp's resting shape.
// It is laid OVER the arm's root; underneath it lies the chest's own shoulder, so no gap opens.
const CAPE_SR = CAPE_S.map((r) => "........" + r.slice(8));
const FLAP = [[8.6, -0.5], [3.6, -0.5], [0.6, 2.6], [0.6, 4.5], [2.6, 6.5], [8.6, 6.5]];      // CAPE_S cells, its columns 0-8
export const cowlSide = (sh, cx, cy, sN, eN, B, z) => {
  const L0 = Math.hypot(eN[0] - sN[0], eN[1] - sN[1]) || 1, u = [(eN[0] - sN[0]) / L0, (eN[1] - sN[1]) / L0];
  const elev = (sN[1] - eN[1]) / B.upper, t = R.clamp((elev + 0.35) / 1.2, 0, 1), L = t * t * (3 - 2 * t);
  const d = [L * u[0] * 2.2, L * (u[1] * 2.2 - 1.2)], w = (c) => R.clamp((8.6 - c) / 7, 0, 1);
  const at = ([c, r]) => [cx + (c - 11) + w(c) * d[0], cy + (r - 3) + w(c) * d[1]];
  const top = sh.gy(cy - 3);
  sh.poly(FLAP.map(at), HABIT, z - 0.01, { lit: () => true, tone: (i, j, ch) => {
    const rel = j - top - w(i - sh.ox - (cx - 11)) * d[1];          // the cell's row in the resting cloth
    return ch === "h" && rel < 2.6 ? "H" : ch === "h" && rel > 4.4 ? "k" : ch; } });
  sh.line(at([7, 1]), at([5, 4]), "k", z - 0.005);                    // the fold down from the neck
  if (L > 0.35) sh.line(at([7.6, 2.4]), at([6.4, 4.6]), "k", z - 0.005);   // lifted, the cloth bunches toward the neck
  sh.stamp(CAPE_SR, cx, cy, z, { ax: 11, ay: 3, body: "habit", fill: HABIT });
};
export const BELT = cutBox(F0, 32, 34, 11, 23);                                  // the rope belt: anchor column 17, row 34 (P)
export const FIST = [".aaaa.", "aTTSsa", "aTSSsa", "aSSssa", ".aaaa."];         // a 4 x 3 fist of skin, line all round
// SANDALS (Osric's session; owner: "he looks kinda barefoot"): a leather sole of its own brown (E, lit F at the heel)
// under the bare foot, a dark strap (B) round the ankle and down over the instep, the skin toes ahead of it. Side view,
// facing right (the strap a dark diagonal from the ankle down to the instep, skin either side so it never merges
// with the hem's dark edge), anchor the ankle column (3) on the ground row: the planted foot, and the toe-off (heel up, the sole's
// underside showing along its lower left, the toes on the ground)
export const SANDAL = ["..aSBa..", ".aTBSTTa", "aFEEEEEa", ".aaaaaa."];
export const SANDAL_TOE = ["aSBa....", "aSBTa...", "aFsBTa..", ".aEESTa.", "..aEEEa.", "...aaa.."];

// a wide habit sleeve over the forearm: narrow at the elbow, a bell at the cuff whose lower lip HANGS (gravity) and
// swings a beat behind the arm (drop + lag). Elbow points first so its weld (3 px) is only at the elbow joint: a
// sleeve that crosses the chest keeps its line there.
export const sleeve = (sh, e, h, mat, z, lag = [0, 0], hint = [0, 1]) => {
  const L = Math.hypot(h[0] - e[0], h[1] - e[1]) || 1, d = [(h[0] - e[0]) / L, (h[1] - e[1]) / L];
  let n = [-d[1], d[0]]; if (n[0] * hint[0] + n[1] * hint[1] < 0) n = [-n[0], -n[1]];   // n points DOWN the screen (or along `hint`): the side that hangs
  const cuff = [h[0] - d[0] * 1.6, h[1] - d[1] * 1.6], drop = 1.4 + 1.4 * Math.abs(d[0]);
  const pts = [[e[0] - n[0] * 2.4, e[1] - n[1] * 2.4], [e[0] + n[0] * 2.4, e[1] + n[1] * 2.4],
    [cuff[0] + n[0] * (3.4 + drop) + lag[0], cuff[1] + n[1] * (3.4 + drop) + lag[1]],
    [cuff[0] + n[0] * 2.6 + d[0] * 0.8, cuff[1] + n[1] * 2.6 + d[1] * 0.8], [cuff[0] - n[0] * 3 + d[0] * 0.6, cuff[1] - n[1] * 3 + d[1] * 0.6]];
  sh.poly(pts, mat, z, { body: "habit", weld: 3, lit: () => true });
};
// the habit below the belt: from under the chest (it leans with C) to a hem that rides the ankles, its corners
// trailing the stride by a beat and overshooting (swing), fold lines from the belt to each knee's push
export const skirt = (sh, top, waist, legs, swing, z, reach = 10) => {
  const [fr, bk] = legs[0].an[0] >= legs[1].an[0] ? legs : [legs[1], legs[0]];
  const hemAt = (l) => l.an[1] - 1.4 - l.lift * 0.25;
  const fx = Math.min(waist[0] + 10.5, Math.max(waist[0] + 7.4, fr.an[0] + 3.6)) + swing * 0.6;
  const bx = Math.max(waist[0] - reach, Math.min(waist[0] - 6.8, bk.an[0] - 3.4)) + swing;
  const mid = (fr.an[0] + bk.an[0]) / 2;
  const kx = Math.max(waist[0] + 7.4, legs[0].k[0] + 3.2, legs[1].k[0] + 3.2), ky = Math.min(legs[0].k[1], legs[1].k[1]) + 1;   // the knee pushes the cloth
  sh.poly([[top[0] - 6.2, top[1]], [top[0] + 6.6, top[1]], [waist[0] + 7, waist[1] + 2], [kx, ky], [Math.max(fx, kx - 0.5), hemAt(fr) - 0.8],
    [fr.an[0] + 1.6, hemAt(fr) + 0.5], [mid + swing * 0.4, Math.max(hemAt(fr), hemAt(bk)) - 0.5],
    [Math.max(bx + 2, bk.an[0] - 0.6), hemAt(bk) + 0.5], [bx, hemAt(bk) - 0.6], [waist[0] - 6.8, waist[1] + 2]], HABIT, z, { ...HAB, lit: () => true });
  sh.line([waist[0] + 2, waist[1] + 2], [fr.k[0] * 0.4 + fr.an[0] * 0.6 + 0.5, hemAt(fr) - 1.2], "k", z + 0.05);
  sh.line([waist[0] - 2.5, waist[1] + 2], [Math.max(bx + 2.5, bk.an[0] - 1) + swing * 0.5, hemAt(bk) - 1.2], "k", z + 0.05);
  sh.line([waist[0] + 4.5, waist[1] + 3], [fx - 2.5, hemAt(fr) - 2], "H", z + 0.04);   // the lit fold down the front
};
// the rope belt's knotted end: a 2-px cream cord with the navy line round it (the idle's two strands read as one
// cord at this size),
// the tip swinging a beat behind the body and lifting as it swings (follow-through)
export const rope = (sh, x, y, dx, z, dy = 0) => {
  for (const [o, ch] of [[-1.5, "a"], [-0.5, "C"], [0.5, "O"], [1.5, "a"]]) sh.line([x + o, y], [x + o + dx, y + 9.5 + dy], ch, z + (ch === "a" ? 0 : 0.01));
  for (const o of [-1.5, -0.5, 0.5, 1.5]) sh.dot(x + o + dx, y + 10.6 + dy, "a", z);
  sh.dot(x - 0.5 + dx, y + 9.6 + dy, "c", z + 0.02); sh.dot(x + 0.5 + dx, y + 9.6 + dy, "C", z + 0.02);   // the knot
}

// ---- THE HOLY LIGHT ON HIM (fourth pass; as Ysolde's staff light): a pass over the finished frame. Every body pixel
// within r of the light whose step toward it leaves the figure (or meets the outline) faces the light and takes its
// lit letter (two deep where the light is strong); the outline there turns warm. No marks, no rays: plain light.
const LIT = { m: "L", k: "h", h: "H", H: "u", u: "u", s: "S", S: "T", T: "v", q: "Q", Q: "C", c: "C", C: "O", g: "G", G: "Y", n: "N", N: "H", d: "m", i: "N", E: "F", o: "p", p: "P" };
export const litBy = (sh, src, k, r) => {
  if (!(k > 0.05)) return;
  const rows0 = sh.rows.bind(sh);
  sh.rows = () => {
    const G = rows0().map((row) => [...row]), Wd = sh.w, Hh = sh.h, cx = sh.gx(src[0]), cy = sh.gy(src[1]);
    const at = (i, j) => (i < 0 || j < 0 || i >= Wd || j >= Hh ? "." : G[j][i]), out = G.map((row) => row.slice());
    const open = (q) => at(...q) === "." || at(...q) === "a" || at(...q) === "w" || FX.includes(at(...q));
    for (let j = 0; j < Hh; j++) for (let i = 0; i < Wd; i++) {
      const ch = G[j][i]; if (ch === "." || FX.includes(ch)) continue;
      const dx = cx - i, dy = cy - j, d = Math.hypot(dx, dy); if (d > r || d < 0.5) continue;
      const I = k * (1 - d / r), sx = Math.sign(dx), sy = Math.sign(dy), nb = [];
      if (Math.abs(dx) >= Math.abs(dy) * 0.4) nb.push([i + sx, j]); if (Math.abs(dy) >= Math.abs(dx) * 0.4) nb.push([i, j + sy]);
      if (ch === "a") { if (I > 0.3 && nb.some((q) => at(...q) === "." || FX.includes(at(...q))) && nb.some(([a, b]) => LIT[at(i - (a - i), j - (b - j))])) out[j][i] = "w"; continue; }
      if (!LIT[ch]) continue;
      if (I > 0.05 && nb.some(open)) out[j][i] = LIT[ch];
      else if (I > 0.35 && nb.some(([a, b]) => open([a + (a - i), b + (b - j)]))) out[j][i] = LIT[ch];
    }
    return out.map((row) => row.join(""));
  };
};
// a dithered glow round the mace's head (FX letters, only on empty cells)
export const glowAt = (sh, c, g) => {
  if (!(g > 0.4)) return;
  const cx = sh.gx(c[0]), cy = sh.gy(c[1]), r0 = 3.9, r1 = r0 + 1.4 * Math.min(g, 1.3);
  for (let j = Math.floor(cy - r1 - 1); j <= cy + r1 + 1; j++) for (let i = Math.floor(cx - r1 - 1); i <= cx + r1 + 1; i++) {
    const d = Math.hypot(i - cx, j - cy); if (d < r0 || d > r1) continue;
    if ((i + j) % 2 === 0) sh.dot(sh.ux ? sh.ux(i) : i - sh.ox, j - (sh.h - 0.5), "j", 0.4);
  }
};
// SANCTUARY's ring: a plain ellipse of light round his middle (never marked, never crossed), breaking out from him:
// r its half width, fade 0..1 (it thins to a dashed ring as it fades). The far half behind him, the near half in front.
export const ringAt = (sh, c, r, fade, zBack = 0.3, zFront = 9) => {
  if (!(r > 0)) return;
  const ry = r * 0.18, n = Math.ceil(r * 7);
  for (let s = 0; s < n; s++) {
    const t = (s / n) * Math.PI * 2, x = c[0] + Math.cos(t) * r, y = c[1] + Math.sin(t) * ry, front = Math.sin(t) > 0;
    const seg = Math.floor((t / (Math.PI * 2)) * Math.max(8, Math.round(r))), dash = fade > 0.35 && seg % 3 === 2, gone = fade > 0.7 && seg % 3 === 1;
    if (dash || gone) continue;
    sh.dot(x, y, fade < 0.25 ? "z" : fade < 0.6 ? "y" : "x", front ? zFront : zBack);
    // the soft inner edge: a pixel toward the centre in the lower tone (it is a band of light, two wide while young)
    if (fade < 0.5) sh.dot(c[0] + Math.cos(t) * (r - 1), c[1] + Math.sin(t) * Math.max(0, ry - 1), fade < 0.2 ? "y" : "j", front ? zFront - 0.01 : zBack - 0.01);
  }
};
// CONSECRATE's glow on the ground: a flat pool of light spreading from under the mace's head (only its upper half
// shows: the ground is the sheet's bottom edge). Bright core, dithered rim.
export const poolAt = (sh, x, r, k, z = 8.5) => {
  if (!(r > 0.5) || !(k > 0.05)) return;
  const ry = Math.max(1.2, r * 0.3), cx = sh.gx(x);
  for (let j = sh.h - 1; j >= sh.h - 1 - Math.ceil(ry); j--) for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) {
    const u = Math.hypot((i - cx) / r, (sh.h - 1 - j) / ry); if (u > 1) continue;
    const e = u + (1 - k) * 0.6;          // fading: the core shrinks first
    const ch = e < 0.35 ? "z" : e < 0.65 ? "y" : e < 0.9 ? ((i + j) % 2 ? "j" : "y") : (i + j) % 2 ? "j" : null;
    if (ch) sh.dot(sh.ux ? sh.ux(i) : i - sh.ox, j - (sh.h - 0.5), ch, z);
  }
};

const drawSide = (sh, F) => {
  const { sk, lag1, lag2, ph } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const walk = p.walking;
  // the body's own speed a beat ago and two beats ago: what the soft things follow (and overshoot)
  const v1 = C[0] - lag1.C[0], v2 = lag1.C[0] - lag2.C[0];
  const swing = walk ? 1.6 * Math.cos((ph - 0.14) * Math.PI * 2) : -R.clamp(R.clamp(v1, -2.5, 2.5) * 0.9, -2, 2);
  const ropeDx = walk ? R.clamp(-1.2 * Math.cos((ph - 0.2) * Math.PI * 2) * 2.4, -3, 3) : R.clamp(-v1 * 1.6 - v2 * 1.0, -4, 4);
  const ropeDy = walk ? -Math.abs(Math.sin((ph - 0.2) * Math.PI * 4)) : -Math.min(2, Math.abs(v1) * 0.6);
  // the chest leads or trails the hips with the twist (walk) and the lean (attack), by whole pixels
  // and the lean is pushed a little further in the chest and further again in the head (the game's figure bends; a
  // stamp cannot, so the accent is carried by the pieces leading each other)
  // THE WALK: the chest leads or trails the hips with the twist (whole pixels). THE ATTACK: the first attempt's body
  // (owner: "attack was actually better in the body on the first attempt"): one torso on C with the belt, the head on
  // N, the skirt hung from the belt at C + 14, so the whole trunk lunges and rears as one with the skeleton's lean
  const cy = Math.round(C[1]), cx = walk ? C[0] + (p.twist || 0) * 1.6 : C[0];
  const HN = [N[0], cy - 3];
  const waist = walk ? [P[0], cy + 14] : [C[0], cy + 14];
  const vx = R.clamp(v1, -2.5, 2.5), vx2 = R.clamp(v2, -2.5, 2.5);
  // the far arm (a sleeve in shade) and the book in its fist
  const hl = [hdF[0] - lag1.hdF[0], hdF[1] - lag1.hdF[1]];
  sh.tube([sF, eF], [2.9, 2.6], "kkh", 1, { body: "habitF" });
  const carry = (p.carry || 0) > 0.01, hint = carry ? HANG : [0, 1];
  sleeve(sh, eF, hdF, "kkh", 1.1, [-hl[0] * 1.2, -hl[1] * 0.5], hint);
  sh.stamp(BOOK, hdF[0], hdF[1], 1.2, { ax: 1, ay: 1 });
  // legs: bare shins (thick at the calf) under the habit, the sandal
  const leg = (h, k, an, z, lift) => {
    sh.tube([h, k, an], [2.6, 2.3, 1.9], "sST", z);
    const toe = lift > 1.2 && k[0] - an[0] > 2.5;
    sh.stamp(toe ? SANDAL_TOE : SANDAL, an[0], an[1] + BONES.ankle, z + 1.2,   // over the hem's edge: the whole sandal shows (straps and toes)
      { ax: 3, ay: toe ? 5 : 3 });
  };
  leg(hF, kF, anF, 2, p.fF[1]); leg(hN, kN, anN, 2.5, p.fN[1]);
  skirt(sh, [cx, cy + 9], waist, [{ an: anN, k: kN, lift: p.fN[1] }, { an: anF, k: kF, lift: p.fF[1] }], swing, 3, walk ? 10 : 18);
  if (walk) {
    sh.stamp(CHEST, cx, cy, 4, { ax: 11, ay: 6, body: "habit", fill: HABIT });
    sh.stamp(BELT, waist[0], waist[1], 4.3, { ax: 6, ay: 2 });
  } else sh.stamp(TORSO, cx, cy, 4, { ax: 11, ay: 6, body: "habit", fill: HABIT });
  rope(sh, waist[0] + 0.5, waist[1] + 0.6, walk ? Math.round(ropeDx) : Math.round(R.clamp(-vx * 0.8 - vx2 * 0.5, -2, 2)), 4.4, walk ? ropeDy : 0);
  // the near upper arm: one cloth with the capelet (welded at the shoulder), under the head
  sh.tube([sN, eN], [3, 2.7], HABIT, 4.6, { body: "habit", weld: 6 });
  // the cowl over both shoulders, over the near upper arm's root (a raised arm comes up out of it); it rides C without the
  // walk's twist, as the head does, so it never shifts against the head
  cowlSide(sh, C[0], cy, sN, eN, BONES, 4.65);   // on C itself (not the twist): it moves with the head
  sh.stamp(p.blink > 0.5 ? HEAD_BLINK : HEAD, HN[0] + Math.round(p.hx0 || 0), HN[1] + Math.round(p.hy0 || 0), 6, { ax: 5, ay: 10 });
  // the mace goes UNDER the head when it is cocked behind it, or when its line would cross the face
  const a = maceAt(sk, F.at(ph - (p.beat ?? 0.13))), md = [Math.sin(a), -Math.cos(a)];
  let behind = hdN[0] < HN[0] - 3;
  for (let t = -3; t <= 18 && !behind; t += 0.5) { const x = hdN[0] + md[0] * t, y = hdN[1] + md[1] * t; if (x > HN[0] - 2 && x < HN[0] + 6 && y > HN[1] - 9 && y < HN[1] - 1) behind = true; }
  // a backswing out of the carry passes BEHIND him (the head round his back): under the habit and legs
  const back = (p.backswing || 0) > 0.5 && (p.carry || 0) > 0.02 && hdN[0] + md[0] * 15 < P[0];
  const head = drawMace(sh, hdN, a, back ? 0.9 : behind ? 5.5 : 7);
  // the smear: on the drive (the mace swinging forward fast) an arc of light along the path the head swept since a
  // beat ago: the hand and the mace's angle are both eased between then and now, so the streak curves over him
  const s2 = lag1, a2 = maceAt(s2, s2), was = [s2.hdN[0] + Math.sin(a2) * 15, s2.hdN[1] - Math.cos(a2) * 15];
  if (!walk && !((p.carry || 0) > 0.05) && head[0] - was[0] > 5) {   // never on the lift out of the relaxed carry
    let prev = null;
    for (let t = 0; t <= 0.8; t += 0.1) {
      const hx = s2.hdN[0] + (hdN[0] - s2.hdN[0]) * t, hy = s2.hdN[1] + (hdN[1] - s2.hdN[1]) * t, aa = a2 + (a - a2) * t;
      const q = [hx + Math.sin(aa) * 15, hy - Math.cos(aa) * 15];
      if (prev) { sh.line(prev, q, t < 0.4 ? "y" : "x", 5.4); } prev = q;
    }
  }
  // the near forearm's wide sleeve, the cuff's lip swinging a beat behind, the fist coming out of it
  const nl = [hdN[0] - lag1.hdN[0], hdN[1] - lag1.hdN[1]];
  const up = (p.raise || 0) > 0.5;      // a raised forearm passes behind the head (fig-friar.js), the face stays open
  sleeve(sh, eN, hdN, HABIT, up ? 5.7 : 7.5, [R.clamp(-nl[0] * 0.8, -3, 3), R.clamp(-nl[1] * 0.4, -2, 2)], hint);
  sh.stamp(FIST, hdN[0], hdN[1], up ? 5.8 : 7.6, { ax: 2, ay: 2 });
  const k = p.flash || 0;
  if (k > 0.3) for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2 + 0.3, r = 5 + (i % 2 ? 1 : 2.5) * k; sh.dot(head[0] + Math.cos(ang) * r, head[1] + Math.sin(ang) * r * 0.85, i % 2 ? "y" : "x", 9); }
  // fourth pass, the abilities' light: a glow round the mace's head, SANCTUARY's ring, CONSECRATE's pool on the
  // ground; each lights the side of him that faces it
  glowAt(sh, head, p.glow || 0);
  // round his middle, between the mace (held high) and the belt, flat enough never to cross the hanging rope or the haft (a
  // pale upright crossed by a pale level line would read as a cross)
  if (p.ring > 0) ringAt(sh, [C[0] + 1, C[1] + 6], p.ring, p.ringFade || 0);
  const poolX = Math.round(head[0] + 1);  // the pool lies under the mace's head, where its light falls
  if (p.pool > 0) poolAt(sh, poolX, p.pool, p.poolK ?? 1);
  // the light falling from the mace's head to the ground: three motes drifting down (FX, single pixels)
  if (p.pool > 0 && p.glow > 0.3) for (let i = 0; i < 3; i++) { const t = (ph * 5 + i / 3) % 1; sh.dot(head[0] + [-1, 1, 0][i], head[1] + 4 + (-1.5 - head[1] - 4) * t, t < 0.5 ? "z" : "y", 8.6); }
  if (p.glow > 0.05) litBy(sh, head, R.clamp(0.9 * p.glow, 0, 1), 20 + 14 * Math.min(p.glow, 1.2));
  if (p.pool > 0) litBy(sh, [poolX, -0.5], 0.8 * (p.poolK ?? 1) * R.clamp(p.pool / 8, 0, 1), 14 + p.pool * 1.4);
  return sk;
};

// ---- toward us (s = +1) and away (s = -1): the same split body as the side walk. Hips and the rope belt sway over
// the planted foot, the chest and the head follow a beat later (so the pieces lead each other by a pixel), the skirt
// is a poly from under the chest to a hem that rides each foot and swings a beat behind the hips. The stamps share one
// rounded row (cy), so chest, belt and head always meet. Mace in the right fist: screen LEFT toward us, screen RIGHT
// away; BACK uses the BACK stack (held things lowest, arms just above the torso, head on top). ----
// end-on sandals (6 wide: the shin's width + 1): toward us the strap across the instep, the toes under it on the sole's
// front edge; away, the heel strap across the heel over the sole; lifting away, the sole's underside under the strap
// (a row of bare ankle above each strap, so it never merges with the hem's dark edge)
const SANDAL_F = [".aSSa.", "aBBBBa", "aTsTsa", "aFEEEa", ".aaaa."];
const SANDAL_B = [".aSSa.", "aBBBBa", "asSSsa", "aFEEEa", ".aaaa."], SOLE_B = [".aSsa.", "aBBBBa", "aFEEEa", ".aaaa."];
const CHEST_B = cutBox(B0, 15, 32, 6, 28, (x, y, ch) => (y >= 20 && (x <= 9 || x >= 24) ? "." : ch));
// the cowl laid again OVER the arms' roots toward us (CHEST_FRONT's rows 3-9: its shape unchanged) and from behind (the
// hood's shoulders, rows 0-6 of CHEST_B), so it drapes over both shoulders and the arms come out from under it
const CAPE_B = CHEST_B.slice(0, 7);
// FROM BEHIND, THE COWL 360 (owner: "from the back its not there, make the cowl 360 with the hood resting on top (dont touch
// the hood, just draw 'under' it"): BAND_B is the cowl's shoulder cape seen from behind, as wide as from the side and front
// (back drawing's columns 6-28) and down to v13's length (C + 3), its top falling away over each shoulder, lit on the left,
// a dark fold near each end. It lies over the arms' roots; the HOOD (HOOD_B: the back drawing's own hood pixels, unchanged:
// everything above its V, rows 15-19 and the V down to its point) is laid again on top of it. Anchor: column 12 = the back
// drawing's column 17, row 2 = its row 20 (C).
const BAND_B = [
  ".....aaaaaaaaaaaaaaa.....",
  "...aHHHhhhhhhhhhhhhhhka..",
  "..aHHHHhhhhhhhhhhhhhhkka.",
  ".aHHHhkhhhhhhhhhhhkhkkka.",
  ".ahHhkhhhhhhhhhhhhhkhkka.",
  "..aaaaaaaaaaaaaaaaaaaaa..",
];
const VB = { 11: 20, 12: 21, 13: 22, 14: 23, 15: 24, 16: 25, 17: 25, 18: 24, 19: 23, 20: 22, 21: 21, 22: 20 };   // the V's line, by column
const HOOD_B = cutBox(B0, 15, 32, 6, 28, (x, y, ch) => (y <= 19 || (VB[x] && y <= VB[x]) ? ch : "."));
const BELT_B = cutBox(B0, 33, 34, 10, 23);
const HEAD_B2 = cutBox(B0, 7, 15, 12, 21);                       // the crown AND the nape, so the head always meets the cowl
// fourth pass: a true FRONT-facing head for the walk toward us (the three-quarter HEAD turned to face us), hand-pixelled
// in the picked idle's own letters: the bald crown lit from the upper left, the grey ring of hair at both temples, both
// eyes (navy lash over a light glint and the brown iris, as the picked face), the nose's light and shade, the rose mouth.
// Not a mirrored face: the far (screen-right) side is shaded, its hair darker, its eye's glint a skin tone.
export const HEAD_F = [
  "..aaaaaa..",
  ".aTTTTSSa.",
  "aTTTTTSSSa",
  "aQTTTSSSqa",
  "aQaaTSaaqa",
  "aqOiSSOisa",
  "aqSSTsSssa",
  "aqSSrrSssa",
  ".aSSSSssa.",
  "..aSssa...",
];
const drawView = (s) => (sh, F) => {
  const V = viewPose(F, BONES, s, { sway: 0.8, hipW: 2.6, footW: 2.6, shW: 7.5 }), { sk, ph } = F, TAU = Math.PI * 2;
  // Osric's session (the cowl, after Ysolde's mantle): the cowl and chest ride on the HEAD's whole-pixel column and row, so
  // the cowl moves with the head on the same frames by the same amounts and never bounces on its own (eye to clasp is
  // the same on every frame); the hips and belt still sway on their own beneath
  const cy = Math.round(C0(sk)), hipX = V.sx, hdX = 1.0 * Math.sin((ph - 0.14) * TAU) * (s > 0 ? -1 : 1), chX = hdX;
  const py = cy + 14, hs = 1.3 * Math.sin((ph - 0.16) * TAU) * (s > 0 ? -1 : 1);
  const [aN, aF0] = V.arms, rs = s > 0 ? -1 : 1, ls = -rs;
  // the book arm's shoulder pinned to the trunk (owner: "Just pin it to his torso better"): inside the cowl's line
  // (owner, after: "when i said pin it i meant more the shoulder, not the whole arm"): only the SHOULDER is pinned in; the
  // elbow and hand hang where the view's arm puts them (v16's distance and swing), the upper arm angling out from the joint
  // (the side walk's book arm now swings 0.22 further forward so the book shows from the side; toward us / away the hand's
  // height is worked out from the arm's v16 angle, as viewPose does, so it hangs and swings exactly as it did there)
  const a16 = sk.p.aF[0] - 0.22, sw16 = R.clamp(Math.sin(a16) * 3, -3, 3);
  const hy16 = V.chY + (BONES.upper + BONES.fore) * sk.p.aF[1] * 0.92 - Math.abs(sw16) * 0.5 + (s > 0 ? sw16 * 0.35 : -sw16 * 0.35);
  const aF = { ...aF0, sh: [chX + ls * (s > 0 ? 5.6 : 6.6), cy + 1], el: [aF0.el[0], (aF0.sh[1] + hy16) / 2 - 0.3], hd: [aF0.hd[0], hy16] };
  // Osric's session, THE RELAXED CARRY projected: the right arm hangs at his side, a loose elbow out a pixel, the hand by
  // his hip; its swing (the side walk's aN) brings the hand down the screen as it comes toward us (up as it goes away
  // from us, seen from behind). The mace hangs from the fist head-down beside his leg, slanting out a little, rocking a
  // beat behind the hand (the side walk's arm a beat ago).
  const u = sk.p.aN[0] - 0.1, ul = F.at(ph - 0.13).p.aN[0] - 0.1;
  const hd = [chX + rs * 9.2, cy + 12.6 + s * u * 3], el = [chX + rs * 9.9, cy + 6.6 + s * u * 1.2];
  const ma = Math.PI - rs * (0.2 + 0.35 * ul * s);
  const zM = s > 0 ? 7 : 1, zA = s > 0 ? 7.5 : 4.5;
  if (s < 0) drawMace(sh, hd, ma, zM);
  // the far arm toward us (s > 0) hangs behind the body; from behind both arms lie just above the torso
  if (s > 0) { sh.tube([aF.sh, aF.el], [2.9, 2.6], "kkh", 1, { body: "habitF" }); sleeve(sh, aF.el, aF.hd, "kkh", 1.1); sh.stamp(BOOK, aF.hd[0], aF.hd[1], 1.2, { ax: 1, ay: 1 }); }
  // legs under their hips: bare shins, the sandal end-on (toward us) or its heel (away), the sole as a heel lifts
  for (const l of [...V.legs].sort((a, b) => s * (a.fwd - b.fwd))) {
    const z = 2 + (s * l.fwd > 0 ? 0.5 : 0), f = [Math.round(l.foot[0]), l.foot[1]];
    sh.tube([l.hip, l.knee, l.foot], [2.3, 2.1, 1.8], "sST", z);
    sh.stamp(s > 0 ? SANDAL_F : l.lift > 1.2 ? SOLE_B : SANDAL_B, f[0], f[1] + BONES.ankle, 3.2 + (z - 2) * 0.1, { ax: 2, ay: s > 0 || l.lift <= 1.2 ? 4 : 3 });   // end-on, toes (or heel) come out over the hem.s edge: every sandal shows whole
  }
  const hem = (l) => l.foot[1] - 1.4 - l.lift * 0.6;    // the hem lifts with the raised knee
  const [lL, lR] = V.legs[0].foot[0] < V.legs[1].foot[0] ? V.legs : [V.legs[1], V.legs[0]];
  const top = [chX, cy + 9];
  sh.poly([[top[0] - 6.2, top[1]], [top[0] + 6.6, top[1]], [hipX + 7.4, py + 4], [hipX + 8.4 + hs, hem(lR) - 0.8],
    [lR.foot[0] + 1 + hs * 0.5, hem(lR) + 0.6], [hipX + hs * 0.7, Math.max(hem(lL), hem(lR)) - 0.6], [lL.foot[0] - 1 + hs * 0.5, hem(lL) + 0.6],
    [hipX - 8 + hs, hem(lL) - 0.8], [hipX - 7, py + 4]], HABIT, 3, { body: "habit", lit: () => true });
  if (s > 0) {
    sh.line([hipX - 2, py + 2], [lL.foot[0] + 0.5 + hs * 0.4, hem(lL) - 1.4], "k", 3.05);
    sh.line([hipX + 2.5, py + 2], [lR.foot[0] + 0.5 + hs * 0.4, hem(lR) - 1.4], "k", 3.05);
  } else sh.line([hipX + 0.5, py + 1], [hipX + 0.5 + hs * 0.6, Math.max(hem(lL), hem(lR)) - 1.5], "k", 3.05);   // the back seam
  sh.stamp(s > 0 ? CHEST_FRONT : CHEST_B, chX, cy, 4, { ax: 11, ay: s > 0 ? 6 : 5, body: "habit", fill: HABIT });
  sh.stamp(s > 0 ? BELT : BELT_B, hipX, py, 4.3, { ax: s > 0 ? 6 : 7, ay: s > 0 ? 2 : 1 });
  if (s > 0) rope(sh, hipX + 0.5, py + 0.6, Math.round(-hs * 1.4), 4.4, -Math.abs(hs) * 0.4);
  else sh.dot(hipX + 2.4, py - 0.5, "C", 4.4);
  if (s < 0) {
    sh.tube([aF.sh, aF.el], [2.6, 2.4], HABIT, 4.5, { body: "habit", weld: 6 });
    sleeve(sh, aF.el, aF.hd, HABIT, 4.5);
    sh.stamp(BOOK_B, aF.hd[0], aF.hd[1], 4.55, { ax: 4, ay: 0 });
  }
  // the right arm: the sleeve welded to the shoulder, the fist round the haft
  sh.tube([[chX + rs * 7.5, cy + 1], el], s > 0 ? [3, 2.7] : [2.6, 2.4], s > 0 ? HABIT : "kkh", s > 0 ? 4.6 : 4.5, { body: "habit", weld: 6 });
  if (s > 0) sh.stamp(CHEST_FRONT.slice(3, 10), chX, cy, 4.65, { ax: 11, ay: 3, body: "habit", fill: HABIT });
  else {
    sh.stamp(BAND_B, chX, cy, 4.6, { ax: 12, ay: 2, body: "habit", fill: HABIT });     // the cowl round his shoulders, over the arms' roots
    sh.stamp(HOOD_B, chX, cy, 4.65, { ax: 11, ay: 5, body: "habit", fill: HABIT });    // the hood resting on top of it
  }
  if (s > 0) sh.stamp(HEAD_F, hdX, cy - 3, 6, { ax: 5, ay: 10 });
  else sh.stamp(HEAD_B2, hdX, cy - 3, 6, { ax: 5, ay: 10 });
  if (s > 0) drawMace(sh, hd, ma, zM);
  sleeve(sh, el, hd, s > 0 ? HABIT : "kkh", zA, [0, 0], [rs, 0.3]);
  if (s > 0) sh.stamp(FIST, hd[0], hd[1], 7.6, { ax: 2, ay: 2 });
  else sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2, "sSS", 4.6);     // the back of the fist, closed over the haft
  return V;
};
const C0 = (sk) => sk.C[1];
const drawFront = drawView(1), drawBack = drawView(-1);

// ---- the game's clips (fig-friar.js), its numbers grown by K ----
// the guard and the lift carry the fist higher and further forward than the game (1.1) so the mace head clears
// this broad face (the same change as the walk); every other key is the game's
export const GUARD = { nb: 0, aN: [1.5, 1, 0], aF: [0.62, 0.9, 0], wrist: 0.35, fN: [-2, 0], fF: [2.4, 0], flash: 0 };
const RAW = {
  // the march: short steps under the robe, the mace carried upright before him (the near arm a touch higher and
  // further forward than the game's 1.1 / 0.9 so the mace head clears the face of this wider-shouldered build)
  walk: {
    n: 8, ms: 800, loop: true, lag: 0.08,
    // Osric's session: the RELAXED CARRY. The near arm hangs (a loose elbow, reach 0.92) and swings against the near
    // leg (back as it steps forward), the mace hanging head-down from the fist and trailing it a beat (carry, beat);
    // the far arm with the book swings the other way, a little less
    pose: (ph) => { const w = R.walkPose(ph, { stride: 4.6, lift: 2.2, swing: 0.3, bob: 1 }), a = Math.cos(ph * Math.PI * 2); return { ...w, nb: 0, aN: [0.1 - 0.25 * a, 0.92, 0], wrist: 0, aF: [0.36 + 0.18 * a, 0.93, 0], sway: a * 1.2, flash: 0, carry: 1, beat: 0.13 }; },
  },
  attack: {
    n: 12, ms: 860, loop: false, lag: 0.07,
    pose: (ph) => R.sampleKeys([
      { t: 0, p: GUARD },
      { t: 0.09, e: "out", p: { rx: -0.4, drop: 0.28, lean: -0.04, twist: -0.2, rise: 0.14, aN: [1.55, 1, 0], nb: 0, flash: 0, wrist: 0.35, aF: [0.6, 0.85, 0], fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.19, e: "out", p: { rx: -1.1, drop: 0.6, lean: -0.1, twist: -0.6, rise: 0.35, hx: 0.6, aN: [3.4, 1, 0], nb: 0, flash: 0, wrist: 0.35, aF: [0.9, 0.8, 0], fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.42, e: "io", p: { rx: -1.7, drop: 0.9, lean: -0.16, twist: -0.8, rise: 0.5, hx: 0.7, aN: [3.5, 1, 0], nb: 0, flash: 0, wrist: 0.35, aF: [1.05, 0.8, 0], fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.46, e: "out", p: { rx: 0.5, drop: 1.1, lean: 0.05, twist: 0.1, rise: 0.2, hx: 0.6, aN: [1.5, 1, 0], nb: 0, wrist: 0.35, aF: [0.5, 0.8, 0], fN: [-2.4, 0], fF: [4, 0], flash: 0 } },
      { t: 0.56, e: "in3", p: { rx: 2.6, drop: 1.8, lean: 0.24, twist: 0.8, hx: 0.5, aN: [0.6, 1, 0], nb: 0, wrist: 0.35, aF: [0.2, 0.8, 0], fN: [-2.6, 0], fF: [6, 0], flash: 1 } },
      { t: 0.68, e: "out", p: { rx: 3, drop: 2, lean: 0.27, twist: 0.9, hx: 0.6, aN: [0.3, 0.96, 0], wrist: 0.1, aF: [0.1, 0.82, 0], fN: [-2.6, 0], fF: [6, 0], flash: 0.6 } },
      { t: 0.82, e: "io", p: { rx: 2.2, drop: 1.4, lean: 0.18, twist: 0.5, aN: [0.5, 0.94, 0], wrist: 0.1, aF: [0.2, 0.84, 0], fN: [-2.6, 0], fF: [5, 0], flash: 0.15 } },
      { t: 1, e: "io", p: GUARD },
    ], ph),
  },
};
// ---- fourth pass: the game's idle, and the two abilities (the game has no poses for them: keyed here on the attack's
// manner: anticipation the other way, a fast action, an overshoot, a settle back to the guard) ----
const G0 = { ...GUARD, grip: GRIP, glow: 0, ring: 0, ringFade: 0, pool: 0, poolK: 0 };
// the standing relaxed carry (board and cutscene idles start from it; one-shots blend from and back to it)
// (the book hand a little forward of the pinned shoulder, so the book shows at his hip in front)
export const IDLE_POSE = { ...GUARD, aN: [0.12, 0.92, 0], aF: [0.32, 0.94, 0], wrist: 0, carry: 1, beat: 0.12 };
const eo = (u) => 1 - (1 - R.clamp(u, 0, 1)) ** 3;
RAW.idle = {
  n: 8, ms: 1800, loop: true, lag: 0.1,
  // fig-friar.js's idle: the breath (rise), the wrist and a sway, the blink; the mace hand settles with the breath
  // Osric's session: standing, the RELAXED CARRY: the near arm hangs, the mace rests head-down by his leg and eases a
  // little with the breath (a beat late); the book hand hangs at his side
  pose: (ph) => { const b = Math.sin(ph * Math.PI * 2), b2 = Math.sin(ph * Math.PI * 2 - 0.9); return { ...IDLE_POSE, aN: [0.12 + 0.03 * b2, 0.92, 0], aF: [0.32 + 0.02 * b, 0.94, 0], rise: 0.5 + 0.5 * b, sway: b2 * 0.9, blink: ph > 0.62 && ph < 0.74 ? 1 : 0 }; },
};
// SANCTUARY: he sinks and draws the mace in, then lifts it high before him (owner: "the arm also bends the wrong way on the
// sanctuary": the elbow no longer turns over; it stays down under the raised fist, the arm near straight, and the mace turns
// in the fist (grip) to lean forward over him; the raised forearm passes BEHIND the head,
// as the game's friar's does, so the face stays open; the fist comes out past his brow), the chest fills and the head goes back; light gathers in the mace's head and a plain
// ring of light breaks out round him and spreads; he lowers the mace, overshooting into a small bow, and settles
RAW.sanctuary = {
  n: 14, ms: 1250, loop: false, lag: 0.07,
  pose: (ph) => {
    const k = R.sampleKeys([
      { t: 0, p: G0 },
      { t: 0.14, e: "io", p: { ...G0, drop: 0.9, lean: 0.05, hy: 0.6, twist: 0.15, aN: [1.0, 0.86, 0], aF: [0.35, 0.85, 0] } },
      { t: 0.27, e: "in", p: { ...G0, drop: 0.2, rise: 0.6, lean: -0.01, twist: -0.05, aN: [1.84, 1, 0], aF: [0.7, 0.85, 0], glow: 0.2, raise: 1 } },
      { t: 0.28, e: "lin", p: { ...G0, drop: 0.15, rise: 0.7, lean: -0.015, twist: -0.06, aN: [1.92, 0.99, 0], grip: -1.4, aF: [0.72, 0.85, 0], glow: 0.3, raise: 1 } },
      { t: 0.38, e: "out", p: { ...G0, rise: 1.6, lean: -0.06, hx: -0.2, hy: -0.5, twist: -0.2, aN: [2.3, 0.95, 0], grip: -0.65, aF: [0.95, 0.8, 0], glow: 1.3, raise: 1 } },
      { t: 0.48, e: "io", p: { ...G0, rise: 1.25, lean: -0.045, hx: -0.15, hy: -0.4, twist: -0.15, aN: [2.2, 0.96, 0], grip: -0.7, aF: [0.85, 0.8, 0], glow: 1.05, raise: 1 } },
      { t: 0.7, e: "io", p: { ...G0, rise: 1.4, lean: -0.05, hx: -0.15, hy: -0.45, twist: -0.17, aN: [2.24, 0.955, 0], grip: -0.68, aF: [0.88, 0.8, 0], glow: 0.9, raise: 1 } },
      { t: 0.8, e: "in", p: { ...G0, rise: 0.7, lean: -0.02, hy: -0.2, twist: -0.08, aN: [1.92, 0.99, 0], grip: -1.4, aF: [0.6, 0.85, 0], glow: 0.35, raise: 1 } },
      { t: 0.81, e: "lin", p: { ...G0, rise: 0.65, lean: -0.018, hy: -0.18, twist: -0.07, aN: [1.84, 1, 0], aF: [0.58, 0.85, 0], glow: 0.3, raise: 1 } },
      { t: 0.9, e: "out", p: { ...G0, drop: 0.6, lean: 0.03, hy: 0.35, twist: 0.08, aN: [1.25, 0.95, 0], aF: [0.5, 0.88, 0] } },
      { t: 1, e: "io", p: G0 },
    ], ph);
    const u = (ph - 0.36) / 0.44;               // the ring (gone before the mace comes down through its height): out from his middle, thinning as it goes
    return u > 0 && u < 1 ? { ...k, ring: 7 + 25 * eo(u), ringFade: u ** 1.3 } : k;
  },
};
// CONSECRATE: the mace lifts back over the shoulder (anticipation, the chest rising), then he steps in and brings it
// down and forward in one fast stroke (the knee bends, the trunk bows, the head goes down with it), the mace stops
// level and low over the ground ahead, light falls from its head in motes and a glow spreads on the ground under it; he rises and steps back to guard
RAW.consecrate = {
  n: 16, ms: 1300, loop: false, lag: 0.07,
  pose: (ph) => {
    const k = R.sampleKeys([
      { t: 0, p: G0 },
      { t: 0.16, e: "io", p: { ...G0, rise: 0.9, rx: -0.5, lean: -0.06, twist: -0.35, hy: -0.3, aN: [2.25, 0.9, 0], aF: [0.5, 0.85, 0], raise: 1 } },
      { t: 0.27, e: "io", p: { ...G0, rise: 1.0, rx: -0.6, lean: -0.07, twist: -0.4, hy: -0.35, aN: [2.4, 0.88, 0], aF: [0.55, 0.85, 0], glow: 0.3, raise: 1 } },
      { t: 0.37, e: "in", p: { ...G0, rise: 0.4, rx: 0.4, drop: 0.8, lean: 0.06, twist: 0, hy: 0, aN: [1.3, 1, 0], aF: [0.45, 0.85, 0], fF: [3.6, 1.6], glow: 0.5 } },
      { t: 0.46, e: "in3", p: { ...G0, rx: 1.6, drop: 2.2, lean: 0.26, twist: 0.45, hx: 0.5, hy: 0.7, aN: [0.45, 1, 0], aF: [-0.25, 0.9, 0], fN: [-2.2, 0], fF: [4.6, 0], glow: 1 } },
      { t: 0.54, e: "out", p: { ...G0, rx: 1.9, drop: 2.7, lean: 0.31, twist: 0.55, hx: 0.6, hy: 0.9, aN: [0.3, 0.98, 0], aF: [-0.3, 0.9, 0], fN: [-2.2, 0], fF: [4.6, 0], glow: 1.1 } },
      { t: 0.72, e: "io", p: { ...G0, rx: 1.7, drop: 2.4, lean: 0.28, twist: 0.5, hx: 0.5, hy: 0.8, aN: [0.36, 0.99, 0], aF: [-0.27, 0.9, 0], fN: [-2.2, 0], fF: [4.6, 0], glow: 0.8 } },
      { t: 0.86, e: "io", p: { ...G0, rx: 0.6, drop: 0.9, lean: 0.06, twist: 0.15, hy: 0.2, aN: [0.9, 0.95, 0], aF: [0.5, 0.88, 0], fN: [-2.1, 0], fF: [3.4, 1.3], glow: 0.1 } },
      { t: 1, e: "io", p: G0 },
    ], ph);
    const u = (ph - 0.5) / 0.32, f = R.clamp((ph - 0.8) / 0.2, 0, 1);
    return u > 0 ? { ...k, pool: 2.5 + 12 * eo(u), poolK: 1 - f * f } : k;
  },
};
// Osric's session (owner: "yes blend the attack in from the relaxed stance"): the attack starts and ends on the relaxed
// idle (the mace hanging head-down) and blends into its own keys (GUARD first) over its first 18% and back over its last
// 18%, so it chains with the idle with no pop; the swing itself is the game's keys, untouched
// (the way out ends at 0.88: the last frames are the idle's, so the mace's trailing beat has settled when it hands over)
const fromIdle = (q, ph, k = 0.18, e1 = 0.88, k1 = 0.18, back = true) => KIT.fromIdle({ ...R.REST, ...RAW.idle.pose(0), blink: 0 }, { carry: 0, ...q, backswing: back && ph < 0.5 ? 1 : 0 }, ph, { k, end: e1, k1 });   // concept/rig-kit.js
{ const atk = RAW.attack.pose; RAW.attack = { ...RAW.attack, pose: (ph) => fromIdle(atk(ph), ph) }; }
// (owner: "you can blend consecrate and sanctuary too"): the same, sanctuary's lift swinging the mace up the front (as the
// hail) and consecrate's lift too (a backswing would hide the mace behind him for a frame)
{ const f = RAW.sanctuary.pose; RAW.sanctuary = { ...RAW.sanctuary, pose: (ph) => fromIdle(f(ph), ph, 0.28, 0.92, 0.24, false) }; }
{ const f = RAW.consecrate.pose; RAW.consecrate = { ...RAW.consecrate, pose: (ph) => fromIdle(f(ph), ph, 0.27, 0.94, 0.22, false) }; }
export const SIDE = {};
// fourth pass: the walk's hips are set from the planted feet so the knees go straight at heel strike and mid-stance
for (const k in RAW) SIDE[k] = { ...RAW[k], pose: (ph) => { const q = { ...spread(grow(RAW[k].pose(ph)), k === "walk" ? 0.75 : 1.3), walking: k === "walk" }; return k === "walk" ? straightWalk(q, BONES) : q; } };

// the carry's grip: the standing pose hangs the mace's head CARRY_SLANT forward of straight down
{ const sk = R.solve(SIDE.idle.pose(0), BONES); CARRY.f0 = forearm(sk.eN, sk.hdN); }

const out = {}; export const PROBLEMS = [];
for (const [name, draw] of [["front", drawFront], ["back", drawBack]]) {
  // fourth pass (owner: the feet fix "needs to go in for all"): a step toward us moves the foot DOWN the screen, which
  // put the near sandal below the sheet's bottom edge (only its top two rows showed: a stub, not a foot). The views'
  // ground is drawn 3 rows up so every end-on sandal shows whole: narrow, straight, under its own hip, below the hem.
  const b = bake({ w: 44, h: H, ox: 21.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { sh.gy = (y) => sh.h - 3.5 + y; const V = draw(sh, F); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bake({ w: name === "consecrate" ? 76 : W, h: name === "sanctuary" ? 70 : H, ox: OX, clip, bones: BONES, name, check: checkSideArm, draw: drawSide });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
// ============ FACING LEFT (owner, 2026-12-14: "the right and left view are mirrored, so the weapons switch from left
// to right hands"; art/briefs/hero-left.md) ============
// Every side clip has a LEFT-facing twin (<name>L), drawn facing left, never flipped by the game. The truth is the hero as
// signed off: the MORNING STAR in his RIGHT fist (facing right the near arm; toward us screen-left, away screen-right), the
// BOOK in his LEFT fist (facing right the far arm). Facing left his left side is toward us: the book arm is the NEAR arm,
// in front of the habit, and the mace arm the FAR arm, behind the body (only what sticks out past his outline shows).
// How: the same poses on the same skeleton with the two arms' poses exchanged (the mace arm on the far shoulder, the book
// arm on the near one), drawn on a sheet whose x runs right to left (LSheet). Tubes, polys, the mace and the light are
// laid on the finished grid, so their light stays on the upper left; hand-pixelled stamps are flipped and RE-TONED
// (`relit`: each flipped habit / skin / cover / rope / sandal pixel takes the tone the right-facing stamp has at that
// cell, so the light stays on the upper left), and the head is redrawn by hand (HEAD_L).
export const HEAD_L = [
  "..aaaaaa..",
  ".aTTTSSSa.",
  "aTTTTSSSSa",
  "aTTTSSSSSa",
  "aaSaaSQQqa",
  "aisOiSqQqa",
  "aSSSTSsqqa",
  "aSrrTTSsqa",
  ".aSSSSsssa",
  ".aSsssssa.",
];
export const HEAD_L_BLINK = HEAD_L.map((r, j) => (j === 4 ? "aSSsSSQQqa" : j === 5 ? "aaSaaSqQqa" : r));
const FAMS = ["khH", "sST", "opP", "cCO", "EF", "qQ"];
const famOf = (ch) => FAMS.find((f) => f.includes(ch));
export const relit = (rows) => {
  const W = rows[0].length;
  return rows.map((r, j) => [...r].reverse().map((ch, i) => { const f = famOf(ch), o = rows[j][i]; return f && f.includes(o) ? o : ch; }).join(""));
};
const LEFT_OF = new Map([[HEAD, HEAD_L], [HEAD_BLINK, HEAD_L_BLINK]]);
const leftRows = (rows) => { if (!LEFT_OF.has(rows)) LEFT_OF.set(rows, relit(rows)); return LEFT_OF.get(rows); };
// a sheet drawn facing LEFT: rig x (forward) runs to screen LEFT
class LSheet extends Sheet {
  gx(x) { return this.ox - x; }
  ux(i) { return this.ox - i; }
  stamp(rows, x, y, z, o = {}) { return super.stamp(leftRows(rows), x, y, z, { ...o, ax: rows[0].length - 1 - (o.ax ?? 0), flip: false }); }
}
// the cowl's near flap (cowlSide) with its tones read in the left sheet's columns
const cowlSideL = (sh, cx, cy, sN, eN, B, z) => {
  const L0 = Math.hypot(eN[0] - sN[0], eN[1] - sN[1]) || 1, u = [(eN[0] - sN[0]) / L0, (eN[1] - sN[1]) / L0];
  const elev = (sN[1] - eN[1]) / B.upper, t = R.clamp((elev + 0.35) / 1.2, 0, 1), L = t * t * (3 - 2 * t);
  const d = [L * u[0] * 2.2, L * (u[1] * 2.2 - 1.2)], w = (c) => R.clamp((8.6 - c) / 7, 0, 1);
  const at = ([c, r]) => [cx + (c - 11) + w(c) * d[0], cy + (r - 3) + w(c) * d[1]];
  const top = sh.gy(cy - 3);
  sh.poly(FLAP.map(at), HABIT, z - 0.01, { lit: () => true, tone: (i, j, ch) => {
    const rel = j - top - w(sh.ux(i) - (cx - 11)) * d[1];
    return ch === "h" && rel < 2.6 ? "H" : ch === "h" && rel > 4.4 ? "k" : ch; } });
  sh.line(at([7, 1]), at([5, 4]), "k", z - 0.005);
  if (L > 0.35) sh.line(at([7.6, 2.4]), at([6.4, 4.6]), "k", z - 0.005);
  sh.stamp(CAPE_SR, cx, cy, z, { ax: 11, ay: 3, body: "habit", fill: HABIT });
};
// the mace's arm is the skeleton's FAR arm here: a view of the skeleton with it in the near slots, for the mace's sums
const maceSk = (sk) => sk && { ...sk, sN: sk.sF, eN: sk.eF, hdN: sk.hdF };
const drawSideL = (sh, F) => {
  const { sk, lag1, lag2, ph } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const walk = p.walking;
  const v1 = C[0] - lag1.C[0], v2 = lag1.C[0] - lag2.C[0];
  const swing = walk ? 1.6 * Math.cos((ph - 0.14) * Math.PI * 2) : -R.clamp(R.clamp(v1, -2.5, 2.5) * 0.9, -2, 2);
  const ropeDx = walk ? R.clamp(-1.2 * Math.cos((ph - 0.2) * Math.PI * 2) * 2.4, -3, 3) : R.clamp(-v1 * 1.6 - v2 * 1.0, -4, 4);
  const ropeDy = walk ? -Math.abs(Math.sin((ph - 0.2) * Math.PI * 4)) : -Math.min(2, Math.abs(v1) * 0.6);
  const cy = Math.round(C[1]), cx = walk ? C[0] + (p.twist || 0) * 1.6 : C[0];
  const HN = [N[0], cy - 3];
  const waist = walk ? [P[0], cy + 14] : [C[0], cy + 14];
  const vx = R.clamp(v1, -2.5, 2.5), vx2 = R.clamp(v2, -2.5, 2.5);
  const carry = (p.carry || 0) > 0.01, hint = carry ? HANG : [0, 1];
  // THE FAR ARM: his right, the morning star, behind the body (the shaded sleeve, the fist, the mace below them)
  const M = maceSk(sk), a = maceAtL(M, maceSk(F.at(ph - (p.beat ?? 0.13)))), md = [Math.sin(a), -Math.cos(a)];
  const ml = [hdF[0] - lag1.hdF[0], hdF[1] - lag1.hdF[1]];
  const back = (p.backswing || 0) > 0.5 && (p.carry || 0) > 0.02 && hdF[0] + md[0] * 15 < P[0];
  const head = drawMace(sh, hdF, a, back ? 0.8 : 1.15);
  sh.tube([sF, eF], [2.9, 2.6], "kkh", 1, { body: "habitF" });
  sleeve(sh, eF, hdF, "kkh", 1.1, [R.clamp(-ml[0] * 0.8, -3, 3), R.clamp(-ml[1] * 0.4, -2, 2)], hint);
  sh.stamp(FIST, hdF[0], hdF[1], 1.2, { ax: 2, ay: 2 });
  const leg = (h, k, an, z, lift) => {
    sh.tube([h, k, an], [2.6, 2.3, 1.9], "sST", z);
    const toe = lift > 1.2 && k[0] - an[0] > 2.5;
    sh.stamp(toe ? SANDAL_TOE : SANDAL, an[0], an[1] + BONES.ankle, z + 1.2, { ax: 3, ay: toe ? 5 : 3 });
  };
  leg(hF, kF, anF, 2, p.fF[1]); leg(hN, kN, anN, 2.5, p.fN[1]);
  skirt(sh, [cx, cy + 9], waist, [{ an: anN, k: kN, lift: p.fN[1] }, { an: anF, k: kF, lift: p.fF[1] }], swing, 3, walk ? 10 : 18);
  if (walk) {
    sh.stamp(CHEST, cx, cy, 4, { ax: 11, ay: 6, body: "habit", fill: HABIT });
    sh.stamp(BELT, waist[0], waist[1], 4.3, { ax: 6, ay: 2 });
  } else sh.stamp(TORSO, cx, cy, 4, { ax: 11, ay: 6, body: "habit", fill: HABIT });
  rope(sh, waist[0] + 0.5, waist[1] + 0.6, walk ? Math.round(ropeDx) : Math.round(R.clamp(-vx * 0.8 - vx2 * 0.5, -2, 2)), 4.4, walk ? ropeDy : 0);
  // THE NEAR ARM: his left, the book, in front: the upper arm welded to the habit, under the cowl, the sleeve and the book over it
  sh.tube([sN, eN], [3, 2.7], HABIT, 4.6, { body: "habit", weld: 6 });
  cowlSideL(sh, C[0], cy, sN, eN, BONES, 4.65);
  sh.stamp(p.blink > 0.5 ? HEAD_BLINK : HEAD, HN[0] + Math.round(p.hx0 || 0), HN[1] + Math.round(p.hy0 || 0), 6, { ax: 5, ay: 10 });
  const bl = [hdN[0] - lag1.hdN[0], hdN[1] - lag1.hdN[1]];
  sleeve(sh, eN, hdN, HABIT, 7.5, [-bl[0] * 1.2, -bl[1] * 0.5], hint);
  sh.stamp(BOOK, hdN[0], hdN[1], 7.6, { ax: 1, ay: 1 });
  // the smear, the flash, the abilities' light: as facing right, from the mace's head
  const s2 = maceSk(lag1), a2 = maceAtL(s2, s2), was = [s2.hdN[0] + Math.sin(a2) * 15, s2.hdN[1] - Math.cos(a2) * 15];
  if (!walk && !((p.carry || 0) > 0.05) && head[0] - was[0] > 5) {
    let prev = null;
    for (let t = 0; t <= 0.8; t += 0.1) {
      const hx = s2.hdN[0] + (hdF[0] - s2.hdN[0]) * t, hy = s2.hdN[1] + (hdF[1] - s2.hdN[1]) * t, aa = a2 + (a - a2) * t;
      const q = [hx + Math.sin(aa) * 15, hy - Math.cos(aa) * 15];
      if (prev) { sh.line(prev, q, t < 0.4 ? "y" : "x", 5.4); } prev = q;
    }
  }
  const k = p.flash || 0;
  if (k > 0.3) for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2 + 0.3, r = 5 + (i % 2 ? 1 : 2.5) * k; sh.dot(head[0] + Math.cos(ang) * r, head[1] + Math.sin(ang) * r * 0.85, i % 2 ? "y" : "x", 9); }
  glowAt(sh, head, p.glow || 0);
  if (p.ring > 0) ringAt(sh, [C[0] + 1, C[1] + 6], p.ring, p.ringFade || 0);
  const poolX = Math.round(head[0] + 1);
  if (p.pool > 0) poolAt(sh, poolX, p.pool, p.poolK ?? 1);
  if (p.pool > 0 && p.glow > 0.3) for (let i = 0; i < 3; i++) { const t = (ph * 5 + i / 3) % 1; sh.dot(head[0] + [-1, 1, 0][i], head[1] + 4 + (-1.5 - head[1] - 4) * t, t < 0.5 ? "z" : "y", 8.6); }
  if (p.glow > 0.05) litBy(sh, head, R.clamp(0.9 * p.glow, 0, 1), 20 + 14 * Math.min(p.glow, 1.2));
  if (p.pool > 0) litBy(sh, [poolX, -0.5], 0.8 * (p.poolK ?? 1) * R.clamp(p.pool / 8, 0, 1), 14 + p.pool * 1.4);
  return sk;
};
// the carry's slant read from the LEFT idle's own standing forearm (the mace arm carried MACE_FWD forward), so the head
// hangs at the same easy slant as facing right
const CARRY_L = { f0: Math.PI };
const maceAtL = (sk, lagSk) => { const f0 = CARRY.f0; CARRY.f0 = CARRY_L.f0; try { return maceAt(sk, lagSk); } finally { CARRY.f0 = f0; } };
// the arms' poses exchanged: the mace's pose on the far arm, the book's on the near
// (the mace's hanging carry swings MACE_FWD further forward on the far arm, as the book arm does facing right, so the
// fist and haft come out past the front of the habit instead of hiding behind it)
export const MACE_FWD = 0.18;
const swapArms = (q) => ({ ...q, aN: q.aF, aF: [q.aN[0] + MACE_FWD * R.clamp(q.carry || 0, 0, 1), q.aN[1], q.aN[2]] });
// the mace arm's own rule (checkArm) read on the far arm
const checkSideL = (sk, B) => [...checkSide(sk, B), ...checkArm(maceSk(sk), B)];
const LEFT = {};
{ const sk = R.solve(swapArms(SIDE.idle.pose(0)), BONES); CARRY_L.f0 = forearm(sk.eF, sk.hdF); }
{
  for (const [name, clip] of Object.entries(SIDE)) {
    const w = name === "consecrate" ? 76 : W, h = name === "sanctuary" ? 70 : H, ox = w - 1 - OX;
    const clipL = { ...clip, pose: (ph) => swapArms(clip.pose(ph)) };
    const frames = [], problems = [], sks = [];
    // bake() makes plain Sheets: the same loop with the left sheet, recorded in BAKED under the CLIPS key
    for (let f = 0; f < clipL.n; f++) {
      const Fr = R.frameAt(clipL, f, BONES), sh = new LSheet(w, h, ox);
      const sk2 = drawSideL(sh, Fr) || Fr.sk;
      for (const b of checkSideL(sk2, BONES)) problems.push(`${name}L frame ${f}: ${b}`);
      frames.push(sh.rows()); sks.push(Fr.sk);
    }
    BAKED.push({ name: name + "L", bones: BONES, side: true, sks, w, h, ox, ground: h });
    LEFT[name + "L"] = { ms: clipL.ms, frames }; PROBLEMS.push(...problems);
  }
}
export const CLIPS = { walk: out.walk, front: out.front, back: out.back, attack: out.attack, idle: out.idle, sanctuary: out.sanctuary, consecrate: out.consecrate, ...LEFT };
