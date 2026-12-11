// Hero style round 5, step 3 (art/briefs/hero-style.md, "# Round 5"): Sir Aldric's BACK, standing facing UP the screen.
// The FRONT is concept/hero-r5-aldric-base.js (face 2, calmer hands); this is the same knight seen from behind with the
// same slight turn (toward screen-left, the sun's side), so his RIGHT (sword) side is now the near one, on screen RIGHT,
// and his LEFT (shield) side the far one, on screen LEFT. One pose: the longsword stays in his right fist, blade up and
// out, the grip through a small closed gauntlet (guard above it, pommel below); the kite shield stays on his left arm,
// held before him, so from behind only its leather back and gold rim show where it sticks out past his body and cape.
// The cape is slung to his LEFT as in the front (where it hangs at screen right behind the shield): from behind it
// covers his left side, its hem slanting up toward his right, so his right side shows the back plate, the belt and the
// surcoat's back skirt. Helm from behind: steel dome, the gold brow band carried round, a flared neck guard, the mail
// coif at the nape, the plume's tail dropping to the right as in the front. His right foot is the forward one in the
// front, so from behind it stands a row HIGHER (further up the screen). Same 56 x 63 grid, LEGEND, line and ramps as
// the base; one sun, upper left. BASE was written by a scratch painter (shaded parts, outlined) and hand-finished.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 5, back";
export const NOTE = "Round 5, four directions: the BACK. Facing up the screen with the front's slight turn to the left; sword in his right fist at screen right, the kite shield on his left arm at screen left (its back and rim past his body), the red cape slung over his left side, helm back with the gold band and plume.";

export const LEGEND = {
  // steel plate (and the blade): deep, shade, body (today's #98a2b6 family), lit, shine; line
  A: "#4a5168", B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb", a: "#20243a",
  // gold trim: deep, shade, body, lit, shine; line
  F: "#7a5418", G: "#ad822c", H: "#d9b24a", I: "#f6d870", J: "#fff3bc", f: "#382208",
  // red cloth (surcoat, cape, plume, shield field): deep, shade, body, lit, shine; line
  K: "#5c1428", N: "#8c2236", O: "#ba3444", P: "#dc5460", Q: "#f2888a", k: "#30081a",
  // skin: deep, shade, body, lit; line
  U: "#9a5a46", R: "#c4866a", S: "#e8b990", T: "#f8d6b4", r: "#552a22",
  // leather (belt, grip, the shield's back): deep, body, lit; line
  V: "#2e1c12", W: "#5a3c28", X: "#86603e", v: "#1a0f08",
  // mail coif: deep, shade, body, lit
  Y: "#3c4256", Z: "#5a6176", b: "#7c849a", c: "#a0a8bb",
  // eyes: white, iris, pupil; brows / hair: body, shade; mouth
  e: "#f6f2ea", p: "#3c4c7c", q: "#141020", s: "#6a4428", t: "#3c2416", u: "#9c4840",
};

