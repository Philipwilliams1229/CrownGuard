// Hero style round 2 (art/briefs/hero-style.md, "# Round 2"): Ysolde the Stormcaller, attempt O2, "the detailed RPG style".
// About three heads tall, turned three-quarters to OUR left: her staff planted out to that side at arm's length, the
// crystal above her brow, her near hand on her hip, the long white hair down her back and out past the near elbow.
// A deep tinted line all the way round, 4-5 tone steps a material in clumps, lit from the upper left as today's
// figure is (fig-storm.js: its robe / hair / mantle / silver / wood colours are each ramp's body tone).
// The drawing exists once, as hand-pixelled PARTS laid on one grid back to front:
//   BACKHAIR, STAFF (planted: a breath never moves it), ARML (the staff arm), BODY, ARMR (hand on hip), HEAD, LOCK.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Ysolde the Stormcaller, attempt O2";
export const NOTE = "A calm, far-seeing sorceress turned three-quarters toward her planted staff, one hand on her hip: a sculpted fall of white hair with a bright band, the grey mantle with a silver hem and a storm-gem clasp, an indigo robe with a silver front trim, belt, buckle, sash and hem, bell sleeves with silver cuffs, and the clawed crystal large above her brow.";
export const LEGEND = {
  // white hair: highlight, light (body), shade, deep shade, line (deep slate-navy)
  H: "#ffffff", h: "#e4e8f5", g: "#c2c8e0", j: "#989ec0", Z: "#3c3f5e",
  // skin: light, body, shade, deep shade, line (deep brown)
  S: "#fbe4cc", s: "#ecd0b4", t: "#d6aa8c", T: "#b07e66", Q: "#5a3830",
  // face: pupil / lid, iris, lips, blush
  I: "#2a1c2c", i: "#5a90d8", L: "#c07a76", U: "#eaa898",
  // indigo robe: highlight, light, body, shade, deep shade, line (deep navy)
  a: "#7d7ad4", B: "#5a57ac", b: "#403e8a", n: "#2f2d6c", N: "#222052", X: "#131128",
  // grey mantle: light, mid, body, shade, line (deep slate; also bounds the silver)
  M: "#aab2c6", m: "#878fa4", k: "#6a7082", K: "#4c5266", Y: "#242838",
  // silver trim, belt and the staff's claw: shine, body, shade, deep shade
  V: "#f8faff", v: "#c8d0e4", w: "#929cb8", W: "#5c6684",
  // staff wood: light, mid, body, shade, line
  D: "#9c7a56", d: "#7a5e44", e: "#5e4a38", E: "#40301f", O: "#1e150d",
  // storm crystal: white core, light, body, shade, line
  C: "#ffffff", c: "#e0f6ff", x: "#bfe6ff", y: "#84c4f2", R: "#2e6aa8",
  // boots: light, body (their line is the robe's X)
  P: "#58557e", p: "#34324e",
};
const W = 46, H = 62;
const BLANK = Array.from({ length: H }, () => ".".repeat(W));
const lay = (x, y, rows) => put(BLANK, x, y, rows);

// the hair down her back, behind everything (cols 30-42, rows 23-47)
const BACKHAIR = lay(30, 23, [
  "hhhHhhhgjZ...",
  "hhhHHhhggjZ..",
  "hhhhHHhhgjZ..",
  "hhhhhHHhggjZ.",
  "hhhhhgHHhgjZ.",
  "hhhhhgHHhggjZ",
  "hhhhhhgHHhgjZ",
  "hhhhhhgHHhgjZ",
  "hhhhhhgHHhgjZ",
  "hhhhhhghHhgjZ",
  "hhhhhhghHhgjZ",
  "hhhhhhgjHhgjZ",
  "hhhhhhgjHhgjZ",
  "hhhhhhgjhHgjZ",
  "hhhhhhgjhHgjZ",
  "hhhhhgjhhHgjZ",
  "hhhhhgjhHhgjZ",
  "hhhhgjhhHhgjZ",
  "ZhhhgjhHhgjZ.",
  ".ZhhgjhHhgjZ.",
  ".ZhgjhhHgjZ..",
  "..ZgjhHhgjZ..",
  "..ZjhHhgjZ...",
  "...ZhhgjZ....",
  "....ZZZZ.....",
]);
// the staff alone (cols 3-14, rows 2-61): the clawed crystal, a silver collar, the pole with a silver band and ferrule
const POLE = Array.from({ length: 46 }, (_, i) =>
  i === 9 || i === 10 ? "....YvwY...." : i >= 42 && i <= 44 ? "....YvwY...." : i % 7 === 3 ? "....OdEO...." : "....ODeO....");
