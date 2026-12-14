// Mace A: a FLANGED mace in today's gold and white (round 2). The head, a little longer than wide, has its outline cut
// into stepped flanges (blade-like ridges with notches between them) so it reads as a toothed medieval flanged mace at
// game size: the flanges and their toothed edges GOLD, the head's body inside them today's pale steel / white, a gold collar.
// Notes:
//  - Round 1 was dark iron (I #2f3446 / d / m); the owner: "hmm no. I like the gold and white you have". Now m / L / V
//    steel (light on the upper left) and g / G / Y gold, no new letters.
//  - Seen from the side the two flanges in profile make the toothed outline: two stepped blades a side, each leaning
//    out toward the tip and stepping sharply back in, the upper one a little wider (heavy at the top, not a fir tree).
//    The top is blunt and 3-4 px across (no nub), so no view lines up into a "+".
//  - The navy line runs round the whole outside (one poly for the silhouette); inside there is no navy, only tone.
//  - Same arguments and haft length as drawMace in hero-rig-osric.js; the head's centre ~15 px out from the fist.
export const MACE_LEGEND = {};   // round 2: only today's letters (m L V steel, g G Y gold)

// the right half of the head's outline, (t along the haft from the fist, s across: + = the haft's right), base to tip
const SIDE = [
  [10.6, 1.5],
  [11.2, 2.0],
  [15.0, 5.0], [15.1, 2.0],   // the lower flange: a blade leaning out toward the tip, then a sharp step back in
  [19.0, 5.3], [19.2, 2.6],   // the upper flange, a little wider (the head is heaviest at its top)
  [20.2, 2.4],
  [20.5, 1.6],                 // a blunt, flat top, 3-4 px across: no nub or spike past the flanges
];

globalThis.OSRIC_MACE = (sh, hd, a, z) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(11.5), "Ni", z);                                    // the haft: brown wood
  sh.tube([B(-3.9), B(-3.8)], 1.4, "gGY", z + 0.01);                    // the gold butt below the fist
  // ROUND 2 (owner: "I like the gold and white you have"): today's colours on the flanged shape. The whole silhouette,
  // navy line round it, is GOLD (so every flange's toothed edge is gold, as today's ball wears gold points) ...
  const out = [...SIDE.map(([t, s]) => B(t, s)), ...SIDE.slice().reverse().map(([t, s]) => B(t, -s))];
  sh.poly(out, "gGY", z + 0.02);
  // ... and the head's body inside it is today's pale steel / white (m shade, L body, V light on the upper left)
  const CORE = [[11.4, 1.3], [19.4, 1.4], [19.8, 0.6]];   // inside the notches, so the navy line stays whole
  const core = [...CORE.map(([t, s]) => B(t, s)), ...CORE.slice().reverse().map(([t, s]) => B(t, -s))];
  const c = B(15.6);
  sh.poly(core, "mLV", z + 0.03, { noLine: true, tone: (i, j, ch) => {
    const dx = i - sh.gx(c[0]), dy = j - sh.gy(c[1]);
    return dx + dy < -1.5 ? "V" : dx + dy > 2.5 ? "m" : "L"; } });
  sh.tube([B(10.3), B(10.9)], 2.0, "gGG", z + 0.05);                    // the narrow gold collar
  return B(15.4);
};

const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace A";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
