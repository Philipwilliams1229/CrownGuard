// Hero style round 2: Brother Osric the Lantern, attempt O2 ("the detailed RPG style").
// A stout friar in a three-quarter turn to our right, about three heads tall: the bald dome and its low ring of
// grey-brown hair, a thick rolled cowl over a cream collar, a wide-sleeved habit in five tones with folds, the rope
// belt knotted off-centre with two hanging ends, a gold sun medal on a cord, a small brass lantern at the belt, the
// gold flanged mace held upright in the far fist. Near-black tinted outline all round; one sun from the upper left.
// Hand-pixelled in four patches (body, head, mace, fist) laid on one 44 x 60 grid with the kit's put().
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, attempt O2";
export const NOTE = "Detailed RPG style: a stout, smiling friar turned three-quarters to our right, weight on a forward foot, one hand resting on his rope belt, the gold flanged mace held upright in the other. Today's habit, skin and gold ramps (lit upper left, shaded right and under), with a cowl, cream collar, sun medal and a little belt lantern that glows.";
export const LEGEND = {
  // the habit (brown wool, today's #86502f in the middle): highlight, light, base, shade, deep fold, outline
  1: "#c98d58", 2: "#a86a3c", 3: "#86502f", 4: "#683a20", 5: "#4a2614", 0: "#2a140c",
  // skin (today's #e8b48a in the middle): shine, lit, light, base, shade, deep, outline; k the cheeks' blush
  A: "#fff0d6", a: "#fbdcb4", b: "#f2c79c", c: "#e8b48a", d: "#cc8c66", e: "#a46446", f: "#5a2e20", k: "#ea9a84",
  // the tonsure's ring of hair (today's #86705c): grey strand, lit, base, shade, outline
  G: "#d8ccba", g: "#b09a84", h: "#86705c", i: "#5c4a3c", j: "#2e221c",
  // the eyes: white, pupil; l the lips
  o: "#fff8ee", E: "#2a1c2c", l: "#b8604e",
  // the rope belt (today's #e4dcc4): lit, base, shade, outline
  R: "#faf4e0", r: "#e4dcc4", q: "#b4a888", Q: "#665a44",
  // the cream collar under the cowl: lit, shade
  C: "#f6f2e6", K: "#c4bca8",
  // gold (today's #e8c860): shine, lit, base, shade, deep; V the dark brown line round gold and wood
  "*": "#fffbe2", y: "#ffe98e", Y: "#e8c860", u: "#b88a3a", U: "#7a5420", V: "#34200e",
  // the lantern's window: glowing, and its brighter beat
  L: "#ffe8a0", P: "#fffbe2",
  // the haft's wood and the sandals' leather (today's #6a4424): lit, base, shade
  w: "#a0703e", W: "#6a4424", x: "#48290f",
  // the mace's iron collar (today's #9aa2b0): lit, base, shade
  I: "#d0d8e4", n: "#9aa2b0", m: "#5e6678",
};
// ---- the body: 34 wide, 42 rows (grid rows 18-59). Rows 0-5 the cowl and shoulders, 6-16 chest and arms,
// 17-18 the rope, 19-37 the skirt (lantern at the left, the rope's ends right of centre), 38-41 the sandals.
const BODY = [
  ".......0221........3440...........",
  ".....0122211CCCCKK3344440.........",
  ".....01222211CCKK333344450........",
  "..0000122222333333444455000.......",
  ".0122100522223333344455004440.....",
  "012221100552223333444550034440....",
  "012222104555555q555555550233440...",
  "012223103122333q333444450223350...",
  "01223310311223y*Y33444450333450...",
  "01223340322233YYu33444550334450...",
  "012233403222333u433444550344550...",
  "0122334032223333334444550344550...",
  "0122233440223333334444550344450...",
  "0122233344023333334444550344550...",
  ".01222333445abbcf34444550445550...",
  "..0122333445bbcdf34444550000000...",
  "...034444550ccddf44444550.........",
  "..0RRrRRrRRrRRrRRQRRQrqq0.........",
  "..0rrqrrqrrqrrqrrQRrQqqq0.........",
  "..04UyU4444444444RQRQ5550.........",
  "..0UyYYU122333243RQRQ4550.........",
  "..0UL*LU122332433RQRQ4550.........",
  "..0ULLLU112332433RQRQ4550.........",
  "..0ULLLU112333243RQRQ45550........",
  ".02UYuuU112333243RQRQ45550........",
  ".015UUU5212333243RQRQ45550........",
  ".0122222321233324RQRQ44550........",
  ".011222232123332RRQRQ44550........",
  ".011122232123332rqQRQ44550........",
  ".011122223212333444RQ445550.......",
  ".011122223212333444RQ445550.......",
  ".011222223212332444RQ445550.......",
  ".01122222232123324RRQ445550.......",
  ".01222222232123324rqQ445550.......",
  ".02222222232123334434445550.......",
  ".02222232233212334443445550.......",
  ".03333343344323444544555550.......",
  ".04444444445000000000000000.......",
  ".000000000000...0cWcWd0...........",
  "....0bWbWbc0....0WWWxx0...........",
  "...0wWWWWWx0....0000000...........",
  "...000000000......................",
];
// ---- the head: 18 wide, 18 rows (grid rows 1-18). The dome lit at the upper left, the hair a low ring (thick at
// the near side and back, a sliver at the far temple), the near eye three wide, the far eye two.
const HEAD = [
  "......ffffff......",
  "....ffaaabbbff....",
  "...faaAAabbbccf...",
  "..fbaAAaabbbcccf..",
  ".fbaaaaabbbbccddf.",
  ".fbbaabbbbbbcccdf.",
  ".fbbbbbbbbbcccddf.",
  "jGggbbbbbbbbcccdhj",
  "jgGhhbbbbbbccccdij",
  "jgghhidiiicciicdij",
  "jgGibdcoEEbcoEcdf.",
  "jghibdboEEbboEcef.",
  "jhhidfbkkbadbkcdf.",
  "jhiijfbbdcccdccdf.",
  ".jiij.fbclllccdf..",
  "..jj..fbbccccdef..",
  "......ffcccdddff..",
  ".......ffeeeeff...",
];
// ---- the mace: 12 wide (grid rows 7-35): a spike, three gold flanges round the core, an iron collar, the haft, a
// gold pommel
const HAFT = "....VwWV....";
const MACE = [
  ".....VV.....",
  "....VyYV....",
  ".VV.VyYV.VV.",
  "VyyVVyYVVYuV",
  "Vy*YVyYVYYuV",
  "VyYYVy*VYYuV",
  ".VyYVyYVYuV.",
  ".VYuVyYVuUV.",
  "..VuVYuVUV..",
  "...VVYuVV...",
  "....VInV....",
  "....VnmV....",
  ...Array(15).fill(HAFT),
  "...VyYYuV...",
  "...VVVVVV...",
];
// ---- the far fist, closed round the haft (over it)
const FIST = [
  ".fff",
  "abcf",
  "deef",
  "bcdf",
  "cddf",
  ".ff.",
];
const EMPTY = Array(60).fill(".".repeat(44));
const BASE = put(put(put(put(EMPTY, 3, 18, BODY), 7, 1, HEAD), 30, 7, MACE), 34, 24, FIST);
// the breath: everything above the rope down a pixel (the belly settles on the belt); the pommel goes with the hand
const down = (f) => shift(nudge(f, 30, 35, 41, 35, 0, 1), 0, 34, 0, 1);
// a blink: both eyes close to a lid line
const blink = (f) => put(f, 14, 11, ["bbb..bc", "eee..ee"]);
// the lantern's flame beats
const glow = (f) => swap(f, "L", "P");
// the rope's longer end swings a pixel to the right
const sway = (f) => put(f, 21, 49, [".4RQ", "4RRQ", "4rqQ"]);
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, glow(BASE), down(glow(BASE)), down(sway(BASE)), sway(blink(BASE)), BASE] },
};
