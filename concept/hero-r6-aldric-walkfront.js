// Hero style round 6, step 3 (art/briefs/hero-style.md, "# Round 6"): Sir Aldric's FRONT walk, toward the camera, on the
// approved round 5 base (concept/hero-r5-aldric-base.js, copied here pixel for pixel: BASE below is BODY + HEAD).
// The HEAD (plume, helm, face, chin; BASE rows 3-21, cols 19-41) is its own stamp laid with `put` at (HEAD_X, HEAD_Y + dy)
// in every frame, so a new helmet swaps in by replacing HEAD alone. The legs are cut into stamps (each leg's thigh + knee,
// and its shin + foot) laid over a backdrop of the cape's lining; the upper body (rows 0-43 and the shield's tip) is laid
// over them, so a lifted leg slides up under the surcoat's hem.
// The walk: 8 frames of 105 ms, two steps: contact, down (the 1-px bob), pass (the swing foot lifted, sole showing, knee
// toward us), up; the planted foot stays on the ground line (the last row) and slides back a row as he passes over it;
// the side over the planted foot drops a pixel (the sword arm, or the shield and its pauldron); the plume's tail and the
// cape's hem follow a frame late.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 6: the front walk";
export const NOTE = "The approved round 5 front walking toward us: feet alternate (the far one higher on screen, a lifted one shows its sole), a 1-px bob on the down frames, the shoulders counter-rock, sword and shield carried as in the idle, plume and cape a frame behind.";

export const LEGEND = {
  // steel plate (and the blade): deep, shade, body (today's #98a2b6 family), lit, shine; line
  A: "#4a5168", B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb", a: "#20243a",
  // gold trim: deep, shade, body, lit, shine; line
  F: "#7a5418", G: "#ad822c", H: "#d9b24a", I: "#f6d870", J: "#fff3bc", f: "#382208",
  // red cloth (surcoat, cape, plume, shield field): deep, shade, body, lit, shine; line
  K: "#5c1428", N: "#8c2236", O: "#ba3444", P: "#dc5460", Q: "#f2888a", k: "#30081a",
  // skin: deep, shade, body, lit; line
  U: "#9a5a46", R: "#c4866a", S: "#e8b990", T: "#f8d6b4", r: "#552a22",
  // leather (belt, grip): deep, body, lit; line
  V: "#2e1c12", W: "#5a3c28", X: "#86603e", v: "#1a0f08",
  // mail coif: deep, shade, body, lit
  Y: "#3c4256", Z: "#5a6176", b: "#7c849a", c: "#a0a8bb",
  // eyes: white, iris, pupil; brows / hair: body, shade; mouth
  e: "#f6f2ea", p: "#3c4c7c", q: "#141020", s: "#6a4428", t: "#3c2416", u: "#9c4840",
};

