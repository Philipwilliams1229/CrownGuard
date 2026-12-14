// The roster, the heroes' followers: YSOLDE'S APPRENTICE (the Wizard Spire's level-1 mage, src/render/pix/fig-mage.js
// variant "1|ysolde", PIX.apprentice) redrawn in the new style and animated on the game's skeleton.
// Brief: art/briefs/roster-followers.md (step 2). Built from Ysolde's final file concept/hero-rig-ysolde.js (a robed
// caster: the skirt as a poly whose hem rides the feet, the belled sleeve, the hem band, follow-through springs) and the
// shared kit concept/rig-kit.js; the squire (concept/hero-rig-squire.js) for a soldier-sized build.
// The still design, concept/roster-apprentice.js, is this file's own idle written out as literal grids.
//
// Poses are the game's own (fig-mage.js READY, the walk, the cast's seven keys with his arms aA / aB), every length
// scaled by K = 0.85 (the game's mage stands 47 art px to the crown; a soldier here is ~40). Scaling bones and poses
// together keeps every arm and leg angle the game's.
// HOW HE CARRIES HIS MAGIC (decided for the still, held in every clip): no staff. His conjuring hand is the FAR arm
// (the game's aA): held palm up before his belt, a little out from the robe, with Ysolde's storm-blue orb floating a
// hand's breadth over it. His near hand (the game's aB) cups toward it from across the belly. End on: toward us the orb
// hand is on screen right before his hip (his left), from behind on screen left, held a little OUT from the robe so the
// orb shows past his hip.
// THE CAST: the game's 14 frames / 1150 ms, the release on frame 7 (hit 7/13). The orb sits over the palm while it
// gathers (growing with the glow), and on the release frame it is where the engine's orb starts (mageTip(1, "strike"):
// [25.6, -42.6] art px from his feet), a streak back to the palm; it is gone for the follow-through and reforms small
// over the palm as he settles.
import { R, bake, viewPose, checkView, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { CLIPS as GAME, BONES as GB } from "../src/render/pix/fig-mage.js";

export const NAME = "Ysolde's apprentice on the game's skeleton";
export const LEGEND = {
  a: "#050824",
  // robe: Ysolde's storm indigo
  q: "#37387a", Q: "#55579f", V: "#7d82be",
  // hat: Ysolde's slate storm cloth (her cowl)
  s: "#354064", S: "#56638e", T: "#7f8eb6",
  // storm blue (her signature: hat band, cuffs, hem band) and its light
  c: "#2f67a6", C: "#62a6dc", X: "#a6dcff",
  // hair: a young man's brown, pulled dark and muted
  h: "#3f2a28", H: "#6a4636", J: "#8e6448",
  // skin (Ysolde's ramp), the iris, the rose mouth
  k: "#8a5f5c", K: "#b98a78", L: "#d6ad96", i: "#3a7fd0", w: "#e8ecf4", r: "#b0605e",
  // belt (her plum) and its silver buckle
  p: "#3d2b44", P: "#6a4c6e", m: "#8592a5", l: "#b3c0ce",
  // boots
  b: "#2a2944", B: "#4d4b72",
  // THE ORB and its light (free-flying: never part of the body). x body, y white-hot core, z pale, j the glow / streak
  x: "#62a6dc", y: "#eaf8ff", z: "#a6dcff", j: "#8fd0ff",
  // THE ORB'S LIGHT ON HER (painted into the cast; the idle keeps only a faint palm): each surface's [soft, full] lit
  // tone, all lighter storm blues pulled into its own colour, and Y the near-white where the light is hottest
  n: "#5d66b6", u: "#8f9ee8",          // robe
  o: "#6b80b4", v: "#9db8e4",          // hat
  g: "#6b5a78", e: "#9c8cb4",          // hair
  f: "#c4aebc", F: "#e2d8ee",          // skin
  d: "#5c4c84", D: "#8b7cba",          // belt
  Y: "#eef8ff",
};
export const FX = "xyzj";

// ---- THE ORB'S LIGHT ON HER (Ysolde's litBy, made to build and fade): a pass over the finished frame. `I0` 0..1 is
// the light's strength this frame, `c` the orb. Every body pixel within reach whose step toward the orb leaves the
// figure (or meets the outline) faces the light: it takes its soft tone, its full tone where the light is stronger,
// two deep near the peak, Y where it is hottest; storm blue steps up (c > C > X). The outline that faces the orb turns
// storm blue (still a line) only near the peak. `only` limits it to some letters (the idle: the palm's skin).
const LITS = { q: "nu", Q: "nu", V: "uu", s: "ov", S: "ov", T: "vv", h: "ge", H: "ge", J: "ee", k: "fF", K: "fF", L: "FF", p: "dD", P: "dD", c: "CC", C: "XX", X: "XY", B: "BB" };
const litBy = (sh, c, I0, only = null, ring = false) => {
  if (I0 <= 0) return;
  const rows0 = sh.rows.bind(sh);
  sh.rows = () => {
    const G = rows0().map((r) => [...r]), Wd = sh.w, Hh = sh.h, cx = sh.gx(c[0]), cy = sh.gy(c[1]);
    const r = only ? 6 : 14 + 26 * I0;
    const at = (i, j) => (i < 0 || j < 0 || i >= Wd || j >= Hh ? "." : G[j][i]);
    // open toward the orb: empty ground (or the orb's own fx), or the silhouette's outline with empty ground beyond it
    // (a line INSIDE the figure, e.g. the near arm's own, is not a surface the light reaches past)
    const air = (i, j) => at(i, j) === "." || FX.includes(at(i, j));
    const open = ([i, j], [pi, pj]) => air(i, j) || (at(i, j) === "a" && air(i + (i - pi), j + (j - pj)));
    const out = G.map((row) => row.slice());
    for (let j = 0; j < Hh; j++) for (let i = 0; i < Wd; i++) {
      const ch = G[j][i]; if (ch === "." || FX.includes(ch)) continue;
      const dx = cx - i, dy = cy - j, d = Math.hypot(dx, dy); if (d > r || d < 0.5) continue;
      const I = I0 * (1 - d / r) ** 0.6, sx = Math.sign(dx), sy = Math.sign(dy);
      const nb = []; if (Math.abs(dx) >= Math.abs(dy) * 0.4) nb.push([i + sx, j]); if (Math.abs(dy) >= Math.abs(dx) * 0.4) nb.push([i, j + sy]);
      if (ch === "a") { if (!only && I > 0.55 && nb.some((q) => air(...q)) && nb.some(([a, b]) => LITS[at(i - (a - i), j - (b - j))])) out[j][i] = "c"; continue; }
      const L = LITS[ch]; if (!L || (only && !only.includes(ch))) continue;
      const tone = I > 0.8 ? "Y" : I > 0.26 ? L[1] : L[0];
      if (I > 0.04 && nb.some((q) => open(q, [i, j]))) out[j][i] = tone;
      else if (I > 0.4 && nb.some(([a, b]) => LITS[at(a, b)] && open([a + (a - i), b + (b - j)], [a, b]))) out[j][i] = I > 0.65 ? L[1] : L[0];
    }
    // the peak: a soft 1-px glow ring about the orb (dithered, on empty ground only)
    if (ring) for (let j = Math.floor(cy - 6); j <= cy + 6; j++) for (let i = Math.floor(cx - 6); i <= cx + 6; i++) {
      const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy); if (d < 4 || d > 5 || (i + j) % 2) continue;
      if (at(i, j) === ".") out[j][i] = "j";
    }
    return out.map((row) => row.join(""));
  };
};

