// The tower crews (art/briefs/crews-artist.md): THE KING'S BAND'S DRUMMER (game figure src/render/pix/fig-drummer.js,
// drawn by src/render/halls/band.js through pix/crews.js) remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER
// size (body ~41 rows, the hat above) and animated on the game's skeleton. Built like the pilot bowman
// (concept/hero-rig-bowman.js: stamps on the trunk, tubes for limbs, the kit) on a soldier's bones.
//
// THE DESIGN (today's bandsman, remastered): a short royal-blue coatee, high gold collar, a column of gold buttons, a white
// cross-belt from the back shoulder to the front hip (the side drum hangs off it), a white waist belt with a gold buckle,
// coat tails behind; bandsman's WINGS on the near shoulder (a coat-coloured shoulder wing, its fringe gold in the finals'
// dress); gold cuffs; grey-cream trousers, black gaiters and shoes. Bare face (lash over a glint + a brown eye, a rose mouth).
// FOUR GEARS (today's four roles: the instrument, the hat and how he plays change, so each is its own clips):
//   drum    (`play` / `idle`)             a side drum at the front hip off the cross-belt, red hoops, a pale skin; two
//                                         sticks, hands alternating; a SHAKO with a gold band, a visor and a short plume
//   bass    (`playBass` / `idleBass`)     a bass drum on his belly, its face to the foe; ONE felt beater in the near hand
//                                         (a big swing over on beat 1, a small one on beat 2), the far hand on the top hoop;
//                                         a tall fur BUSBY with a plume
//   kettle  (`playKettle` / `idleKettle`) only the player (the hall draws the kettledrums at his feet + [10, -23] and
//                                         [17, -23]): two felt mallets, alternating; a TRICORN with a feather
//   major   (`playMajor` / `idleMajor`)   the drum major: a tall BEARSKIN with a plume and a gilt plate, a long mace with a
//                                         gilt head in the near fist (it is thrust forward on each beat, big on 1, small on
//                                         2, raised upright between), the far hand on the hip (akimbo)
// THE CLOCK (the whole band plays on one 1200 ms bar, BEAT_MS 600): play 12 f / 1200 ms, loops: STRUCK on frame 0 (beat 1,
// the NEAR stick / the beater's big blow / the mace's big thrust) and frame 6 (beat 2, the FAR stick / the small blow /
// thrust). Each stick: up and held after its blow, coming down fast on the last frames before it. The chest dips a pixel
// on each beat (the hips stay: standing knees straight). idle 4 f / 3200 ms: instrument at rest, a breath above the belt,
// a blink on frame 3.
// LOOKS (palette swaps of the one drawing, by the hall's livery): base the crown's royal blue; b the heralds' crimson
// (the band file supports it; no drum form uses it today); gold the finals' richer dress (the wing's fringe, gold frogging
// across the chest, a gold sash for the white waist belt, gilt hat band and a whiter plume: all letters that are coat /
// belt in the other looks, so nothing changes shape).
// MARKS[clip][frame] = { l, r, tip }: art px from the feet (+x ahead, +y down), read off the drawn skeleton of that frame:
//   l   the NEAR stick's head (drum, kettle) / the beater's head (bass) / the mace's head (major)   (lands on frame 0)
//   r   the FAR stick's head (drum, kettle) / the far hand (bass, major)                           (lands on frame 6)
//   tip = l (today's bass and major call it `tip`)
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The King's Band's drummer on the game's skeleton";
export const CREW = true;
// LEGEND = the base look (royal blue)
export const LEGEND = {
  a: "#050824",
  // the coat (dark / body / light); o the chest's frogging, v the wing's fringe (coat in base, gold in the finals' dress)
  c: "#233862", C: "#34548c", K: "#5274ae", o: "#34548c", v: "#233862",
  // gold braid, buttons, cuffs (dark / body)
  g: "#9c7426", G: "#d8ac40",
  // the white belts: cross-belt e / E, waist belt (a gold sash in the finals) d / D
  e: "#8c8676", E: "#c8c0aa", d: "#8c8676", D: "#c8c0aa",
  // trousers, gaiters and shoes
  p: "#6a6662", P: "#9c978c", t: "#bdb7a8", j: "#1e1a1e", J: "#38303a", l: "#54485a",
  // skin, eye, mouth, hair
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", i: "#4a3428", m: "#a85a56", h: "#3a2a22", H: "#5e4232",
  // the hat: fur (busby, bearskin) f F u; the plume y Y z; the hat band (gold, brighter in the finals) n N
  f: "#1c1a22", F: "#322f3c", u: "#4c4858", y: "#8a8474", Y: "#b4ad9a", z: "#d0c9b4", n: "#9c7426", N: "#d8ac40",
  // the drums: hoops r R q, the skin w W, the shell (the coat's blue, a gold band) x X
  r: "#5a1622", R: "#8e2632", q: "#b8404a", w: "#a49c86", W: "#d2cab2", x: "#233862", X: "#34548c",
  // the sticks and mallets (wood), the mallet's felt (the skin's tones), the mace's shaft and gilt head (+ a glint)
  b: "#c4a478", B: "#7a5a3e", V: "#4a3022", Z: "#f2e2b0",
};
const look = (o) => ({ ...LEGEND, ...o });
export const LOOKS = {
  base: look({}),
  // the heralds' crimson coat; the drum's hoops go blue so they stay apart from the coat
  b: look({ c: "#4a1220", C: "#6e1a28", K: "#a82c3a", o: "#6e1a28", v: "#4a1220", x: "#4a1220", X: "#6e1a28",
    r: "#1c2a48", R: "#2c4470", q: "#46659a", n: "#d8ac40", N: "#e8c868" }),
  // the finals' richer dress: gold frogging, a gold-fringed wing, a gold sash, a bright band, a whiter plume
  gold: look({ o: "#d8ac40", v: "#d8ac40", d: "#9c7426", D: "#d8ac40", n: "#d8ac40", N: "#ecd27a", y: "#a8a294", Y: "#ccc6b4", z: "#e2dccb" }),
};
export const FX = "";
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: a soldier's build (body ~41 rows), the shoulders a little nearer the chest's middle than the bowman's
// (both hands work before his belly) ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 5.8, fore: 5.4, shN: -4.2, shF: 3.8, hipN: -2.6, hipF: 2.6 };
const L_ARM = BONES.upper + BONES.fore;
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });
const standTall = (p) => KIT.standTall(spread(p), 173, BONES);
const toArm = (sh, t, flip = 0) => { const dx = t[0] - sh[0], dy = t[1] - sh[1]; let a = Math.atan2(dx, dy); if (a < 0) a += TAU; return [a, Math.min(0.995, Math.hypot(dx, dy) / L_ARM), flip]; };

