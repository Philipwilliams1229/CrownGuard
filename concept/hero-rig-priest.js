// The tower crews (art/briefs/crews-artist.md): THE WARDEN MAGE'S PRIEST (game figure src/render/pix/fig-priest.js,
// drawn by src/render/halls/warden.js through pix/crews.js: clips idle / bless / held, marks palm / charm / head, the
// frame's light.k) remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size and animated on the game's
// skeleton. Built on Ysolde's apprentice (concept/hero-rig-apprentice.js: a robed caster at soldier size, the belled
// sleeve, the hem band, the spell light painted on him) and the kit; the bowman (concept/hero-rig-bowman.js) for the
// crew exports (CREW, LOOKS, MARKS).
//
// THE DESIGN (today's warden, remastered): a pale ivory ALB to the feet, flaring at the hem, a band of the hall's
// accent colour round the hem; the accent again in a short shoulder CAPE (today's yoke grown into a mantle) closed by a
// round gold clasp, and in the bell sleeves' cuffs; a gold girdle; a tall two-peaked hat (today's mitre) in a lighter
// cream with a gold band at its foot and a gem on its front, its two accent ribbons falling behind the neck; a
// clean-shaven calm face; a wooden STAFF crowned with a gold ring holding the gem (the charm), planted before him.
// NO RELIGIOUS SYMBOLS: today's stole carried a gilt cross near each end and the mitre a gold upright over its band (a
// cross): the stole is gone (its strands and the girdle made a "+" on the robe), the hat has only its band and a gem,
// the charm is a plain ring and gem on a bare staff (no cross-piece under it).
// THE WEAK SPOT FIXED ("the raised hand reads as gripping the staff high"): the staff stands 8 px before him (just clear
// of his nose) and the blessing hand rises OPEN, fingers up, palm forward, at head height 4-5 px AHEAD of it: two clear
// columns of air between the staff's line and the hand's at every raised frame, the forearm bare where the bell sleeve
// has slid back, the hand lit by its own light. The staff runs on unbroken behind the arm, so it reads as held only by
// the far fist at the breast.
//
// CLIPS (the hall's names and timing):
//   idle   4 f / 3300 ms (the followers' middle ground: both hands on the staff at the breast; F1 the hat's ribbons
//          sway a pixel; F2 the breath; F3 breath + ribbons + a blink). The hall's old 8 frames scale onto these 4.
//   bless  10 f / 760 ms: 0-6 the rise (folded -> lifted -> rising -> raised; frame 6 IS raised: the hall runs 0..6 by
//          how far the blessing is up, and backward to lower it), 7-9 the crest (an overshoot) settling back to raised.
//   held   8 f / 1900 ms, a loop: raised while the aura works, breathing, the palm pressing forward once.
// LOOKS: the hall's forms (warden.js `key`): base, a, aa, ab, b, ba, bb, palette swaps of the one drawing from
//   today's LIVERY (alb, hat, accent, gem, metal, staff, hair, skin) pulled to the new style's darkness; the light he
//   is lit by takes the form's aura colour.
// MARKS[clip][frame] = { palm, charm, head } (art px from the feet, facing right, +y down) off the drawn skeleton;
// MARKS[clip][frame].glow = [k] (not a point: the same number as LIGHT, carried in the marks so the game data has it;
// src/render/pix/newcrews/priest.js hands it on as the frame record's light.k).
// LIGHT[clip][frame] = the pose's glow 0..1 (today's frame record `light.k`: how strongly the hall lights palm and charm;
// a sheet frame carries no light, so the lead hands this on).
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { BONES as GB } from "../src/render/pix/fig-priest.js";

export const NAME = "The Warden Mage's priest on the game's skeleton";
export const CREW = true;
export const FX = "";

