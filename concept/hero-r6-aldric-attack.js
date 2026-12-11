// Sir Aldric, round 6: the ATTACK, facing LEFT (art/briefs/hero-style.md "# Round 6", Step 3). Concept only, nothing in src/.
// Built on concept/hero-r6-aldric-side.js's LEFT view (shield on the near arm, the sword in the FAR fist), with the beats
// of the owner's approved swing in src/render/pix/fig-knight.js (guard, lift, cock behind the helm, held wind-up, the cut,
// follow-through low, recover). One rigid sword of constant length in every frame, always in the fist; the far arm a
// shoulder-elbow-wrist chain of constant bones (upper arm UA, forearm FA), solved per frame from the fist's place.
//
// HOW IT IS BUILT (so a new helmet or a redrawn body part swaps in):
//   The grid is 88 x 80: the side view's 48 x 63 laid at (OX 24, OY 17), room in front for the cut and above / behind for
//   the wind-up. Feet on row 79 (the side view's row 62).
//   HEAD (exported) is the side file's HEAD_L stamp, laid at HEAD_AT (x 38, y 20) plus the frame's body shift; its plume
//     (stamp cols >= 13, rows 0-9) is cut off and laid with a lag (PLUME).
//   BODY_L is the side file's body with the far sword arm erased (cols 0-14, rows 8-38), cut into:
//     UPPER (rows 0-50 without the cape), CAPE (the red cape behind the back, sheared per row to lag), FRONT leg and BACK
//     leg (rows 51-62). The lunge has its own hand-pixelled legs (LUNGE: front knee out, back leg straight, heel up).
//   The far arm + sword are drawn per frame (draw order: smear, upper arm, forearm, couter, sword, fist) UNDER the body,
//     so the body, shield and head hide what is behind them.
// Frames: 12 at 80 ms (960 ms): 0 guard, 1 lift, 2 cock, 3-4 wind-up held, 5 the blade comes over, 6 strike (lunge, the
// smear: a cream crescent with a pale inner edge), 7 follow-through low, 8 hold, 9-10 recover, 11 guard.
import { put } from "./hero-r1-kit.js";
import { CLIPS as SIDE } from "./hero-r6-aldric-side.js";

export const NAME = "Sir Aldric, round 6 attack (facing left)";
export const NOTE = "The approved swing's beats on the new side view: the fist lifts, the sword cocks back behind the helm and holds, then comes over and cuts forward-down with a lunge (front knee in, body 2 px forward and down, back heel up) and a pale smear, follows through low and recovers to guard. The head is a stamp (HEAD at HEAD_AT); the sword is one blade of constant length in the far fist.";

export const LEGEND = {
  A: "#4a5168", B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb", a: "#20243a",   // steel, dark to light; a = steel line
  F: "#7a5418", G: "#ad822c", H: "#d9b24a", I: "#f6d870", J: "#fff3bc", f: "#382208",   // gold; f = gold line
  K: "#5c1428", N: "#8c2236", O: "#ba3444", P: "#dc5460", Q: "#f2888a", k: "#30081a",   // red (surcoat, cape, plume); k = line
  U: "#9a5a46", R: "#c4866a", S: "#e8b990", T: "#f8d6b4", r: "#552a22",                 // skin; r = skin line
  V: "#2e1c12", W: "#5a3c28", X: "#86603e", v: "#1a0f08",                               // leather (grip, belt)
  Y: "#3c4256", Z: "#5a6176", b: "#7c849a", c: "#a0a8bb",                               // mail
  e: "#f6f2ea", p: "#3c4c7c", q: "#141020", s: "#6a4428", t: "#3c2416", u: "#9c4840",   // eye white, iris, pupil, brow, lash, lip
  g: "#fff3d2", h: "#c8d2e4",                                                           // the cut's smear: bright, dim
};

