// Hero style round 7 (the round 6 side walk with new sabatons and passing frames), from round 6, step 3 (art/briefs/hero-style.md, "# Round 6"): Sir Aldric's SIDE walk, facing LEFT, on the r6 side
// (concept/hero-r6-aldric-side.js; its HEAD_L and BODY_L are copied here pixel for pixel). Concept only, nothing in src/.
// CLIPS.idle = the side's LEFT idle (imported, unchanged). CLIPS.walk = 8 frames over 800 ms, a stride in place:
//   1 far leg contact (heel strikes, near toe pushes off)   2 down (1-px bob, far knee bends)   3 pass (near leg swings by)
//   4 up                                                   5 near leg contact                  6 down   7 pass   8 up
// The planted foot slides back ~3 px a frame on the ground line (row 62); the far leg is a tone darker.
// Stamps (all laid per frame, so each can be swapped): HEAD (= HEAD_L) at (HEAD_X 14, HEAD_Y 3) + the bob; each leg from
// THIGH / KNEE / SHIN / FOOT stamps along a hip -> knee -> ankle line (PH: the eight phases); the shield's point
// SHIELD_TIP at (16, 43); the lower cape (rows 43-57, cols 31+). The upper body is the side's rows 0-42. The shield arm
// swings a pixel with the far leg, the sword arm (fist and blade) a pixel against it; the plume's top and the cape's hem
// lag the bob a frame. Draw order: cape, far leg, near leg, upper body, shield point, head.
// Round 7 (the owner: "The feet also look bad"): the sabatons redrawn (FOOT / HEELDOWN / TOEDOWN, 13 wide: a pointed toe
// cap, a lit instep plate with a lame edge, a heel, a dark leather sole, a shaded ankle join under the greave), and the
// passing frames (3 and 7) re-posed: the swinging knee forward and low under the shield's point, its shin slanting back,
// its foot hanging up behind the standing shin.
import { put, shift, nudge } from "./hero-r1-kit.js";
import { LEFT, CLIPS as SIDE } from "./hero-r6-aldric-side.js";

export const NAME = "Sir Aldric, round 7: the side walk (facing left)";
export const NOTE = "The r6 side walking left in place: contact, down, pass, up for each leg, heel strike and toe push-off, the far leg a tone darker, a 1-px bob on the two down frames, shield and sword arms counter-swinging a pixel, plume and cape a frame behind.";

export const LEGEND = {
  // steel plate and blade: deep, shade, body, lit, shine; line
  A: "#4a5168", B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb", a: "#20243a",
  // gold trim (brow band, knees, shield rim, fist): deep, shade, body, lit, shine; line
  F: "#7a5418", G: "#ad822c", H: "#d9b24a", I: "#f6d870", J: "#fff3bc", f: "#382208",
  // red cloth (surcoat, cape, plume, shield field): deep, shade, body, lit, shine; line
  K: "#5c1428", N: "#8c2236", O: "#ba3444", P: "#dc5460", Q: "#f2888a", k: "#30081a",
  // skin: deep, shade, body, lit; line
  U: "#9a5a46", R: "#c4866a", S: "#e8b990", T: "#f8d6b4", r: "#552a22",
  // leather (belt, grip): deep, body, lit; line
  V: "#2e1c12", W: "#5a3c28", X: "#86603e", v: "#1a0f08",
  // mail: deep, shade, body, lit
  Y: "#3c4256", Z: "#5a6176", b: "#7c849a", c: "#a0a8bb",
  // eye white, iris; brow / hair body, shade; pupil q; mouth u
  e: "#f6f2ea", p: "#3c4c7c", q: "#141020", s: "#6a4428", t: "#3c2416", u: "#9c4840",
};

// the head, facing left (laid at x 14, row 3)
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
];

// the body facing left, no head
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

// ---------- the walk ----------
export const W = BODY_L[0].length, H = BODY_L.length;   // 48 x 63, ground (soles) on row 62
export const HEAD = HEAD_L, HEAD_X = 14, HEAD_Y = 3;      // the head stamp: swap HEAD for a new helmet
const at = (g, x, y) => (g[y] && g[y][x]) || ".";
const blank = () => Array.from({ length: H }, () => Array(W).fill("."));
const out = (m) => m.map((r) => r.join(""));
const plot = (m, x, y, ch) => { if (ch !== "." && ch !== " " && m[y] && x >= 0 && x < W) m[y][x] = ch; };
const stamp = (m, x, y, rows) => rows.forEach((r, j) => [...r].forEach((ch, i) => plot(m, x + i, y + j, ch)));