// ---- stamps (hand-pixelled) ----
// the head, three-quarter to screen-right: brown hair at the back, an ear, the face (a navy lash over a cream glint and a
// brown eye, the far eye a dot, a 2-px rose mouth). Anchor col 6, the last row (the neck) on the neck point N.
// Rows 0-3 sit under every hat.
const HEAD = [
  "...aaaaa.....",
  "..aHHHHHa....",
  ".aHHHHHHHa...",
  "ahHHHHHHHHa..",
  "ahHHhssssssa.",
  "ahHsSaaSSaSa.",
  "ahhsSWiSSiSka",
  ".ahsSSSSmmSa.",
  "..asssSSSSa..",
  "...aSSsSa....",
];
const HEAD_BLINK = HEAD.map((r, j) => (j === 6 ? "ahhsSssSSsSka" : r));
const HEAD_AX = 6, HEAD_AY = 9;
// THE HATS, each stamped on the same anchor as the head (its own ay: the row that lies on the head's row 3)
// drum: a shako (a straight cap in the coat's blue, a gold band, a black visor forward, a short white plume at the front)
const SHAKO = [
  ".....aaa.....",
  "....azzYa....",
  "....aYYya....",
  "..aaaaYyaa...",
  ".aKKCCCCCca..",
  ".aKCCCCCCca..",
  ".aCCCCCCCca..",
  ".aNNNNNNNna..",
  "aaaaaaaaaaaaa",
  "..........aa.",
];
// bass: a tall fur busby with a gold band, a white plume up its front
const BUSBY = [
  ".......aa....",
  "......azYa...",
  ".....aaYya...",
  "..aaaaFYya...",
  ".aFuFFFaaa...",
  "aFuFFFFFFfa..",
  "aFFFFFFFFfa..",
  "aFFFFFFFFfa..",
  "aFFFFFFFFfa..",
  "aNNNNNNNNna..",
  "aaaaaaaaaaa..",
];
// kettle: a black tricorn, its front point over the brow, gold edging, a white feather at the back
const TRICORN = [
  ".aa..........",
  "azYa.........",
  "aYya.........",
  "aYya..aaaa...",
  ".ayaaaFFuFa..",
  ".aNaFFFFFFFa.",
  ".aFNFFFFFFFNa",
  "..aNNNNNNNNNa",
  "...aaaaaaaaa.",
];
// major: the tall bearskin, a gilt plate on its front, the plume rising at its side
const BEARSKIN = [
  "..aa.........",
  ".azYa........",
  ".aYYa........",
  ".aYya........",
  "..aYaaaa.....",
  "..aFuuFFaa...",
  ".aFuFFFFFFa..",
  "aFuFFFFFFFfa.",
  "aFFFFFFFFFfa.",
  "aFFFFFFNNFfa.",
  "aFFFFFFNZFfa.",
  "aFFFFFFFFFfa.",
  "aFFFFFFFFFfa.",
  "aNNNNNNNNNna.",
  "aaaaaaaaaaaa.",
];
const HATS = { drum: [SHAKO, 8], bass: [BUSBY, 10], kettle: [TRICORN, 7], major: [BEARSKIN, 14] };
// the coat's top half (no arms): the high gold collar, the cross-belt from the back shoulder down to the front, the buttons
// at the front edge (frogging `o` across the chest in the finals). Rides the chest C (col 6, row 2).
const CHEST = [
  "...aaGGGa....",
  "..aKgGGGa....",
  ".aKKEECCCGa..",
  "aKKCCEECooa..",
  "aKCCCCEEGCa..",
  "aCCCCCCEEoa..",
  "aCCCCCCCEGa..",
  ".aCCCCCCCEa..",
  ".acCCCCCCca..",
  ".acCCCCCCca..",
];
// the coat's lower half on the hips (P = row 5, col 6): coat, the waist belt and buckle, the tails behind, cut away in front
const HIPS = [
  ".aCCCCCCca.",
  ".acCCCCCca.",
  ".aaaaaaaaa.",
  ".adDDgGDda.",
  ".aaaaaaaaa.",
];
// the tails (rows 5-9 of the hips), a beat behind him
const TAILS = [
  "aCCCCCa",
  "aCCCca.",
  "aCCca..",
  "acCca..",
  "aacca..",
];
const COAT = { body: "coat", fill: "cCKo" };
// the near shoulder's wing: the coat's blue, its fringe gold in the finals' dress. Anchor col 2, row 1 on the near shoulder.
const WING = [
  ".aaaa.",
  "aKCCca",
  "avvvva",
  ".aaaa.",
];
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
const LEG_R = [2.4, 2.1, 1.9], GAIT_R = [2.15, 2.05];