const HEAD_L = [
  "..............kkkkkkkk....",  // 0
  ".............kQQQQPPPOkk..",  // 1
  "..............kQQPPQPPOOk.",  // 2
  "...........fIfkQPPOPPOONNk",  // 3
  ".......aaaafHfaa.kPPONOONk",  // 4
  "......aEEEDDDDCCa.kPONKNKk",  // 5
  ".....aEDDDDDDDCCBa..kONNKk",  // 6
  "....aDCCCCCCCCCCBBa..kNNKk",  // 7
  "...aDCCCCCCCCCBBBAa...kKk.",  // 8
  "...fJJIIIIIIIHHHGGf.......",  // 9
  "..fHHHHHGGGGGFFFFf........",  // 10
  "...rSssSSSRaDCCCBa........",  // 11
  "...rSttSSTRaDECCBa........",  // 12
  "..rSSqtSSTRaDACCBa........",  // 13
  ".rSSSpeSSTRaBBBBBBa.......",  // 14
  "..rURSSSTSRaDDDCCCBa......",  // 15
  "...rSSSSSRUaCCCCBBBa......",  // 16
  "...rRuuSSRUaBAAAAAAa......",  // 17
  "...rSTSUrrraaaaaaaa.......",  // 18
  "....rrrr..................",  // 19
];  // the head facing left (the side file's HEAD_L)

const BODY_L = [
  "................................................",  // 0
  "................................................",  // 1
  "................................................",  // 2
  "................................................",  // 3
  "................................................",  // 4
  "................................................",  // 5
  "................................................",  // 6
  "................................................",  // 7
  "......a.........................................",  // 8
  ".....aDa........................................",  // 9
  "....aECa........................................",  // 10
  "....aECa........................................",  // 11
  "....aECa........................................",  // 12
  ".....aECa.......................................",  // 13
  ".....aECa.......................................",  // 14
  ".....aECa.......................................",  // 15
  ".....aECa.......................................",  // 16
  ".....aECa.......................................",  // 17
  "......aECa............aaaaaaa...................",  // 18
  "......aECa...........acccbZZZa..................",  // 19
  "......aECa...........abbbZYYYa..................",  // 20
  "......aECa...........ababZYYYa..................",  // 21
  "......aECa..........acaDaaaaaak.................",  // 22
  ".......aECa.........aaDEDDDCCaak................",  // 23
  ".......aECa........aDDDDCCCBBaaKk...............",  // 24
  ".......aECa.......aaDDBBBCCCBCaak...............",  // 25
  ".......aECa......aDaDDDDCBBBBGaaKk..............",  // 26
  ".......aECa......aDaIIDDCCCBBaAaKk..............",  // 27
  "........aECa....aDPHaaIDHHHGGaAaKKk.............",  // 28
  "........aECa....aHHOONaHaaaaaBAaKKk.............",  // 29
  "........fffff...aPPOONKaDDCBaBAaKKKk............",  // 30
  ".......fHHIGFfaakkkkkkkkkfffaDAaKKKk............",  // 31
  "........ffWffCCkJJIIIIHHGkIGfAAaKKKk............",  // 32
  ".......fIIHGfBBkIQQQPPOOGkJFfAaOKKKKk...........",  // 33
  ".......fIHGFfBBkIQIQIQIOGkGFfAaKOKKKk...........",  // 34
  ".......fHGFFfAAkIQIHIHINGkffvvvKOKKKk...........",  // 35
  "........ffWfaaakIPHHHHGNGkWWHWWvOKKKk...........",  // 36
  "........fHHFf..kIPPHHGONGkkkkkkvOKKKk...........",  // 37
  ".........fff...kIPPPHGONGkNKKKKkOKKKKk..........",  // 38
  "...............kIPPPGFONGkKKKKKkOKKKKk..........",  // 39
  "...............kIPPOGFNNGkKKKKKKkOKKKk..........",  // 40
  "................kIPOOONGkKKKKKKKkOKKKk..........",  // 41
  "...............kkHPOONNGkaaaaaIIIkKKKk..........",  // 42
  "................kkHONNGkDDDDCBakkOKKKKk.........",  // 43
  ".................kHONGFkDEDCBAaKKOOKKKk.........",  // 44
  ".................akONGkaDDCCBAaKKOOKKKk.........",  // 45
  ".................akGNFkaDDffffaKKKOKKKk.........",  // 46
  ".................fGkGkFaffIIHGfKKKOOKKk.........",  // 47
  "..................fkFkFfHIJHGFfKKKOOKKKk........",  // 48
  "..................fGkFFFfIIHGFfKKKOOKKKk........",  // 49
  "...................ffffffHHGFFfOKKOOKKKk........",  // 50
  "..................aCCCBAafffffaOKKOKOKKk........",  // 51
  "..................aCCBAAaDEDBAaOKKKOOKKk........",  // 52
  "..................aCCBAAaDDCBAaOKKKOOKKk........",  // 53
  "..................aCCBAAaDDCBAaOKKKOKOKKk.......",  // 54
  "..................aCCBAAaDDCCBBaKKKOKOKKk.......",  // 55
  "..................aCCBAAaDDCCBAakKKKKKKKk.......",  // 56
  "..................aBaaaaaCaaaaaa.kkkkkkk........",  // 57
  "..................aaCCCBaaDDDDCBa...............",  // 58
  "................aaCCAAaaDDBBBBBAa...............",  // 59
  "...............aCCBBBaDDDCCCBBBAa...............",  // 60
  "...............aBBAAAaCCCBBBAAAAa...............",  // 61
  "................aaaaaaaaaaaaaaaa................",  // 62
];

