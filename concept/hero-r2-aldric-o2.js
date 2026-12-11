// Hero style round 2 (art/briefs/hero-style.md, "O1, O2 and O3: the detailed RPG style"): Sir Aldric, attempt O2.
// A three-quarter turn (his body angled to our right, the sword shoulder nearer), about three heads tall, a dark
// tinted outline all the way round and between overlapping parts, five tones a material in small clumps.
// The pose: "the Steadfast": longsword planted point-down at his near side, the gauntlet resting on its pommel,
// the kite shield on the far arm, the near foot forward, the plume and cape hanging back to our left.
// Shading carried over from today's figure (src/render/pix/fig-knight.js): the same base colours (steel #98a2b6,
// gold #d8b34a, red #b03440 / #7e2434, skin #e8b990, blade #d4dae4), one sun from the upper left (lit top and left,
// body tone, shaded right and underside), a bright shine on steel, a darker tinted one-pixel line.
// The drawing exists ONCE, as parts (fills only). `ink` rings a part with the dark tint of the colour it bounds;
// the parts are laid in depth order, so the same line separates whatever overlaps.
import { put, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, attempt O2";
export const NOTE = "The Steadfast at rest: turned three-quarters, longsword planted point-down under his gauntlet, kite shield on the far arm, near foot forward, plume and cape hanging back. Today's steel, gold and red ramps with one more step each way, a dark tinted line all round.";

export const LEGEND = {
  // steel plate: shine, lit, body, shade, deep shade, outline (deep navy)
  W: "#f4f7fb", M: "#c6cedc", m: "#98a2b6", n: "#6c7690", x: "#4a5270", o: "#23263a",
  // the blade (its own paler steel): body, shade (its lit edge is W)
  B: "#d4dae4", d: "#9aa4bc",
  // mail coif: body, shade
  c: "#7a839a", k: "#4c5368",
  // gold trim: shine, body, shade, deep shade, outline (deep brown)
  Y: "#f8dc78", G: "#d8b34a", g: "#a47c2c", z: "#70501c", h: "#3a2810",
  // red cloth (surcoat, cape, plume, shield field): highlight, lit, body, shade, deep shade, outline (deep plum)
  P: "#ee6a6e", R: "#d2444e", r: "#b03440", q: "#7e2434", u: "#5a1a30", U: "#300e1c",
  // skin: highlight, lit, body, shade, blush, mouth, line
  A: "#fbe0c0", S: "#f2c8a0", s: "#dba888", t: "#c08a68", p: "#e89a88", y: "#a05a4e", v: "#5a3428",
  // eyes: white, pupil, blue iris; brows
  I: "#f6f8fc", E: "#2a1c2c", e: "#3c5a8c", b: "#3e2616",
  // leather (belt, grip): lit, body, outline
  L: "#80563a", l: "#5a3c28", j: "#2c1a12",
};

const GW = 44, GH = 60;
const EMPTY = Array.from({ length: GH }, () => ".".repeat(GW));

// the dark tinted line round a part: every empty pixel that touches a fill takes the outline of that fill's material
const LINE = {};
for (const ch of "WMmnxBdck") LINE[ch] = "o";
for (const ch of "YGgz") LINE[ch] = "h";
for (const ch of "PRrqu") LINE[ch] = "U";
for (const ch of "ASstpyIEeb") LINE[ch] = "v";
for (const ch of "Ll") LINE[ch] = "j";
const ink = (rows) => {
  const W = rows[0].length + 2, src = [".".repeat(W), ...rows.map((r) => "." + r + "."), ".".repeat(W)];
  return src.map((row, y) => [...row].map((ch, x) => {
    if (ch !== ".") return ch;
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      const n = src[y + dy] && src[y + dy][x + dx];
      if (n && n !== "." && LINE[n]) return LINE[n];
    }
    return ".";
  }).join(""));
};
const lay = (g, part, x, y) => put(g, x - 1, y - 1, ink(part));

