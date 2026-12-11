// Hero style round 5, step 2 (art/briefs/hero-style.md, "# Round 5"): Sir Aldric's EXPRESSION SHEET. A copy of
// concept/hero-r5-aldric-base.js (the body, hair, helm and pose pixel for pixel); each clip changes only the face, rows 14-21,
// columns 22-30 (see FACES below). The base's header follows.
// Hero style round 5, step 1 (art/briefs/hero-style.md, "# Round 5"): face 2 (concept/hero-r4-aldric-2.js) with a calmer
// sword fist: one closed 5 x 3 gauntlet (lit, mid, shade), no finger gaps; the grip still shows above and below it. The shield
// arm's elbow is unchanged. Round 4's header follows.
// Hero style round 4, step 2, version 2 "in character" (art/briefs/hero-style.md, "# Round 4"): concept/hero-r4-aldric-base.js
// with ONLY the face redrawn (brows, lids, eyes, nose, mouth, chin; the blink and a glance frame). Everything else is the
// base pixel for pixel. The base's header follows.
// Hero style round 4, step 1 (art/briefs/hero-style.md, "# Round 4"): Sir Aldric's base for the faces, the owner's pick
// (concept/hero-r3-aldric-1.js) with only hands, wrists, forearms and grips redrawn: a leather grip pixel between the guard
// and the knuckles (the grip passes through the fist), a lit thumb over it; the shield arm's steel shows under the pauldron
// and its elbow past the shield's rim, so the shield hangs from a forearm behind it. Round 3's header follows.
// Hero style round 3 (art/briefs/hero-style.md, "# Round 3"): Sir Aldric, version 1 "fixed": round 2's O1 (the owner's
// pick, concept/hero-r2-aldric-o1.js) with its weak spots fixed and nothing else changed: a real gauntlet with knuckles
// and a visible far forearm (upper arm, couter, vambrace, flared cuff); the upper chest's dark bracket softened (coif
// shadow and a gold-trimmed neckline in place of near-black lines); a level, earnest mouth; the breath moves the whole
// upper body (sword and shield with it); the legs longer (the surcoat hem a row higher, one more row of greave).
// Round 2's header follows.
// Hero style round 2 (art/briefs/hero-style.md, "# Round 2"): Sir Aldric the Steadfast, attempt O1, "the detailed RPG style".
// The new references' way of drawing (about three heads tall, a three-quarter turn with weight in the stance, a tinted
// near-black line round every part, 4-5 tones a material in clusters that follow the form, detail everywhere) on OUR
// Aldric: steel plate lit from the upper left on today's ramp (#98a2b6 body, a lit top, a shaded right, a white shine),
// gold trim, a red surcoat, cape and plume, an open-faced helm with a gold brow band, a kite shield, a longsword.
// He stands turned a little to screen-left (toward the sun): the far (sword) shoulder narrower, the near (shield) side
// nearer; the far foot steps forward. BASE is one hand-finished grid (63 rows of 56 in round 3; written by a scratch painter that lays shaded parts and outlines them, then hand-finished: face, hilt, trims); the idle frames are made from it.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 5 expressions";
export const NOTE = "Expression sheet on the round 5 base: idle (the base loop), happy (an open, earnest smile), angry (brows driven down, a grim set mouth), surprised (brows up, eyes wide, a small O), hurt (eyes screwed shut, teeth set), shout (a battle cry, teeth bared, eyes wide under angry brows), worn (low lids, brows up in the middle, mouth turned down).";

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

// ---- the idle loop: a breath (everything above the hem, sword and shield with it, down a pixel), the plume's tail
// and the cape's hem sway, a glance aside and a blink ----
const breath = (g) => shift(g, 0, 43, 0, 1);
// the plume's tail lifts a pixel to the right (box given in BASE rows; dy follows a breath)
const plume = (g, dy = 0) => nudge(g, 34, 6 + dy, 41, 11 + dy, 1, 0);
// the cape's back edge swings a pixel out; the column it leaves is refilled from BASE so no hole opens
const hem = (g) => {
  const moved = nudge(g, 42, 40, 48, 58, 1, 0);
  return put(moved, 42, 40, BASE.slice(40, 59).map((r) => r[42]));
};
// the blink: both lids down, the lash line where the irises were (far eye 2 px, near eye 3 px)
const blink = (g) => put(g, 22, 16, ["SS..SSS", "tt..ttt"]);
// the expression beat: a glance off to screen-left, down the road he faces (both irises move left)
const glance = (g) => put(g, 22, 16, ["qq..qqt", "pe..pee"]);

// ---- the expressions: each is the whole face block laid at (22, 14) (rows 14-21; "." keeps the base pixel) ----
const FACE = (rows) => (g) => put(g, 22, 14, rows);
// blink over any face: both lids shut, the lash line where the irises were
const shut = (g) => put(g, 22, 16, ["RR..RRR", "tt..ttt"]);
const happy1 = FACE([".........", ".........", ".........", ".........", ".........", "SUSRSSURU", "SRuuuuRU", "rSTSRUr"]);
const happy = FACE([".........", ".........", ".........", ".........", "STTRSTTRU", "SUSRSSURU", "SRueeuRU", "rSTSRUr"]);
const angry = FACE(["tRRRRRRtU", "RttRRttRR", "tqTStqtSR", "epTSepeSR", ".........", ".........", "SUuuuuUU", "rUSSRUr"]);
const angry2 = (g) => put(angry(g), 22, 17, ["epTSRpRSR"]);
const surprised = FACE(["ttRRttttU", "SSSSSSSSR", "eqTSeqeSR", "epTSepeSR", ".........", ".........", "SUkkURRU", "rSUURUr"]);
const hurt = FACE(["RRRRRRRRU", "RtttRtttR", "ttTStttSR", "RRTSRRRSR", ".........", ".........", "SUeeeURU", "rSRRRUr"]);
const hurt2 = (g) => put(hurt(g), 22, 16, ["ttTStqtSR", "RRTSRpRSR"]);
const shout = FACE(["tRRRRRRtU", "RttRtttRR", "eqTSeqeSR", "epTSepeSR", ".........", ".........", "SUeeeeUU", "rUkkkUr"]);
const shout2 = FACE(["tRRRRRRtU", "RttRtttRR", "eqTSeqeSR", "epTSepeSR", ".........", ".........", "SeeeeeeU", "rkkkkUr"]);
const worn = FACE(["RtRRtRRRU", "tRSSRtttR", "ttTStttSR", "RpTSRpRSR", "RSTRRRSRU", ".........", "SSRuuRRU", "rSUTRUr"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breath(BASE), plume(breath(BASE), 1), glance(hem(plume(BASE))), glance(hem(BASE)), blink(BASE)] },
  happy: { ms: 1400, frames: [happy1(BASE), happy(BASE), happy(BASE), shut(happy(BASE))] },
  angry: { ms: 1200, frames: [angry(BASE), angry(BASE), angry2(BASE)] },
  surprised: { ms: 1200, frames: [surprised(BASE), surprised(BASE), surprised(BASE), shut(surprised(BASE))] },
  hurt: { ms: 1000, frames: [hurt(BASE), hurt(BASE), hurt2(BASE)] },
  shout: { ms: 900, frames: [shout(BASE), shout2(BASE), shout2(BASE)] },
  worn: { ms: 1600, frames: [worn(BASE), worn(BASE), worn(BASE), shut(worn(BASE))] },
};
