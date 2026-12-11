// Hero style round 2 (art/briefs/hero-style.md, "# Round 2"): Sir Aldric the Steadfast, attempt O1, "the detailed RPG style".
// The new references' way of drawing (about three heads tall, a three-quarter turn with weight in the stance, a tinted
// near-black line round every part, 4-5 tones a material in clusters that follow the form, detail everywhere) on OUR
// Aldric: steel plate lit from the upper left on today's ramp (#98a2b6 body, a lit top, a shaded right, a white shine),
// gold trim, a red surcoat, cape and plume, an open-faced helm with a gold brow band, a kite shield, a longsword.
// He stands turned a little to screen-left (toward the sun): the far (sword) shoulder narrower, the near (shield) side
// nearer; the far foot steps forward. BASE is one hand-finished grid (64 rows of 56); the idle frames are made from it.
import { put, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, attempt O1";
export const NOTE = "Aldric in the detailed RPG style: turned three-quarters toward the sun, the far foot forward, the longsword raised beside him and the red kite shield on the near arm; steel, gold and red each on a 4-5 step ramp lit from the upper left like today's figure, with a tinted near-black line round every part.";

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
  e: "#f6f2ea", p: "#3a5aa0", q: "#141020", s: "#6a4428", t: "#3c2416", u: "#9c4840",
};

const BASE = [
  "........................................................",  // 0
  "........................................................",  // 1
  "........................................................",  // 2
  ".........................kkkkkkkkkk.....................",  // 3
  "........................kQQQQQPPOOOkk...................",  // 4
  "........................kOPPPPPOOOONk...................",  // 5
  ".........................kOOOOOOONOONkk.................",  // 6
  ".........................aaafffOOkOONONk................",  // 7
  ".......................aaEEDfffak.kONNNk................",  // 8
  "......a...............aEEEEDDCCBa.kONNNk................",  // 9
  "......aa.............aEEEEEDDCCCBa.kkkk.................",  // 10
  "......aEa............aEEEEDDCCCCBa......................",  // 11
  "......aDEa..........aEEEEDDDCCCCBBa.....................",  // 12
  "......aDEa..........aEEDDDDCCCCBBBa.....................",  // 13
  "......aBEa..........aTTTTTTSSRCBBAa.....................",  // 14
  ".......BCEa.........aTTTTTTSSRBBAAa.....................",  // 15
  ".......aCEa.........aTTTTTSSRRBBAAa.....................",  // 16
  ".......aCDE..........TTTTSSSRUAAAa......................",  // 17
  "........aCEa.........STTSSSRRUAAAa......................",  // 18
  "........aCEa.........SSSSSRRUUAAa.......................",  // 19
  ".........BCEa.........SSSRRUUAaa........................",  // 20
  ".........aCEa.........aDDaaaaaZZa.......................",  // 21
  ".........aCCa........acccbbbbbZZYaaaaa..................",  // 22
  "..........aCEa...aaaaaaabbbbZZaaaDEDDCaa................",  // 23
  "..........aCEa..aEEDDaEEaaaaaaCaEEDDCCBa................",  // 24
  "..........aBCEaaEDDCCaEEEEEDDCaEDDCCCCBBa...............",  // 25
  "...........aCEaaDCCCCaEEEEEDDCaDCCCCCBBAa...............",  // 26
  "...........aCDaaCCCCBaEkkkkkkkaCCCCBBBAAa...............",  // 27
  "............aCEaaaBBAaDkQPPPOONaABBBAAAa................",  // 28
  "............aCEaaCffaaDkPPPOOOkkkkkkkkkkkk..............",  // 29
  "............aBDfffGFOaCkPPPOOkQQQQQQPPOOONk.............",  // 30
  ".............ffGGGffOaCkPPOOOkQQQQQQPPOOONk.............",  // 31
  "...........ffHaaaaBaOOakPOOOOkQQQQQPPPOOONk.............",  // 32
  "..........IHHaDCCBaOOOakOOOONkQQQQQPPOOONNk.............",  // 33
  "..........fffaCCBAaOOOakOOOONkQQQQQPPOOONNk.............",  // 34
  ".............aDBBAaOOOOkOOONNkPQQQPPPOOONNk.............",  // 35
  "..............aaaaOOOOvvvvvvvkPPPPPPOOOONKk.............",  // 36
  "................vWvOOOvvvvvvvkPPPPPPOOONNKkk............",  // 37
  "................vWvOOOkQQPPPOkOPPPPOOOONNKkk............",  // 38
  "................kfIfOkPPPPPOOOkOPPPOOONNKkKk............",  // 39
  "................kfGfOkPPPPPOOOkOOOOOOONNKkKKk...........",  // 40
  "................kOfOOkPPPPOOOOkOOOOOOONKKkKKk...........",  // 41
  "...............kOOOOOkPPPOOOOONkOOOOONNKkKKKk...........",  // 42
  "...............kOOOOOkOOOOOOONNkOOOOONKKkKKKKk..........",  // 43
  "...............kOOOOkOOOOOOONNNKkOOONNKkKKKKKk..........",  // 44
  "...............kOOOOkOOOOOOOkkkkKkOONKkKKKKKKk..........",  // 45
  "................kOOOkkkkkkkkNNaCkkONNkKKKKKKKk..........",  // 46
  "................kOOOaffBBaOONNaCCBkNNkKKKKKKKKk.........",  // 47
  "................kNOffIHffOONNNafffGkkKKKKKKKKKk.........",  // 48
  ".................kOfIHHHGfOONffIHHGfNKKKKKKKKKk.........",  // 49
  ".................kNffHGffOONNfIHHGGfKKKKKKKKKKk.........",  // 50
  "..................kaDffBaOONNNfffffNKKKKKKKKKKk.........",  // 51
  "..................kaDCCBaONNNNaDCCaNNKKKKKKKKKKk........",  // 52
  "..................kaDCBaONNNNNaDCCaNNKKKKKKKKKKk........",  // 53
  "...................aCCBaNNNNNNNaCCaNNKKKKKKKKKKk........",  // 54
  "...................aCCBakkkNNNNaCBakkkkkKKKKkkk.........",  // 55
  "...................aCCBa...kaaaaaaa.....kkkk............",  // 56
  "................aaaaaaaa...aDDDCCCBa....................",  // 57
  "...............aDDDCCCBa..aDCCCCBBAa....................",  // 58
  "..............aDCCCCBBBAa.aaaaaaaaaaa...................",  // 59
  "..............aaaaaaaaaaa...............................",  // 60
  "........................................................",  // 61
];

export const CLIPS = { idle: { ms: 1700, frames: [BASE] } };
