// ============ HUD ICONS ============
// The battle HUD's little pictures, drawn as pixel grids so they sit on the
// same blocky grid as the sprites: every icon is a few rows of letters, one
// letter per art pixel, ringed in the game's ink. An icon is one <path> a
// colour, worked out the first time it shows and then kept: the HUD renders
// again on every kill, and handed the same elements React skips over them
// (as a <rect> a run, icons were seven in eight of a battle's page elements).

import { memo } from "react";
import { CASTLE_MARK, CASTLE_PAL } from "../castleMark.js";
import { starPixels, starArtSize } from "../starArt.js";

const PAL = {
  k: "#241a26",                                   // ink
  c: "#fff3d2", C: "#e8dcc0", s: "#b8ab92",       // cream, bone, bone shade
  Y: "#f0d27a", y: "#d8b34a", o: "#b8902e", d: "#8a6a24",   // gold, light to dark
  R: "#e0574c", r: "#a8363c", p: "#f29a8a",       // heart red, its shade, its shine
  S: "#c9c2b2", t: "#a19a8a", T: "#7c7566",       // castle stone
  w: "#8a6440", W: "#5a3a22",                     // oak
  g: "#9ad06a", G: "#5e9a44",                     // leaf green
  b: "#8ab8e0", B: "#4e78b0",                     // steel blue
  v: "#c8a4f0", V: "#7a52b0",                     // arcane violet, light and deep
};

// rows of colours (`at(row, x)`, nothing for a gap) as one path a colour: each run of equal pixels a box
// one pixel tall. No two boxes overlap, so the order they are painted in never shows.
const paths = (rows, at) => {
  const by = new Map();
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const col = at(row, x);
      if (!col) { x++; continue; }
      let x2 = x + 1;
      while (x2 < row.length && at(row, x2) === col) x2++;
      by.set(col, `${by.get(col) || ""}M${x} ${y}h${x2 - x}v1H${x}z`);
      x = x2;
    }
  });
  return [...by].map(([col, d]) => <path key={col} d={d} fill={col} />);
};

const DRAWN = new Map();   // a grid's rows (each icon has its own, and one palette) -> its paths
function Grid({ rows, size, title, style, pal = PAL }) {
  const h = rows.length, w = rows[0].length;
  if (!DRAWN.has(rows)) DRAWN.set(rows, paths(rows, (row, x) => (row[x] === "." ? null : pal[row[x]] || PAL[row[x]])));
  return (
    <svg width={Math.round((size * w) / h)} height={size} viewBox={`0 0 ${w} ${h}`}
      style={{ shapeRendering: "crispEdges", display: "block", flexShrink: 0, ...style }}
      aria-hidden={title ? undefined : "true"} role={title ? "img" : undefined}>
      {title && <title>{title}</title>}
      {DRAWN.get(rows)}
    </svg>
  );
}

const icon = (rows) => memo(function Icon({ size = 16, title, style }) {
  return <Grid rows={rows} size={size} title={title} style={style} />;
});

export const CoinIcon = icon([
  "...kkkkkk...",
  "..kYYYYYYk..",
  ".kYccYYYYyk.",
  "kYcYYkkYYyok",
  "kYYYkYYkYyok",
  "kYYYkYYYYyok",
  "kYYYkYYYYyok",
  "kYYYkYYkYyok",
  "kyYYYkkYYyok",
  ".kyyyyyyyok.",
  "..kooooook..",
  "...kkkkkk...",
]);

export const HeartIcon = icon([
  ".kkk...kkk.",
  "kRRRk.kRRRk",
  "kRppRkRRRrk",
  "kRpRRRRRRrk",
  "kRRRRRRRRrk",
  ".kRRRRRRrk.",
  "..kRRRRrk..",
  "...kRRrk...",
  "....krk....",
  ".....k.....",
]);

// the game's castle mark (ui/castleMark.js): the same castle everywhere
export const CastleIcon = memo(function CastleIcon({ size = 16, title, style }) {
  return <Grid rows={CASTLE_MARK} size={size} title={title} style={style} pal={CASTLE_PAL} />;
});

export const SkullIcon = icon([
  "..kkkkkk..",
  ".kccccCCk.",
  "kccccccCCk",
  "kckkcCkkCk",
  "kckkcCkkCk",
  "kcccckCCsk",
  ".kcccCCsk.",
  "..kckCksk.",
  "..kkkkkk..",
]);

export const SwordIcon = icon([
  "........kkk",
  ".......kcck",
  "......kcCk.",
  ".....kcCk..",
  "..k.kcCk...",
  "..kkcCk....",
  "...kCk.....",
  "..kwkkk....",
  ".kwk.......",
  "kWk........",
  "kk.........",
]);

