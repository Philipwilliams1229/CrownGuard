// Hero style round 7 (art/briefs/hero-style.md, "# Round 7", "The feet and the walk toward us"): Sir Aldric's FRONT walk,
// toward the camera, on the approved round 5 base (concept/hero-r5-aldric-base.js: everything above the surcoat's hem is
// the base pixel for pixel). The legs are new and hand-pixelled as stamps: a cuisse, a gold poleyn (straight, or raised
// toward us and seen whole), a greave with a shine under the knee, and seven sabatons (near, heel strike, under him,
// behind, push-off, hanging, reaching) with an ankle lame, an instep plate, a toe cap and a dark sole line; the far
// (shield-side) leg is drawn a tone darker. In the walk nothing travels sideways: each leg stays in its own column under
// its hip; a nearer foot is lower on the screen and a touch bigger, a foot behind higher and smaller; the swinging knee
// rises 3 rows (its thigh foreshortens), the shin hangs under it. The HEAD is its own stamp (HEAD, HEAD_X, HEAD_Y).
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 7: the front walk";
export const NOTE = "Walking straight at us: each leg in its own column, the swinging knee coming up toward us, the stepping foot landing lower and bigger, the trailing foot higher and smaller; new sabatons with a toe cap, instep plate and sole; a 1-px bob, hips and shoulders counter-rocking, plume and cape a frame behind.";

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
const move = (g, dx, dy) => grid((x, y) => at(g, x - dx, y - dy));
// a box moved by dy where what it leaves stays as it was (a 1-px stretch, never a hole)
const slide = (g, x0, y0, x1, y1, dy) => {
  if (!dy) return g;
  const moved = nudge(g, x0, y0, x1, y1, 0, dy);
  return lay(g, grid((x, y) => (x >= x0 && x <= x1 && y >= y0 + dy && y <= y1 + dy ? at(moved, x, y) : ".")));
};

// ---- the HEAD stamp: plume, helm, coif's top, face, chin (swap a new helmet in here) ----
export const HEAD_X = 19, HEAD_Y = 3;
export const HEAD = SRC.slice(HEAD_Y, 22).map((r) => r.slice(HEAD_X, 42));
const inHead = (x, y) => y >= HEAD_Y && y < HEAD_Y + HEAD.length && x >= HEAD_X && x < HEAD_X + HEAD[0].length;
const BODY = grid((x, y) => (inHead(x, y) ? "." : at(SRC, x, y)));

// ---- everything above the surcoat's hem (row 43), with the shield's tip, which hangs over the far thigh ----
const TIP = new Set(["32,44", "33,44", "34,44", "35,44", "36,44", "37,44", "38,44", "39,44", "33,45", "34,45", "35,45", "36,45", "37,45", "38,45",
  "33,46", "34,46", "35,46", "36,46", "37,46", "34,47", "35,47", "36,47", "37,47", "35,48", "36,48"]);
const UPPER = grid((x, y) => (y <= 43 || TIP.has(x + "," + y) ? at(BODY, x, y) : "."));
// the cape behind the legs: its own pixels right of the legs (from the base), its lining between and beside them
const CAPE = grid((x, y) => {
  if (y < 44 || TIP.has(x + "," + y)) return ".";
  if (x >= 36) return "NKk".includes(at(SRC, x, y)) ? at(SRC, x, y) : ".";
  if (x < 19) return ".";
  if (y <= 55) return x === 19 ? "k" : (x >= 34 ? "K" : "N");
  return y === 56 ? "k" : ".";
});