// ---- colours ----
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (c, to, t) => "#" + hex(c).map((v, i) => Math.max(0, Math.min(255, Math.round(v + (hex(to)[i] - v) * t))).toString(16).padStart(2, "0")).join("");
const NAVY = "#141226";
// a material's three tones from one colour, pulled toward the navy (dark / body / light)
const ramp = (c, d = 0.44, b = 0.2, l = 0.04) => [mix(c, NAVY, d), mix(c, NAVY, b), mix(c, NAVY, l)];
// today's liveries (fig-priest.js LIVERY), the source of every look
const LIV = {
  base: { skin: "#e8b990", hair: "#8a5a34", robe: "#e6dfcc", hat: "#f0ead8", trim: "#4a9ab4", gem: "#8ce8f0", metal: "#d8b34a", staff: "#8a6a44", aura: "#7cd4d4" },
  a: { skin: "#e8b990", hair: "#8a5a34", robe: "#d0e2ec", hat: "#eef6fa", trim: "#3a7eb0", gem: "#a8ecf8", metal: "#c4d4e0", staff: "#9aaebc", aura: "#7cd4d4" },
  aa: { skin: "#f0d0bc", hair: "#e4eef4", robe: "#b4d0e4", hat: "#f2faff", trim: "#28588e", gem: "#c8f6ff", metal: "#e0ecf4", staff: "#b4c8d8", aura: "#b8f0f8" },
  ab: { skin: "#e8b990", hair: "#6a4a30", robe: "#a4c4d6", hat: "#e4f0f6", trim: "#2e6c8c", gem: "#9ce4f8", metal: "#c4d4e0", staff: "#8aa0b0", aura: "#8cd8f8" },
  b: { skin: "#e8b990", hair: "#8a5a34", robe: "#ece6cc", hat: "#f4efdc", trim: "#5a9a44", gem: "#9ce88c", metal: "#d8b34a", staff: "#8a6a44", aura: "#8ce08c" },
  ba: { skin: "#e8b990", hair: "#a06a38", robe: "#f2e8c4", hat: "#f8f0d4", trim: "#4e8a3c", gem: "#f0dc7a", metal: "#e0bc50", staff: "#7a5334", aura: "#e8d47a" },
  bb: { skin: "#e8b990", hair: "#a06a38", robe: "#faf4de", hat: "#fff8e4", trim: "#c8962c", gem: "#f8e070", metal: "#e8c458", staff: "#7a5334", aura: "#f0d060" },
};
const lookOf = (L) => {
  const [c, C, Kc] = ramp(L.robe, 0.45, 0.24, 0.12), [o, O, P] = ramp(L.hat, 0.4, 0.2, 0.08);
  const [t, T, U] = ramp(L.trim, 0.5, 0.18, -0.12), [g, G, Y] = ramp(L.metal, 0.45, 0.12, -0.25);
  const [s, S, k] = ramp(L.skin, 0.46, 0.24, 0.1), [e, E] = ramp(L.hair, 0.5, 0.25);
  const [n, N, bw] = ramp(L.staff, 0.55, 0.32, 0.15), [x, X, y] = ramp(L.gem, 0.42, 0.16, -0.5);
  const lit = (base, f) => mix(base, L.aura, f);
  return {
    a: "#050824",
    // the alb (dark / body / light) and the hat (a step lighter)
    c, C, K: Kc, o, O, P,
    // the accent (cape, cuffs, hem band, ribbons), the metal (girdle, clasp, hat band, the charm's ring), its glint
    t, T, U, g, G, Y,
    // skin, the iris (the accent), its glint, the rose mouth; hair
    s, S, k, i: mix(L.trim, NAVY, 0.35), w: "#e8ecf4", r: "#b0605e", e, E,
    // the staff, the gem (dark / body / glint)
    n, N, b: bw, x, X, y,
    // shoes
    j: "#2a2024", J: "#4a3a34",
    // THE LIGHT ON HIM from the raised palm (soft / full per surface, Z the near-white): the form's aura colour
    u: lit(Kc, 0.35), v: lit(mix(Kc, "#ffffff", 0.25), 0.55), f: lit(k, 0.3), F: lit(mix(k, "#ffffff", 0.3), 0.5),
    q: lit(U, 0.4), Q: lit(mix(U, "#ffffff", 0.3), 0.6), Z: mix(L.aura, "#ffffff", 0.7),
  };
};
export const LOOKS = Object.fromEntries(Object.entries(LIV).map(([k, L]) => [k, lookOf(L)]));
export const LEGEND = LOOKS.base;

