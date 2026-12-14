// Osric's mace, design B: a SPIKED IRON MORNING STAR. A dark iron ball with five long sharp steel spikes set on uneven
// diagonals, a short iron collar, the wooden haft, a small gold butt (the only gold).
// Notes (brief: art/briefs/osric-mace.md):
// - The ball is DARK iron (D dark / d body / m lit, light on its upper left) with one small glint J; it is never paler than
//   the steel's light tone, so it reads as a weight of iron, not a bead.
// - The spikes stand 3-4 px out of the ball: steel cones (d / m, 2-3 px at the root, tapering) with light steel (I) points, each wrapped in the figure's navy
//   line, so the silhouette is spiky against the robe and the grass.
// - Spike angles (from the head's outward axis, + toward the haft's right side): -42, 22, 64, 116, -114. Odd count, none
//   within 20 deg of the haft's line or square to it, and no two spikes near-opposite that could pair with another
//   near-opposite pair at a right angle: no "+" or "x" in any view or any swing angle. The gap round the back is where the
//   collar and haft come in.
// - Same weapon from every side: the head is a ball, its spikes ride the haft's angle, so side / toward us / away / smear
//   frames all draw the same thing.
export const MACE_LEGEND = { D: "#2f3446", I: "#b3c0ce", J: "#dde5f1" };
const SPIKES = [-42, 22, 64, 116, -114];
globalThis.OSRIC_MACE = (sh, hd, a, z) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(11), "Ni", z);                                      // the haft: brown wood, through the fist
  sh.tube([B(-3.9), B(-3.8)], 1.4, "gGY", z + 0.01);                    // the small gold butt below the fist
  sh.tube([B(10.6), B(11.8)], 1.7, "Ddm", z + 0.02);                    // the short iron collar
  const c = B(15.2);
  for (const deg of SPIKES) {
    const q = (deg * Math.PI) / 180, u = [Math.cos(q) * d[0] + Math.sin(q) * n[0], Math.cos(q) * d[1] + Math.sin(q) * n[1]];
    const at = (r) => [c[0] + u[0] * r, c[1] + u[1] * r];
    const side = (r, w) => [c[0] + u[0] * r + u[1] * w, c[1] + u[1] * r - u[0] * w];   // w across the spike
    sh.poly([side(2.2, -2.1), side(2.2, 2.1), at(7.7)], "aaa", z + 0.022, { noLine: true });   // the spike's navy line
    sh.poly([side(2.8, -1.25), side(2.8, 1.25), at(6.8)], "dmm", z + 0.025, { noLine: true }); // its steel cone
    sh.dot(...at(5.9), "I", z + 0.026);                                                        // its light steel point
    sh.dot(...at(6.6), "I", z + 0.026);
  }
  sh.tube([c, [c[0] + 0.01, c[1]]], 3.6, "Ddm", z + 0.03, { lit: () => true, tone: (i, j, ch) => {
    const gx = Math.round(sh.gx(c[0])), gy = Math.round(sh.gy(c[1]) - 0.0001);         // the iron ball: one glint, upper left
    return i === gx - 1 && j === gy - 1 ? "J" : ch; } });
  return B(15.4);
};
const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace B (spiked iron morning star)";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