// the far leg is a tone darker than the near one
const DARK = { E: "D", D: "C", C: "B", B: "A", A: "A", J: "I", I: "H", H: "G", G: "F", F: "F" };
const darken = (rows) => rows.map((r) => [...r].map((c) => DARK[c] || c).join(""));

// leg stamps (near tones). The shaft is 7 wide; x below is its left column.
const THIGH = ["aDEDCBa", "aDDDCBa"];
const KNEE = [   // the gold poleyn, 8 wide (one column ahead of the shaft: the knee cap juts forward)
  ".afffffa",
  "affIIHGf",
  "fHIJHGFf",
  ".fIIHGFf",
  "..fffffa",
];
const SHIN = ["aDEDBAa", "aDDCBAa", "aDDCBAa", "aDDCCBa"];
// sabatons: 13 wide, toes to the left, the shin standing on cols 4-10; every pose is 7 rows laid from the shin's last
// row - 1, so its last row is the sole on the ground line. Lit from the upper left: the instep's top and the toe cap's
// slope are the light; a dark leather sole (V) under a line.
const FOOT = [   // flat
  ".............",
  "....aCBBBAa..",   // the ankle join: a shaded band under the greave
  "...aDEEDDCBa.",   // the instep plate, lit on top
  "..aEDDBBBCBAa",   // the lame's edge; the heel at the back
  ".aEDDDDCCBBAa",   // the toe cap slopes down to its point
  "aEDCCCCBBBAAa",   // the point
  ".aaVVVVVVVVa.",   // the dark sole
];
const HEELDOWN = [   // heel strike / reaching: the toe raised two rows, the heel lowest
  ".............",
  "....aCBBBAa..",
  ".aaaDEEDDCBa.",
  "aEEDDDBBBCBAa",
  ".aDDDDCCBBBAa",
  "..aaVVCCBBAAa",
  "....aaVVVVVa.",
];
const TOEDOWN = [   // push-off / lifted behind: heel up, the toe lowest
  "....aCBBBAa..",
  "...aDEEDDCBAa",
  "..aEDDBBBCBAa",
  ".aEDDDCCBBVa.",
  "aEDDCCBBVVa..",
  "aDCCBVVVa....",
  ".aVVVa.......",
];
const FEET = { flat: FOOT, heel: HEELDOWN, up: HEELDOWN, toe: TOEDOWN, down: TOEDOWN };

// one leg: hip column hx, knee (kx, ky) = the knee stamp's top-left + 1, ankle (ax, ay) = the shin's last row
const leg = (m, far, { hx, kx, ky, ax, ay, foot }) => {
  const T = far ? darken(THIGH) : THIGH, Kn = far ? darken(KNEE) : KNEE, S = far ? darken(SHIN) : SHIN;
  const Fo = far ? darken(FEET[foot]) : FEET[foot];
  const lerp = (a, b, t) => Math.round(a + (b - a) * t);
  for (let y = 39; y < ky; y++) stamp(m, lerp(hx, kx, (y - 39) / Math.max(1, ky - 39)), y, [T[y === 43 ? 0 : 1]]);
  const s0 = ky + 4;
  for (let y = s0; y <= ay; y++) stamp(m, lerp(kx, ax, (y - s0) / Math.max(1, ay - s0)), y, [S[Math.min(S.length - 1, y - s0)]]);
  stamp(m, ax - 4, ay - 1, Fo);
  stamp(m, kx - 1, ky, Kn);
};