// physical damage on a tower's banner: a 9 x 9 blade, drawn to read at 2x
export const BladeIcon = icon([
  "......kk.",
  ".....kcck",
  "....kcCk.",
  ".k.kcCk..",
  ".kYcCk...",
  "..kYk....",
  ".kwk.....",
  "kwk......",
  "kk.......",
]);

// an arcane orb: magic damage, the blade's partner on a tower's banner
export const MagicIcon = icon([
  "...kkk...",
  "..kvvvk..",
  ".kvcvvVk.",
  "kvcvvvvVk",
  "kvvvvvVVk",
  "kvvvvVVVk",
  ".kvVVVVk.",
  "..kVVVk..",
  "...kkk...",
]);

export const BoltIcon = icon([
  "....kkkk",
  "...kYYk.",
  "..kYYk..",
  ".kYYkkkk",
  "kYYYYYYk",
  "kkkkYYk.",
  "..kYYk..",
  ".kYk....",
  "kkk.....",
]);

// Ysolde's two spells: a flake of ice, a flame
export const SnowIcon = icon([
  "....kkk....",
  ".kk.kck.kk.",
  ".kckkckkck.",
  "..kbkckbk..",
  "kkkkbcbkkkk",
  "kccccccccck",
  "kkkkbcbkkkk",
  "..kbkckbk..",
  ".kckkckkck.",
  ".kk.kck.kk.",
  "....kkk....",
]);

export const FlameIcon = icon([
  "....kk.....",
  "....kRk....",
  "...kRRk.k..",
  "..kRRYkkRk.",
  "..kRYYRRRk.",
  ".kRRYYYRRRk",
  ".kRYYcYYRRk",
  ".kRYccYYYRk",
  ".krRYccYRrk",
  "..krRYYRrk.",
  "...kkkkkk..",
]);

export const PlayIcon = icon([
  "kk......",
  "kck.....",
  "kcck....",
  "kccck...",
  "kcccck..",
  "kccccck.",
  "kcccccsk",
  "kcccccsk",
  "kccccsk.",
  "kcccsk..",
  "kccsk...",
  "kcsk....",
  "kck.....",
  "kk......",
]);

export const PauseIcon = icon([
  "kkkk..kkkk",
  "kcck..kcck",
  "kcck..kcck",
  "kcck..kcck",
  "kcck..kcck",
  "kcck..kcck",
  "kcck..kcck",
  "kcsk..kcsk",
  "kcsk..kcsk",
  "kkkk..kkkk",
]);

// one, two or three chevrons: the three gears of the game clock
const SPEED = {
  0.5: [".....", ".....", "kk...", "kck..", "kcsk.", "kck..", "kk...", "....."],
  1: ["kk...", "kck..", "kcck.", "kccck", "kcsck", "kcsk.", "kck..", "kk..."],
  2: ["kk..kk...", "kck.kck..", "kcckkcck.", "kccckccck", "kcsckcsck", "kcskkcsk.", "kck.kck..", "kk..kk..."],
  4: ["kk..kk..kk...", "kck.kck.kck..", "kcckkcckkcck.", "kccckccckccck", "kcsckcsckcsck", "kcskkcskkcsk.", "kck.kck.kck..", "kk..kk..kk..."],
};
export const SpeedIcon = memo(function SpeedIcon({ speed = 1, size = 14 }) {
  return <Grid rows={SPEED[speed] || SPEED[1]} size={size} />;
});

export const HammerIcon = icon([
  "kkkkkkkkkk.",
  "kcSSSSSStkk",
  "kSSSSSSSttk",
  "kkkkwwkkkkk",
  "...kwWk....",
  "...kwWk....",
  "...kwWk....",
  "...kwWk....",
  "...kwWk....",
  "...kkkk....",
]);

export const LockIcon = icon([
  "..kkkk..",
  ".kSkkTk.",
  ".kk..kk.",
  "kkkkkkkk",
  "kYYYYYyk",
  "kYYkkYok",
  "kYYkkYok",
  "kyyyyook",
  "kkkkkkkk",
]);

export const CloseIcon = icon([
  "kk.....kk",
  "kck...kck",
  ".kck.kck.",
  "..kckck..",
  "...kck...",
  "..kckck..",
  ".kck.kck.",
  "kck...kck",
  "kk.....kk",
]);

export const ChevronUp = icon([
  "...kkk...",
  "..kccck..",
  ".kccccck.",
  "kccccccck",
  "kkkkkkkkk",
]);
export const ChevronDown = icon([
  "kkkkkkkkk",
  "kccccccck",
  ".kccccck.",
  "..kccck..",
  "...kkk...",
]);

