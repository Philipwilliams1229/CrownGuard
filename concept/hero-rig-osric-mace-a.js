// Mace A: a FLANGED IRON mace. A dark iron head a little longer than wide, its outline cut into stepped flanges
// (blade-like ridges with notches between them) so it reads as a toothed medieval flanged mace at game size; a narrow
// gold collar where head meets haft and the gold butt are the only gold.
// Notes:
//  - Iron is darker than the steel: I #2f3446 (dark), d #4d5e79 (body), m #8592a5 (lit edge), one L glint.
//  - Seen from the side the two flanges in profile make the toothed outline (two teeth a side, a notch between, the
//    teeth leaning toward the tip like barbs); the flange facing us is a narrow lit ridge down the middle, with dark
//    grooves either side. The head's top is WIDE and blunt (stepped shoulders, no spike), so no view lines up into a
//    "+": there is no narrow arm above the side teeth.
//  - The navy line runs round the whole outside (one poly for the silhouette); inside there is no navy, only tone.
//  - Same arguments and haft length as drawMace in hero-rig-osric.js; the head's centre ~15 px out from the fist.
export const MACE_LEGEND = { I: "#2f3446" };

// the right half of the head's outline, (t along the haft from the fist, s across: + = the haft's right), base to tip
const SIDE = [
  [10.6, 1.5],
  [11.2, 2.0],
  [15.0, 5.0], [15.1, 2.0],   // the lower flange: a blade leaning out toward the tip, then a sharp step back in
  [19.0, 5.3], [19.2, 2.6],   // the upper flange, a little wider (the head is heaviest at its top)
  [20.4, 2.2],
  [20.8, 0.9],                 // a blunt, flat top: no spike past the flanges
];

globalThis.OSRIC_MACE = (sh, hd, a, z) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(11.5), "Ni", z);                                    // the haft: brown wood
  sh.tube([B(-3.9), B(-3.8)], 1.4, "gGY", z + 0.01);                    // the gold butt below the fist
  // the head's silhouette: navy line round it, dark iron inside, lit on its upper-left rim
  const out = [...SIDE.map(([t, s]) => B(t, s)), ...SIDE.slice().reverse().map(([t, s]) => B(t, -s))];
  sh.poly(out, "Idm", z + 0.02);
  // a short dark cut in from each notch (where two flanges part), and the one glint on the upper flange's lit edge
  sh.dot(...B(17.6, -3.3), "L", z + 0.04);
  sh.tube([B(10.6), B(11.2)], 1.6, "gGG", z + 0.05);                    // the narrow gold collar
  return B(15.4);
};

const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace A";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