// ---- his bones: the game's mage's (HUMAN x 1.3, shoulders -3.7 / 3.9) at K ----
export const K = 0.85;
// the shoulders a touch wider than the game's at this scale (shoulders are the widest part; at K he read thin)
export const BONES = { ...R.scaled(GB, K), shN: -4, shF: 4.1 };
const ARM = BONES.upper + BONES.fore;
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
// a game pose made his: lengths x K, the apprentice's own arms (aA conjuring = far, aB = near) in the rig's slots
export const his = (g) => ({ ...g, aF: g.aA ?? g.aF, aN: g.aB ?? g.aN, rx: (g.rx || 0) * K, drop: (g.drop || 0) * K, rise: (g.rise || 0) * K, hx: (g.hx || 0) * K, hy: (g.hy || 0) * K,
  fN: [(g.fN ?? R.REST.fN)[0] * K, (g.fN ?? R.REST.fN)[1] * K], fF: [(g.fF ?? R.REST.fF)[0] * K, (g.fF ?? R.REST.fF)[1] * K], oA: g.oA ? [g.oA[0] * K, g.oA[1] * K] : [0.85, -4.7] });

// ---- stamps (hand-pixelled in the legend's letters) ----
// THE HEAD AND HAT, three-quarter to screen right: the pointed hat in Ysolde's slate, its tip a little back, a storm-blue
// band, the brim wide; under it a young bare face (lash over glint + iris for both eyes, a 1-px rose mouth), brown hair
// at the back and the nape. The anchor (col 6, the last row) sits on the neck point N. The hat's top rows (0-5) are the
// TIP: they sway a pixel on the spring (drawn by `hatTip`), so the stamp's rows 6- are the body of the hat.
const TIP = [
  "....aa.......",
  "...aTa.......",
  "...aTSa......",
  "....aTSa.....",
  "....aTSsa....",
  "...aTSSsa....",
];
const HAT = [
  "...aTTSSsa...",
  "..aTTSSSSsa..",
  "..aCCCCCcca..",
  "aaTTTSSSSssaa",
  "asssssssssssa",
  ".aaaaaaaaaaa.",
];
const FACE = [
  "..aHJLLLLKa..",
  "..aHhaaLaaa..",
  "..aHhwiKwia..",
  "..aHhLKKKkKa.",
  "..ahhKKKKka..",
  "...ahaKrKka..",
  "....aakkka...",
];
const FACE_BL = FACE.map((r, j) => (j === 1 ? "..aHhLLLLKa.." : j === 2 ? "..aHhaaKaaa.." : r));
// the head seen FACE-ON (toward us): symmetric hat and brim, both eyes looking at us, the hair framing both cheeks
const TIP_F = [
  "......aa.....",
  ".....aTa.....",
  ".....aTSa....",
  ".....aTSa....",
  "....aTSSsa...",
  "....aTSSsa...",
];
const HAT_F = [
  "...aTTSSsa...",
  "..aTTSSSSsa..",
  "..aCCCCCcca..",
  "aaTTTSSSSssaa",
  "asssssssssssa",
  ".aaaaaaaaaaa.",
];
const FACE_F = [
  "..aHJLLLKha..",
  "..aJaaLaaha..",
  "..aJwiKwiha..",
  "..aHLKKKkha..",
  "..aHaKrKkha..",
  "...ahaKKaa...",
  "....aakka....",
];
// from behind: the same hat, the back of his head (hair to the collar)
const FACE_B = [
  "..aJJHHHHha..",
  "..aJHJHHhha..",
  ".akJHHJHhhka.",
  ".akHJHHhHhka.",
  "..aHHJHhhha..",
  "...ahHhHha...",
  "....akkka....",
];
// the belt: plum with a silver buckle toward the front
const BELT = ["aaaaaaaaaa", "aPPPPmlppa", "appppmmppa", "aaaaaaaaaa"];
const BELT_B = ["aaaaaaaaa", "aPPPppppa", "apppppppa", "aaaaaaaaa"];
const FOOT = ["aBBba.", "abBbba", ".aaaa."], FOOT_TOE = ["aBba..", ".aBba.", "..abba", "...aa."];
const FOOT_V = [".aBa.", "aBBba", ".aaa."], FOOT_VU = [".aBa.", "abbba", ".aaa."];
const HAND_OPEN = ["aaaaa.", "aLKKka", ".akkka", "..aaa."];        // palm up, the fingers forward (under the orb)
const HAND = ["aKka", "akka", ".aa."];                              // a relaxed hand
const SKIN = { d: "k", b: "K", l: "L" };
const ROBE = { d: "q", b: "Q", l: "V" }, RB = { body: "robe" };

