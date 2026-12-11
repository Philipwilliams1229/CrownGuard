// Hero style round 3 (art/briefs/hero-style.md, "# Round 3"): Sir Aldric the Steadfast, version 3, "a second eye".
// Built from a copy of concept/hero-r2-aldric-o1.js (the approved Detailed 1): same palette, ramps, outline, head and stance.
// Changed: the sword is carried 4 px further out so the far arm shows whole (upper arm, couter, vambrace, gold cuff, a
// knuckled gauntlet); the dark bracket on the upper chest is gone (gold V collar, deep-red surcoat edge, soft shade under
// the gorget); a level mouth; the skirt a row shorter and the shins a row longer, the cape dark between the legs; the
// breath moves the whole upper body, sword and shield with it. Below is the base file's own header.
// Hero style round 2: Sir Aldric, round 3, version 3, "the detailed RPG style".
// The new references' way of drawing (about three heads tall, a three-quarter turn with weight in the stance, a tinted
// near-black line round every part, 4-5 tones a material in clusters that follow the form, detail everywhere) on OUR
// Aldric: steel plate lit from the upper left on today's ramp (#98a2b6 body, a lit top, a shaded right, a white shine),
// gold trim, a red surcoat, cape and plume, an open-faced helm with a gold brow band, a kite shield, a longsword.
// He stands turned a little to screen-left (toward the sun): the far (sword) shoulder narrower, the near (shield) side
// nearer; the far foot steps forward. BASE is one hand-finished grid (62 rows of 56; written by a scratch painter that lays shaded parts and outlines them, then hand-finished: face, hilt, trims); the idle frames are made from it.
import { put, nudge, shift } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 3, version 3";
export const NOTE = "Detailed 1's Aldric with a second eye on its weak spots: the sword carried further out on a whole arm with a knuckled gauntlet, a clean chest with a gold V collar, a level mouth, longer shins, and a breath that moves the whole upper body.";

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