// ---- the instruments ----
// the side drum: tipped toward him at the front hip; skin W/w, red hoops, a blue shell with a gold band. Anchor (col 6, row 3)
const SIDE_DRUM = [
  "..aaaaaaaa..",
  ".aWWWWWWWwa.",
  "aqWWWWWWWwwa",
  "aRqqqqqqqRRa",
  "aXgXXgXXgXxa",
  "axXgXXgXXgxa",
  "arRRRRRRRrra",
  ".aaaaaaaaaa.",
];
// the bass drum on his belly, its face to the foe: the shell seen side-on, the near and far hoops, the face's rim at the
// right. Anchor (col 2, row 11) at the hips' front.
const BASS_DRUM = [
  "..aaaaaaaaaaa",
  ".aRqqqqqqqRqa",
  ".arRRRRRRRRWa",
  ".aXXXXXXXXXWa",
  ".agXXXgXXXgWa",
  ".aXgXgXgXgXWa",
  ".aXXgXXXgXXWa",
  ".axXXXXXXXxWa",
  ".axXXXXXXXxWa",
  ".axXXXXXXXxWa",
  ".arRRRRRRRrWa",
  ".aRrrrrrrrRwa",
  "..aaaaaaaaaaa",
];
// the felt heads of the beater and the kettle mallets (rounded blocks, never a "+"). Anchor in the middle.
const FELT_BIG = [".aaa.", "aWWwa", "aWwwa", "awwwa", ".aaa."];
const FELT = [".aa.", "aWwa", "awwa", ".aa."];
// the mace's gilt head (a ball with a crown of studs). Anchor col 2, row 4 on the shaft's top.
const MACE_HEAD = [
  ".aaa.",
  "aGZGa",
  "aGGga",
  "agGga",
  ".aga.",
];

