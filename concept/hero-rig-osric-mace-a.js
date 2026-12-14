// Mace A: a FLANGED IRON mace. A dark iron head a little longer than wide, its outline cut into stepped flanges
// (blade-like ridges with notches between them) so it reads as a toothed medieval flanged mace at game size; a narrow
// gold collar where head meets haft and the gold butt are the only gold.
// Notes:
//  - Iron is darker than the steel: I #2f3446 (dark), d #4d5e79 (body), m #8592a5 (lit edge), one L glint.
//  - Seen from the side the two flanges in profile make the toothed outline: two stepped blades a side, each leaning
//    out toward the tip and stepping sharply back in, the upper one a little wider (heavy at the top, not a fir tree).
//    The flange facing us is ONE narrow lit ridge down the middle with its own notch; the glint goes on whichever end
//    is higher. The top is blunt and 3-4 px across (no nub), so no view lines up into a "+".
//  - The navy line runs round the whole outside (one poly for the silhouette); inside there is no navy, only tone.
//  - Same arguments and haft length as drawMace in hero-rig-osric.js; the head's centre ~15 px out from the fist.
export const MACE_LEGEND = { I: "#2f3446" };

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
  // the head's silhouette: navy line round it, dark iron inside, lit on its upper-left rim
  const out = [...SIDE.map(([t, s]) => B(t, s)), ...SIDE.slice().reverse().map(([t, s]) => B(t, -s))];
  sh.poly(out, "Idm", z + 0.02);
  // the flange facing us: ONE narrow lit ridge down the middle (its own steps follow the outline's), the glint near its top
  for (let t = 12.0; t <= 19.2; t += 0.4) if (!(t > 15.0 && t < 15.9)) sh.dot(...B(t, -0.3), "m", z + 0.03);
  sh.dot(...B(15.3, -0.3), "I", z + 0.03);                             // the face-on flange's own notch
  sh.dot(...B(d[1] < 0 ? 18.8 : 12.4, -0.3), "L", z + 0.04);           // the one glint, on whichever flange is higher (the light is above)
  sh.tube([B(10.3), B(10.9)], 2.0, "gGG", z + 0.05);                    // the narrow gold collar
  return B(15.4);
};

const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace A";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