// ---- the legs, hand-pixelled stamps (lit from the upper left: D lit, C body, B shade, A deep, E shine; gold f I H G F J) ----
// A leg is 6 px wide: cuisse (thigh) rows, the gold poleyn (knee, 8 wide), the greave (shin) rows, the sabaton (foot).
const THIGH = ["aDDCBa", "aDCCBa"];                 // first row under the hem, then repeated
const SHIN = ["aDECBa", "aDECBa"];                  // the greave: a rounded tube, its shine left of the middle
const SHADE = "aBCBAa";                             // the greave's top row in the shadow of a raised knee
const KNEE = {
  n: [".fIIHGf.",                                   // the knee straight: a small winged poleyn
      "fIJIHGFf",
      ".fHGGFf."],
  up: [".fIJIHf.",                                  // the knee raised toward us: the cap seen whole, a row taller
       "fIJJIHGf",
       "fHIIHGFf",
       ".fGGGFf."],
};
// sabatons: [x offset from the leg, rows]; the first row is the narrow ankle, the last the sole line on the foot's ground row
const FOOT = {
  near: [-2, ["...fHGf...",   // the foot nearest us, flat: a gold ankle rim, the ankle lame, the lit instep plate (its
              "..aDDCBa..",   // widest), the toe cap's darker front face rounding off toward us, the sole
              ".aEDDCCBa.",
              "aDDDCCCBAa",
              "aBCCCBBBAa",
              ".aCCBBBAa.",
              "..aaaaaa.."]],
  heel: [-2, ["...fHGf...",   // heel strike: the toe tipped up, the leather sole showing under the toe cap
              "..aDDCBa..",
              ".aEDDCCBa.",
              "aDDDCCBBAa",
              ".aVWWWWVa.",
              "..aaaaaa.."]],
  mid: [-1, ["..fHGf..",       // flat, under him: a size smaller
             ".aDDCBa.",
             "aEDDCCBa",
             "aBCCBBAa",
             ".aCBBAa.",
             "..aaaa.."]],
  back: [0, [".fHGf.",         // flat, behind: smaller again
             "aEDCBa",
             "aBCBAa",
             ".aaaa."]],
  toe: [0, [".fHGf.",          // pushing off: the heel up, the foot pitched toe-down (the instep long, the toe tip small)
            "aEDCBa",
            "aDCCBa",
            ".aCBa.",
            "..aa.."]],
  hang: [0, [".fHGf.",         // lifted, hanging under the knee, toe down
             "aEDCBa",
             "aDCBAa",
             ".aBAa.",
             "..aa.."]],
  reach: [-1, ["..fHGf..",     // swinging down toward us: the toe up, the sole showing
               ".aDDCBa.",
               "aEDDCCBa",
               ".aVWWVa.",
               "..aaaa.."]],
};
const DARK = { E: "D", D: "C", C: "B", B: "A", J: "I", I: "H", H: "G", G: "F" };   // the far leg, a tone darker
const leg = (g, { x, hip, kneeOff, knee, sole, foot, far }) => {
  const kn = KNEE[knee], [fx, ft] = FOOT[foot], kTop = hip + kneeOff, fTop = sole - ft.length + 1;
  const rows = [];   // [x, y, row]
  for (let y = hip; y < kTop; y++) rows.push([x, y, THIGH[y === hip ? 0 : 1]]);
  for (let y = kTop + kn.length; y < fTop; y++) rows.push([x, y, y === kTop + kn.length ? (knee === "up" ? SHADE : SHIN[0]) : SHIN[1]]);
  rows.push(...kn.map((r, j) => [x - 1, kTop + j, r]));
  rows.push(...ft.map((r, j) => [x + fx, fTop + j, r]));
  for (const [rx, ry, r] of rows) g = put(g, rx, ry, [far ? [...r].map((c) => DARK[c] || c).join("") : r]);
  return g;
};
// the phases of one leg's step (8, one a frame): knee's rows below the hip, its stamp, the sole's row, the sabaton
const PH = [
  { kneeOff: 4, knee: "n", sole: 62, foot: "heel" },    // 0 contact: the heel comes down nearest us, the lowest on screen
  { kneeOff: 4, knee: "n", sole: 62, foot: "near" },    // 1 down: flat, taking the weight
  { kneeOff: 4, knee: "n", sole: 62, foot: "mid" },     // 2 under him
  { kneeOff: 4, knee: "n", sole: 61, foot: "back" },    // 3 behind: higher on screen, smaller (its heel about to lift)
  { kneeOff: 3, knee: "n", sole: 60, foot: "toe" },     // 4 push-off: the heel lifts, the knee bends
  { kneeOff: 2, knee: "up", sole: 59, foot: "hang" },   // 5 lifted: the knee comes up toward us
  { kneeOff: 1, knee: "up", sole: 58, foot: "hang" },   // 6 passing: the knee highest, the foot hanging under it
  { kneeOff: 2, knee: "up", sole: 62, foot: "reach" },  // 7 reaching: the foot swings down toward us, toe up
];
const LX = 21, RX = 30;   // the walk's two legs, each in its own column under its hip (the idle stands wider: 19)
const legs = (g, l, r, hipL, hipR, lx = LX) => {
  const A = { x: lx, hip: hipL, ...l, far: false }, B = { x: RX, hip: hipR, ...r, far: true };
  return B.sole > A.sole ? leg(leg(g, A), B) : leg(leg(g, B), A);   // the nearer foot (lower on screen) drawn last
};

