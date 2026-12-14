// Osric's mace, design B: a SPIKED MORNING STAR in today's gold and white (round 2, owner: "I like the gold and white you
// have, try repainting them with that"). Today's pale steel ball (m / L / V, light on the upper left) with five long GOLD
// cone spikes (g / G, Y points) on uneven diagonals, a gold collar, the wooden haft, the gold butt. Navy line round all.
// Notes (brief: art/briefs/osric-mace.md, "Round 2"):
// - Round 1 was a dark iron ball (D #2f3446) with steel spikes: turned down for the gold and white; the shape is kept.
// - The spikes stand ~3 px out of the ball, 2-3 px wide at the root, each wrapped in the figure's navy line.
// - Spike angles (from the head's outward axis, + toward the haft's right side): -42, 22, 64, 116, -114. Odd count, none
//   within 20 deg of the haft's line or square to it, and no two spikes near-opposite that could pair with another
//   near-opposite pair at a right angle: no "+" or "x" in any view or any swing angle. The gap round the back is where the
//   collar and haft come in.
// - Same weapon from every side: the head is a ball, its spikes ride the haft's angle.
export const MACE_LEGEND = {};   // round 2: only today's letters (m L V steel, g G Y gold, a line)
const SPIKES = [-42, 22, 64, 116, -114];
globalThis.OSRIC_MACE = (sh, hd, a, z) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(11), "Ni", z);                                      // the haft: brown wood, through the fist
  sh.tube([B(-3.9), B(-3.8)], 1.4, "gGY", z + 0.01);                    // the small gold butt below the fist
  sh.tube([B(10.6), B(11.8)], 1.7, "gGY", z + 0.02);                    // the short gold collar
  const c = B(15.2);
  for (const deg of SPIKES) {
    const q = (deg * Math.PI) / 180, u = [Math.cos(q) * d[0] + Math.sin(q) * n[0], Math.cos(q) * d[1] + Math.sin(q) * n[1]];
    const at = (r) => [c[0] + u[0] * r, c[1] + u[1] * r];
    const side = (r, w) => [c[0] + u[0] * r + u[1] * w, c[1] + u[1] * r - u[0] * w];   // w across the spike
    sh.poly([side(2.2, -2.1), side(2.2, 2.1), at(7.3)], "aaa", z + 0.022, { noLine: true });   // the spike's navy line
    sh.poly([side(2.8, -1.25), side(2.8, 1.25), at(6.5)], "gGG", z + 0.025, { noLine: true }); // its gold cone
    sh.dot(...at(5.6), "Y", z + 0.026);                                                        // its pale gold point
    sh.dot(...at(6.3), "Y", z + 0.026);
  }
  sh.tube([c, [c[0] + 0.01, c[1]]], 3.6, "mLL", z + 0.03, { lit: () => true, tone: (i, j, ch) => {
    const gx = sh.gx(c[0]), gy = sh.gy(c[1]);                            // today's pale steel ball: its V light on the upper left
    return i - gx < -0.4 && j - gy < -0.4 && i - gx > -2.9 && j - gy > -2.9 ? "V" : ch; } });
  return B(15.4);
};
const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace B (spiked iron morning star)";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