// ---- his bones: today's (HUMAN x 1.3, the side's narrow shoulders) at K: a soldier's height ----
export const K = 0.85;
export const BONES = R.scaled(GB, K);
const ARM = BONES.upper + BONES.fore;
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- stamps (hand-pixelled) ----
// THE HEAD: the two-peaked hat (the back peak lower, a gold band at its foot, a gem on the front peak; nothing upright
// over the band) and under it a clean-shaven calm face three-quarter to screen right: lash over glint + iris, the nose
// proud, a 1-px rose mouth, brown hair at the back. The anchor (col 6, last row) sits on the neck point N.
const HAT = [
  ".......a.....",
  "......aPa....",
  "......aPOa...",
  ".....aPOOa...",
  ".....aPOOOa..",
  "..aa.aPOOOa..",
  ".aoOaPOOOOa..",
  ".aoOPOOOOOoa.",
  ".aoOOOOOxOoa.",
  ".agGGGGGGGga.",
  ".aaaaaaaaaaa.",
];
const FACE = [
  "..aEkkkkkSa..",
  "..aEkaakaaa..",
  "..aEewiSwia..",
  "..aeskSSSsSa.",
  "..aesSSSSsa..",
  "...aaSSrSsa..",
  "....asssssa..",
];
const FACE_BL = FACE.map((r, j) => (j === 1 ? "..aEkkkkkSa.." : j === 2 ? "..aEeaaSaaa.." : r));
const HEAD = [...HAT, ...FACE], HEAD_BL = [...HAT, ...FACE_BL];
// the charm: a gold ring holding the gem (the gem's glint upper left); it sits on the staff's top
const CHARM = [
  "..aaa..",
  ".aXXxa.",
  "aGXyxGa",
  "aGxxxga",
  ".aGgga.",
  "..aaa..",
];
// the gem flaring while the light is full (round, never a "+")
const CHARM_LIT = [
  "..aaa..",
  ".aZZXa.",
  "aGZZXGa",
  "aGXXxga",
  ".aGgga.",
  "..aaa..",
];
const FIST = [".aa.", "akSa", "aSsa", ".aa."];
// the blessing hand: open, fingers up, the palm forward (lit: its middle the near-white of the light)
const PALM = [".aaa.", ".akSa", ".akSa", "aaSSa", "akSsa", ".aaa."];
const PALM_LIT = [".aaa.", ".aFZa", ".aFZa", "aaFFa", "aFFfa", ".aaa."];
const SHOE = [".aJJa..", "ajjJJJa", ".aaaaa."];
const ALB = { d: "c", b: "C", l: "K" }, TRIM = { d: "t", b: "T", l: "U" }, SKIN = { d: "s", b: "S", l: "k" };

// ---- THE LIGHT ON HIM (the apprentice's, smaller): a pass over the finished frame. Every body pixel within reach of
// the palm whose step toward it leaves the figure takes its soft tone, its full tone where the light is stronger, Z at
// the hottest. The lines stay lines.
const LITS = { c: "uu", C: "uv", K: "vv", o: "uu", O: "uv", P: "vv", s: "ff", S: "fF", k: "FF", t: "qq", T: "qQ", U: "QQ", g: "GY", G: "YY" };
const litBy = (sh, c, I0) => {
  if (I0 <= 0.05) return;
  const rows0 = sh.rows.bind(sh);
  sh.rows = () => {
    const G = rows0().map((r) => [...r]), cx = sh.gx(c[0]), cy = sh.gy(c[1]), r = 6 + 6 * I0;
    const at = (i, j) => (i < 0 || j < 0 || i >= sh.w || j >= sh.h ? "." : G[j][i]);
    const open = (i, j, pi, pj) => at(i, j) === "." || (at(i, j) === "a" && at(i + (i - pi), j + (j - pj)) === ".");
    const out = G.map((row) => row.slice());
    for (let j = 0; j < sh.h; j++) for (let i = 0; i < sh.w; i++) {
      const L = LITS[G[j][i]]; if (!L) continue;
      const dx = cx - i, dy = cy - j, d = Math.hypot(dx, dy); if (d > r || d < 0.5) continue;
      const I = I0 * (1 - d / r) ** 0.6, sx = Math.sign(dx), sy = Math.sign(dy), nb = [];
      if (Math.abs(dx) >= Math.abs(dy) * 0.4) nb.push([i + sx, j]); if (Math.abs(dy) >= Math.abs(dx) * 0.4) nb.push([i, j + sy]);
      if (I > 0.06 && nb.some(([a, b]) => open(a, b, i, j))) out[j][i] = I > 0.75 && "SkKP".includes(G[j][i]) ? "Z" : I > 0.3 ? L[1] : L[0];
    }
    return out.map((row) => row.join(""));
  };
};

