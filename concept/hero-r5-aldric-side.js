// Hero style round 5, step 3 (art/briefs/hero-style.md, "# Round 5"): Sir Aldric's SIDE views, the same knight as the approved
// front (concept/hero-r4-aldric-2.js, face 2; hands as concept/hero-r5-aldric-base.js: a small closed gold gauntlet, no finger
// gaps). Two drawings, not a mirror: the sun stays upper left in both.
//   LEFT  (CLIPS.idle): facing screen-left. His LEFT arm is the near one: the kite shield (the front's design, face to us) hangs
//         on the near forearm over the torso, clear of the head; the sword is in his far (right) fist, held out ahead of the
//         shield's front rim, the blade leaning forward clear of the face. The face and chest front take the sun.
//   RIGHT (CLIPS.right): facing screen-right. The sword arm is near: upper arm down, forearm forward, the fist ahead of the belly,
//         the blade leaning forward clear of the nose. The shield is on the far forearm, held forward: a narrow, darker slice of
//         it shows past the chest, behind the near fist and blade. The cape and the back take the sun; the face is on the shade side.
// Same height (feet on row 62, plume top row 3), head size, palette (the base's LEGEND, nothing added), outline and tones. The far
// leg steps forward, a tone darker. Grids written by a scratch painter (shaded, outlined parts laid back to front), face by hand.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 5 side views (left and right)";
export const NOTE = "Side views of face 2: true profiles (one eye under a heavy lid, the nose and chin in outline, a firm set mouth). Facing left the shield is near and the sword far; facing right the sword is near and the shield far. One sun, upper left, in both.";

export const LEGEND = {
  A: "#4a5168", B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb", a: "#20243a",
  F: "#7a5418", G: "#ad822c", H: "#d9b24a", I: "#f6d870", J: "#fff3bc", f: "#382208",
  K: "#5c1428", N: "#8c2236", O: "#ba3444", P: "#dc5460", Q: "#f2888a", k: "#30081a",
  U: "#9a5a46", R: "#c4866a", S: "#e8b990", T: "#f8d6b4", r: "#552a22",
  V: "#2e1c12", W: "#5a3c28", X: "#86603e", v: "#1a0f08",
  Y: "#3c4256", Z: "#5a6176", b: "#7c849a", c: "#a0a8bb",
  e: "#f6f2ea", p: "#3c4c7c", q: "#141020", s: "#6a4428", t: "#3c2416", u: "#9c4840",
};