// ---- one walk frame ----
// f: 0-7. The left leg runs PH[f], the right PH[f + 4]: frames 0 and 4 are contacts, 1 / 5 the down (the body a row lower),
// 2 / 6 the passing, 3 / 7 the up (a row higher). Counter-rock: while a leg carries him (its phases 1-3) that side's hip is
// up and its shoulder down, the swinging side's hip down a row (the skirt's half and the thigh) and its shoulder up.
const BOB = [0, 1, 0, -1];
const PLUME = [0, 1, 1, 0, 0, 1, 1, 0];     // the plume's tail lifts a frame after each drop
const CAPEX = [-1, 0, 1, 1, 1, 0, -1, -1];  // the cape's hem swings a frame behind the hips
const walkFrame = (f) => {
  const bob = BOB[f % 4], lStance = f >= 1 && f <= 3, rStance = f >= 5;
  const dropL = rStance ? 1 : 0, dropR = lStance ? 1 : 0;
  let g = legs(move(CAPE, 0, bob), PH[f], PH[(f + 4) % 8], 44 + bob + dropL, 44 + bob + dropR);
  let up = UPPER;
  if (lStance) up = slide(up, 6, 8, 20, 41, 1);                                // the sword side's shoulder and arm down
  if (rStance) up = slide(slide(up, 29, 22, 31, 41, 1), 32, 22, 44, 48, 1);    // the shield side's
  if (dropL) up = slide(up, 19, 36, 26, 43, 1);                                // the swinging hip's half of the skirt
  if (dropR) up = slide(up, 27, 36, 31, 43, 1);
  up = move(up, 0, bob);
  g = lay(g, up);
  // the cape's hem, a frame behind the body; only cloth moves and nothing leaves a hole
  const cx = CAPEX[f];
  if (cx) g = lay(g, grid((x, y) => (y >= 46 + bob && y <= 57 && x >= 40 && x <= 48 && "NKk".includes(at(g, x - cx, y)) ? at(g, x - cx, y) : ".")));
  g = put(grid((x, y) => (inHead(x, y - bob) ? "." : at(g, x, y))), HEAD_X, HEAD_Y + bob, HEAD);
  if (PLUME[f]) g = nudge(g, 34, 6 + bob, 41, 11 + bob, 1, 0);
  return g;
};
const WALK = [0, 1, 2, 3, 4, 5, 6, 7].map(walkFrame);

// ---- the idle: the round 5 base's loop, standing on the new greaves and sabatons (the stance as wide as the base's,
// the far foot a row higher, as the base's) ----
const STAND = put(lay(legs(CAPE, PH[1], { ...PH[2], sole: 61 }, 44, 44, 19), UPPER), HEAD_X, HEAD_Y, HEAD);
const breath = (g) => shift(g, 0, 43, 0, 1);   // everything above the hem down a pixel
const plumeI = (g, dy = 0) => nudge(g, 34, 6 + dy, 41, 11 + dy, 1, 0);
const hem = (g) => put(nudge(g, 42, 40, 48, 58, 1, 0), 42, 40, STAND.slice(40, 59).map((r) => r[42]));
const blink = (g) => put(g, 22, 16, ["SS..SSS", "tt..ttt"]);
const glance = (g) => put(g, 22, 16, ["qq..qqt", "pe..pee"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [STAND, breath(STAND), plumeI(breath(STAND), 1), glance(hem(plumeI(STAND))), glance(hem(STAND)), blink(STAND)] },
  walk: { ms: 800, frames: WALK },
};
