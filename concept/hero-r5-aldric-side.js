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
  "........a..........aDDkOOONkkkkKKNNKKNk.........",  // 8
  ".......aDa........aDDDDkkkkCBBCkkOOONKk.........",  // 9
  "......aECa........aDDDDDCCCCCBBCakOOKk..........",  // 10
  "......aECa.......affffffffffffffa.kOk...........",  // 11
  "......aECa.......fIIIIIIIIIHHHGGf..k............",  // 12
  ".......aECa......fHHHHGGGGGFFFFFf...............",  // 13
  ".......aECa......rftssffffffffffa...............",  // 14
  ".......aECa......rTttSSRRaDDCCBaa...............",  // 15
  ".......aECa.....rTTqtSSRRaDDCCBaa...............",  // 16
  ".......aECa.....rTTpeSSRRaDDCCAaa...............",  // 17
  "........aECa...rSSTSSSRRRaCDCBaZZa..............",  // 18
  "........aECa....rrTTSSSRRUaDCAaZYa..............",  // 19
  "........aECa.....rTuuSRRUraCAaZZYa..............",  // 20
  "........aECa.....rSSRRaUUrbaaZZZYa..............",  // 21
  "........aECa......rrraDaaaaaaZZYa...............",  // 22
  ".........aECa......aaDDDDDDCCaYYa...............",  // 23
  ".........aECa.....aDDDDCCCBBBaaba...............",  // 24
  ".........aECa.....aDDDDCCCCBBCaak...............",  // 25
  ".........aECa....aaDDDDCCCCBBBaaKk..............",  // 26
  ".........aECa....aaDDDDCCCCBBAaaKk..............",  // 27
  "..........aECa..kkkkkkkkkkkBBaAaKKk.............",  // 28
  "..........aECa.kJJJIIIIIHHGkAaAaKKk.............",  // 29
  "..........fffffkIQQQQPPPOOGkaBAaKKKk............",  // 30
  ".........fHHIGFkIQQIQIQIONGkBBAaKKKk............",  // 31
  "..........ffWffkIQQIHIHIONGkBBAaKKKk............",  // 32
  ".........fIIHGfkIQPHHHHGONGkBAaKKKKKk...........",  // 33
  ".........fIHGFfkIQPPHHGONNGkBAaKKKKKk...........",  // 34
  ".........fHGFFfkIPPPPHGONNGkvvvKKKKKk...........",  // 35
  "..........ffWf.kIPPPPGFONNGkWWWvKKKKk...........",  // 36
  "..........fHHFfkIPPPOGFONNGkkkkvKKKKk...........",  // 37
  "...........fff..kIPPOOONNGkNNNNkKKKKKk..........",  // 38
  "................kHPOOONNGFkKKKKkKKKKKk..........",  // 39
  "................kkHOOONNGkNKKKKNkKKKKk..........",  // 40
  "................kkHOONNGFkNKKKKKkKKKKk..........",  // 41
  "...............kGGkHONNGkaaaaaIIIkKKKk..........",  // 42
  "................kkkGONGFkDDDCBakkKKKKKk.........",  // 43
  "..................akGNFkDDCCBAaKKKKKKKk.........",  // 44
  "..................akGFFkDDCCBAaKKKKKKKk.........",  // 45
  "..................ffkFkaCDCCBAaKKKKKKKk.........",  // 46
  ".................fHHHkGFffffffaKKKKKKKk.........",  // 47
  ".................fHGGFFfHIIIHGfKKKKKKKKk........",  // 48
  ".................fGFFFFffIIHGFfKKKKKKKKk........",  // 49
  ".................afffffafHHGFFfKKKKKKKKk........",  // 50
  ".................aCBBAAaafffffaKKKKKKKKk........",  // 51
  ".................aCBBAAaaDDCBAaKKKKKKKKk........",  // 52
  ".................aCBBAAaaCDCBAaKKKKKKKKk........",  // 53
  "................aCBBAAa..aDDCBBaKKKKKKKKk.......",  // 54
  "................aCBBAAa..aDDCBAaKKKKKKKKk.......",  // 55
  "................aCBBAAa..aDDCBAakKKKKKKKk.......",  // 56
  "................aaaaaaa..aaaaaaa.kkkkkkk........",  // 57
  "...............aaCCCBBAaaaDDDDCBa...............",  // 58
  ".............aaCCBBAAAaaDDCCCBBAa...............",  // 59
  "............aCCBBBBAAaDDDCCCBBBAa...............",  // 60
  "............aBBAAAAAAaCCCBBBAAAAa...............",  // 61
  ".............aaaaaaaaaaaaaaaaaaa................",  // 62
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
  ".........kOPOOKkkDDDDkkkkCBBCa......aDa.........",  // 9
  "..........kOOKkaDDDDDCCCCCBBBa......aECa........",  // 10
  "...........kOk.affffffffffffffa.....aECa........",  // 11
  "............k..fIIIIIIIIIHHHGGf.....aECa........",  // 12
  "...............fHHHHGGGGGFFFFFf....aECa.........",  // 13
  "...............affffffffffsstfr....aECa.........",  // 14
  "...............aaDDCCBaTSSSttUr....aECa.........",  // 15
  "...............aaDDCCBaTTSStqRRr...aECa.........",  // 16
  "...............aaCDCCBaTTSSepRUr...aECa.........",  // 17
  "..............accaDDCAaTTSSSRRRUr.aECa..........",  // 18
  "..............accaCCBaSTSSSRRUrr..aECa..........",  // 19
  "..............acccaCAarTTSSuuUr...aECa..........",  // 20
  "..............abccbaabrSSaRUUUr...aECa..........",  // 21
  "...............acccaaaaaaDarrr....aECa..........",  // 22
  "...............acbaDDDDDDBCaa....aECa...........",  // 23
  "...............abaaDDDDCCCBCCa...aECa...........",  // 24
  "...............kaaDDDDCCCCBBBa...aECa...........",  // 25
  "..............kOaaDDDDCCCCBBBaa..aECakk.........",  // 26
  "..............kOaaCDDDCCCCBBBaa..aECaHk.........",  // 27
  ".............kONaDaDDDDCCCBAAaBaaECaOHk.........",  // 28
  ".............kONaDaCCaaaaaAaaIIaaECaIHk.........",  // 29
  "............kONNaDDaaDDDCBaONKNfffffIIk.........",  // 30
  "............kONNaDDDaDDCBAaONKfHHIGFfHk.........",  // 31
  "............kONNaCDDaaaaaaaaaaaffWffNHk.........",  // 32
  "...........kOONNKaDDaDDDDDDDCCCfIIHGfHk.........",  // 33
  "...........kOONNKaCDaDDDCCCCBBBfIHGFfHk.........",  // 34
  "...........kOONNKvvvaDDDCCCCAAAfHGFFfHk.........",  // 35
  "...........kOONNvXXXaCCBCAAAaaaafWffNGk.........",  // 36
  "...........kOONNvkkkkaaaCaaakkVfHHFfNGk.........",  // 37
  "..........kOONNNkPPPPPNPaPKOOOk.fffKNGk.........",  // 38
  "..........kOONNNkPPPPPNOOOKNNNk...kKNGk.........",  // 39
  "..........kOONNkPPPPPPNOOOKNNNOk...kNGk.........",  // 40
  "..........kONNNkPPPPPPNOOOKNNNNk...kKGk.........",  // 41
  "..........kONNkIIIaaaaaaHHHHGGGGk..kGFk.........",  // 42
  ".........kOONNNkkaDDDDCBakkkkkkk....kGk.........",  // 43
  ".........kOONNNNKaDDCCBAaBBAAa......kFk.........",  // 44
  ".........kOONNNNKaDDCCBAaBBAAa.......k..........",  // 45
  ".........kOONNNNKaDDCCBAafffff..................",  // 46
  ".........kOONNNNKaffffffGHHGGFf.................",  // 47
  "........kOONNNNNKfIIIIHFfHGGFFf.................",  // 48
  "........kOONNNNNKfIIHGFffGFFFFf.................",  // 49
  "........kOONNNNNKfHHGFFfafffffa.................",  // 50
  "........kOONNNNNKafffffaaCBBAAa.................",  // 51
  "........kOONNNNNKaDDCBAaaCBBAAa.................",  // 52
  "........kOONNNNNKaDDCBAaaBBBAAa.................",  // 53
  ".......kOONNNNKNaDDCBAa..aCBBAAa................",  // 54
  ".......kOONNNNKNaDDCBAa..aCBBAAa................",  // 55
  ".......kNKKKKKKkaDDCBAa..aCBBAAa................",  // 56
  "........kkkkkkk.aaaaaaa..aaaaaaa................",  // 57
  "...............aDDDDCBaaaCCCBBAaa...............",  // 58
  "...............aDDCCCBCBaaCBBAAAAaa.............",  // 59
  "...............aDDDCCCBBCBaBBBBAAAAa............",  // 60
  "...............aCCCBBBAAAAaAAAAAAAAa............",  // 61
  "................aaaaaaaaaaaaaaaaaaa.............",  // 62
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
