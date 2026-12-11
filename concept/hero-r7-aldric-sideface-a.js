// Sir Aldric, round 7, side face approach a ("a true profile done well"; art/briefs/hero-style.md "# Round 7", "The side face"):
// concept/hero-r6-aldric-side.js with only the face rows of HEAD_L / HEAD_R redrawn (stamp rows 11-19): a brow ridge that
// overhangs the eye, a wedge eye (lid line over iris and white), a nose with a dipped bridge and a tip 1 px past the brow,
// a nostril, a set mouth, a firm chin, a jaw line rising back to a cheek guard whose front edge now slants forward below
// the eye (the face 1 px shallower), the throat under the chin. 4 skin tones; LEFT lit on its front edges, RIGHT on the
// cheek and the back with the front edges shaded. Body, helmet cap, plume, idle untouched; blinks redone for the new eyes.
// Round 6 header follows.
// Sir Aldric, round 6: the side views again (the owner: "His helmet needs another pass. Left and right views don't look
// good, face too long"). Brief: art/briefs/hero-style.md "# Round 6", Step 2. Concept only, nothing in src/.
// Started from concept/hero-r5-aldric-side.js. The head matches the front (concept/hero-r5-aldric-base.js) row for row:
// plume top row 3, steel crown row 6/7, gold brow band rows 12-13, face rows 14-21, chin on row 21 (the front's), mail below.
// CLIPS.idle faces LEFT (shield near, sword in the far fist), CLIPS.right faces RIGHT (sword near, shield far). One sun,
// upper left, in both. 48 x 63, feet on row 62. Palette: the base's LEGEND, nothing added.
//
// LAYOUT for the walk / attack artists who build on this file (screen x, rows; LEFT = 47 - x of RIGHT):
//   HEAD_L / HEAD_R: the head as its own stamp, 20 rows x 26 cols, laid with put() at
//     LEFT (14, 3) and RIGHT (8, 3). Plume, crown, brow band, cheek / neck guard, face and the chin's
//     under-line (row 22) are all in it; the body has only a mail neck behind it (rows 19-23). Swap a helmet = swap the stamp.
//   Near arm (RIGHT): pauldron x 18-27 rows 22-29, upper arm x 20-23 rows 28-32, gold couter x 20-22 rows 32-34,
//     vambrace x 23-30 rows 33-35, sword fist x 32-35 rows 33-35 (grip column 33), blade up to row 9 at x 37.
//     LEFT: pauldron x 20-29, couter x 25-27, the shield (11 x 19) at x 15-25 rows 31-49 over the near forearm;
//     the far forearm x 11-21 rows 32-35 to the sword fist x 8-11 (grip column 10), blade up to row 9 at x 6.
//   Torso x 17-30 rows 23-36 (RIGHT), belt rows 36-37, skirt rows 38-42.
//   Legs (RIGHT): near leg cuisse x 18-23 rows 43-47, gold knee x 18-23 rows 47-50, greave x 17-22 rows 51-57,
//     sabaton x 16-25 rows 58-61; the far leg the same 6 px forward (x + 6), a tone darker, its knee a row higher.
//   Cape behind the back: x 8-20 rows 23-56 (RIGHT). Ground line row 62.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 7 side face a (a true profile)";
export const NOTE = "Round 7 a: the face as a true profile: an overhanging brow ridge, a wedge eye with its lid, a nose with bridge, tip and nostril, a set mouth, a firm chin and a jaw line back to a slanted cheek guard. Round 6: Profiles redone on the front's head measurements: helmet top, brow band and chin on the front's rows (face 8 rows, chin row 21). A rounded helmet in three planes (lit crown, side, shaded front), a gold brow band with a small lip, a cheek and neck guard; the head is its own stamp (HEAD_L / HEAD_R). Facing left the shield is near and the sword far; facing right the sword is near and the shield far. One sun, upper left.";