const W = 88, H = 80, OX = 24, OY = 17;
export const HEAD = HEAD_L;
export const HEAD_AT = [14 + OX, 3 + OY];
const EMPTY = Array.from({ length: H }, () => ".".repeat(W));
const pad = (g) => put(EMPTY, OX, OY, g);   // a 48 x 63 side grid into this file's grid, unchanged

// ---- cut the body into pieces ----
const CAPE_CH = "KONk";
const NOARM = BODY_L.map((r, y) => (y >= 8 && y <= 38 ? ".".repeat(15) + r.slice(15) : r));
const pick = (test) => NOARM.map((r, y) => [...r].map((ch, x) => (test(x, y, ch) ? ch : ".")).join(""));
const isCape = (x, y, ch) => x >= 30 && y >= 22 && y <= 57 && CAPE_CH.includes(ch);
const UPPER = pick((x, y, ch) => y <= 50 && !isCape(x, y, ch));
const CAPE = pick((x, y, ch) => isCape(x, y, ch));
const isFront = (x, y) => y >= 51 && x >= 14 && (y <= 59 ? x <= 24 : x <= 21);
const FRONT = pick((x, y, ch) => isFront(x, y) && !isCape(x, y, ch));
const BACK = pick((x, y, ch) => y >= 51 && x >= 22 && x <= 33 && !isCape(x, y, ch) && !(isFront(x, y) && x < 24));
// the legs in the lunge (body coordinates, rows 52-62): the front (far) leg steps out, its knee over the foot; the back
// (near) leg runs straight back to a foot up on its toes. [row, x, pixels]
const LUNGE_SPEC = [
  [52, 15, "aCCCBAa"], [53, 15, "aCCBAAa"], [54, 14, "aCCBAAa"], [55, 14, "aCCBAAa"], [56, 13, "aCCBAAa"], [57, 13, "aBaaaaa"],
  [58, 13, "aaCCCBa"], [59, 11, "aaCCAAaa"], [60, 10, "aCCBBBa"], [61, 10, "aBBAAAa"], [62, 11, "aaaaaa"],
  [52, 22, "aDEDDBAa"], [53, 23, "aDDCBAa"], [54, 24, "aDDCBAa"], [55, 25, "aDDCBAa"], [56, 26, "aDDCBAa"], [57, 27, "aDDCBAa"],
  [58, 26, "aDDDCBAa"], [59, 25, "aDDBBBAa"], [60, 24, "aDDCCBaaa"], [61, 23, "aCCBBAa"], [62, 24, "aaaaa"],
];
const LUNGE = LUNGE_SPEC.reduce((g, [y, x, s]) => put(g, x, y, [s]), Array.from({ length: 63 }, () => ".".repeat(48)));
// the plume (only its red, the gold holder stays on the helm) is sheared to lag: its root fixed, its tail moved by `lag`
const isPlume = (x, y, ch) => y <= 9 && x >= 13 && "QPONKk".includes(ch);
const HEAD_BODY = HEAD_L.map((r, y) => [...r].map((ch, x) => (isPlume(x, y, ch) ? "." : ch)).join(""));
const PLUME = HEAD_L.map((r, y) => [...r].map((ch, x) => (isPlume(x, y, ch) ? ch : ".")).join(""));
const plumeAt = (lag) => PLUME.map((r) => {
  const out = Array(r.length + 4).fill("."), dx = (x) => Math.round(lag * Math.max(0, Math.min(1, (x - 15) / 8)));
  [...r].forEach((ch, x) => {
    if (ch === ".") return;
    const nx = x + dx(x); out[nx] = ch;
    if (x > 0 && r[x - 1] !== "." && nx - (x - 1 + dx(x - 1)) > 1) out[nx - 1] = ch;   // stretch over the seam
  });
  return out.join("").slice(0, r.length + 2);
});