const BASE = [
  "........................................................",  // 0
  "........................................................",  // 1
  "........................................................",  // 2
  "............................kkkkkkkkkk..................",  // 3
  "...........................kQQQQQPPOOOkk................",  // 4
  "...........................kOPPQPPOOPONk................",  // 5
  "............................kOOOOONNNOONkk..............",  // 6
  "............................aaafffOOkONPONk.............",  // 7
  "..........................aaEDEBffak.kONONk.............",  // 8
  ".....a...................aDEEDEBCCBa.kONNNk.............",  // 9
  ".....aa.................aDEEDDDBCCBBa.kkkk..............",  // 10
  ".....aEa................aEEEDDDBCCBBa...................",  // 11
  ".....aDEa..............afIJIIHHHHHGGFf..................",  // 12
  ".....aDEa..............afHHHHHHGGGJFFf..................",  // 13
  ".....aBDa..............aCRRRRRRRRUaBAa..................",  // 14
  "......aCEa.............aCttSStttsRaBAa..................",  // 15
  "......aCEa.............aCqeTSeqeSRaBAa..................",  // 16
  "......aBCE.............aCpRTSRpRSRaBAa..................",  // 17
  ".......aCEa............aCSSTRSSSRUaBAa..................",  // 18
  ".......aCEa............aCSSSSSSSRUaBAa..................",  // 19
  "........BCEa...........aaSSuuRSSRUaAAa..................",  // 20
  "........aCEa............arSTTRUraaZZa...................",  // 21
  "........aCDa............acccbbbbbZZYaaaaa...............",  // 22
  ".........aCEa.......aaaaaZbbbbbZZaaaDEDDCaa.............",  // 23
  ".........aCEa......aEEDDaDDBAADBaCaEEDDCCBa.............",  // 24
  ".........aBCEa....aEDDCCJDEEDDDBCaEDDCCCEBBa............",  // 25
  "..........aCEa....aDCCCCaDIDDDDHCaDCCCCCBBAa............",  // 26
  "..........aCDa....aIICCBaDPIDDHONaICCCBBBAGa............",  // 27
  "...........aCEa....aaHHHaDKPIHOONaaABBBAAAa.............",  // 28
  "...........aCEa....aDCCBaCKPPOOONkkkkkkkkkkkk...........",  // 29
  "...........aBDE..ffaDCCBaCKPPOONkJJJIIIIIIHHHk..........",  // 30
  "............aDfffIfaDCBBaCKPOOONkJQQQQQPPOOOHk..........",  // 31
  "...........ffIIHHGfaDCBAaBKPOONNkJQQQQPPPOOOHk..........",  // 32
  "..........fIHHGGff.aCCBAaBKOPOONkIQQIQIPIOONHk..........",  // 33
  "..........fGGfaaaaaaADEDaBKOPONNkIQQIHIHGOONHk..........",  // 34
  "...........ffEEDCBHDCDECaBKOOONKkIQQHHHGGOONHk..........",  // 35
  "............aBBBAAGCCCDBavvfIIfvkIHPGGGGFOONGk..........",  // 36
  "............aEDDCBHCBBCAavvfHGfvkIPPPPPOOONNGkk.........",  // 37
  "............aCBBAAGBAaaa.kQQPPPOkHHPPPHOOONGGkk.........",  // 38
  ".............aavWvaaa...kPPNPPOOOkNPPPGOONNGkKk.........",  // 39
  "...............fIf......kPPNOOOkOkNHOOFOONGGkNKk........",  // 40
  "...............fGf......kOONOOOkNNNHOOOONNFkKKNk........",  // 41
  "................f.....kkIIIIHHHkHHkGGOOONFFkKKNKk.......",  // 42
  "......................kkkkkkkkkkkkkkGGONFFkKKKKNk.......",  // 43
  "......................kKaCCCBaKKKaCCkGOFFkKKKKKNk.......",  // 44
  "......................kaCBaaaKKKKaCCkFFFkKNKKKKKk.......",  // 45
  "......................kaffBBaKKKKaBaakFFkKNKKKKKNk......",  // 46
  "......................ffIHffKKKKKafffGkkKKKNKKKKNk......",  // 47
  "......................fIHHHGfKKKffIHHGfKKKKNKKKKKk......",  // 48
  "......................ffHGffKKKKfIHHGGfKKKKNKKKKKk......",  // 49
  "......................aDffBaKKKKKfffffKKKKKKNKKKKk......",  // 50
  "......................aDCCBaKKKKKaDCCaKKKKKKNKKKKKk.....",  // 51
  "......................aDCBaKKKKKKaDCCaKKKKKKNKKKKKk.....",  // 52
  "......................aDCBaKKKKKKaDCCaKKKKKKNKKKKKk.....",  // 53
  "......................aDCBaKKKKKKKaCCaKKKKKKKKKKKKk.....",  // 54
  "......................aDCBakkkkKKKaCBakkkkkKKKKkkk......",  // 55
  "......................aCCBa....aaaaaaa.....kkkk.........",  // 56
  "...................aaaaaaaa...aEDDCCCBa.................",  // 57
  "..................aEDDCCCBa...aDBBCCBBa.................",  // 58
  "..................aDDBBCBBa..aCCCCBBBAa.................",  // 59
  ".................aCCCCCBBAAa.aaaaaaaaaaa................",  // 60
  ".................aaaaaaaaaaa............................",  // 61
];

// ---- the idle loop: a breath (everything above the skirt hem down a pixel, sword and shield with it; the thighs give
// up a row), the plume lagging and swaying, the cape hem swinging, a blink ----
const breath = (g) => shift(g, 0, 43, 0, 1);
// the plume's tail lifts a pixel to the right (dy follows a breath)
const plume = (g, dy = 0) => nudge(g, 37, 6 + dy, 44, 11 + dy, 1, 0);
// the cape's back edge swings a pixel out; the column it leaves is refilled from BASE so no hole opens
const hem = (g) => {
  const moved = nudge(g, 45, 40, 51, 57, 1, 0);
  return put(moved, 45, 40, BASE.slice(40, 58).map((r) => r[45]));
};
// the blink: both lids down (far eye 2 px, near eye 3 px)
const blink = (g) => put(g, 25, 16, ["SS..SSS", "UU..UUU"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breath(BASE), plume(breath(BASE), 1), hem(plume(BASE)), hem(BASE), blink(BASE)] },
};