// ---- follow-through springs (Ysolde's chain: per clip, per part, three laps for a loop) ----
const SIMS = new WeakMap();
const chain = (clip, key, drive, n, k, c, cap) => {
  if (!SIMS.has(clip)) SIMS.set(clip, new Map()); const M = SIMS.get(clip); if (M.has(key)) return M.get(key);
  const S = 120, dt = clip.ms / 1000 / S, pos = [], vel = [], out = [];
  const at = (ph) => drive(R.solve(clip.pose(clip.loop ? ((ph % 1) + 1) % 1 : R.clamp(ph, 0, 1)), BONES));
  const r0 = at(0); for (let i = 0; i < n; i++) { pos.push(r0); vel.push(0); }
  for (let lap = 0; lap < (clip.loop ? 3 : 1); lap++) for (let st = 0; st <= S; st++) {
    const root = at(st / S);
    for (let i = 0; i < n; i++) { const tgt = i ? pos[i - 1] : root; vel[i] += (k * (tgt - pos[i]) - c * vel[i]) * dt; pos[i] += vel[i] * dt; }
    out[st] = pos.map((v, i) => R.clamp(v - root, -cap * (i + 1) / n, cap * (i + 1) / n));
  }
  // a one-shot (the cast) hands back to the idle at rest: the swing fades out over its last 15%
  const fade = (ph) => { if (clip.loop) return 1; const u = R.clamp((ph - 0.85) / 0.15, 0, 1); return 1 - u * u * (3 - 2 * u); };
  const f = (ph) => out[Math.round(R.clamp(clip.loop ? ((ph % 1) + 1) % 1 : ph, 0, 1) * S)].map((v) => v * fade(ph));
  M.set(key, f); return f;
};

