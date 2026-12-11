// Hero style round 3 (art/briefs/hero-style.md, "# Round 3"): Sir Aldric, version 2 "bolder turn", from a copy of
// concept/hero-r2-aldric-o1.js (its head, plume, blade, palette and rendering kept). The body is redrawn in a true
// three-quarter turn toward screen-left: the far (sword) shoulder small and shaded, half behind the chest's bulge; the
// breastplate's ridge and the surcoat's front crease off centre and curving toward the belt, the near side plane in
// shade; the shoulders tilt against the hips (near pauldron lower, the belt riding up over the planted near leg); the
// far leg behind, a tone darker and its foot higher; the kite shield narrower, turned with him; the cape trailing right.
// Weak spots fixed from O1: a steel gauntlet with knuckles and a vambrace from the elbow; the neck a clean mail row and
// gorget (no dark bracket); a straight, earnest mouth; the whole upper body breathes; longer legs under a shorter skirt.
// BASE written by a scratch painter (parts laid back to front, each outlined where it overlaps) and hand-tuned.
import { put, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 3, version 2 (bolder turn)";
export const NOTE = "O1's Aldric with the whole body in a true three-quarter turn: far shoulder and leg small, shaded and behind, the chest's centre line off centre and curving, hips over the planted near leg with the shoulders tilted against them, a narrower turned shield, a real gauntlet, an earnest mouth.";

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
  "......aBDa..........aCRRRRRRRRUaBAa.....................",  // 14
  ".......aCEa.........aCttSSttttRaBAa.....................",  // 15
  ".......aCEa.........aCqeTSeqeSRaBAa.....................",  // 16
  ".......aBCE.........aCpRTSRpRSRaBAa.....................",  // 17
  "........aCEa........aCSSTRSSSRUaBAa.....................",  // 18
  "........aCEa........aCSuuuSSSRUaBAa.....................",  // 19
  ".........BCEa.......aaSSTSSRRUaaAAa.....................",  // 20
  ".........aCEa........arSRRUUraaZZa......................",  // 21
  ".........aCDa....aa.acccbbbZZYaaaaaaaa..................",  // 22
  "..........aCEa..aCCaEEDDDCCCBBAaaEEDDCaa................",  // 23
  "..........aCEa.aCCBaaDDDCCBBBAaEEEDDDCCBa...............",  // 24
  "..........aBCEaCCBaEDDDECCBBBaEEDDDDCCCBBa..............",  // 25
  "...........aCEaBBBaDDDDECCBBaEDDDDCCCCBBAa..............",  // 26
  "...........aCDaGGGFaDDDDECBBaDDDCCCCCBBBAa..............",  // 27
  "............aaaaCfffIHHJIHHHfIIffffffffffff.............",  // 28
  "............aBDEaHGFfQPQNOOOaCfIJJJJIIHHHGFf............",  // 29
  ".........ffffffafCCBAaPPQNOONafIQQQPPPOONGFf............",  // 30
  "........fJIIHHGGFfCBAaPPQNOOONaIQQPPPPOONGFf............",  // 31
  "........fFFGGFFffCBBAaPPPQNOOOfIQPIPIPIONGFf............",  // 32
  ".........aCDDCBaCBBAkOPPPPNOOOfIQPIIIIHONGFf............",  // 33
  "........aDECDCBAaBAakOPPPPQNOOfIQPHJHJGONGFf............",  // 34
  "........aABABAAa.aa..kOPPPPNXXfIQPGGGGFNNGFf............",  // 35
  "........aDCDCBAa....vXXXXXXHIXfIQPPPOOONNGFf............",  // 36
  ".........aBBAAa.....vWWWWWWGHWfIPPPPOOONNGFf............",  // 37
  "..........aavWVv....kPVVVVVVVNfIPPPPOOONNGFf............",  // 38
  "............fIHFf..kOPQPPOONKONfIPPPOOONNGfKk...........",  // 39
  "............fGGFf..kOPQPOOONKONfIPPOOONNGFfKk...........",  // 40
  ".............fff..kOPQPPOONNKONNfIPOOONNGfKKk...........",  // 41
  "..................kOPQPOOONKKKONfIPOONNGFfKKKk..........",  // 42
  ".................kOPPQPOOONKkKONNfIOONGFfNKKKk..........",  // 43
  ".................kOPQPPOONNKaKONNfIONNGFfNKKKk..........",  // 44
  "................fIIIIHHHHGGFaFGGGGfIONGfNNNKKk..........",  // 45
  "................fFFGGGGGFFffafFFFFfIGGFfNNNKKk..........",  // 46
  ".................faffffffkKfHIffffFfGFfONNNKKKk.........",  // 47
  ".................aCDCBBAakKaEDDCCBAaffKPNNNKKKk.........",  // 48
  ".................aCCBBAAakKaDDCCBBAaNNKPONNNKKk.........",  // 49
  "..................aCBBAa.kKKaDCCBAaNNNKKONNNKKk.........",  // 50
  ".................aCBBBAa.kKKaEDCCBAaNNKKONNNKKKk........",  // 51
  ".................aCBBBAa.kKKaEDCCBAaNNKKONNNKKKk........",  // 52
  ".................aCBBAa..kKKaDDCCBAaNNKKPNNNKKKk........",  // 53
  "................aCBBBAa..kKKaDCCBAaONNNKPONNNKKk........",  // 54
  "...............aaCBBAAa..kKKaDCCBAaONNNKKONNNKKKk.......",  // 55
  "..............aCCBBBBAa..aaaDDCCBAaONNNKKONNNKKKk.......",  // 56
  ".............aCCBBBBAAAaaEEDDDCCBBAaNNkkkONNkkkKk.......",  // 57
  "............aCBBBBBAAAAaEDDDCCCCBBAakk...kkk...k........",  // 58
  ".............aaaaaaaaaaDDCCCCCBBBAAa....................",  // 59
  ".....................aCCCBBBBBBAAAAa....................",  // 60
  "......................aaaaaaaaaaaaa.....................",  // 61
];

// ---- the idle loop: the whole upper body breathes (head, chest, sword arm and blade, shield) a pixel down over the
// belt, the plume's tail and the cape's hem sway, a blink ----
const breath = (g) => {
  let h = nudge(g, 31, 29, 43, 48, 0, 1);     // the shield, held on the near arm
  h = nudge(h, 0, 0, 19, 40, 0, 1);            // the sword arm, fist, hilt and blade as one
  h = nudge(h, 20, 0, 30, 33, 0, 1);           // the head and chest (the surcoat folds over the belt)
  return nudge(h, 31, 0, 47, 28, 0, 1);        // the helm's back, the plume and the near pauldron
};
// the plume's tail lifts a pixel to the right (box given in BASE rows; dy follows a breath)
const plume = (g, dy = 0) => nudge(g, 34, 6 + dy, 41, 11 + dy, 1, 0);
// the cape's back edge swings a pixel out; the column it leaves is refilled from BASE so no hole opens
const hem = (g) => {
  const moved = nudge(g, 44, 44, 49, 57, 1, 0);
  return put(moved, 44, 44, BASE.slice(44, 58).map((r) => r[44]));
};
// the blink: both lids down (far eye 2 px, near eye 3 px)
const blink = (g) => put(g, 22, 16, ["SS..SSS", "UU..UUU"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breath(BASE), plume(breath(BASE), 1), hem(plume(BASE)), hem(BASE), blink(BASE)] },
};