const SRC = [   // the round 5 base, as approved (cut into HEAD and BODY below)
  "........................................................",  // 0
  "........................................................",  // 1
  "........................................................",  // 2
  ".........................kkkkkkkkkk.....................",  // 3
  "........................kQQQQQPPOOOkk...................",  // 4
  "........................kOPPQPPOOPONk...................",  // 5
  ".........................kOOOOONNNOONkk.................",  // 6
  ".........................aaafffOOkONPONk................",  // 7
  ".......................aaEDEBffak.kONONk................",  // 8
  "......a...............aDEEDEBCCBa.kONNNk................",  // 9
  "......aa.............aDEEDDDBCCBBa.kkkk.................",  // 10
  "......aEa............aEEEDDDBCCBBa......................",  // 11
  "......aDEa..........afIJIIHHHHHGGFf.....................",  // 12
  "......aDEa..........afHHHHHHGGGJFFf.....................",  // 13
  "......aBDa..........aCsRRRRssRUaBAa.....................",  // 14
  ".......aCEa.........aCttSSttttRaBAa.....................",  // 15
  ".......aCEa.........aCtqTSeqtSRaBAa.....................",  // 16
  ".......aBCE.........aCepTSepeSRaBAa.....................",  // 17
  "........aCEa........aCSSTRSSSRUaBAa.....................",  // 18
  "........aCEa........aCSSSRSSSRUaBAa.....................",  // 19
  ".........BCEa.......aaSSUuuRRUaaAAa.....................",  // 20
  ".........aCEa........arSTTRUraaZZa......................",  // 21
  ".........aCDa........acccbbbbbZZYaaaaa..................",  // 22
  "..........aCEa...aaaaaYYbbbbZZaaaDEDDCaa................",  // 23
  "..........aCEa..aEEDDaDDZYYDBaCaEEDDCCBa................",  // 24
  "..........aBCEaaEDDCCJDDDDDDBCaEDDCCCEBBa...............",  // 25
  "...........aCEaaDCCCCaDDDDDDBCaDCCCCCBBAa...............",  // 26
  "...........aCDaaIICCBaDfHHGDBkaICCCBBBAGa...............",  // 27
  "............aCEaaaHHHaDfIPPPOOGaABBBAAAaCBa.............",  // 28
  "............aCEaaCCBBaCkIIPHOGkkkkkkkkkkkkBa............",  // 29
  "............aBDEaDCBAaCkIIHHHGJJJIIIIIIHHHkCa...........",  // 30
  ".............aDfIaCBAaCkHGGGGFJQQQQQPPOOOHkDBa..........",  // 31
  "............ffIIHaCBAaakHOOOFkJQQQQPPPOOOHkCAa..........",  // 32
  "...........fIHHGaBAAAaakHOOOFkIQQIQIPIOONHkaa...........",  // 33
  "...........fGGfWEEDDCaakHOOOFkIQQIHIHGOONHk.............",  // 34
  "............ffaaDDCCBaOkHOONFkIQQHHHGGOONHk.............",  // 35
  "................aCBBAavvfIIfvkIHPGGGGFOONGk.............",  // 36
  ".................avWvOvvfHGfvkIPPPPPOOONNGkk............",  // 37
  "..................vWvOkQQPPPOkHHPPPHOOONGGkk............",  // 38
  "..................fIfkPPNPPOOOkNPPPGOONNGkKk............",  // 39
  "..................fGfkPPNPOOkOkNOOOGOONNGkOKk...........",  // 40
  "...................fNkPPNOOOkOkNHOOFOONGGkNKk...........",  // 41
  "...................kkIIIIHHHkHHkHOOOONNFkKKNk...........",  // 42
  "...................kkkkkkkkkkkkkGGOOONFFkKKNKk..........",  // 43
  "...................kNaDDDCaNNNaDkGGONFFkKKKKNk..........",  // 44
  "...................kNaCCCBaNNNaCCkGOFFkKKKKKNk..........",  // 45
  "...................kaCBaaaNNNNaCCkFFFkKNKKKKKk..........",  // 46
  "...................kaffBBaNNNNaBaakFFkKNKKKKKNk.........",  // 47
  "...................ffIHffNNNNNafffGkkKKKNKKKKNk.........",  // 48
  "...................fIHHHGfNNNffIHHGfKKKKNKKKKKk.........",  // 49
  "...................ffHGffNNNNfIHHGGfKKKKNKKKKKk.........",  // 50
  "...................aDffBaNNNNNfffffKKKKKKNKKKKk.........",  // 51
  "...................aDCCBaNNNNNaDCCaKKKKKKNKKKKKk........",  // 52
  "...................aDCBaNNNNNNaDCCaKKKKKKNKKKKKk........",  // 53
  "...................aDCBaNNNNNNaDCCaKKKKKKNKKKKKk........",  // 54
  "...................aDCBaNNNNNNNaCCaKKKKKKKKKKKKk........",  // 55
  "...................aDCBakkkkNNNaCBakkkkkKKKKkkk.........",  // 56
  "...................aCCBa....aaaaaaa.....kkkk............",  // 57
  "................aaaaaaaa...aEDDCCCBa....................",  // 58
  "...............aEDDCCCBa...aDBBCCBBa....................",  // 59
  "...............aDDBBCBBa..aCCCCBBBAa....................",  // 60
  "..............aCCCCCBBAAa.aaaaaaaaaaa...................",  // 61
  "..............aaaaaaaaaaa...............................",  // 62
];