// ---- the poses ----
// u: how far a stick is up, by frame (0 = on the skin). Struck on frame 0, up and held, down fast on 10-11.
const UP = [0, 0.5, 0.82, 0.97, 1, 1, 0.98, 0.92, 0.8, 0.58, 0.28, 0.08];
const upAt = (ph) => { const x = (((ph % 1) + 1) % 1) * 12, i = Math.floor(x), f = x - i; return R.lerp(UP[i], UP[(i + 1) % 12], f); };
const beatDip = (ph) => { const q = (((ph % 0.5) + 0.5) % 0.5) / 0.5; return Math.max(0, 1 - q * 4) + Math.max(0, (q - 0.9) * 10) * 0.5; };
const FEET = { fN: [-1.6, 0], fF: [1.8, 0] };
const IDLE_B = (ph) => { const k = Math.min(3, Math.floor(ph * 4 + 1e-6)); return { breath: k >= 2 ? 1 : 0, blink: k === 3 ? 1 : 0, sway: k === 1 || k === 3 ? 1 : 0 }; };

// a pose from its intent: the body, where each hand goes (rig coords from the feet) and what it holds
const intent = (k) => {
  const body = { lean: k.lean || 0, twist: k.twist || 0, rise: k.rise || 0, ...FEET };
  const s = R.solve(standTall(body), BONES);
  return { ...standTall(body), aN: toArm(s.sN, k.N, k.flN || 0), aF: toArm(s.sF, k.F, k.flF || 0),
    stN: k.stN ?? 0, stF: k.stF ?? 0, mace: k.mace ?? 0, breath: k.breath || 0, blink: k.blink || 0, sway: k.sway || 0, dip: k.dip || 0 };
};
const POSES = {
  drum: {
    play: (ph) => {
      const un = upAt(ph), uf = upAt(ph + 0.5), d = beatDip(ph);
      return intent({ twist: 0.35, rise: -0.6 * d, dip: d,
        N: [R.lerp(4.8, 5.6, un), R.lerp(-22.6, -26.2, un)], F: [R.lerp(3.2, 3.9, uf), R.lerp(-22.8, -25.8, uf)],
        stN: R.lerp(0.26, -0.75, un), stF: R.lerp(0.26, -0.58, uf) });
    },
    // at ease: both sticks laid on the skin, the hands resting on the rim
    idle: (ph) => intent({ twist: 0.3, ...IDLE_B(ph), N: [4.6, -22.4], F: [3.2, -22.8], stN: 0.3, stF: 0.18 }),
  },
  bass: {
    play: (ph) => {
      // one beater: a big swing over on beat 1 (frames 0-5), a small one on beat 2 (6-11), on the face on 0 and 6
      const q = (((ph % 0.5) + 0.5) % 0.5) / 0.5, big = (((ph % 1) + 1) % 1) < 0.5 ? 1 : 0.45;
      const u = Math.sin(Math.PI * Math.min(1, q * 1.08)) ** 0.8 * big, d = beatDip(ph);
      return intent({ lean: 0.06, twist: 0.4 + 0.2 * u, rise: -0.6 * d + 0.3 * u, dip: d,
        N: [R.lerp(6.6, 8.4, u), R.lerp(-23.4, -28.2, u)], F: [8.4, -27.2],
        stN: R.lerp(0.35, -1.45, u) });
    },
    // at ease: the near hand rests on the drum's top hoop, the beater hanging down its face; the far hand on the hoop
    idle: (ph) => intent({ lean: 0.04, twist: 0.4, ...IDLE_B(ph), N: [6.8, -25.2], F: [8.4, -27.2], stN: 1.2 }),
  },
  kettle: {
    play: (ph) => {
      const un = upAt(ph), uf = upAt(ph + 0.5), d = beatDip(ph);
      return intent({ lean: 0.08, twist: 0.45, rise: -0.6 * d, dip: d,
        N: [R.lerp(8.6, 8.8, un), R.lerp(-25.4, -28, un)], F: [R.lerp(3.8, 4.9, uf), R.lerp(-25.8, -27.6, uf)],
        stN: R.lerp(0.3, -0.8, un), stF: R.lerp(0.36, -0.4, uf) });
    },
    // the mallets lowered, heads down before him
    idle: (ph) => intent({ lean: 0.04, twist: 0.35, ...IDLE_B(ph), N: [6.6, -21.4], F: [3.4, -21.8], stN: 1.05, stF: 1.1 }),
  },
  major: {
    play: (ph) => {
      const q = (((ph % 0.5) + 0.5) % 0.5) / 0.5, big = (((ph % 1) + 1) % 1) < 0.5 ? 1 : 0.5;
      const u = Math.sin(Math.PI * Math.min(1, q * 1.08)) ** 0.8 * big, d = beatDip(ph);
      return intent({ twist: 0.3, rise: -0.5 * d + 0.4 * u, dip: d, N: [R.lerp(6.6, 7.4, u), R.lerp(-24.6, -29.6, u)], F: [-1.2, -17.8], flF: 1,
        mace: R.lerp(0.8, 0.26, u) });
    },
    // the mace upright before him, the far hand on the hip
    idle: (ph) => intent({ twist: 0.3, ...IDLE_B(ph), N: [7, -23.6], F: [-1.2, -17.8], flF: 1, mace: 0.1 }),
  },
};