// ---- a belled sleeve: the upper arm a tube out from under the cape, the forearm's sleeve widening to the accent
// cuff (tubes, so it stays clean at any angle); raised, the sleeve slides back toward the elbow (`bare` of the forearm
// shows, skin). `sep`: an arm crossing in FRONT of the alb keeps its own line, so it reads off the body.
const sleeve = (sh, s, e, hd, z, o = {}) => {
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, u = [(hd[0] - e[0]) / L, (hd[1] - e[1]) / L];
  const back = Math.min(L - 1, 1.2 + (o.bare || 0) * L), m = [hd[0] - u[0] * back, hd[1] - u[1] * back], c0 = [m[0] - u[0] * 1.4, m[1] - u[1] * 1.4];
  if ((o.bare || 0) > 0.05) sh.tube([m, hd], [1.3, 1.3], SKIN, z - 0.01, { lit: () => true });
  sh.tube([s, e, c0], [2, 2.1, 2.6], ALB, z, { body: o.sep ? "sleeveN" : "alb", weld: o.sep ? 0 : 6 });
  sh.tube([c0, m], [2.6, 2.6], TRIM, z + 0.02, { lit: () => true });
};

// ---- the side view (facing right) ----
const W = 40, H = 56, OX = 17;
const SX = 8.2;            // the staff's column: just clear of his nose, the blessing hand rises 4-5 px ahead of it
const STAFF = 44;        // foot to the charm's seat
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, anN, anF } = sk;
  const g = p.glow || 0;
  // what trails: the ribbons after the head, the near cuff after the hand
  const vx = cl((N[0] - lag1.N[0]) * 1.6 + (N[1] - lag1.N[1]) * -0.4, -1.5, 1.5);
  const sway = cl(-(hdN[0] - lag1.hdN[0]) * 0.8, -1.6, 1.6), swing = cl((hdN[1] - lag1.hdN[1]) * 0.7 + (lag1.hdN[1] - lag2.hdN[1]) * 0.3, -2, 2);

  // the far arm, behind the alb: its sleeve reaches out before him to the staff
  sleeve(sh, sF, eF, hdF, 1, { droop: 0.8 });

  // the shoes, a toe of each under the hem
  for (const [an, z] of [[anF, 2], [anN, 2.2]]) sh.stamp(SHOE, an[0], an[1] + BONES.ankle, z, { ax: 2, ay: 2 });

  // the alb: shoulders, a nipped waist, a hem that flares; the accent band at its foot
  const hemY = -2.2, hemF = P[0] + 8.6, hemB = P[0] - 9, wy = P[1] - 2;
  const alb = sh.poly([[C[0] - 5, C[1] - 0.5], [C[0] + 5, C[1] - 0.5], [C[0] + 5.6, C[1] + 3], [P[0] + 4.4, wy], [P[0] + 5.6, P[1] + 7],
    [hemF, hemY], [hemB, hemY + 0.2], [P[0] - 6.6, P[1] + 7], [P[0] - 4.8, wy], [C[0] - 6, C[1] + 3]], ALB, 3, { body: "alb" });
  // the hem band: the alb's two bottom rows, accent (lit left of the middle); the girdle: two rows of metal at the waist
  const low = new Map(), gy = Math.round(sh.gy(wy));
  for (const k of alb.cells.keys()) { const i = k % sh.w, j = (k - i) / sh.w; if (!low.has(i) || j > low.get(i)) low.set(i, j); }
  const mid = Math.round(sh.gx(P[0] - 1));
  for (const [i, j] of low) for (const dj of [1, 2]) { const kk = (j - dj) * sh.w + i, ch = alb.cells.get(kk); if (ch && ch !== "a") alb.cells.set(kk, dj === 2 ? "t" : i < mid ? "U" : "T"); }
  for (const [kk, ch] of alb.cells) {
    const i = kk % sh.w, j = (kk - i) / sh.w; if (ch === "a") continue;
    if (j === gy) alb.cells.set(kk, i < mid + 2 ? "G" : "g"); else if (j === gy + 1) alb.cells.set(kk, "g");
    else if (i > Math.round(sh.gx(P[0] + 2.5)) && ch === "C") alb.cells.set(kk, "c");
  }
  // two folds fanning from the girdle
  sh.line([P[0] - 2.2, wy + 3], [hemB + 4, hemY - 3.2], "K", 3.05);
  sh.line([P[0] + 1, wy + 3], [P[0] + 2.6, hemY - 3.2], "c", 3.05);

  // the staff in the far fist, planted before him (lifted with him as he rises)
  const tl = p.tilt ?? 0.01, d = [Math.sin(tl), -Math.cos(tl)];
  const below = (-(p.lift || 0) - hdF[1]) / Math.cos(tl), foot = [hdF[0] - d[0] * below, hdF[1] - d[1] * below];
  const top = [foot[0] + d[0] * STAFF, foot[1] + d[1] * STAFF], charm = [top[0] + d[0] * 2, top[1] + d[1] * 2];
  sh.rod(foot, top, "N", 5);
  sh.stamp(g > 0.85 ? CHARM_LIT : CHARM, top[0], top[1], 5.1, { ax: 3, ay: 4 });
  sh.stamp(FIST, hdF[0], hdF[1], 5.3, { ax: 1, ay: 1 });

  // the hat's ribbons, fallen behind the neck (they sway after the head)
  const rb = Math.round(cl(-vx + (p.rib || 0), -1, 1));
  sh.poly([[N[0] - 5.6, N[1] - 7.4], [N[0] - 3.6, N[1] - 7.4], [N[0] - 4 + rb, N[1] + 4.6], [N[0] - 6.2 + rb, N[1] + 4.6]], TRIM, 6.5, {});
  // the head (on N, the neck under the chin joins the cape)
  sh.stamp(p.blink ? HEAD_BL : HEAD, N[0], N[1], 6, { ax: 6, ay: HEAD.length - 1 });

  // the near arm in front: out from under the cape, on the staff or raised in blessing
  // (the near sleeve hangs off the shoulder a little under the rig's point, so a raised arm passes under the chin, never across it)
  const sN2 = [sN[0], sN[1] + 1.6], eN2 = R.ik(sN2[0], sN2[1], hdN[0], hdN[1], BONES.upper, BONES.fore, 1).mid;
  sleeve(sh, sN2, eN2, hdN, 6.4, { sep: true, bare: p.bare || 0, droop: (p.droop ?? 1.2) + Math.max(0, -swing) * 0.5, sway });
  // the shoulder cape (the accent) over both shoulders and the near arm's root, closed by a gold clasp under the chin
  const br = p.breath || 0;
  sh.poly([[C[0] - 3.6, C[1] - 1.6 - br], [C[0] + 3, C[1] - 1.6 - br], [C[0] + 5.8, C[1] + 0.2 - br], [C[0] + 6.6, C[1] + 3.4], [C[0] + 4.4, C[1] + 5.2],
    [C[0] - 0.5, C[1] + 5.8], [C[0] - 5, C[1] + 5.6], [C[0] - 7.2, C[1] + 4.2], [C[0] - 6.8, C[1] + 0.4 - br]], TRIM, 6.3, { body: "cape", weld: true });
  // the cape over the near shoulder: the arm comes out from under it whether it hangs or is raised (one garment, no line)
  sh.poly([[sN2[0] - 3, sN2[1] - 2.6], [sN2[0] + 2.6, sN2[1] - 2.6], [sN2[0] + 3.4, sN2[1] + 0.4], [sN2[0] + 1.6, sN2[1] + 2.6], [sN2[0] - 2.6, sN2[1] + 2.4]], TRIM, 6.46, { body: "cape", weld: true });
  sh.stamp([".aa.", "aGga", ".aa."], C[0] + 3.4, C[1] - 0.2 - br, 6.48, { ax: 1, ay: 1 });
  // the hand: a fist on the staff, or the open palm raised
  const open = (p.open || 0) > 0.5;
  if (open) sh.stamp(g > 0.6 ? PALM_LIT : PALM, hdN[0], hdN[1], 6.6, { ax: 2, ay: 4 });
  else sh.stamp(FIST, hdN[0], hdN[1], 6.6, { ax: 1, ay: 1 });
  const palm = open ? [hdN[0] + 0.5, hdN[1] - 1.5] : [hdN[0], hdN[1]];
  litBy(sh, palm, open ? Math.min(1, g) * 0.9 : 0);
  return { ...sk, sN: sN2, eN: eN2, palm, charm, head: [N[0], N[1] - 3] };
};