export const FlagIcon = icon([
  "kk......",
  "kWkkkkk.",
  "kWkRRRRk",
  "kWkRRRrk",
  "kWkRRrk.",
  "kWkkkk..",
  "kWk.....",
  "kWk.....",
  "kWk.....",
  "kkk.....",
]);

export const ShieldIcon = icon([
  "kkkkkkkkk",
  "kbbbbbBBk",
  "kbcbbbbBk",
  "kbbbbbbBk",
  "kbbbbbbBk",
  ".kbbbbBk.",
  ".kbbbbBk.",
  "..kbbBk..",
  "...kBk...",
  "....k....",
]);

export const InfoIcon = icon([
  ".kkkkk.",
  "kbbcbbk",
  "kbbbbBk",
  "kbbcbBk",
  "kbbcbBk",
  "kbbcbBk",
  ".kkkkk.",
]);

// The campaign star (owner, 2026-11-26: "B1 fuller"): sculpted per size by ../starArt.js, a rounded
// gold dome lit from the upper left with a cream shine; unearned, the same star sunk into slate. Drawn a
// step larger than its box (the outline sits inside the grid) with the overflow taken back by margins,
// so every layout keeps the footprint the old 17 x 16 star had.
const STAR_GROW = 1.12;
const STARS = new WeakMap();   // starArt's own cached grid -> its paths
export const StarIcon = memo(function StarIcon({ size = 16, lit = true, socket, style }) {
  const pix = starPixels(starArtSize(size * STAR_GROW), lit, socket);
  if (!STARS.has(pix)) STARS.set(pix, paths(pix.px, (row, x) => row[x]));
  const S = size * STAR_GROW, m = (size - S) / 2;
  return (
    <svg width={S} height={S} viewBox={`0 0 ${pix.w} ${pix.h}`} aria-hidden="true"
      style={{ shapeRendering: "crispEdges", display: "block", flexShrink: 0, margin: m, ...style }}>
      {STARS.get(pix)}
    </svg>
  );
});

// a hero's medal of valor: a red ribbon over a steel disc with a gold boss. A hero's own
// currency (their level at a won map's end), never the campaign's gold star (owner, 2026-11-26)
export const ValorIcon = icon([
  "kkkk...kkkk",
  "kRRrk.kRRrk",
  ".kRRrkRRrk.",
  "..kRRrRrk..",
  "...kRRrk...",
  "...kkkkk...",
  "..kbcbbBk..",
  ".kbcbbbbBk.",
  ".kbbbYbbBk.",
  ".kbbYyobBk.",
  ".kbbbobBBk.",
  "..kBbbBBk..",
  "...kkkkk...",
]);

// a wizard's staff, its forked head holding a glowing orb: the Court Wizards
export const StaffIcon = icon([
  "...kkkkk..",
  "..kvvcvvk.",
  ".kkVvvvVkk",
  ".kwkVVVkwk",
  ".kwkkkkkwk",
  "..kwwwwwk.",
  "...kkwkk..",
  "....kwk...",
  "....kwk...",
  "....kWk...",
  "....kWk...",
  "....kkk...",
]);

// a hay-fork, tines up: the Levy, the militia's drilling
export const PitchforkIcon = icon([
  "kbk.kbk.kbk",
  "kbk.kbk.kbk",
  "kbk.kbk.kbk",
  "kbkkkbkkkbk",
  ".kbbbbbbbk.",
  "..kkkbkkk..",
  "....kwk....",
  "....kwk....",
  "....kwk....",
  "....kWk....",
  "....kkk....",
]);

// an arrow in flight, head up and to the right: the wall archers, a volley
const ARROW = [
  "......kkkkk.",
  "......kYYYk.",
  ".......kYYk.",
  "......kWkYk.",
  ".....kWk.kk.",
  "....kWk.....",
  "...kWk......",
  "kkkWk.......",
  "kcWk........",
  "kcck........",
  "kkk.........",
];
export const ArrowIcon = icon(ARROW);
// the ballista's bolt: the same flight, a steel head
export const BallistaIcon = icon(ARROW.map((r) => r.replace(/Y/g, "b")));
// a butt with its gold in the middle: a shot that seeks the heart
export const TargetIcon = icon([
  "...kkkkk...",
  ".kkRRRRRkk.",
  ".kRcccccRk.",
  "kRcRRRRRcRk",
  "kRcRcccRcRk",
  "kRcRcYcRcRk",
  "kRcRcccRcRk",
  "kRcRRRRRcRk",
  ".kRcccccRk.",
  ".kkRRRRRkk.",
  "...kkkkk...",
]);