// ---- the drawing ----
const W = 64, H = 72, OX = 24.5;
const dirOf = (a) => [Math.cos(a), Math.sin(a)];
// a coat sleeve: welded into the coat only at its root (an arm across the chest keeps its navy rim), a gold cuff, the fist
const arm = (sh, s, e, hd, z, weld = 2.5) => {
  const m = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  sh.tube([s, e], [2.5, 2.25], "cCK", z, { ...COAT, weld });
  sh.tube([e, m(0.62)], [2.25, 2.1], "cCK", z + 0.01);
  sh.tube([m(0.62), m(0.92)], [2.15, 2.1], "gGG", z + 0.02, { lit: () => true });
  sh.tube([hd, [hd[0] + 0.01, hd[1]]], 1.7, "sSk", z + 0.04);
};
// a stick from the fist at angle a (screen radians: 0 ahead, + down), `len` long; returns its head
const stick = (sh, hd, a, len, z, head = 0) => {
  const [ux, uy] = dirOf(a), t = [hd[0] + ux * len, hd[1] + uy * len], tail = [hd[0] - ux * 1.5, hd[1] - uy * 1.5];
  sh.tube([tail, t], 1, { d: "b", b: "b", l: "b" }, z, { lit: () => true });
  if (head) sh.stamp(head > 1.6 ? FELT_BIG : FELT, t[0], t[1], z + 0.01, head > 1.6 ? { ax: 2, ay: 2 } : { ax: 1, ay: 1 });
  return t;
};
export const drawSide = (sh, F, gear) => {
  const { lag1 } = F, sk = F.sk, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const br = p.breath || 0, Cb = [C[0], C[1] - br], Nb = [N[0], N[1] - br];
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5);
  const marks = {};
  // the far arm, behind the coat (its forearm and fist come out before the chest)
  const zF = gear === "major" ? 1 : 2;
  arm(sh, [sF[0], sF[1] - br], eF, hdF, zF, 0);
  // legs: trousers, black gaiters to below the knee, the shoe
  const leg = (h, k, an, z) => {
    sh.tube([h, k, an], LEG_R, "pPt", z);
    const g0 = [k[0] * 0.7 + an[0] * 0.3, k[1] * 0.7 + an[1] * 0.3];
    sh.tube([g0, an], GAIT_R, "jJl", z + 0.1, { lit: (u) => u < 0.4 });
    sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  };
  leg(hF, kF, anF, 3); leg(hN, kN, anN, 4);
  // the trunk: the tails a beat behind, the belt on the hips, the chest (and its breath) on C
  const tail = Math.round(cl(-vx * 0.8 + (p.sway ? -0.6 : 0), -1, 0));
  sh.stamp(TAILS, P[0] + tail, P[1] + 1, 4.9, { ax: 6, ay: 0, ...COAT });
  sh.stamp(HIPS, P[0], P[1], 5, { ax: 5, ay: 4, ...COAT });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...COAT });
  // a strip of coat from the chest down to the belt (the waist), welded, so a breath or a beat's dip never opens a gap
  sh.tube([[Cb[0] + 0.2, Cb[1] + 6], [P[0] + 0.2, P[1] - 2.6]], 3.6, "cCC", 5.05, { ...COAT, weld: true, lit: () => false });
  // the head (and its hat) on the neck
  sh.stamp(p.blink ? HEAD_BLINK : HEAD, Nb[0], Nb[1], 6, { ax: HEAD_AX, ay: HEAD_AY });
  const [HAT, hy] = HATS[gear];
  sh.stamp(HAT, Nb[0], Nb[1], 6.1, { ax: 6, ay: hy + (HEAD_AY - 3) });
  // the instrument and the far hand's tool
  if (gear === "drum") {
    sh.stamp(SIDE_DRUM, P[0] + 7.4, P[1] - 4.4, 5.5, { ax: 6, ay: 3 });
    marks.r = stick(sh, hdF, p.stF, 6.2, 5.6);
    sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.7, "sSk", 5.65);
  } else if (gear === "kettle") {
    marks.r = stick(sh, hdF, p.stF, 7, 5.6, 1.3);
    sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.7, "sSk", 5.65);
  } else if (gear === "bass") {
    sh.stamp(BASS_DRUM, P[0] + 2.8, P[1] + 0.4, 6.2, { ax: 2, ay: 11 });
    sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.7, "sSk", 6.25);
    marks.r = [hdF[0], hdF[1]];
  } else {
    marks.r = [hdF[0], hdF[1]];
  }
  // the near shoulder's wing, and the near arm over everything
  const zN = 6.4;
  if (gear === "major") {
    // the mace: the shaft through the fist (a ferrule below, the gilt head above), behind the fist
    const a = p.mace, d = [Math.sin(a), -Math.cos(a)], top = [hdN[0] + d[0] * 17, hdN[1] + d[1] * 17], bot = [hdN[0] - d[0] * 5, hdN[1] - d[1] * 5];
    sh.tube([bot, top], 1, "VBV", zN - 0.05, { lit: () => true });
    sh.tube([bot, [bot[0] + 0.01, bot[1]]], 1.2, "gGG", zN - 0.04);
    sh.stamp(MACE_HEAD, top[0], top[1], zN - 0.03, { ax: 2, ay: 4 });
    marks.l = [top[0] + d[0] * 2, top[1] + d[1] * 2];
  }
  arm(sh, [sN[0], sN[1] - br], eN, hdN, zN);
  sh.stamp(WING, sN[0] + 0.4, sN[1] - br - 0.6, zN + 0.1, { ax: 2, ay: 1 });
  if (gear === "drum") marks.l = stick(sh, hdN, p.stN, 6.2, zN + 0.05);
  else if (gear === "kettle") marks.l = stick(sh, hdN, p.stN, 8.4, zN + 0.05, 1.3);
  else if (gear === "bass") marks.l = stick(sh, hdN, p.stN, 6.4, zN - 0.06, 2.1);
  if (gear !== "major") sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 1.7, "sSk", zN + 0.06);
  else sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 1.8, "sSk", zN + 0.06);
  marks.tip = marks.l;
  return { ...sk, marks };
};

// ---- clips: the old figure's names and timing, a gear's own clips under <clip><Gear> ----
const GEARS = { drum: "", bass: "Bass", kettle: "Kettle", major: "Major" };
const SIDE = {};
for (const [g, sfx] of Object.entries(GEARS)) {
  SIDE[`play${sfx}`] = { gear: g, clip: { n: 12, ms: 1200, loop: true, lag: 0.05, pose: POSES[g].play } };
  SIDE[`idle${sfx}`] = { gear: g, clip: { n: 4, ms: 3200, loop: true, lag: 0.1, pose: POSES[g].idle } };
}
const out = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, { gear, clip }] of Object.entries(SIDE)) {
  const marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => { const sk = drawSide(sh, F, gear); marks.push(Object.fromEntries(Object.entries(sk.marks).map(([k, v]) => [k, r2(v)]))); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks;
}
export const CLIPS = out;