const W = SRC[0].length, H = SRC.length;
const at = (g, x, y) => (g[y] && g[y][x]) || ".";
const grid = (fn) => Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => fn(x, y)).join(""));
const lay = (under, over) => grid((x, y) => (at(over, x, y) !== "." ? at(over, x, y) : at(under, x, y)));

// ---- the HEAD stamp: plume, helm, coif's top, face, chin ----
export const HEAD_X = 19, HEAD_Y = 3;
export const HEAD = SRC.slice(HEAD_Y, 22).map((r) => r.slice(HEAD_X, 42));
const inHead = (x, y) => y >= HEAD_Y && y < HEAD_Y + HEAD.length && x >= HEAD_X && x < HEAD_X + HEAD[0].length;
const BODY = grid((x, y) => (inHead(x, y) ? "." : at(SRC, x, y)));
const BASE = put(BODY, HEAD_X, HEAD_Y, HEAD);   // = SRC, pixel for pixel

// ---- the cut below the surcoat's hem (row 43) ----
const CLOTH = "NKk";
// the shield's tip, which hangs over the near thigh
const TIP = new Set(["32,44", "33,44", "34,44", "35,44", "36,44", "37,44", "38,44", "39,44", "33,45", "34,45", "35,45", "36,45", "37,45", "38,45",
  "33,46", "34,46", "35,46", "36,46", "37,46", "34,47", "35,47", "36,47", "37,47", "35,48", "36,48"]);
const legOf = (x, y) => {
  if (y < 44 || TIP.has(x + "," + y)) return null;
  const c = at(SRC, x, y); if (c === "." || CLOTH.includes(c)) return null;
  if (x >= 14 && (x <= 25 || (x === 26 && y <= 56))) return "L";
  if (x >= 26 && x <= 36) return "R";
  return null;
};
// each leg in two stamps: thigh + knee (L rows 44-50, R 44-51), shin + foot below
const part = (side, upper) => grid((x, y) => (legOf(x, y) === side && (y <= (side === "L" ? 50 : 51)) === upper ? at(SRC, x, y) : "."));
const L_UP = part("L", true), L_LO = part("L", false), R_UP = part("R", true), R_LO = part("R", false);
// what shows behind a leg: the cape's lining between the legs, its hem, empty below
const BACK = grid((x, y) => {
  if (y < 44) return ".";
  const side = legOf(x, y);
  if (!side) return TIP.has(x + "," + y) ? "N" : at(SRC, x, y);
  if (side === "L") return y <= 46 && x >= 20 ? "N" : (x >= 24 && y <= 55 ? "N" : ".");
  return y <= 55 ? (x >= 35 ? "K" : "N") : (y === 56 ? "k" : ".");
});
// everything above the hem, with the shield's tip
const UPPER = grid((x, y) => (y <= 43 || TIP.has(x + "," + y) ? at(BODY, x, y) : "."));

const move = (g, dx, dy) => grid((x, y) => at(g, x - dx, y - dy));
// a box moved by dy where what it leaves stays as it was (a 1-px stretch, never a hole)
const slide = (g, x0, y0, x1, y1, dy) => {
  if (!dy) return g;
  const moved = nudge(g, x0, y0, x1, y1, 0, dy);
  return lay(g, grid((x, y) => (x >= x0 && x <= x1 && y >= y0 + dy && y <= y1 + dy ? at(moved, x, y) : ".")));
};
// a lifted foot shows its sole: the foot's bottom row of steel turns to the leather sole (dark at its ends), the outline kept
const sole = (g) => {
  let low = -1; g.forEach((r, y) => { if (/[^.]/.test(r)) low = y; });
  if (low < 1) return g;
  return g.map((r, y) => (y !== low - 1 ? r : r.replace(/[A-E]+/g, (m) => (m.length < 3 ? "V".repeat(m.length) : "V" + "W".repeat(m.length - 2) + "V"))));
};
// one leg: thigh + knee moved by k rows, shin + foot by f rows (f < k: the foot comes up under the knee, which stays in front)
const leg = (UP, LO, k, f, lifted, dx = 0) => lay(move(lifted ? sole(LO) : LO, dx, f), move(UP, dx, k));

