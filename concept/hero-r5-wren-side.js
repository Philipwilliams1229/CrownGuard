// Hero style round 5, step 3 (art/briefs/hero-style.md, "# Round 5"): WREN seen from the SIDE, both ways.
// The approved FRONT is concept/hero-r5-wren-base.js (face 2, calmer hands): this file is its projection, not a new
// design. Her LEFT hand holds the longbow upright by its grip, a little ahead of her; her RIGHT fist rests on her hip,
// elbow out; the quiver rides her back with its fletchings over her RIGHT shoulder; the feather sits on the cap's
// RIGHT side; the pouch hangs at her LEFT hip; her right leg stands forward, the left back.
//   CLIPS.idle  = facing LEFT: her left side is near (the bow, its fist and forearm in front of everything, the pouch),
//                 her right side far (the hip arm drawn under the cloak and body, the feather and fletchings peeking
//                 past the cap and head). Her LEFT eye shows: the front's "far" eye, brow cocked up, the smirk's
//                 lifted corner and dimple.
//   CLIPS.right = facing RIGHT: her right side near (the fist on the hip, elbow behind her back, the feather and the
//                 mantle's studs), the bow in her far hand ahead of her, its forearm coming out from behind her chest,
//                 a step darker. Her RIGHT eye: heavy lid, the fringe as a low level brow, the long low side of the smirk.
// ONE sun, upper left, in both: the two are separate drawings. Every volume is a MASK in one material, shaded per pixel
// by where its own edges are (lit on the left and top, shade on the right, deep in the lower right), so a mask turned
// round for the other facing is lit from the same sun. Details that carry the light (folds, feather, fletchings, face)
// are laid per facing. Palette, outline and grid size are the base's (46 x 61).
import { put } from "./hero-r1-kit.js";
import { LEGEND as BASE_LEGEND } from "./hero-r5-wren-base.js";

export const NAME = "Wren, round 5: side views (left and right)";
export const NOTE = "Both profiles of the face-2 base: the bow stays in her left fist (near facing left, far facing right), the right fist on her hip, quiver and cloak behind, one sun upper left in both.";

export const LEGEND = { ...BASE_LEGEND };

const LINE = {};
const lines = (keys, dk, lt) => [...keys].forEach((k) => { LINE[k] = [dk, lt]; });
lines("abcdefghijklmn", "&", "(");
lines("pqrst=9@~^", ")", "{");
lines("uvwxy", "}", "[");
lines("5678ABCDEFGHIJKLMNOPQRST", "]", "<");
lines("VWXY", ">", "?");
lines("Z01", "/", ":");
lines("234", ";", ",");

const W = 46, H = 61;
const RAMP = { cap: "abcde", tun: "fghij", clk: "klmnn", lin: "55678", skn: "pqrst", hai: "uvwxy", trs: "ABCDE", bot: "FGHIJ", lea: "KLMNO", bow: "PQRST", gld: "VVWXY" };

// the outline (the base's): every empty pixel touching the figure takes the line of the fill it touches, lighter on
// the sun's side (an empty pixel above or left of the figure); the bowstring casts none
const ink = (g) => {
  const at = (x, y) => (y >= 0 && y < H && x >= 0 && x < W ? g[y][x] : ".");
  return g.map((row, y) => [...row].map((ch, x) => {
    if (ch !== ".") return ch;
    for (const [dx, dy, lit] of [[1, 0, 1], [0, 1, 1], [-1, 0, 0], [0, -1, 0]]) {
      const n = at(x + dx, y + dy);
      if (LINE[n]) return LINE[n][lit];
    }
    return ".";
  }).join(""));
};