// a belled sleeve (Ysolde's, a soldier's size): the upper arm a tube out of the bodice, the forearm's sleeve a bell
// hanging below the forearm, a storm-blue cuff at its mouth; the hand comes out of it
const sleeve = (sh, s, e, hd, z, trail = 0, sep = false) => {
  // sep: an arm crossing in FRONT of the robe keeps its own line (welded only at the shoulder), so it reads off the body
  sh.tube([s, e], [2.3, 2.1], ROBE, z, { ...RB, weld: sep ? 3 : 6 });
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, u = [(hd[0] - e[0]) / L, (hd[1] - e[1]) / L];
  let n = [-u[1], u[0]]; if (n[1] < 0) n = [-n[0], -n[1]];
  const m = [hd[0] - u[0] * 1.6, hd[1] - u[1] * 1.6], hang = [trail, 1.2];
  const P = (b, k) => [b[0] + n[0] * k, b[1] + n[1] * k];
  sh.poly([P(e, -2.1), P(m, -2.2), [m[0] + n[0] * 2.6 + hang[0], m[1] + n[1] * 2.6 + hang[1]], [m[0] + n[0] * 1.2 + hang[0] * 0.5, m[1] + n[1] * 1.2 + hang[1] + 0.5], P(e, 2.1)], ROBE, z + 0.05, sep ? { body: "sleeve" } : { ...RB, weld: 4 });
  // the cuff: ONE short storm-blue band across the sleeve's mouth (2-3 px), never a long stripe
  const c0 = P(m, -1.2), c1 = [m[0] + n[0] * 1.6 + hang[0] * 0.6, m[1] + n[1] * 1.6 + hang[1] * 0.6];
  sh.line(c0, c1, "C", z + 0.06);
};
// the hem band (Ysolde's): under the skirt's bottom line a row of robe, then the storm-blue band
const hemBand = (sh, part, split) => {
  const low = new Map();
  for (const k of part.cells.keys()) { const i = k % sh.w, j = (k - i) / sh.w; if (!low.has(i) || j > low.get(i)) low.set(i, j); }
  for (const [i, j] of low) {
    const lit = i < split;
    for (const [dj, ch] of [[1, lit ? "C" : "c"]]) { const k = (j - dj) * sh.w + i, c = part.cells.get(k); if (c && c !== "a") part.cells.set(k, ch); }
  }
};
const shadeRight = (sh, part, x0) => { for (const [k, ch] of part.cells) { const i = k % sh.w; if (i > x0 && ch === "Q") part.cells.set(k, "q"); } };

// THE ORB (fx letters): r 0 small, 1 normal, 2 charged (with a dithered glow ring)
const ORB = [
  [".zz.", "zyyx", "xyyx", ".xx."],
  [".zzx.", "zyyzx", "zyyxx", "xzxxx", ".xxx."],
  ["..zz..", ".zyyz.", "zyyyzx", "zyyyxx", ".zxxx.", "..xx.."],
];
const drawOrb = (sh, c, size, z, glow = 0, seed = 0) => {
  const rows = ORB[size], w = rows[0].length, hgt = rows.length;
  const gx = Math.round(sh.gx(c[0]) - w / 2), gy = Math.round(sh.gy(c[1]) - hgt / 2);
  sh.stamp(rows, gx - sh.ox, gy - (sh.h - 0.5), z, { ax: 0, ay: 0 });
  if (glow > 0.5) for (let i = 0; i < 6; i++) {
    const an = seed * 0.9 + i * 1.047, r = w / 2 + 1.5 + (i % 2) * glow;
    sh.dot(c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r * 0.9, "j", z - 0.01);
  }
};