// one walk frame.  l / r: each foot's place, in rows above the ground line ("front" 0, "back" 1, lifted 2-3; the right foot
// stands a row higher in the base, so its offsets are one more; the lifted foot (3) also swings a column in under him).  bob: the body down a row.  rockS / rockN: the sword side /
// the shield side down a row.  plume: the plume's tail [dx, dy].  cape: the cape's hem dx.
const LEG = { 0: [0, 0], 1: [-1, -1], 2: [-1, -2], 3: [-1, -3] };
const frame = ({ l, r, bob = 0, rockS = 0, rockN = 0, plume = [0, 0], cape = 0 }) => {
  const [lk, lf] = LEG[l], [rk, rf] = LEG[r];
  let g = lay(BACK, leg(L_UP, L_LO, lk, lf, l >= 2, l === 3 ? 1 : 0));   // a lifted foot swings in under the body
  g = lay(g, leg(R_UP, R_LO, rk + 1, rf + 1, r >= 2, r === 3 ? -1 : 0));
  let up = slide(UPPER, 6, 8, 20, 41, rockS);           // the far (sword) arm and the sword
  up = slide(slide(up, 29, 22, 31, 41, rockN), 32, 22, 44, 48, rockN);   // the near pauldron, the shield arm and the shield
  up = move(up, 0, bob);
  g = lay(g, up);
  // the cape's hem swings, a frame behind the body; its inner column is kept so no hole opens
  if (cape) g = lay(g, grid((x, y) => (y >= 46 + bob && y <= 57 && x >= 40 && x <= 48 && at(g, x - cape, y) !== "." && CLOTH.includes(at(g, x - cape, y)) ? at(g, x - cape, y) : ".")));
  // the head, on the body
  g = put(grid((x, y) => (inHead(x, y + 0) && y - bob >= HEAD_Y ? "." : at(g, x, y))), HEAD_X, HEAD_Y + bob, HEAD);
  if (plume[0] || plume[1]) g = nudge(g, 34, 6 + bob, 41, 11 + bob, plume[0], plume[1]);
  return g;
};

const WALK = [
  frame({ l: 0, r: 1, plume: [0, 0], cape: -1 }),                  // 1 contact, left foot forward
  frame({ l: 0, r: 1, bob: 1, rockS: 1 }),                         // 2 down
  frame({ l: 0, r: 3, rockS: 1, plume: [0, 1], cape: 1 }),         // 3 pass: the right foot lifted
  frame({ l: 0, r: 2, plume: [1, 0], cape: 1 }),                   // 4 up: it swings down toward us
  frame({ l: 1, r: 0, cape: 1 }),                                  // 5 contact, right foot forward
  frame({ l: 1, r: 0, bob: 1, rockN: 1 }),                         // 6 down
  frame({ l: 3, r: 0, rockN: 1, plume: [0, 1], cape: -1 }),        // 7 pass: the left foot lifted
  frame({ l: 2, r: 0, plume: [1, 0], cape: -1 }),                  // 8 up
];

// ---- the idle loop, as the round 5 base has it ----
const breath = (g) => shift(g, 0, 43, 0, 1);   // everything above the hem down a pixel
const plumeI = (g, dy = 0) => nudge(g, 34, 6 + dy, 41, 11 + dy, 1, 0);
const hem = (g) => put(nudge(g, 42, 40, 48, 58, 1, 0), 42, 40, BASE.slice(40, 59).map((r) => r[42]));
const blink = (g) => put(g, 22, 16, ["SS..SSS", "tt..ttt"]);
const glance = (g) => put(g, 22, 16, ["qq..qqt", "pe..pee"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breath(BASE), plumeI(breath(BASE), 1), glance(hem(plumeI(BASE))), glance(hem(BASE)), blink(BASE)] },
  walk: { ms: 105, frames: WALK },
};