// ---- the cape (behind everything): x 5..36, rows 26..55. One fold pattern down its length, a ragged hem ----
const FOLDS = "PRRrqrRrrquqrqqquuqquuuqquuqrrqq";
const capeRow = (xl, xr, holes = []) => [...FOLDS].map((ch, i) => (i + 5 < xl || i + 5 > xr || holes.includes(i + 5) ? "." : ch)).join("");
const CAPE = [];
for (let y = 26; y <= 55; y++) {
  const xl = y < 28 ? 9 : y < 31 ? 8 : y < 36 ? 7 : y < 43 ? 6 : 5, xr = y < 41 ? 33 : y < 51 ? 34 : 35;
  CAPE.push(capeRow(xl, xr, y === 54 ? [12, 13, 21, 22, 30] : y === 55 ? [5, 11, 12, 13, 14, 20, 21, 22, 23, 29, 30, 31] : []));
}

// ---- the plume (behind the helm): x 10, rows 2..9 (one empty column on the left for the sway) ----
const PLUME = [
  ".........PPRRRr.....",
  ".....PPPRRRRRrrrq...",
  "...PPRRRRqRRRrrqqq..",
  "..PRRRRqRRRrqrrqqu..",
  ".PRRRqRRRrqrrqquuu..",
  ".RRRqRRrqqrqquu.....",
  ".RRqRrrqqqquu.......",
  ".RrRrqqquu..........",
  "..rrqquu............",
  "..quu...............",
];

// ---- the far leg (back, a pixel shorter): x 25, rows 42..58 ----
const FARLEG = [
  "MMmmnnx...",
  "MMmmnnx...",
  "MMmmnnx...",
  "Mmmnnxx...",
  "Mmmnnx....",
  "MMMmnnx...",
  "MWMmmnnx..",
  "YGGggz....",
  ".Mmnnx....",
  "MMmmnnx...",
  "MMmmnnx...",
  "MMmnnnx...",
  "Mmmnnx....",
  ".Mmnnx....",
  ".xxxxx....",
  ".MMmnnx...",
  ".MMmmnnnx.",
  "MMMmmnnnxx",
  "nnnnnxxxxx",
];

// ---- the near leg (forward): x 15, rows 42..59 (cuisse, gold knee cop, greave, sabaton) ----
const NEARLEG = [
  "..MMMmmmnx...",
  "..MWMMmmnx...",
  "..MWMmmmnx...",
  "..MMMmmnnx...",
  "...MMmmnnx...",
  "..MWMMmmnx...",
  ".MWWMMmmnnx..",
  "..YGGGGggz...",
  "...MMmmnx....",
  "..MWMMmmnx...",
  "..MWMMmmnx...",
  "..MWMmmmnx...",
  "..MMMmmnnx...",
  "...MMmmnx....",
  "...MMmmnx....",
  "...xxxxxx....",
  "..MMMmmnnx...",
  "..MWMMmmmnnx.",
  ".MWWMMmmmnnnx",
  ".nnnnnnnxxxxx",
];

// ---- the surcoat's skirt: x 14, rows 33..41 (folds, a gold hem) ----
const SKIRT = [
  "....RRrrRrrqrrqqqu....",
  "...PRRrrRRrqrrrqquu...",
  "...PRRrqRRrqrrrqquu...",
  "..PRRrrqPRrrqrrqqquu..",
  "..PRRrquPRrrqurrqqquu.",
  ".PRRrrquRRrrqurrrqqquu",
  ".YYGGGgzYGGGGgzGGGgggz",
];

// ---- the torso: x 14, rows 20..32 (mail collar, gorget, ridged breastplate, gold band, fauld, belt and buckle) ----
const TORSO = [
  "......ckkkkkkkk.....",
  "....MMWMMmmmmnnn....",
  "..MMWWMMMMmmmmnnnx..",
  "..MWWMMMmmMnmmnnnx..",
  "..MWMMMMmmMnmmmnnx..",
  "..MMMMMmmmMnmmnnnx..",
  "..YYGGGGGGYGGGgggz..",
  "..MMMMmmmmmmmnnnxx..",
  "...MMMmmmmmmnnnxx...",
  "...xxxxxxxxxxxxxx...",
  "...MMmmmmmmnnnnxx...",
  "...LLLLlLYGzlllll...",
  "...LLllllYgzlllll...",
];

// ---- the far pauldron (peeking over the shield): x 29, rows 21..24 ----
const FARPAULD = [
  ".Mmn.",
  "MMmnx",
  "Mmnnx",
  "GGgzz",
];

