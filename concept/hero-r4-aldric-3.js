// Hero style round 4, step 2 (art/briefs/hero-style.md, "# Round 4"): Sir Aldric, face version 3 "boldest". ONLY the face
// differs from concept/hero-r4-aldric-base.js (the FACE block laid over the base grid, and the blink); the base's header follows.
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

export const NAME = "Sir Aldric, round 4 face 3 (boldest)";
export const NOTE = "Face 3, boldest: wider eyes (the near one four pixels, each a black pupil with a white catch-light beside it over a blue iris, clear whites), heavy dark brows sitting on the eyes and thickening outward so they slope down to the nose, a lit nose ridge with a shade step beside it, and a firm level red-brown mouth. A resolute, level stare: the steady knight with his mind made up. Everything outside the face is the round 4 base, pixel for pixel.";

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

const BODY = [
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
  "......aBDa..........aCRRRRRRRRUaBAa.....................",  // 14
  ".......aCEa.........aCttSSttttRaBAa.....................",  // 15
  ".......aCEa.........aCqeTSeqeSRaBAa.....................",  // 16
  ".......aBCE.........aCpRTSRpRSRaBAa.....................",  // 17
  "........aCEa........aCSSTRSSSRUaBAa.....................",  // 18
  "........aCEa........aCSSSRSSSRUaBAa.....................",  // 19
  ".........BCEa.......aaSRUURRRUaaAAa.....................",  // 20
  ".........aCEa........arSTSRUraaZZa......................",  // 21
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
  "...........fGGfWEDEDCaakHOOOFkIQQIHIHGOONHk.............",  // 34
  "............ffaEDaCaBaOkHOONFkIQQHHHGGOONHk.............",  // 35
  "..............aCBaBaAavvfIIfvkIHPGGGGFOONGk.............",  // 36
  "..............aaaavWvOvvfHGfvkIPPPPPOOONNGkk............",  // 37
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

// ---- the face, version 3 "boldest" (columns 22-30, rows 14-20; "." keeps the base's pixel) ----
const FACE = [
  "tRRRRRttU",  // 14 the brows' outer ends thicken upward, so each brow slopes down to the nose
  "ttSRtttt.",  // 15 brows, dark and heavy, sitting on the eyes (far 2 px, near 4 px)
  "qeTReqeeR",  // 16 far eye: pupil, catch-light; near eye (4 px wide): white, pupil, catch-light, white
  "qpTReqpeR",  // 17 pupil and blue iris; the dark sits toward the way he faces, so he looks straight ahead
  "SSTRSSSRU",  // 18 cheeks; the nose a lit ridge with a shade step beside it
  "SSSRSSSRU",  // 19
  "SRuuuURU.",  // 20 the mouth: three pixels of red-brown, firm and level, a soft near corner
];
const BASE = put(BODY, 22, 14, FACE);

// ---- the idle loop: a breath (everything above the hem, sword and shield with it, down a pixel), the plume's tail
// and the cape's hem sway, a blink ----
const breath = (g) => shift(g, 0, 43, 0, 1);
// the plume's tail lifts a pixel to the right (box given in BASE rows; dy follows a breath)
const plume = (g, dy = 0) => nudge(g, 34, 6 + dy, 41, 11 + dy, 1, 0);
// the cape's back edge swings a pixel out; the column it leaves is refilled from BASE so no hole opens
const hem = (g) => {
  const moved = nudge(g, 42, 40, 48, 58, 1, 0);
  return put(moved, 42, 40, BASE.slice(40, 59).map((r) => r[42]));
};
// the blink: both lids down to a dark lash line on the eyes' bottom row (far eye 2 px, near eye 4 px); the brows stay
const blink = (g) => put(g, 22, 16, ["SS..SSSS", "tt..tttt"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breath(BASE), plume(breath(BASE), 1), hem(plume(BASE)), hem(BASE), blink(BASE)] },
};
