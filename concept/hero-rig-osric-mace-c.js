// MACE C: a friar's IRON-BOUND WAR CLUB. A heavy club head (round 2: pale steel, gold bands and studs) swelling from the haft into a thick rounded knob,
// bound with two bands and three blunt square studs (a 3x3 navy block, a gold pixel in it) breaking its outline, a small gold butt below the fist.
// Notes:
// - The haft (same wood, same length) runs through the fist as today; the head's centre sits at 15.4 out, as drawMace's.
// - Silhouette: a club that swells (a tube whose radius grows from 1.6 at 6.5 out to 3.4, ending in a round knob ~19.7 out), the figure's navy line round it.
// - Value against the brown robe (round 1, oak + iron; superseded by round 2 below): the head read light-dark against the robe
//   by its lit side and its bands.
// - The bands are drawn INSIDE the head's line (a tone on the head's own pixels), so its outline stays one clean shape.
// - The studs are staggered (one side at 12.6 and 17.6, the other at 15.0): never two at the same height on both sides and
//   none on the haft's line past the knob, so nothing lines up into a "+" from any side, toward us or away.
// - The same drawing from every side: a club is round in section, so toward us / away it is the same swelling head.
// ROUND 2 (owner: "I like the gold and white you have, try repainting them with that"): the same club SHAPE repainted in
// today's mace colours: the head pale steel / white (m shade, L body, V light on the upper left), the two bands and the
// three blunt studs GOLD (g / G / Y), the haft wood, the navy line round it all. No new letters: all are in the board legend.
export const MACE_LEGEND = {};

globalThis.OSRIC_MACE = (sh, hd, a, z) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(10), "Ni", z);                                      // the haft: brown wood, as today
  sh.tube([B(-3.9), B(-3.8)], 1.4, "gGY", z + 0.01);                    // the small gold butt below the fist
  // the blunt gold studs, under the head so its line runs over their roots: a navy knob with a gold core, 1-2 px proud
  const studs = [[12.6, 1], [15.0, -1], [17.6, 1]];
  for (const [t, s] of studs) {
    const r = t <= 14.2 ? 2.4 + (t - 10.5) * 0.27 : t <= 16.3 ? 3.4 : Math.sqrt(3.4 * 3.4 - (t - 16.3) ** 2);   // the head's radius there                     // about the head's radius there
    const c = B(t, s * (r + 0.7));                                       // a blunt square boss, half of it proud of the head
    sh.tube([c, c], 1.5, "aaa", z + 0.022, { noLine: true });           // its navy line: a 3 x 3 block
    sh.dot(c[0], c[1], "G", z + 0.035);                                  // the gold stud in its middle
  }
  // the club head: a tube swelling from the haft into a thick rounded knob; two gold bands across it
  const gx0 = sh.gx(hd[0]), gy0 = sh.gy(hd[1]);
  const bands = [[10.4, 12.2], [15.2, 17.0]];
  sh.tube([B(6.5), B(10.5), B(14.2), B(16.3)], [1.6, 2.4, 3.4, 3.4], "mLV", z + 0.03, { lit: () => true, tone: (i, j, ch) => {
    const t = (i - gx0) * d[0] + (j - gy0) * d[1], s = (i - gx0) * n[0] + (j - gy0) * n[1];
    for (const [t0, t1] of bands) if (t >= t0 && t <= t1) return ch === "V" ? "Y" : ch === "m" ? "g" : "G";   // gold bands: glint on the lit edge, dark gold on the shaded one
    return ch;
  } });
  return B(15.4);
};

const B = await import("./hero-rig-osric.js");   // AFTER setting the global: the board file bakes its clips on import
export const NAME = "Brother Osric, mace c";
export const LEGEND = { ...B.LEGEND, ...MACE_LEGEND };
export const FX = B.FX, BONES = B.BONES, PROBLEMS = B.PROBLEMS, CLIPS = B.CLIPS;