// ---- the head: x 16, rows 5..20 (domed helm, gold brow band, cheek guard, the open face turned to our right) ----
const HEAD = [
  "......MMMMm......",
  "....MWWMMmMnn....",
  "..MMWWMMMmMnmnn..",
  ".MMWWMMMmmMnmnnx.",
  ".MWWMMMmmmMnmnnx.",
  ".MMMMMmmmmMnnnxx.",
  ".YYYGYGGGGPRGggz.",
  ".GGggggggggqgzzz.",
  ".Mmnxtbbbtttbbtn.",
  ".MmnxSSIESAtIEtn.",
  ".MmnxSSIeSAtIetx.",
  ".MmnxSppSSAtsstx.",
  "..mnxsSSyyytstk..",
  "...nxksSSSsstk...",
  "....ckktsstkk....",
  "....cckkttkkk....",
];
const BLINK = HEAD.map((r, i) => (i === 9 ? r.replace(/[IE]/g, "S") : i === 10 ? r.replace(/[Ie]/g, "v") : r));

// ---- the longsword, point down: x 3, rows 34..59 (grip, gold crossguard, the blade) ----
const SWORD = [
  "....LLl....",
  "....Lll....",
  "YYGGGYGGggz",
  "Gz.WBdBd.gz",
  ...Array(4).fill("...WBdBd..."),
  "...WWWBd...",
  "...WWdBd...",
  ...Array(13).fill("...WBdBd..."),
  "....WBd....",
  "....WBd....",
  ".....B.....",
];

// ---- the near arm: x 5, rows 20..33 (a two-lame pauldron with gold trim, the arm, the gauntlet on the pommel) ----
const ARM = [
  ".......MMMmm..",
  ".....MWWMMmmn.",
  "....MWWMMMmmnx",
  "....MWMMMmmnnx",
  "....YYGGGGggzz",
  "....MMMMmmmnnx",
  ".....MMmmmnnx.",
  ".....YGGGggz..",
  "......MMmmnx..",
  ".....MMmmnnx..",
  "..YGMMMmmnx...",
  ".MWMMmmnnx....",
  ".MnMnmnnx.....",
  "..nmmnx.......",
];

// ---- the kite shield on the far arm: x 30, rows 25..47 (gold rim, red field, a gold crown) ----
const SHIELD = [
  "YYYGGGGGggz",
  "YPRRRrrrqgz",
  "YPRRrrrrqgz",
  "YRRRrrrqqgz",
  "YRRYrYrYqgz",
  "GRRYYYYYqgz",
  "GRRgGGGgqgz",
  "GRRrrrrqqgz",
  "GRrrrrrqqgz",
  "GRrrrrqqqgz",
  "GRrrrrqquzz",
  ".GRrrrqqugz",
  ".GRrrrqqugz",
  ".GRrrqqqgz.",
  "..GRrrqqgz.",
  "..GRrqqugz.",
  "..GRrqqgz..",
  "...Grqqgz..",
  "...Grqugz..",
  "....Gqgz...",
  "....Ggzz...",
  ".....gz....",
  ".....z.....",
];

// one frame: `dy` 1 is the breath (everything above the belt down a pixel; legs, skirt, cape and the planted sword
// stay), `sway` moves the plume's tail and the cape's hem a pixel, `blink` closes the eyes
const build = ({ dy = 0, sway = 0, blink = 0 } = {}) => {
  let g = EMPTY;
  g = lay(g, sway ? nudge(CAPE, 0, 24, 13, 29, 1, 0) : CAPE, 5, 26);
  g = lay(g, sway ? nudge(PLUME, 0, 5, 19, 9, -1, 0) : PLUME, 8, 2 + dy);
  g = lay(g, FARLEG, 27, 40);
  g = lay(g, NEARLEG, 14, 40);
  g = lay(g, SKIRT, 13, 33);
  g = lay(g, TORSO, 14, 20 + dy);
  g = lay(g, FARPAULD, 29, 21 + dy);
  g = lay(g, blink ? BLINK : HEAD, 16, 5 + dy);
  g = lay(g, SWORD, 3, 34);
  g = lay(g, ARM, 5, 20 + dy);
  g = lay(g, SHIELD, 30, 25 + dy);
  return g;
};

const BASE = build();
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, build({ dy: 1 }), build({ dy: 1, sway: 1 }), build({ sway: 1 }), BASE, build({ blink: 1 })] },
};