// ---- the poses (hands as POINTS, art px from the feet: N the near hand, F the far fist on the staff) ----
const armAt = (pose, far, [tx, ty]) => { const s = R.solve(pose, BONES), sh = far ? s.sF : s.sN, dx = tx - sh[0], dy = ty - sh[1]; return [Math.atan2(dx, dy), Math.min(1, Math.hypot(dx, dy) / ARM), 0]; };
const hands = (pose, h) => { const q = KIT.standTall(pose, 174, BONES); return { ...q, aF: armAt(q, true, h.F), aN: armAt(q, false, h.N) }; };
const BASE = { ...R.REST, hx: -0.8, tilt: 0.01, lift: 0, droop: 1.6, bare: 0, open: 0, glow: 0, blink: 0, breath: 0, rib: 0, fN: [-1.8, 0], fF: [1.8, 0] };
const FOLD = hands(BASE, { N: [SX, -22.6], F: [SX, -27] });
const LIFT = hands({ ...BASE, rise: 0.3, twist: 0.4, lift: 0.3, droop: 2.4, glow: 0.2 }, { N: [10.6, -26.6], F: [SX, -27.4] });
const RISE = hands({ ...BASE, rise: 0.5, twist: 0.9, hx: -1, lift: 0.6, droop: 2.4, bare: 0.2, open: 1, glow: 0.6 }, { N: [12, -31], F: [SX, -27.8] });
const RAISED = hands({ ...BASE, rise: 0.7, twist: 1.3, hx: -1.1, hy: -0.3, lift: 1, droop: 1.6, bare: 0.42, open: 1, glow: 1 }, { N: [13, -35.4], F: [SX, -28.2] });
const CREST = hands({ ...BASE, rise: 1.1, twist: 1.4, hx: -1.2, hy: -0.5, lift: 1.5, droop: 0.8, bare: 0.48, open: 1, glow: 1.15 }, { N: [13, -36.6], F: [SX, -28.6] });