// ---- the side view (facing right) ----
const W = 54, H = 56, OX = 18;
export const drawSide = (sh, F, o = {}) => {
  const { sk, ph } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk, clip = o.clip;
  const hemO = chain(clip, "hem", (q) => q.P[0], 2, 330, 9, 3)(ph);
  const tipO = chain(clip, "tip", (q) => q.N[0], 2, 260, 7, 2)(ph);
  // the far (conjuring) arm, behind the robe; its open hand palm up
  sleeve(sh, sF, eF, hdF, 1, -hemO[0] * 0.3);
  if (p.palm !== 0) sh.stamp(HAND_OPEN, hdF[0], hdF[1], 1.3, { ax: 1, ay: 1 });
  else sh.stamp(HAND, hdF[0], hdF[1] + 0.5, 1.3, { ax: 1, ay: 0 });
  // legs under the robe; only the boots (and a lifted shin) show below the hem
  const leg = (h, k, an, z, lift) => {
    sh.tube([h, k, an], [2.4, 2, 1.8], { d: "b", b: "B", l: "B" }, z);
    const toe = lift > 0.8 * K && k[0] - an[0] > 2.5;
    sh.stamp(toe ? FOOT_TOE : FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 1, ay: toe ? 3 : 2 });
  };
  leg(hF, kF, anF, 2, p.fF[1]); leg(hN, kN, anN, 2.5, p.fN[1]);
  // the skirt on P: the hem spreads with the feet, kicks over the stepping foot, lags with the spring
  const fx0 = Math.min(anN[0], anF[0]), fx1 = Math.max(anN[0], anF[0]), fc = (anN[0] + anF[0]) / 2;
  const hemF = Math.max(fx1 + 4.6, fc + 7.6) + hemO[1] * 0.6, hemB = Math.min(fx0 - 5, fc - 8.6) + hemO[1] * 1.3;
  const swL = p.fN[1] > p.fF[1] ? { x: anN[0], l: p.fN[1] } : { x: anF[0], l: p.fF[1] };
  const kick = Math.min(2.6, swL.l * 0.8), hemY = -2.6, kx = R.clamp(swL.x + 1 + hemO[0], hemB + 4, hemF - 4);
  const midB = [(P[0] - 4.5 + hemB) / 2 - 0.4 + hemO[0] * 0.5, (P[1] + hemY) / 2], midF = [(P[0] + 5.5 + hemF) / 2 + 0.6 + hemO[0] * 0.3, (P[1] + hemY) / 2];
  const skirt = sh.poly([[P[0] - 4.8, P[1] - 2], [P[0] + 5.5, P[1] - 2], midF, [hemF, hemY - kick * 0.3], [kx + 1.6, hemY - kick], [kx - 1.6, hemY - kick], [hemB, hemY + 0.2], midB], ROBE, 3, RB);
  shadeRight(sh, skirt, Math.round(sh.gx(fc + 1)));
  hemBand(sh, skirt, Math.round(sh.gx(fc - 1.5)));
  // folds in the robe's own tones
  const fA = [hemB * 0.6 + hemF * 0.4 - 0.5 + hemO[1] * 0.4, hemY - 2.5], fB = [hemB * 0.2 + hemF * 0.8 - 1, hemY - 2.5];
  sh.line([P[0] - 1.5, P[1] + 1], [fA[0] - 1, fA[1]], "V", 3.1);
  sh.line([P[0] - 0.5, P[1] + 1], fA, "q", 3.1);
  sh.line([P[0] + 2.5, P[1] + 1], fB, "q", 3.1);
  // the bodice on C, leaning and twisting with the chest over the hips
  const up = sh.poly([[C[0] - 4.6, C[1] - 0.5], [C[0] + 4.8, C[1] - 0.5], [C[0] + 5.6, C[1] + 2.5], [P[0] + 5.5, P[1] - 2], [P[0] - 4.8, P[1] - 2], [C[0] - 5.4, C[1] + 2.5]], ROBE, 4, RB);
  shadeRight(sh, up, Math.round(sh.gx((C[0] + P[0]) / 2 + 1.5)));
  sh.line([C[0] - 1.5, C[1] + 2], [P[0] - 1.5, P[1] - 3], "V", 4.05);
  sh.stamp(BELT, P[0], P[1], 4.5, { ax: 4, ay: 3 });
  // the collar: a storm-blue-edged neckline under the chin
  sh.line([C[0] - 2, C[1] - 0.5], [C[0] + 2.5, C[1] - 0.5], "q", 4.06);
  // the head: the neck under it, then hat + face; the hat's tip on its spring
  sh.poly([[N[0] - 1.5, N[1] - 2], [N[0] + 2.5, N[1] - 2], [C[0] + 2.5, C[1]], [C[0] - 1.5, C[1]]], { d: "k", b: "k", l: "K" }, 5.9);
  // the hair at the nape, falling to the collar behind the neck
  sh.poly([[N[0] - 4.5, N[1] - 6], [N[0] - 1, N[1] - 6], [N[0] - 1, C[1] + 0.5], [N[0] - 4, C[1] + 0.5]], { d: "h", b: "H", l: "H" }, 5.95);
  drawHead(sh, N, p.blink ? FACE_BL : FACE, HAT, TIP, p.tipFixed ? p.tip : R.clamp(Math.round(-tipO[1] * 0.8), -1, 1), 7);
  // the near arm over it all: belled sleeve, a cupped hand
  sleeve(sh, sN, eN, hdN, 6.5, -hemO[0] * 0.3, true);
  sh.stamp(HAND, hdN[0], hdN[1] + 0.5, 6.6, { ax: 1, ay: 0 });
  // the orb over the conjuring palm (or flying, on the release), and its light on her
  const oc = orbOf(sh, F, o);
  if (p.light > 0) litBy(sh, p.lightAt === "engine" ? ENGINE_ORB : oc, p.light, p.lightOnly || null, p.light >= 0.95);
  return sk;
};
// the head: face rows, the hat's body over them, the tip `tx` px to the side (one column at most: it stays joined)
const drawHead = (sh, N, face, hat, tip, tx, z) => {
  const nx = Math.round(sh.gx(N[0])) - sh.ox, ny = N[1];
  sh.stamp(face, nx, ny, z, { ax: 6, ay: face.length - 1 });
  const top = ny - face.length;                     // the row above the face
  sh.stamp(hat, nx, top, z + 0.1, { ax: 6, ay: hat.length - 1 });
  sh.stamp(tip, nx + tx, top - hat.length, z + 0.05, { ax: 6, ay: tip.length - 1 });
};
// where his orb is, and how big (pose fields: orb 0 hidden / 1 shown, oA its offset from the conjuring hand, glow,
// fly: on the release the orb is where the engine's orb starts)
export const ENGINE_ORB = [25.6, -42.6];
const orbOf = (sh, F, o) => {
  const { sk } = F, p = sk.p;
  const oA0 = p.oA, c0 = [sk.hdF[0] + 0.6 + oA0[0], sk.hdF[1] + oA0[1] + (p.bob || 0)];
  if ((p.orb ?? 1) < 0.5) return c0;
  const g = p.glow ?? 0.3, size = (p.orbSize ?? (g > 0.85 ? 2 : g > 0.2 ? 1 : 0));
  if (p.fly) {
    const c = ENGINE_ORB, h = [sk.hdF[0] + 1, sk.hdF[1] - 2];
    for (let i = 1; i < 5; i++) { const u = i / 5; sh.dot(h[0] + (c[0] - h[0]) * u, h[1] + (c[1] - h[1]) * u, i > 2 ? "z" : "j", 8); sh.dot(h[0] + (c[0] - h[0]) * u, h[1] + (c[1] - h[1]) * u + 1, "j", 8); }
    drawOrb(sh, c, 2, 8.1, 1, Math.round(F.ph * 40)); return c;
  }
  const oA = p.oA, c = [sk.hdF[0] + 0.6 + oA[0], sk.hdF[1] + oA[1] + (p.bob || 0)];
  drawOrb(sh, c, size, o.orbZ ?? 1.4, g, Math.round(F.ph * 40));
  return c;
};