const STAFF = lay(3, 2, [
  ".....RR.....",
  "....RccR....",
  "...RcCCxR...",
  "..RcCCxxyR..",
  ".YRcCxxxyRY.",
  ".VYRcxxyRYw.",
  ".VvYRxyRYwW.",
  ".YVvYRRYwWY.",
  "..YVvwwWWY..",
  "...YVvwWY...",
  "...YvVwWY...",
  "....YvWY....",
  ...POLE,
  "....OeeO....",
  ".....OO.....",
]);
// her staff arm (cols 6-17, rows 29-37): the fist round the pole, a silver cuff, the bell sleeve drooping under it
const ARML = lay(6, 29, [
  ".......XXXXX",
  ".QQQXXXaBBbb",
  "QSSsQVvBBbbn",
  "QSstQVwBbbnn",
  "QsttQvwBbnnN",
  ".QQQXwWbbnnN",
  "....XXwWbnnN",
  "......XXnnNX",
  "........XXX.",
]);
// mantle, robe, belt, skirt, boots (cols 12-37, rows 22-61)
const BODY = lay(12, 22, [
  "..........YYYYYY..........",
  ".......YMMmVxVmmkkKYY.....",
  ".....YYMMmmwvwmmkkkKKY....",
  "....YMMMmmmkYmmmkkkKKKY...",
  "...YMMmmmKmkYbYmmmkKkkKKY.",
  "...YMmmmKmmkYBbYmmkkKkkKKY",
  "..YMMmmKmmkkYBbnYmkkKkkKKY",
  "..YMmmKmmkkYaBbnnYkkKkkKKY",
  "..YvvvwwwwYaBBbbnnYwwwwWWY",
  "...YYYYYYXaBBbbbnnXYYYYYY.",
  ".....XaBBBbvVbbbbnnnNX....",
  ".....XaBBbbvVbbbnbnnNX....",
  "......XBBbbvVbbnbbnnNX....",
  "......XBBbbvVbbnbbnNNX....",
  "......XYYYYYYYYYYYYYYX....",
  "......XVvvvYVVYvwwwwWX....",
  "......XvvwwYxVYwwwWWWX....",
  "......XYYYYYVwYYYYYYYX....",
  ".....XaBBbbvVVwbnbbnnNX...",
  ".....XaBBbbvVVwbnbbnnNX...",
  "....XaBBBbbvVvwbnbbnbnNX..",
  "....XaBBBbbvVwWbnbbnbnNX..",
  "....XaBaBbbvVbbbnbbnbnNX..",
  "...XaBaaBbbvVbbbnbbnbnnNX.",
  "...XaBaaBbbvVbbnbbbnbbnNX.",
  "...XBBaaBbbvVbbnbbbnbbnNX.",
  "...XBBaBbbbvVbbnbbbnbbnNX.",
  "..XaBBBBbbnvVbbnbbbnbbnnNX",
  "..XaBBBbbbnvVbbnbbbnbbnnNX",
  "..XaBBBbbbnvVbbnbbbnnbnnNX",
  "..XaBBbbbbnvVbbnbbbnnbnnNX",
  ".XaBBBbbbnnvVbbnnbbbnbbnNX",
  ".XaBBbbbbnnvVbbnnbbbnbbnNX",
  ".XYYYYYYYYYYYYYYYYYYYYYYYX",
  ".XVVvvvvvvvVVvvvwwvvwwwwWX",
  ".XvwwwwwwwwvwwwwwWwwWWWWWX",
  ".XNnnnnnnnnnnnnnnnnnNNNNNX",
  "..XXXXpPPpXXXXXpPpXXXXXXX.",
  "....XPPppppX...XPppX......",
  "...XXXXXXXXX...XXXXX......",
]);
// her near arm, hand on the hip (cols 29-38, rows 32-40)
const ARMR = lay(29, 32, [
  "....XaBbX.",
  "....XaBbnX",
  "....XBBbnX",
  "...XaBbbnX",
  ".XXXaBbbnX",
  "XSSQVvbnNX",
  "XSsQVwbnX.",
  "XstQvWXX..",
  ".XXXXX....",
]);
// the head (cols 14-36, rows 5-22): a parting, the fringe swept both ways, the face turned to our left
const HEAD = lay(14, 5, [
  "......ZZZZZZZ..........",
  "....ZZhhHHhhgZZ........",
  "...ZhhHHHHHhhggZZ......",
  "..ZhHHHHhjhHHhhggZ.....",
  ".ZhhHHhhjhhhHHhggjZ....",
  ".ZhHhhhjhhghhhHhggjZ...",
  "ZhhhhgjhhhgghhhhhgjjZ..",
  "ZhHhgjttttttjghhhhgjZ..",
  "ZhHhgQSSSSSsstjhhhggjZ.",
  "ZhHhgQjjSSjjjstjhhhggjZ",
  "ZhhgjQIISsIIIstjhhhhgjZ",
  "ZhhgjQIHSsIiHstjhHhhgjZ",
  "ZhHgjQssSsIiHstjhHhhgjZ",
  "ZhHgjQSstsssUUtjhHhggjZ",
  ".ZhgjQSsLLssstTjhhhgjZ.",
  ".ZhgjZQssssstTjhHhhgjZ.",
  ".ZhgjZQtsstTQjhhHhhgjZ.",
  ".ZhgjZ.QtTTQjhhHhhggjZ.",
]);
// the lock that falls in front of her far shoulder, over the mantle (cols 15-19, rows 23-30)
const LOCK = lay(15, 23, [
  "ZhgjZ",
  "ZhHgZ",
  "ZhHgZ",
  "ZhhjZ",
  "ZhgjZ",
  ".ZhgZ",
  ".ZhjZ",
  "..ZZ.",
]);
// ---- frames ----
const WAIST = 39;                                            // rows 0..39 are everything above the skirt
const FRONT = [ARML, BODY, ARMR, HEAD, LOCK].reduce((g, p) => put(g, 0, 0, p));
const stand = (back, staff, front) => put(put(back, 0, 0, staff), 0, 0, front);
const down = (g) => shift(g, 0, WAIST, 0, 1);                // a breath: everything above the waist 1 px down
const downBack = (g) => shift(g, 0, 47, 0, 1);               // ...and the hair behind her with it
const blink = (g) => put(g, 20, 15, ["ss..sss", "QQ..QQQ", "....sss"]);
const sway = (g) => nudge(g, 30, 39, 43, 47, 1, 0);          // the ends of her hair drift a pixel
const glow1 = swap(STAFF, "x", "c");                         // the crystal brightens...
const glow2 = put(swap(swap(STAFF, "c", "C"), "x", "c"), 2, 1, ["......c.......", "..............", ".c..........c.", "..............", "..............", "c............c"]);   // ...flares, sparks off it
export const CLIPS = { idle: { ms: 1800, frames: [
  stand(BACKHAIR, STAFF, FRONT),
  stand(BACKHAIR, glow1, FRONT),
  stand(downBack(BACKHAIR), glow2, down(FRONT)),
  stand(downBack(sway(BACKHAIR)), glow1, down(FRONT)),
  stand(sway(BACKHAIR), STAFF, FRONT),
  stand(BACKHAIR, STAFF, blink(FRONT)),
] } };