// ---- one frame. dir "L" | "R"; st { br: breath 0|1, sway: 0|1, blink } ----
const draw = (dir, st = {}) => {
  const mir = dir === "R";
  const cells = Array.from({ length: H }, () => Array(W).fill(null));
  let pidN = 0;
  const set = (x, y, c) => { if (y >= 0 && y < H && x >= 0 && x < W) cells[y][x] = c; };
  // lay rows written for the LEFT facing; facing right they are turned round about the grid's middle.
  // keep: turn the position but not the row (a pattern whose left-to-right order carries the light)
  const place = (x, y, rows, fn, keep = false) => {
    const w = Math.max(...rows.map((r) => r.length));
    rows.forEach((row, j) => {
      const r = row.padEnd(w, ".");
      const s = mir && !keep ? [...r].reverse().join("") : r;
      const x0 = mir ? W - x - w : x;
      [...s].forEach((ch, i) => { if (ch !== "." && ch !== " ") fn(x0 + i, y + j, ch); });
    });
  };
  // a volume: "#" in its material, shaded later from its own edges; off = tone steps darker (the far side)
  const mask = (x, y, rows, mat, off = 0, wide = false) => {
    const pid = ++pidN;
    place(x, y, rows, (X, Y) => set(X, Y, { pid, mat, off, wide }));
    return pid;
  };
  // painted pixels (legend letters) that belong to a volume (pid) so they do not make edges in it
  const det = (x, y, rows, pid = ++pidN, keep = false) => { place(x, y, rows, (X, Y, ch) => set(X, Y, { pid, ch }), keep); return pid; };
  // painted pixels at a screen position, per facing (no turning at all)
  const abs = (x, y, rows, pid = ++pidN) => { rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== "." && ch !== " ") set(x + i, y + j, { pid, ch }); })); return pid; };
  // a span mask from [[y, x0, x1], ...] (left-facing coordinates)
  // rim: the shaded edge (right on screen) goes to the deepest tone, a dark line parting a sleeve from the body
  const spans = (list, mat, off = 0, wide = false, rim = false) => {
    const pid = ++pidN;
    for (const [y, x0, x1] of list) for (let x = x0; x <= x1; x++) {
      const X = mir ? W - 1 - x : x; set(X, y, { pid, mat, off, wide, rim });
    }
    return pid;
  };
  const b = st.br ? 1 : 0, sw = st.sway ? 1 : 0;
  const near = (side) => (mir ? side === "right" : side === "left");   // her left side is near when she faces left

  // ======== the pieces, each a function; the order below lays them near over far ========
  const hipArm = (off) => {   // her RIGHT arm: the sleeve down and back to the elbow, the bracer forward, the fist on the hip
    spans([[24 + b, 20, 23], [25 + b, 20, 24], [26 + b, 21, 25], [27 + b, 22, 26], [28 + b, 23, 27], [29 + b, 24, 28], [30 + b, 24, 28]], "tun", off >= 0 ? 1 : off, false, true);   // near: a step lighter than the body, as the front's sleeve
    spans([[31 + b, 23, 28], [32 + b, 22, 26], [33 + b, 21, 25]], "lea", off);
    spans([[34 + b, 20, 22], [35 + b, 20, 22], [36 + b, 20, 22]], "skn", off);
  };
  const cloak = () => {
    const L = [];
    for (let y = 22; y <= 46; y++) {
      const t = (y - 22) / 24, R = 26 + Math.round(t * 7) + (y >= 42 ? sw : 0);
      L.push([y + b, 21, R]);
    }
    const pid = spans(L, "clk", 0, true);
    // the russet lining turned out along the trailing edge, widening to the hem (its own volume, so it takes the sun)
    const lin = [];
    for (let y = 34; y <= 46; y++) { const t = (y - 22) / 24, R = 26 + Math.round(t * 7) + (y >= 42 ? sw : 0), lw = y >= 43 ? 3 : y >= 39 ? 2 : 1; lin.push([y + b, R - lw + 1, R]); }
    spans(lin, "lin");
    // folds: a crest lit on its left, shade on its right (the pattern keeps its order facing either way)
    for (let y = 30; y <= 45; y++) det(28 + Math.round((y - 30) / 6) + (y >= 42 ? sw : 0), y + b, [y >= 42 ? "nk" : "nl"], pid, true);
    for (let y = 37; y <= 45; y++) det(25 + Math.round((y - 37) / 5), y + b, [y >= 43 ? "nk" : "nl"], pid, true);
    // the hem hangs in scallops, notched at each fold
    det(29 + sw, 46 + b, ["_"], pid); det(26, 46 + b, ["_"], pid);
  };
  const quiver = () => {
    const L = [];
    for (let y = 19; y <= 34; y++) { const x0 = 30 - Math.round((y - 19) * 4 / 15); L.push([y + b, x0, x0 + 2]); }
    const pid = spans(L, "lea");
    det(30, 19 + b, ["ON"], pid, true); det(31, 20 + b, ["K"], pid);   // the mouth's rim
    det(28, 26 + b, ["V"], pid);   // a brass ring for the strap
  };
  const fletch = () => {   // over her RIGHT shoulder, the shafts running down into the quiver's mouth; the vanes lit on
    // their upper left facing either way (the right facing's rows are turned and their lit / shade pairs put back)
    const R = [
      "1.4..1...",
      "10.43.10.",
      ".0Z.32.0Z",
      "..Z..2..Z",
      "..Q..Q.Q.",
      "...Q.Q.Q.",
      "....QQQ..",
    ];
    const T = R.map((r) => [...r].reverse().join("").replace(/01/g, "10").replace(/Z0/g, "0Z").replace(/34/g, "43").replace(/23/g, "32"));
    abs(mir ? 11 : 26, 12 + b, mir ? T : R);
  };
  const legFwd = (off) => {   // her RIGHT leg, forward, the knee lit, the boot's turned-down cuff
    spans([[42, 15, 20], [43, 15, 20], [44, 15, 20], [45, 15, 20], [46, 15, 20], [47, 15, 19], [48, 15, 19], [49, 15, 19]], "trs", off);
    const bt = spans([[50, 14, 20], [51, 14, 20], [53, 15, 19], [54, 15, 19], [55, 14, 19], [56, 13, 19], [57, 12, 19], [58, 11, 19]], "bot", off);
    spans([[52, 14, 20]], "lea", off);
    det(17, 52, [off ? "V" : "W"]);
    det(11, 59, ["FFFFFFFFF"], bt);
  };
  const legBack = (off) => {   // her LEFT leg, back, the heel lifted a hair: she stands back on it
    spans([[42, 20, 24], [43, 20, 24], [44, 20, 24], [45, 20, 24], [46, 20, 24], [47, 21, 24], [48, 21, 24], [49, 21, 24]], "trs", off);
    const bt = spans([[50, 20, 25], [51, 20, 25], [53, 21, 25], [54, 21, 25], [55, 20, 25], [56, 19, 25], [57, 18, 25], [58, 17, 25]], "bot", off);
    spans([[52, 20, 25]], "lea", off);
    det(23, 52, [off ? "V" : "W"]);
    det(17, 59, ["FFFFFFFFF"], bt);
  };
  const skirt = () => {
    const pid = spans([[37, 16, 26], [38, 15, 26], [39, 15, 27], [40, 14, 27], [41, 14, 27]].map(([y, a, c]) => [y + b, a, c]), "tun", 0, true);
    det(14, 42 + b, ["##.##.##.##.##"].map((r) => r.replace(/#/g, "h")), pid);   // the dagged hem
    for (let y = 38; y <= 42; y++) det(20 + (y >= 41 ? 1 : 0), y + b, ["ig"], pid, true);   // the skirt's front fold
    for (let y = 39; y <= 42; y++) det(24, y + b, ["ig"], pid, true);
  };
  const pouch = () => spans([[37 + b, 20, 23], [38 + b, 19, 23], [39 + b, 19, 23], [40 + b, 20, 22]], "lea");
  const torso = () => {
    const pid = spans([[22, 18, 24], [23, 17, 25], [24, 16, 26], [25, 16, 26], [26, 15, 26], [27, 15, 26], [28, 15, 26], [29, 16, 26], [30, 16, 25], [31, 16, 25], [32, 17, 25], [33, 17, 25], [34, 17, 25]].map(([y, a, c]) => [y + b, a, c]), "tun", 0, true);
    det(16, 29 + b, ["L"], pid);   // the shirt's lacing at the front
    // the quiver's strap (her right shoulder to her left hip): facing left it wraps her near hip, rising to the back;
    // facing right it comes down her chest from under the mantle toward the front, a brass button on it
    if (!mir) for (const [x, y] of [[17, 34], [18, 33], [19, 33], [20, 32], [21, 32], [22, 31], [23, 31], [24, 30], [25, 30]]) abs(x, y + b, ["N"], pid);
    else { for (const [x, y] of [[23, 29], [24, 30], [25, 31], [26, 32], [27, 33], [28, 34]]) abs(x, y + b, ["NL"], pid); abs(25, 31 + b, ["X"], pid); }
  };
  const belt = () => {
    const pid = spans([[35 + b, 16, 26], [36 + b, 16, 26]], "lea");
    det(16, 35 + b, ["XY"], pid, true); det(16, 36 + b, ["VW"], pid, true);   // the buckle at the front
  };
  const ponytail = () => {
    const L = [[13, 25, 28], [14, 26, 29], [15, 26, 29], [16, 26, 29], [17, 26, 30], [18, 26, 30], [19, 27, 30], [20, 27, 30], [21, 27, 30], [22, 27, 30],
      [23, 28, 30], [24, 28, 30], [25, 28, 30], [26, 28, 29], [27, 29, 29]];
    const pid = spans(L.map(([y, a, c]) => [y + b, a + (y >= 22 ? sw : 0), c + (y >= 22 ? sw : 0)]), "hai");
    det(26, 15 + b, ["KMN"], pid, true);   // the leather tie
    for (const [y, x] of [[17, 28], [18, 28], [19, 29], [20, 28], [21, 29], [23, 29], [24, 29], [25, 29]]) det(x + (y >= 22 ? sw : 0), y + b, ["u"], pid);   // strand gaps
  };
  const sleeveBow = (off) => spans([[24, 19, 22], [25, 18, 22], [26, 18, 21], [27, 17, 21], [28, 17, 20], [29, 16, 20], [30, 16, 19]].map(([y, a, c]) => [y + b, a, c]), "tun", off >= 0 ? 1 : off, false, true);
  const forearmBow = (off) => {   // the bracer forward from the elbow to the fist (the fist holds still with the bow)
    spans([[31 + b, 13, 18], [32 + b, 10, 16], [33, 10, 12]], "lea", off);
    spans([[32, 6, 9], [33, 6, 9], [34, 6, 9]], "skn", off);   // the bow fist, a plain closed 4 x 3, the grip above and below
  };
  const mantle = () => {
    const pid = spans([[21, 18, 24], [22, 16, 26], [23, 15, 27], [24, 15, 27], [25, 14, 27], [26, 14, 27], [27, 14, 27]].map(([y, a, c]) => [y + b, a, c]), "cap", 0, true);
    det(14, 28 + b, ["c.cb.bb.ba.ba"], pid, true);   // the dagged hem
    det(17, 22 + b, ["WX"], pid, true); det(17, 23 + b, ["V"], pid);   // the gold clasp at the throat
    det(22, 23 + b, ["b"], pid); det(23, 24 + b, ["b"], pid); det(24, 25 + b, ["a"], pid);   // a fold over the shoulder
    if (mir) { abs(24, 25 + b, ["X"], pid); abs(26, 26 + b, ["Y"], pid); }   // brass studs on her RIGHT (near) shoulder
  };
  const feather = () => {   // on the cap's RIGHT side, sweeping up and back
    const rows = [[2, 33, "43"], [3, 32, "432"], [4, 31, "10Z"], [5, 30, "10Z"], [6, 29, "10Z"], [7, 28, "10Z"], [8, 27, "0Z"], [9, 26, "0Z"]];
    for (const [y, x, s] of rows) det(x, y + b, [s], 900, true);
  };
  const head = () => {
    // the skin: brow, nose proud of everything, the lips, the chin, the neck
    const skin = mask(13, 12 + b, [
      "...########...",
      "...#######....",
      "..########....",
      "..########....",
      "..#########...",
      "##########....",
      "..########....",
      "..########....",
      "..#######.....",
      "...#####......",
      "....####......",
    ], "skn");
    // the hair: over the crown, a lock across the forehead, back over the ear to the nape
    const hair = mask(13, 12 + b, [
      "..#############",
      "...##.....#####",
      "...........####",
      ".........######",
      "..........#####",
      "..........#####",
      "..........####.",
      "...........##..",
    ], "hai");
    det(23, 15 + b, ["u"], hair); det(25, 16 + b, ["u"], hair); det(24, 18 + b, ["u"], hair);   // strand gaps
    det(22, 16 + b, ["q"], skin); det(22, 17 + b, ["p"], skin);   // the ear
    if (!mir) {   // her LEFT eye: the brow cocked up, the eye open under it, only the outer lash; the smirk's lifted corner
      abs(16, 14 + b, ["xw~"], hair);
      abs(16, 15 + b, ["sr@"], skin);
      abs(16, 16 + b, st.blink ? ["qq@"] : ["9=@"], skin);
      abs(18, 17 + b, ["^"], skin);
      abs(17, 18 + b, ["~q"], skin);
      abs(15, 19 + b, ["~~"], skin);
      abs(15, 20 + b, ["rs"], skin);
    } else {      // her RIGHT eye: the fringe as a low level brow, the heavy lid, the long low side of the smirk
      abs(27, 14 + b, ["wvv"], hair);
      abs(27, 15 + b, ["@@@"], skin);
      abs(27, 16 + b, st.blink ? ["@@q"] : ["=9q"], skin);
      abs(27, 17 + b, ["^"], skin);
      abs(28, 19 + b, ["~~~"], skin);
      abs(29, 20 + b, ["s"], skin);
    }
  };
  const cap = () => {
    const crown = spans([[3, 25, 26], [4, 23, 27], [5, 21, 27], [6, 20, 27], [7, 18, 27], [8, 17, 27], [9, 16, 27], [10, 15, 27]].map(([y, a, c]) => [y + b, a, c]), "cap", 0, true);
    det(25, 3 + b, ["_"], crown);
    spans([[8 + b, 27, 29], [9 + b, 27, 30], [10 + b, 28, 30], [11 + b, 26, 29]], "cap");   // the back brim, upturned
    spans([[10 + b, 15, 27]], "lea");   // the leather band
    const peak = spans([[11 + b, 13, 25], [12 + b, 14, 21]], "cap");   // the peak forward over her eyes
    det(15, 12 + b, ["aaaaaaa"], peak);   // its dark underside
  };
  const bow = (off) => {
    const SX = 12, OFF = (y) => (y <= 10 ? 0 : y <= 13 ? 1 : y <= 16 ? 2 : y <= 22 ? 3 : y <= 43 ? 4 : y <= 49 ? 3 : y <= 52 ? 2 : y <= 55 ? 1 : 0);
    const pid = ++pidN;
    for (let y = 10; y <= 56; y++) det(SX, y, ["'"], pid);
    const DK = { T: "S", S: "R", R: "Q", Q: "P" }, d = (s) => (off ? [...s].map((c) => DK[c] || c).join("") : s);
    for (let y = 9; y <= 57; y++) {
      const tip = y === 9 || y === 57, grip = y >= 30 && y <= 36;
      const s = tip ? "RQ" : grip ? (y === 30 || y === 36 ? "NML" : "ONM") : (y % 7 === 3 ? "TRQ" : "TSQ");
      const o = OFF(y), x = tip ? SX : SX - o - 2;
      // the stave keeps its lit face on the left facing either way
      det(x, y, [grip || tip ? s : d(s)], pid, true);
    }
    det(SX + 1, 8, ["P"], pid); det(SX + 1, 58, ["P"], pid);   // the horn nocks
  };

  // ======== the order ========
  if (!mir) {
    hipArm(-1); cloak(); quiver(); fletch(); legFwd(-1); legBack(0); skirt(); torso(); belt(); pouch();
    ponytail(); sleeveBow(0); feather(); mantle(); head(); cap(); bow(0); forearmBow(0);
  } else {
    bow(-1); forearmBow(-1); sleeveBow(-1); cloak(); quiver(); pouch(); legBack(-1); legFwd(0); skirt(); torso(); belt();
    ponytail(); fletch(); hipArm(0); mantle(); head(); cap(); feather();
  }

  // ======== shade every volume from its own edges, then the outline ========
  const g = Array.from({ length: H }, () => Array(W).fill("."));
  const same = (x, y, pid) => x >= 0 && y >= 0 && x < W && y < H && cells[y][x] && cells[y][x].pid === pid;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = cells[y][x]; if (!c) continue;
    if (c.ch) { g[y][x] = c.ch === "_" ? "." : c.ch; continue; }
    const L = !same(x - 1, y, c.pid), R = !same(x + 1, y, c.pid), T = !same(x, y - 1, c.pid), B = !same(x, y + 1, c.pid);
    let t = 2;
    if (L) t = 3;
    if (T) t = L ? 4 : 3;
    if (R) t = 1;
    else if (c.wide && !same(x + 2, y, c.pid)) t = Math.min(t, 1);
    if (R && (B || c.rim)) t = 0;
    else if (B && !L) t = Math.max(1, t - 1);
    t = Math.max(0, Math.min(4, t + c.off));
    g[y][x] = RAMP[c.mat][t];
  }
  return ink(g.map((r) => r.join("")));
};

// the idle, in the front's rhythm (300 ms a frame): rest, the hair and hem swing with the breath, the breath held,
// the hair settles and she blinks
const loop = (dir) => [draw(dir), draw(dir, { br: 1, sway: 1 }), draw(dir, { br: 1 }), draw(dir, { blink: 1 })];
export const CLIPS = { idle: { ms: 1200, frames: loop("L") }, right: { ms: 1200, frames: loop("R") } };