export const LEGEND = {
  A: "#4a5168", B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb", a: "#20243a",
  F: "#7a5418", G: "#ad822c", H: "#d9b24a", I: "#f6d870", J: "#fff3bc", f: "#382208",
  K: "#5c1428", N: "#8c2236", O: "#ba3444", P: "#dc5460", Q: "#f2888a", k: "#30081a",
  U: "#9a5a46", R: "#c4866a", S: "#e8b990", T: "#f8d6b4", r: "#552a22",
  V: "#2e1c12", W: "#5a3c28", X: "#86603e", v: "#1a0f08",
  Y: "#3c4256", Z: "#5a6176", b: "#7c849a", c: "#a0a8bb",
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
  "..rTsssSSSRRaDCCCBa.......",  // 11
  "...rTtttSSRRaDECCBa.......",  // 12
  "..rTSpeRSSRaDACCCBa.......",  // 13
  ".rTSSRTTSRUaBBBBBBBa......",  // 14
  ".rRUSSSRSRUaDDDDCCCBa.....",  // 15
  "...rTSSSSRUaCCCCCBBBa.....",  // 16
  "...ruUSSSRraBBAAAAAAa.....",  // 17
  "..rSTSSrrUUaaaaaaaaa......",  // 18
  "...rrrrUR.................",  // 19
];
// the head, facing right (laid at x 8, row 3)
const HEAD_R = [
  "....kkkkkkkk..............",  // 0
  "..kkQQQQPPPOk.............",  // 1
  ".kQQPPQPPOOk..............",  // 2
  "kQPPOPPOONNkfIf...........",  // 3
  "kPPONOONk.aafHfaaaa.......",  // 4
  "kPONKNKk.aEEEDDDDCCa......",  // 5
  "kONNKk..aEDDDDDDDCCBa.....",  // 6
  "kNNKk..aDCCCCCCCCCCBBa....",  // 7
  ".kKk...aDCCCCCCCCCBBBAa...",  // 8
  ".......fJJIIIIIIIHHHGGf...",  // 9
  "........fHHHHHGGGGGFFFFf..",  // 10
  ".......aDCCCBaTSSSSsssTr..",  // 11
  ".......aDECCBaTSSStttSr...",  // 12
  ".......aDACCCBaTSSRepSSr..",  // 13
  "......aBBBBBBBaSTSTTRSSSr.",  // 14
  ".....aDDDDCCCBaSSSRSSSURr.",  // 15
  ".....aCCCCCBBBaRSSSSSSr...",  // 16
  ".....aBBAAAAAAarSSSSUur...",  // 17
  "......aaaaaaaaaRUrrSSSRr..",  // 18
  ".................RUrrrr...",  // 19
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

// the body facing right, no head
const BODY_R = [
  "................................................",  // 0
  "................................................",  // 1
  "................................................",  // 2
  "................................................",  // 3
  "................................................",  // 4
  "................................................",  // 5
  "................................................",  // 6
  "................................................",  // 7
  ".....................................a..........",  // 8
  "....................................aDa.........",  // 9
  "....................................aECa........",  // 10
  "....................................aECa........",  // 11
  "....................................aECa........",  // 12
  "...................................aECa.........",  // 13
  "...................................aECa.........",  // 14
  "...................................aECa.........",  // 15
  "...................................aECa.........",  // 16
  "...................................aECa.........",  // 17
  "...................aaaaaaa........aECa..........",  // 18
  "..................acccbZZZa.......aECa..........",  // 19
  "..................abbbZYYYa.......aECa..........",  // 20
  "..................abbbZYaYa.......aECa..........",  // 21
  ".................kaaaaaaDaZa......aECa..........",  // 22
  "................kaaDDDDDBCaa.....aECa...........",  // 23
  "...............kOaaDEDDCCCCCa....aECa...........",  // 24
  "...............kaaDDDDCBBBBBaa...aECa...........",  // 25
  "..............kQaaIBBBBCCCBBaBa..aECakkk........",  // 26
  "..............kQaDaDDDDCCCGGaAa..aECaOHk........",  // 27
  ".............kQNaDaIIHHHBGaaINBaaECaNOHk........",  // 28
  ".............kQNaDDaaaaaHaONNIIaaECaNIHk........",  // 29
  "............kPOKaDDaDDCBaPOONKNfffffIIIk........",  // 30
  "............kPOKaDDafffBaPOONKfHHIGFfIHk........",  // 31
  "............kPOKaCAfIIGfaaaaaaaffWffNNHk........",  // 32
  "...........kPOOKKaDfIJFfDDDDDCCfIIHGfNHk........",  // 33
  "...........kPOKNOaCfHGFfDDCCCBBfIHGFfNHk........",  // 34
  "...........kPOKNOvvvfffCCCBBBAAfHGFFfNHk........",  // 35
  "...........kPOKNvXXHXXXaaaaaaaavfWffKNGk........",  // 36
  "...........kPOKNvkkkkkkkkkkkkkVfHHFfKNGk........",  // 37
  "..........kPOOKNkOOOOOKOOOKNNNk.fffkKNGk........",  // 38
  "..........kPOOKNkOOOOOKNNNKKKKk....kKNGk........",  // 39
  "..........kPOKNkOOOOOOKNNNKKKKNk....kNGk........",  // 40
  "..........kPOKNkOOOOOOKNNNKKKKKk....kKGk........",  // 41
  "..........kOOKkIIIaaaaaaHHHHGGGGk...kGFk........",  // 42
  ".........kOOOKNkkaDDDDCBakkkkkkk.....kGk........",  // 43
  ".........kOOKKNOKaDEDCBAaBBAAAa......kFk........",  // 44
  ".........kOOKKNOKaDDCCBAafffAAa.......k.........",  // 45
  ".........kOOKNNOKaffffBAaHGFffa.................",  // 46
  ".........kOKKNNOKfIIHGffaIGGGFf.................",  // 47
  "........kOOKKNNOKfIJHHHFfHGFFf..................",  // 48
  "........kOOKKNNOKfIIHGFfGGFFFf..................",  // 49
  "........kOOKKNOKKfHHGFFffffff...................",  // 50
  "........kOKOKNOKKafffffaCCCBAa..................",  // 51
  "........kOKKNNOKKaDEDDAaCBBCAa..................",  // 52
  "........kOKKNNOKKaDDCDAaCBBCAa..................",  // 53
  ".......kOKOKNNOKKaDDCDAaCBBCAa..................",  // 54
  ".......kOKOKNNOKaDDCCDAaBBACAa..................",  // 55
  ".......kNKKKKKKkaDDCCDAaBBACAa..................",  // 56
  "........kkkkkkk.aaaaaaAaaaaaAa..................",  // 57
  "...............aDDDDCBaaCBBAaa..................",  // 58
  "...............aDBBBBBCBaaAAAAaa................",  // 59
  "...............aDDDCCCBBCBaBAAAAa...............",  // 60
  "...............aCCCBBBAAAAaAAAAAa...............",  // 61
  "................aaaaaaaaaaaaaaaa................",  // 62
];

export const LEFT = put(BODY_L, 14, 3, HEAD_L);
export const RIGHT = put(BODY_R, 8, 3, HEAD_R);

const breath = (g) => shift(g, 0, 43, 0, 1);
const sway = (base, s) => (g, dy = 0) => {
  const pc = s.d < 0 ? s.px1 : s.px0;   // the plume's column the nudge left is refilled too
  const p = put(nudge(g, s.px0, 3 + dy, s.px1, 12 + dy, s.d, 0), pc, 3 + dy, g.slice(3 + dy, 13 + dy).map((r) => r[pc]));
  const h = nudge(p, s.hx0, 48, s.hx1, 57, s.d, 0);
  const keep = s.d < 0 ? s.hx1 : s.hx0;
  return put(h, keep, 48, base.slice(48, 58).map((r) => r[keep]));
};
const blinkL = (g) => put(g, 19, 15, ["SSS", "ttR"]);
const blinkR = (g) => put(g, 26, 15, ["SSS", "Rtt"]);
const swayL = sway(LEFT, { px0: 33, px1: 39, hx0: 33, hx1: 40, d: 1 });
const swayR = sway(RIGHT, { px0: 8, px1: 14, hx0: 7, hx1: 14, d: -1 });
export const CLIPS = {
  idle: { ms: 1200, frames: [LEFT, breath(LEFT), swayL(breath(LEFT), 1), blinkL(LEFT)] },
  right: { ms: 1200, frames: [RIGHT, breath(RIGHT), swayR(breath(RIGHT), 1), blinkR(RIGHT)] },
};
