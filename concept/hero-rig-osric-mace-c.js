// MACE C: a friar's IRON-BOUND WAR CLUB. A heavy orange-oak club head swelling from the haft into a thick rounded knob,
// bound with two dark iron bands, three blunt square iron studs (a 3x3 navy block, a lit iron pixel in it) breaking its outline, a small gold butt below the fist.
// Notes:
// - The haft (same wood, same length) runs through the fist as today; the head's centre sits at 15.4 out, as drawMace's.
// - Silhouette: a club that swells (a tube whose radius grows from 1.6 at 6.5 out to 3.4, ending in a round knob ~19.7 out), the figure's navy line round it.
// - Value against the brown robe: the oak is lighter and more orange than the habit (body #b57a3a, lit edge #d8a060; an earlier #8f5d33 body sank into the robe at game size), the two iron
//   bands are near-black stripes across it, so the head reads light-dark-light-dark against the mid-brown robe.
// - The bands are drawn INSIDE the head's line (a tone on the head's own pixels), so its outline stays one clean shape.
// - The studs are staggered (one side at 12.6 and 17.6, the other at 15.0): never two at the same height on both sides and
//   none on the haft's line past the knob, so nothing lines up into a "+" from any side, toward us or away.
// - The same drawing from every side: a club is round in section, so toward us / away it is the same swelling head.
export const MACE_LEGEND = {
  // the oak club head: dark, body, light (lighter and more orange than the habit's browns)
  W: "#66401f", D: "#b57a3a", U: "#d8a060",
  // the iron bands and studs: dark, body, lit edge
  I: "#1f2330", J: "#4a5165", K: "#7c8699",
};

globalThis.OSRIC_MACE = (sh, hd, a, z) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(10), "Ni", z);                                      // the haft: brown wood, as today
  sh.tube([B(-3.9), B(-3.8)], 1.4, "gGY", z + 0.01);                    // the small gold butt below the fist
  // the blunt iron studs, under the head so its line runs over their roots: a navy knob with an iron core, 1-2 px proud
  const studs = [[12.6, 1], [15.0, -1], [17.6, 1]];
  for (const [t, s] of studs) {
    const r = t <= 14.2 ? 2.4 + (t - 10.5) * 0.27 : t <= 16.3 ? 3.4 : Math.sqrt(3.4 * 3.4 - (t - 16.3) ** 2);   // the head's radius there                     // about the head's radius there
    const c = B(t, s * (r + 0.7));                                       // a blunt square boss, half of it proud of the head
    sh.tube([c, c], 1.5, "aaa", z + 0.022, { noLine: true });           // its navy line: a 3 x 3 block
    sh.dot(c[0], c[1], "K", z + 0.035);                                  // the iron catching the light in its middle
  }
  // the club head: a tube swelling from the haft into a thick rounded knob; two iron bands across it
  const gx0 = sh.gx(hd[0]), gy0 = sh.gy(hd[1]);
  const bands = [[10.4, 12.2], [15.2, 17.0]];
  sh.tube([B(6.5), B(10.5), B(14.2), B(16.3)], [1.6, 2.4, 3.4, 3.4], "WDU", z + 0.03, { lit: () => true, tone: (i, j, ch) => {
    const t = (i - gx0) * d[0] + (j - gy0) * d[1], s = (i - gx0) * n[0] + (j - gy0) * n[1];
    for (const [t0, t1] of bands) if (t >= t0 && t <= t1) return ch === "U" ? "K" : t - t0 < 0.7 && ch === "D" ? "J" : "I";   // near-black iron, its lit edge and top row catching light
    return ch;
  } });
  return B(15.4);
};

const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace c";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