// ---- a tiny rasteriser for the far arm, the sword and the smear (layers of chars, outlined by 4-neighbour growth) ----
const layer = () => Array.from({ length: H }, () => Array(W).fill("."));
// a part: a function giving a char for a pixel centre (or null); drawn over L, with a one-pixel outline of `line`
const part = (L, box, shade, line) => {
  const core = new Map();
  for (let y = Math.max(0, Math.floor(box[1])); y <= Math.min(H - 1, Math.ceil(box[3])); y++)
    for (let x = Math.max(0, Math.floor(box[0])); x <= Math.min(W - 1, Math.ceil(box[2])); x++) {
      const ch = shade(x + 0.5, y + 0.5); if (ch) core.set(`${x},${y}`, ch);
    }
  if (line) for (const k of core.keys()) {
    const [x, y] = k.split(",").map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy;
      if (L[Y] && X >= 0 && X < W && !core.has(`${X},${Y}`)) L[Y][X] = line;
    }
  }
  for (const [k, ch] of core) { const [x, y] = k.split(",").map(Number); L[y][x] = ch; }
};
const segDist = (px, py, ax, ay, bx, by) => {
  const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1)));
  return [Math.hypot(px - ax - vx * t, py - ay - vy * t), t];
};
// lit side = the side facing the upper left
const litSide = (px, py, ax, ay, bx, by) => { let nx = -(by - ay), ny = bx - ax; if (nx + ny > 0) { nx = -nx; ny = -ny; } return (px - ax) * nx + (py - ay) * ny; };
const limb = (L, a, b, r, tones, line) => part(L, [Math.min(a[0], b[0]) - r - 1, Math.min(a[1], b[1]) - r - 1, Math.max(a[0], b[0]) + r + 1, Math.max(a[1], b[1]) + r + 1], (x, y) => {
  const [d] = segDist(x, y, a[0], a[1], b[0], b[1]); if (d > r) return null;
  const s = litSide(x, y, a[0], a[1], b[0], b[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  return s > r * 0.35 ? tones[0] : s < -r * 0.35 ? tones[2] : tones[1];
}, line);
const disc = (L, c, r, tones, line) => part(L, [c[0] - r - 1, c[1] - r - 1, c[0] + r + 1, c[1] + r + 1], (x, y) => {
  const dx = x - c[0], dy = y - c[1]; if (dx * dx + dy * dy > r * r) return null;
  const s = -(dx + dy) / (r * 1.41); return s > 0.3 ? tones[0] : s < -0.3 ? tones[2] : tones[1];
}, line);

// the sword: grip centre G, blade direction (unit) d; lengths in art px from the grip centre
const SW = { pommel: -3.6, guard: 3.2, blade0: 4.4, tip: 26, gHalf: 2.6 };
const dirOf = (deg) => { const a = (deg * Math.PI) / 180; return [-Math.cos(a), -Math.sin(a)]; };   // 0 = forward (left), 90 = up
const drawSword = (L, G, deg) => {
  const d = dirOf(deg), n = [-d[1], d[0]], at = (r, s = 0) => [G[0] + d[0] * r + n[0] * s, G[1] + d[1] * r + n[1] * s];
  limb(L, at(-2.4), at(2.6), 0.75, ["X", "W", "V"], "v");                                    // the grip
  // the blade: a two-pixel band, lit edge E, far edge C, the last pixels to the point D
  const a0 = at(SW.blade0), a1 = at(SW.tip);
  part(L, [Math.min(a0[0], a1[0]) - 3, Math.min(a0[1], a1[1]) - 3, Math.max(a0[0], a1[0]) + 3, Math.max(a0[1], a1[1]) + 3], (x, y) => {
    const [dd, t] = segDist(x, y, a0[0], a0[1], a1[0], a1[1]); const r = SW.blade0 + t * (SW.tip - SW.blade0);
    const half = r > SW.tip - 2.2 ? 0.55 : 1.0; if (dd > half) return null;
    if (r > SW.tip - 2.2) return "D";
    return litSide(x, y, a0[0], a0[1], a1[0], a1[1]) > 0 ? "E" : "C";
  }, "a");
  limb(L, at(SW.guard, -SW.gHalf), at(SW.guard, SW.gHalf), 0.7, ["I", "H", "G"], "f");          // the cross-guard
  disc(L, at(SW.pommel), 1.05, ["I", "H", "G"], "f");                                           // the pommel
};
// the far arm by two-bone IK: shoulder S, fist T, the elbow bent to side `bend` (+1 / -1)
const UA = 8, FA = 11;
const elbowOf = (S, T, bend) => {
  let dx = T[0] - S[0], dy = T[1] - S[1], L0 = Math.hypot(dx, dy); const Lc = Math.min(L0, UA + FA - 0.01);
  const ux = dx / L0, uy = dy / L0, a = (UA * UA - FA * FA + Lc * Lc) / (2 * Lc), h = Math.sqrt(Math.max(0, UA * UA - a * a));
  return [S[0] + ux * a - uy * h * bend, S[1] + uy * a + ux * h * bend];
};
const fistOf = (S, T) => { const dx = T[0] - S[0], dy = T[1] - S[1], L0 = Math.hypot(dx, dy); return L0 <= UA + FA ? T : [S[0] + (dx / L0) * (UA + FA - 0.01), S[1] + (dy / L0) * (UA + FA - 0.01)]; };
const drawArm = (L, S, T, bend, deg) => {
  const G = fistOf(S, T), E = elbowOf(S, G, bend);
  limb(L, S, E, 1.6, ["C", "B", "A"], "a");     // upper arm (far: a tone down from the near arm)
  limb(L, E, G, 1.45, ["C", "B", "A"], "a");    // vambrace
  disc(L, E, 1.25, ["H", "G", "F"], "f");       // gold couter
  drawSword(L, G, deg);
  disc(L, G, 1.75, ["I", "H", "G"], "f");       // the gauntlet round the grip
  return { G, E };
};
// the smear: the blade's sweep from pose p0 to p1 (the outer part of the blade early in the sweep, all of it late)
const drawSmear = (L, p0, p1, bright) => {
  const S0 = shoulder(p0), S1 = shoulder(p1), n = 160, t0 = bright ? 0.3 : 0;
  for (let i = 0; i <= n; i++) {
    const t = t0 + (1 - t0) * (i / n), S = [S0[0] + (S1[0] - S0[0]) * t, S0[1] + (S1[1] - S0[1]) * t];
    const G = fistOf(S, [p0.fist[0] + OX + p0.sh[0] + (p1.fist[0] - p0.fist[0] + p1.sh[0] - p0.sh[0]) * t, p0.fist[1] + OY + p0.sh[1] + (p1.fist[1] - p0.fist[1] + p1.sh[1] - p0.sh[1]) * t]);
    const u = (t - t0) / (1 - t0), d = dirOf(p0.deg + (p1.deg - p0.deg) * t);
    // a crescent: thin (only the tip's path) where the blade was, wide where it is
    const r0 = bright ? 23 - 13 * u ** 1.5 : 23.5 - 4 * u;
    for (let r = r0; r <= SW.tip; r += 0.25) {
      const x = Math.floor(G[0] + d[0] * r), y = Math.floor(G[1] + d[1] * r);
      if (!L[y] || x < 0 || x >= W) continue;
      if (!bright && u < 0.5) continue;
      const hot = bright && u > 0.25 && r > SW.tip - 6 - 6 * u;
      if (hot) L[y][x] = "g"; else if (L[y][x] !== "g") L[y][x] = "h";
    }
  }
};

// ---- the poses (body coordinates of the side view; sh = the upper body's shift; legs 0 guard, 1 half, 2 lunge) ----
// fist = where the far fist is, deg = the blade's angle (0 forward / left, 90 up, 180 back), bend = the elbow's side,
// plume / cape = how far they lag (+ = trailing right).
const P = [
  { fist: [9.7, 33], deg: 81, bend: -1, sh: [0, 0], legs: 0, plume: 0, cape: 0 },      // 0 guard
  { fist: [11, 24], deg: 92, bend: -1, sh: [0, 0], legs: 0, plume: 0, cape: 0 },       // 1 the lift: fist up the front
  { fist: [33, 17], deg: 125, bend: 1, sh: [1, 0], legs: 0, plume: -1, cape: 0 },   // 2 cock: the fist goes back past the helm
  { fist: [37, 17], deg: 145, bend: 1, sh: [1, 0], legs: 0, plume: -1, cape: -1 },  // 3 wind-up: blade back behind the head
  { fist: [37, 18], deg: 152, bend: 1, sh: [1, 0], legs: 0, plume: 0, cape: -1 },   // 4 held, a little deeper
  { fist: [8, 15], deg: 100, bend: -1, sh: [0, 0], legs: 1, plume: 1, cape: 0 },     // 5 the blade comes over the helm
  { fist: [4, 27], deg: -20, bend: -1, sh: [-2, 1], legs: 2, plume: 2, cape: 2, smear: 2 },   // 6 STRIKE
  { fist: [9, 40], deg: -55, bend: -1, sh: [-2, 2], legs: 2, plume: 1, cape: 2 },   // 7 follow-through low
  { fist: [10, 40], deg: -58, bend: -1, sh: [-2, 2], legs: 2, plume: 0, cape: 1 },    // 8 held
  { fist: [8, 36], deg: 10, bend: -1, sh: [-1, 1], legs: 1, plume: 0, cape: 1 },      // 9 recover: the blade rises
  { fist: [9, 34], deg: 55, bend: -1, sh: [0, 0], legs: 0, plume: 0, cape: 0 },       // 10
  { fist: [9.7, 33], deg: 76, bend: -1, sh: [0, 0], legs: 0, plume: 0, cape: 0 },     // 11 back in guard
];
const SHOULDER = [24, 26];
function shoulder(p) { return [SHOULDER[0] + OX + p.sh[0], SHOULDER[1] + OY + p.sh[1]]; }

const frame = (p, prev) => {
  const L = layer();
  if (p.smear) drawSmear(L, prev, p, p.smear === 2);
  drawArm(L, shoulder(p), [p.fist[0] + OX + p.sh[0], p.fist[1] + OY + p.sh[1]], p.bend, p.deg);
  let g = L.map((r) => r.join(""));
  // cape: sheared, the top with the shoulders, the hem lagging by p.cape
  const capeRows = CAPE.map((r, y) => { const k = Math.max(0, Math.min(1, (y - 30) / 26)); const dx = p.sh[0] + Math.round(p.cape * k); return { r, dx }; });
  capeRows.forEach(({ r, dx }, y) => { if (/[^.]/.test(r)) g = put(g, OX + dx, OY + y + p.sh[1], [r]); });
  // legs
  if (p.legs === 2) g = put(g, OX, OY, LUNGE);
  else g = put(put(g, OX + (p.legs ? -1 : 0), OY, FRONT), OX, OY, BACK);
  g = put(g, OX + p.sh[0], OY + p.sh[1], UPPER);
  g = put(g, HEAD_AT[0] + p.sh[0], HEAD_AT[1] + p.sh[1], HEAD_BODY);
  g = put(g, HEAD_AT[0] + p.sh[0], HEAD_AT[1] + p.sh[1], plumeAt(p.plume));
  return g;
};

export const FRAMES = P.map((p, i) => frame(p, P[(i + P.length - 1) % P.length]));
export const CLIPS = {
  idle: { ms: SIDE.idle.ms, frames: SIDE.idle.frames.map(pad) },
  attack: { ms: 960, frames: FRAMES },
};