// ---- the clips (side) ----
// READY, the game's stance (fig-mage.js): the conjuring hand palm up before him, the near hand cupped toward it
const READY0 = his(GAME.cast.pose(0));
// the near hand: at soldier size the game's cupped hand hid under the belt; here it comes forward over the belt,
// cupping toward the orb hand (the same idea, readable at 1x). Its arm angle is solved once against his shoulder.
const armAt = (pose, [tx, ty]) => { const sk = R.solve(pose, BONES), dx = tx - sk.sN[0], dy = ty - sk.sN[1]; return [Math.atan2(dx, dy), Math.min(1, Math.hypot(dx, dy) / ARM), 0]; };
const NEAR_REST = [5.5, -22.5];
const READY = { ...READY0, aN: armAt(KIT.standTall(READY0, 176, BONES), NEAR_REST) };
// IDLE (followers' middle ground, 4 frames, 1600 ms): F1 the hat's tip sways a pixel; F2 the breath (shoulders, arms,
// head and the orb up 1); F3 breath + sway + a blink. The orb rides the palm.
const IDLE_KEYS = [{ rise: 0, tip: 0, blink: 0 }, { rise: 0, tip: -1, blink: 0 }, { rise: 1, tip: 0, blink: 0 }, { rise: 1, tip: -1, blink: 1 }];
const idlePose = (ph) => {
  const k = IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))];
  const q = KIT.standTall({ ...READY, rise: k.rise, glow: 0.3, palm: 1 }, 176, BONES);
  return { ...q, tip: k.tip, blink: k.blink, tipFixed: true, light: 0.3, lightOnly: "kKL" };
};
const IDLE_DROP = (idlePose(0).drop || 0) - (READY.drop || 0);
export const SIDE = {
  idle: { n: 4, ms: 1600, loop: true, lag: 0.1, pose: idlePose },
  // the game's walk (8 f / 760 ms), its stride scaled: the conjuring hand held before him (the game's aA), the near
  // arm swinging, the orb carried over the palm
  walk: { ...GAME.walk, pose: (ph) => {
    const g = GAME.walk.pose(ph), a = Math.cos(ph * TAU);
    const p = his({ ...g, aA: [0.7 + 0.1 * a, 0.86, 0] });
    return { ...straightWalk(p, BONES), palm: 1, glow: 0.3, bob: Math.round(0.5 + 0.5 * Math.sin(ph * TAU * 2 - 1)) * 0 };
  } },
  // THE CAST: the game's keys (14 f, 1150 ms, release at 7/13), his arms aA / aB; the orb grows over the palm as it
  // gathers, flies on the release frame, reforms at the end
  cast: { ...GAME.cast, pose: (ph) => {
    const g = GAME.cast.pose(ph), hit = GAME.cast.hit, f = Math.round(ph * 13);
    const q = his(g), w = KIT.idleWeight(ph, 0.16, 1, 0.22);
    q.aN = q.aN.map((v, i) => READY.aN[i] + (v - READY.aN[i]) * w);
    q.drop = (q.drop || 0) + IDLE_DROP * (1 - w);                 // stands as tall as the idle at both ends (no pop)
    q.palm = 1; q.glow = g.glow;
    if (f === 7) q.fly = 1;
    else if (f >= 8 && f <= 10) q.orb = 0;
    else if (f >= 11 && f <= 12) { q.orbSize = 0; q.glow = 0.1; }
    if (f === 13) { q.tipFixed = true; q.tip = 0; q.glow = 0.3; }      // the last frame IS the idle's first
    // the light: builds over the gather, peaks on the release (7), fades over the follow-through (the flown orb's
    // afterglow from ahead of her, then the small orb reforming), gone on the last frame
    q.light = [0, 0.12, 0.24, 0.36, 0.5, 0.66, 0.82, 1, 0.55, 0.32, 0.12, 0.08, 0.04, 0][f];
    if (f >= 7 && f <= 9) q.lightAt = "engine";
    if (f === 0 || f === 13) { q.light = 0.3; q.lightOnly = "kKL"; }   // the idle's palm glow, so the clip chains
    q.ph = ph; q.hit = hit;
    return q;
  } },
};