const LEFT = [
  "................................................",  // 0
  "................................................",  // 1
  "................................................",  // 2
  "............................kkkkkk..............",  // 3
  "........................kkkkPPPOONk.............",  // 4
  ".......................kPPPPOONNNKNkk...........",  // 5
  "......................akPPPOOOONNNKNNk..........",  // 6
  "....................aakPPPONNNNNNNKKKk..........",  // 7
  "......a............aDDkOOONkkkkKKNNKKNk.........",  // 8
  ".....aDa..........aDEDDkkkkCBBCkkOOONKk.........",  // 9
  "....aECa..........aDDDDDCCCCCBBCakOOKk..........",  // 10
  "....aECa.........affffffffffffffa.kOk...........",  // 11
  "....aECa.........fIIIIIIIIIHHHGGf..k............",  // 12
  ".....aECa........fHHHHGGGGGFFFFFf...............",  // 13
  ".....aECa........rftssffffffffffa...............",  // 14
  ".....aECa........rTttSSRRaDDCDBBa...............",  // 15
  ".....aECa.......rTTqtSSRRaDDDACBCa..............",  // 16
  ".....aECa.......rTTpeSSRRaDDDCCBBa..............",  // 17
  "......aECa.....rSSTSSSRRRaCDDCCBBa..............",  // 18
  "......aECa......rrTTSSSRRUaBBBBBBa..............",  // 19
  "......aECa.......rTuuSRRUraCCBBAAa..............",  // 20
  "......aECa.......rSSRRRaUrbaaaaaa...............",  // 21
  "......aECa........rrrraDaaaaaYYa................",  // 22
  ".......aECa.........aaDEDDDCCaYa................",  // 23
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
  ".................kHONGFkDDCCBAaKKOOKKKk.........",  // 44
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

const RIGHT = [
  "................................................",  // 0
  "................................................",  // 1
  "................................................",  // 2
  "..............kkkkkk............................",  // 3
  ".............kPPPPPOkkkk........................",  // 4
  "...........kkPPPPPOOPPOOk.......................",  // 5
  "..........kPPPPPPOOOOONNka......................",  // 6
  "..........kPPPPPPONNNOONOkaa....................",  // 7
  ".........kPPPPPOOkkkkNNKKkCCa........a..........",  // 8
  ".........kOPOOKkkDEDDkkkkCBBCa......aDa.........",  // 9
  "..........kOOKkaDDDDDCCCCCBBBa......aECa........",  // 10
  "...........kOk.affffffffffffffa.....aECa........",  // 11
  "............k..fIIIIIIIIIHHHGGf.....aECa........",  // 12
  "...............fHHHHGGGGGFFFFFf....aECa.........",  // 13
  "...............affffffffffsstfr....aECa.........",  // 14
  "...............aDDECBBaTSSSttUr....aECa.........",  // 15
  "..............aDDDACBBaTTSStqRRr...aECa.........",  // 16
  "..............aDDDCCBBaTTSSepRUr...aECa.........",  // 17
  "..............aDDDCCBAaTTSSSRRRUr.aECa..........",  // 18
  "..............aDBBBBBaSTSSSRRUrr..aECa..........",  // 19
  "..............aCCBBAAarTTSSuuUr...aECa..........",  // 20
  "...............aaaaaaYrSSRRRUUr...aECa..........",  // 21
  "................abbaaaaaDarrrr....aECa..........",  // 22
  "................aZaDDDDDBCaa.....aECa...........",  // 23
  "...............kOaaDEDDCCCCCa....aECa...........",  // 24
  "...............kaaDDDDCBBBBBaa...aECa...........",  // 25
  "..............kQaaIBBBBCCCBBaBa..aECakkk........",  // 26
  "..............kQaDaDDDDCCCGGaAa..aECaOHk........",  // 27
  ".............kQNaDaIIHHHBGaaINBaaECaNOHk........",  // 28
  ".............kQNaDDaaaaaHaONNIIaaECaNIHk........",  // 29
  "............kQPKaDDaDDCBaPOONKNfffffIIIk........",  // 30
  "............kQPKaDDafffBaPOONKfHHIGFfIHk........",  // 31
  "............kQPKaCAfIIGfaaaaaaaffWffNNHk........",  // 32
  "...........kQOPKKaDfIJFfDDDDDCCfIIHGfNHk........",  // 33
  "...........kPPKNPaCfHGFfDDCCCBBfIHGFfNHk........",  // 34
  "...........kPPKNPvvvfffCCCBBBAAfHGFFfNHk........",  // 35
  "...........kPPKNvXXHXXXaaaaaaaavfWffKNGk........",  // 36
  "...........kPPKNvkkkkkkkkkkkkkVfHHFfKNGk........",  // 37
  "..........kPOPKNkOOOOOKOOOKNNNk.fffkKNGk........",  // 38
  "..........kPOPKNkOOOOOKNNNKKKKk....kKNGk........",  // 39
  "..........kPPKNkOOOOOOKNNNKKKKNk....kNGk........",  // 40
  "..........kPPKNkOOOOOOKNNNKKKKKk....kKGk........",  // 41
  "..........kPPKkIIIaaaaaaHHHHGGGGk...kGFk........",  // 42
  ".........kPOPKNkkaDDDDCBakkkkkkk.....kGk........",  // 43
  ".........kPPKKNPKaDDCCBAaBBAAAa......kFk........",  // 44
  ".........kPPKKNPKaDDCCBAafffAAa.......k.........",  // 45
  ".........kPPKNNPKaffffBAaHGFffa.................",  // 46
  ".........kPKKNNPKfIIHGffaIGGGFf.................",  // 47
  "........kPPKKNNPKfIJHHHFfHGFFf..................",  // 48
  "........kPPKKNNPKfIIHGFfGGFFFf..................",  // 49
  "........kPPKKNPKKfHHGFFffffff...................",  // 50
  "........kPKPKNPKKafffffaCCCBAa..................",  // 51
  "........kPKKNNPKKaDEDDAaCBBCAa..................",  // 52
  "........kPKKNNPKKaDDCDAaCBBCAa..................",  // 53
  ".......kPKPKNNPKKaDDCDAaCBBCAa..................",  // 54
  ".......kPKPKNNPKaDDCCDAaBBACAa..................",  // 55
  ".......kNKKKKKKkaDDCCDAaBBACAa..................",  // 56
  "........kkkkkkk.aaaaaaAaaaaaAa..................",  // 57
  "...............aDDDDCBaaCBBAaa..................",  // 58
  "...............aDBBBBBCBaaAAAAaa................",  // 59
  "...............aDDDCCCBBCBaBAAAAa...............",  // 60
  "...............aCCCBBBAAAAaAAAAAa...............",  // 61
  "................aaaaaaaaaaaaaaaa................",  // 62
];

// ---- the idle loops, the front's rhythm (300 ms a frame): a breath (everything above the skirt's hem, sword and shield with
// it, down a pixel), the plume's tail and the cape's hem trail a pixel back, a blink ----
const breath = (g) => shift(g, 0, 43, 0, 1);
const sway = (base, s) => (g, dy = 0) => {
  const pc = s.d < 0 ? s.px1 : s.px0;   // the plume's column the nudge left is refilled too
  const p = put(nudge(g, s.px0, 3 + dy, s.px1, 12 + dy, s.d, 0), pc, 3 + dy, g.slice(3 + dy, 13 + dy).map((r) => r[pc]));
  const h = nudge(p, s.hx0, 48, s.hx1, 57, s.d, 0);
  const keep = s.d < 0 ? s.hx1 : s.hx0;   // the column the hem left is refilled from the base, so no hole opens
  return put(h, keep, 48, base.slice(48, 58).map((r) => r[keep]));
};
const blink = (g, x) => put(g, x, 16, ["SS", "tt"]);
const swayL = sway(LEFT, { px0: 31, px1: 38, hx0: 33, hx1: 40, d: 1 });
const swayR = sway(RIGHT, { px0: 9, px1: 16, hx0: 7, hx1: 14, d: -1 });

export const CLIPS = {
  idle: { ms: 1200, frames: [LEFT, breath(LEFT), swayL(breath(LEFT), 1), blink(LEFT, 19)] },
  right: { ms: 1200, frames: [RIGHT, breath(RIGHT), swayR(breath(RIGHT), 1), blink(RIGHT, 27)] },
};