const BASE = [
  "........................................................",  // 0
  "........................................................",  // 1
  "...........................kkkkkkkk.....................",  // 2
  "..........................kQQQQQPPPkk...................",  // 3
  ".........................kQPPQPPPOOONk..................",  // 4
  ".........................kOPPPPOOOONNOk.................",  // 5
  ".........................akffIHfkkONNONk................",  // 6
  ".......................aaDCCCCaa.kONNONk................",  // 7
  "......................aDDCCCCCBBakONNNOk................",  // 8
  ".....................aDDDCCCCCCBBakNONNk...........a....",  // 9
  ".....................aDDCCCCCCBBBakNNKk...........aEa...",  // 10
  ".....................aDDCCCCCCBBBa.kkk............aECa..",  // 11
  "....................fJJIIIIIIIHHHHf...............aECa..",  // 12
  "....................fIHHHHHHHGGGGGf...............aECa..",  // 13
  "....................aDCCCCCCCBBBBAa..............aECa...",  // 14
  "....................aDCCCCCCCBBBBAa..............aECa...",  // 15
  "....................aCCCCCCCBBBBBAa..............aECa...",  // 16
  "....................aCCCCCCCBBBBAAa..............aECa...",  // 17
  "....................aCCCCCCBBBBBAAa.............aECa....",  // 18
  "....................aCCCCCCBBBBAAAa.............aECa....",  // 19
  "....................aaaaaaaaaaaaaaa.............aECa....",  // 20
  ".................aaaCCCacbbbbbZZYYaaaaaa........aECa....",  // 21
  "................aDDCCCCacbbbbZZZYaDDCCCCa.......aECa....",  // 22
  "................aDCCCCBabbbbZZZYaDDCCCCCBa.....aECa.....",  // 23
  "...............aDCCCkkkkkkkkkkkaDCCCCCCBBBa....aECa.....",  // 24
  "................aCCkQPPPOOOOOOOaCCCCCCBBBBa....aECa.....",  // 25
  "................aCCkPPPPOOOOOOONaCCCCBBBBa.....aECa.....",  // 26
  "................faCkPPPPOOOOOOONNaCCaaaaa.....aECa......",  // 27
  "...........fffffHGkPPPPOOOOOONNNNNaaaCCBa.....aECa......",  // 28
  "...........fIIHHHXkPPPPOOOOOONNNNKkBBaCCBa....aECa......",  // 29
  "...........fIXXWWWkPPPPNOPNOONNNNKkBBAaffff...aECa......",  // 30
  "...........fIXXWWWkPPPPNOPNOONNNKkBBAAafHGfa..aECa......",  // 31
  "...........fIXXWWWkPPPNOOPNONNNNKkBAAa.ffffBaaECa.......",  // 32
  "...........fIXXWWWkPPPNOOPNONNNKkBBAAa..aCCfIIHHGf......",  // 33
  "...........fIXXWWkPPPPNOOPNNNNNKkBAAAa...aCCBvWv........",  // 34
  "............fIXXWkPPPPNOPNONNNNKkXXXXa....aaaaaaa.......",  // 35
  "............fIXXWkPPPPNOPNNNNNKkaaaaaa.....aDDCCBa......",  // 36
  "............fIXXWkPPPPNOPNNNNNKkOOOONk.....aDCCBAa......",  // 37
  "............fIXXWkPPPPNOPNNNNNKkOOONNk.....aCBBAAa......",  // 38
  "............fIXXkPPOOPNOPNNNNKkOOONNNk......aaaaa.......",  // 39
  "............fIXXkPPOPNOPNNNNNKkOOONNNNk......vWv........",  // 40
  "............fIHXkPPOPKOPKNNNNKkONNNNNNk.....fHGf........",  // 41
  ".............fIXkPPOPKOPKNNNKkONNNNNNKk......ff.........",  // 42
  ".............fIXkPPOPKOPKNNNKkNNNNNNKKk.................",  // 43
  "..............fIkPPOPKOPKNNNKkNNNNNKKKk.................",  // 44
  "..............fkPPOOPKPKNNNKKkkkkkkkkkk.................",  // 45
  "...............kPPOOPKPKNNKKk..aDCCBa...................",  // 46
  "...............kPPOOPKPKNNKKk..aDCCBa...................",  // 47
  "...............kPPOPKOPKNNKKk..aGGGGa...................",  // 48
  "...............kPPOPKOPKNNKKk..aZZZZa...................",  // 49
  "..............kPOOOPKPKNNKKk...abbbba...................",  // 50
  "..............kPOOOPKPKNKKk....aDCCBa...................",  // 51
  "..............kPOOOPKPKKkka....aDCBBa...................",  // 52
  "..............kPOOOPKNKkBBa....aCCBBa...................",  // 53
  "..............kPOOOPKkkCBAa....aCCBBa...................",  // 54
  "..............kOOkkkkDCCBAa....aCCBBa...................",  // 55
  "..............kkk...aDCCBAa..aaaaaaaa...................",  // 56
  "..................aaaaaaaaa..aDDCCCCBa..................",  // 57
  "..................aDDCCCCBa..aDCCCCBBa..................",  // 58
  "..................aDCCCCBBa..aCCCCBBBa..................",  // 59
  "..................aCCCCBBBa..aCCCBBBAa..................",  // 60
  "..................aCCCBBBAa..aaaaaaaaa..................",  // 61
  "..................aaaaaaaaa.............................",  // 62
];

// ---- the idle loop, the front's rhythm and ms: a breath (everything above the skirt's hem, sword and shield with it,
// down a pixel), the plume's tail and the cape's outer edge sway; no face, so no glance or blink ----
const breath = (g) => shift(g, 0, 44, 0, 1);
// the plume's tail lifts a pixel to the right (box in BASE rows; dy follows a breath)
const plume = (g, dy = 0) => nudge(g, 33, 6 + dy, 40, 12 + dy, 1, 0);
// the cape's outer (left) edge swings a pixel out; the column it leaves is refilled from BASE
const hem = (g) => {
  const moved = nudge(g, 13, 44, 19, 57, -1, 0);
  return put(moved, 19, 44, BASE.slice(44, 58).map((r) => r[19]));
};

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breath(BASE), plume(breath(BASE), 1), hem(plume(BASE)), hem(BASE), BASE] },
};