// a leg's eight phases (shaft columns relative to its hip): contact, down, pass, up, push-off, lift, swing, reach
const PH = [
  { kx: -5, ky: 46, ax: -8, ay: 57, foot: "heel" },
  { kx: -5, ky: 47, ax: -4, ay: 57, foot: "flat" },
  { kx: -1, ky: 46, ax: 0, ay: 57, foot: "flat" },
  { kx: 2, ky: 46, ax: 4, ay: 57, foot: "flat" },
  { kx: 4, ky: 46, ax: 7, ay: 57, foot: "toe" },
  { kx: 1, ky: 45, ax: 6, ay: 52, foot: "down" },
  { kx: -6, ky: 45, ax: 3, ay: 54, foot: "down" },   // pass: the knee ahead, the foot up behind the standing shin
  { kx: -7, ky: 45, ax: -8, ay: 54, foot: "up" },
];
const legAt = (hx, p) => ({ hx, kx: hx + p.kx, ky: p.ky, ax: hx + p.ax, ay: p.ay, foot: p.foot });

// the upper body (no head): rows 0-42 of the side; the shield's point and the lower cape are stamps of their own
const UPPER = BODY_L.map((r, y) => (y <= 42 ? r : ".".repeat(W)));
const SHIELD_TIP = [   // laid at (16, 43)
  "kkHONNGk",
  ".kHONGFk",
  "..kONGk.",
  "...kNk..",
  "....k...",
];
const CAPE = BODY_L.map((r, y) => [...r].map((ch, x) => (y >= 43 && y <= 57 && x >= 31 && "KONPQk".includes(ch) ? ch : ".")).join(""));
// the shield (rows 31-42, cols 15-25) and the sword arm (fist and blade, cols 3-12, rows 8-38) can each slide a pixel
const isShield = (x, y) => y >= 31 && y <= 42 && x >= 15 && x <= 25 && "kJIHGQPONF".includes(BODY_L[y][x]);
const slideShield = (g, dx) => {
  if (!dx) return g;
  const m = g.map((r) => [...r]);
  // what the shield leaves uncovered at its trailing edge takes the pixel just past that edge
  for (let y = 31; y <= 42; y++) for (let x = 15; x <= 25; x++) if (isShield(x, y)) m[y][x] = BODY_L[y][x - Math.sign(dx)];
  for (let y = 31; y <= 42; y++) for (let x = 15; x <= 25; x++) if (isShield(x, y)) m[y][x + dx] = BODY_L[y][x];
  return m.map((r) => r.join(""));
};
const slideSword = (g, dx) => {
  if (!dx) return g;
  const keep = dx < 0 ? 12 : 3;
  return put(nudge(g, 3, 8, 12, 38, dx, 0), keep, 8, BODY_L.slice(8, 39).map((r) => r[keep]));
};

const BOB = [0, 1, 0, 0, 0, 1, 0, 0];
const SH = [-1, -1, 0, 1, 1, 1, 0, -1];         // the shield arm swings with the far leg; the sword arm against it
const frame = (f) => {
  const m = blank(), b = BOB[f], lagB = BOB[(f + 7) % 8];
  // the lower cape lags the bob a frame and its hem flutters back a pixel after each step
  const hem = f % 4 === 2 || f % 4 === 3 ? 1 : 0;
  for (const dy of lagB ? [0, 1] : [0]) for (const dx of hem ? [0, 1] : [0]) CAPE.forEach((r, y) => [...r].forEach((ch, x) => plot(m, x + (y >= 48 ? dx : 0), y + dy, ch)));
  leg(m, true, legAt(22, PH[f]));                 // far leg (leads on frame 1), over the cape's hem: it never vanishes behind it
  leg(m, false, legAt(24, PH[(f + 4) % 8]));      // near leg
  let up = slideSword(slideShield(UPPER, SH[f]), -SH[f]);
  up = put(up, 16 + SH[f], 43, SHIELD_TIP);
  up = put(up, HEAD_X, HEAD_Y, HEAD);
  // the plume's top lags the bob: on a down frame it stays up a pixel (stretching)
  if (b && !lagB) up = put(nudge(up, 27, 3, 39, 5, 0, -1), 27, 5, up.slice(5, 6).map((r) => r.slice(27, 40)));
  if (b) up = shift(up, 0, 47, 0, 1);
  stamp(m, 0, 0, up);
  return out(m);
};
const WALK = Array.from({ length: 8 }, (_, f) => frame(f));

export const CLIPS = {
  idle: SIDE.idle,   // the r6 side's LEFT idle, unchanged
  walk: { ms: 800, frames: WALK },
};