// idle: F0 still, F1 the ribbons sway a pixel, F2 the breath (cape, head and hands up 1), F3 breath + ribbons + blink
const IDLE_KEYS = [{ b: 0, rib: 0, blink: 0 }, { b: 0, rib: -1, blink: 0 }, { b: 1, rib: 0, blink: 0 }, { b: 1, rib: -1, blink: 1 }];
const idlePose = (ph) => {
  const k = IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))];
  return { ...hands({ ...BASE, rise: k.b }, { N: [SX, -22.6 - k.b * 0.5], F: [SX, -27 - k.b * 0.5] }), rib: k.rib, blink: k.blink };
};
export const SIDE = {
  idle: { n: 4, ms: 3300, loop: true, lag: 0.1, pose: idlePose },
  // (frame 6 is RAISED exactly: the hall runs 0..6 by how far the blessing is up, then 7-9 once at the top)
  bless: { n: 10, ms: 760, loop: false, lag: 0.09, pose: (ph) => R.sampleKeys([
    { t: 0, p: FOLD }, { t: 2 / 9, e: "in", p: LIFT }, { t: 4 / 9, e: "lin", p: RISE }, { t: 6 / 9, e: "out", p: RAISED },
    { t: 7 / 9, e: "out", p: CREST }, { t: 1, e: "io", p: RAISED }], ph) },
  // raised while the aura works: the breath, and once a loop the palm pressed forward
  held: { n: 8, ms: 1900, loop: true, lag: 0.1, pose: (ph) => {
    const b = 0.5 + 0.5 * Math.sin(ph * TAU), q = Math.max(0, Math.sin(ph * TAU - 0.9)) ** 2;
    return hands({ ...RAISED, rise: 0.7 + 0.5 * b, twist: 1.3 + 0.1 * q, droop: 1.6 + 0.5 * q, glow: 1 + 0.1 * q }, { N: [13 + 0.4 * q, -35.4 - 0.5 * b - 0.3 * q], F: [SX, -28.2 - 0.4 * b] });
  } },
};

const out = {}; export const PROBLEMS = [], MARKS = {}, LIGHT = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, clip] of Object.entries(SIDE)) {
  const marks = [], light = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => {
    const sk = drawSide(sh, F, { name });
    const k = Math.round(Math.min(1, sk.p.glow || 0) * 100) / 100;
    marks.push({ palm: r2(sk.palm), charm: r2(sk.charm), head: r2(sk.head), glow: [k] }); light.push(k);
    return sk;
  } });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks; LIGHT[name] = light;
}
export const CLIPS = out;