const out = {}; export const PROBLEMS = [];
for (const [name, clip, w, ox] of [["idle", SIDE.idle, 34, 14], ["walk", SIDE.walk, 40, 18], ["cast", SIDE.cast, W, OX]]) {
  const b = bake({ w, h: H, ox, clip, bones: BONES, name, draw: (sh, F) => drawSide(sh, F, { name, clip }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}

// ---- toward us (s +1) and away (s -1): the side walk's skeleton redrawn end on ----
const CALM = KIT.makeCalm(KIT.bobMean(SIDE.walk, BONES), 0.7);
const drawView = (sh, F0, s) => {
  sh.gy = (y) => sh.h - 2.5 + y;
  const F = CALM(F0), { sk, ph } = F, { p, P, C } = sk, front = s > 0;
  const V = viewPose(F, { ...BONES, shN: -4.6, shF: 4.6, hipN: -2.2, hipF: 2.2 }, s, { sway: 0.4, hipW: 2.2, shW: 4.6, footW: 2.4, armSwing: 2 });
  KIT.liftLegs(V);
  const by = Math.round(P[1]) - P[1], sx = V.sx, hipY = P[1] + by, chY = C[1] + by;
  const lagS = 0.7 * Math.sin((ph - 0.1) * TAU);
  // the orb hand: his LEFT (the far arm): screen right toward us, screen left from behind; held before his hip, a
  // little out from the robe, palm up
  const orbSide = front ? 1 : -1, ohand = [sx + orbSide * 6.5, hipY - 3];
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 2 + (l.fwd > 0 ? 0.3 : 0);
    l.foot = [Math.round(sh.gx(l.foot[0])) - sh.ox, l.foot[1]];
    sh.tube([l.hip, l.knee, l.foot], 1.8, { d: "b", b: "B", l: "B" }, z);
    sh.stamp(l.lift > 0.8 ? FOOT_VU : FOOT_V, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  // the skirt: each side of the hem rides its own foot
  const hemOf = (l) => [l.side * Math.max(7.5, Math.abs(l.foot[0] - sx * 0.5) + 5) + sx * 0.5, l.foot[1] - 1.2 - Math.min(2, l.lift * 0.5)];
  const Ls = V.legs.find((l) => l.side < 0), Rs = V.legs.find((l) => l.side > 0), hl = hemOf(Ls), hr = hemOf(Rs);
  const skirt = sh.poly([[sx - 4, hipY - 2], [sx + 4, hipY - 2], [(sx + 5 + hr[0]) / 2 + 0.4, (hipY + hr[1]) / 2], [hr[0], hr[1]], [sx + 0.5 + lagS * 0.5, (hl[1] + hr[1]) / 2 + 0.3], [hl[0], hl[1]], [(sx - 5 + hl[0]) / 2 - 0.4, (hipY + hl[1]) / 2]], ROBE, 3, RB);
  shadeRight(sh, skirt, Math.round(sh.gx(sx + 2.5)));
  hemBand(sh, skirt, Math.round(sh.gx(sx)));
  const hy0 = (hl[1] + hr[1]) / 2 - 2.4;
  sh.line([sx - 1.5, hipY + 0.5], [sx - 3 + lagS * 1.2, hy0], "q", 3.1);
  sh.line([sx + 2, hipY + 0.5], [sx + 3.5 + lagS * 1.2, hy0], "q", 3.1);
  // the bodice
  const up = sh.poly([[sx - 4.2, chY - 0.5], [sx + 4.2, chY - 0.5], [sx + 4.6, chY + 2.5], [sx + 4.5, hipY - 2], [sx - 4.5, hipY - 2], [sx - 4.6, chY + 2.5]], ROBE, 4, RB);
  shadeRight(sh, up, Math.round(sh.gx(sx + 1.5)));
  sh.stamp(front ? BELT : BELT_B, sx, hipY, 4.5, { ax: front ? 5 : 4, ay: 3 });
  // the arms: the near (free) arm swings at his side; the orb arm bends to the hand before his hip
  const [nearA, farA] = V.arms;
  const free = front ? (nearA.side < 0 ? nearA : farA) : (nearA.side > 0 ? nearA : farA), held = free === nearA ? farA : nearA;
  sleeve(sh, [free.sh[0], free.sh[1]], free.el, free.hd, 5, -lagS);
  sh.stamp(HAND, free.hd[0], free.hd[1] + 0.5, 5.1, { ax: 1, ay: 0 });
  const elb = [sx + orbSide * 6.6, (held.sh[1] + ohand[1]) / 2];
  sleeve(sh, [sx + orbSide * 4.6, chY + 0.6], elb, ohand, front ? 5.2 : 4.8, -lagS);
  if (front) sh.stamp(HAND_OPEN.map((r) => [...r].reverse().join("")), ohand[0], ohand[1], 5.3, { ax: 4, ay: 1 });
  // the neck and head
  const N = [V.N[0], V.N[1] + by];
  sh.poly([[N[0] - 1.5, N[1] - 2], [N[0] + 1.5, N[1] - 2], [N[0] + 1.5, chY], [N[0] - 1.5, chY]], { d: "k", b: "k", l: "K" }, 5.9);
  drawHead(sh, N, front ? FACE_F : FACE_B, HAT_F, TIP_F, Math.round(cl(-lagS, -1, 1)) * (front ? 1 : -1) * 0, 7);
  // the orb over the palm, before the body toward us; from behind beside his hip, in front of nothing of his
  const c = [ohand[0] + orbSide * 0.5, ohand[1] - 4.5];
  drawOrb(sh, c, 1, front ? 8 : 0.5, 0.3, 0);
  return V;
};
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 32, h: 54, ox: 15.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, cast: out.cast };
