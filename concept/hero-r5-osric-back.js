// Hero style round 5, step 3 (four directions): Brother Osric seen from BEHIND, facing up the screen.
// The front (concept/hero-r5-osric-base.js) is turned three-quarters to our right; spun round 180 degrees the same
// pose faces up and a little to our LEFT, so its silhouette is the front's mirror: the mace, in his RIGHT fist as in
// the front, is now on the screen's right and on his far side; his left fist on his hip is on the screen's left, near.
// Every part keeps the front's numbers (height, head, the mace's grip and tilt), only seen from the other side, and
// lit as the front is: one sun from the upper left. The base's palette and calmer hands (small closed fists).
// From behind: the bald crown and the grey ring of the tonsure, the ears, a sliver of cheek on the left (the way he
// faces), the hood lying folded on his shoulders and hanging down his back, the habit's back with its long folds,
// the rope belt round it (its knot and ends are in front, hidden), the heels of his sandals.
import { put, shift, nudge } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, round 5, from behind";
export const NOTE = "The back of round 5's Osric: facing up the screen with the front's turn spun round, mace in his right fist (screen right, far side), left fist on his hip (screen left), the hood lying on his shoulders, the tonsure's grey ring round a bare crown.";
export const LEGEND = {
  A: "#b8774a", B: "#9c6038", C: "#86502f", D: "#6a3b22", F: "#4f2a18", N: "#2c140c",
  a: "#fbd9b4", b: "#f0c49a", c: "#e2a77e", e: "#c4845e", f: "#9c5e42", O: "#5a2c1e", r: "#ec9a84",
  g: "#b4a696", G: "#8e7a68", q: "#6a5848", Q: "#3a2c22",
  R: "#f6eed6", S: "#e0d6ba", T: "#b4a684", X: "#6e6248",
  "*": "#fffbe2", Y: "#ffe27a", y: "#e8c050", u: "#b88a2a", U: "#5a3a10",
  i: "#dce2ec", j: "#9aa2b0", k: "#646c7c",
  w: "#8e5e34", v: "#6a4424", V: "#4a2c16", Z: "#24140a",
  l: "#9a6a3c", L: "#74502c", p: "#523418", P: "#2c1a0c",
};
const BASE = [
  ".................................................",
  ".........................................U.......",
  "................OOOOO...................UiU......",
  "..............OOaaabbOO................UUjUU.....",
  ".............OaaabbbbccO..............UY*yuuU....",
  "............OaabbbbbbcceO............UYUY*yUuU...",
  "...........OaabbbbbbccceeO..........UY*UYyyUyuU..",
  "..........ObabbbbbbbcccceeO.........UYyUYyyUyuU..",
  "..........ObbbbbbbbccccceeO.........UYyUYyuUuuU..",
  "..........ObbbbbbbbbccccceO..........UuUyyuUuU...",
  "..........QgbbbbbbbbccccqqQ...........UUyuuUU....",
  ".........OQggbbbbbbbcccqqqQO...........UUUUU.....",
  "........ObQgGggggggggqGqqqQeO.........ZijjkZ.....",
  ".........OQGgGGGgGGGqGGqqqQO..........ZjkkkZ.....",
  "..........QgGqGGGqGGqGqqqqQ............ZwvZ......",
  "..........ObcqGqqGqqqGqqefO............ZwvZ......",
  "...........ObbcbbccccceeefO............ZwvZ......",
  "............ObccbbcccceefO............ZwvZ.......",
  ".............ObcbbccceefO.............ZwvZ.......",
  "............NNNNNNNNNNNNNN............ZwvZ.......",
  "..........NNNAABBBBCCCDDFNNNNNN.......ZwvZ.......",
  ".......NNABNABBBCCCCCDDDFNBCDDFNN.....ZwvZ.......",
  ".......NAABFDFFFFFFFFFFFDFCCDDDDFNN...ZwvZ.......",
  "......NAABBFABBBCCCCCCDDDFBCCDDDDDFNNNZwvZ.......",
  "......NAABBFABBBCCCCCCDDDFCCDDDDDDDNBDOaabcO.....",
  "......NABBBFABBBCCCCCCDDDFCCDDDDDDNDBDOabceO.....",
  "......NABBBBFABBCCCCCDDDFCCCDDDDDNCDBDObcefO.....",
  "......NNNNFBFABBCCCCCDDDFCCCDDNNNCCDBDOeeeeO.....",
  ".....NABBNFBBFABBCCCCDDFCCCCNNNNNDDCDZwvZ........",
  "...NABBCN.NBBFABCCCCDDFCCCCCCCCNDDDF.ZwvZ........",
  "..NABBCN..NBBBFABCCCDFCCCCCCCCDDNDDF.ZwvZ........",
  "..NABBCNOOOBBBBFABCDFCCCCCCCCCDDNDFN.ZwvZ........",
  "...NOaabbONBBBBBFFFFCCCCCCCCCCDDNNN..ZwvZ........",
  "....ObcceeONBBBBBCCDCCCCCCCCCDDDN...ZwvZ.........",
  "....NOOOOONBBBBBCCDCCCCDCCCCCDDDN...ZwvZ.........",
  "........XRRSRRSRRSRRSRRSSTSSTTTX....ZwvZ.........",
  "........XXTTXTTXTTXTTXTTXTTXXXXX....ZwvZ.........",
  "........NABBBBCCCDCCCCCDCCCCDDFN....ZwvZ.........",
  "........NABBBBCCCDCCCCCDCCCCDDFN....UUUU.........",
  "........NABBBBCCCDCCCCCDCCCCDDFN....UYyU.........",
  "........NABBBBCCCDCCCCCDCCCCDDFN.....UU..........",
  "........NABBBBCCCDCCCCCDCCCCDDFN.................",
  "........NABBBBCCCDCCCCCDCCCCDDFN.................",
  "........NABBBBCCCDBCCCCDCCCCDDFN.................",
  "........NABBBBCCCDBCCCCDBCCCDDFN.................",
  ".......NAABBBBCCCDBCCCCDBCCCDDDFN................",
  ".......NAABBBBCCCDBCCCCDBCCCDDDFN................",
  ".......NAABBBBCCCDBCCCCDBCCCDDDFN................",
  ".......NAABBBBCCCDBCCCCDBCCCDDDFN................",
  ".......NAABBBBCCCDBCCCCDBCCCDDDFN................",
  ".......NAABBBBCCCDBCCCCCDBCCCDDDFN...............",
  ".......NAABBBBCCCDBCCCCCDBCCCDDDFN...............",
  ".......NAABBBBCCCDBCCCCCDBCCCDDDFN...............",
  ".......NAABBBBCCCDBCCCCCDBCCCDDDFN...............",
  ".......NAABBBBCCCCDBCCCCCDBCCCDDDFN..............",
  ".......NBBBBBDDDDDDDDDDDDDDDDDDDFFN..............",
  ".......NNNNNNNNNNNNNNNNNNNNNNNNNNNN..............",
  "...........OcbcO.........OccfO...................",
  ".........OOLLLLLOO.....OOLLLLLOO.................",
  ".........OabbcceeO......ObcceefO.................",
  ".........PPpLLLpPP......PpLLLpPP.................",
];
// the breath (the front's rhythm and timing): everything above the rope belt (row 35) down a pixel; the mace's lower
// haft and pommel, beside the habit, go down with the fist
const down = (f) => shift(nudge(f, 34, 34, 48, 41, 0, 1), 0, 33, 0, 1);
// the chuckle seen from behind (the front's beat on frames 1-2): his shoulders hunch, the head sinks a pixel into
// the hood's roll
const hunch = (f, dy = 0) => nudge(f, 8, 2 + dy, 28, 17 + dy, 0, 1);
// the sun runs along the mace's flange (the front's glint, on the same flange)
const glint = (f) => put(f, 40, 4, ["Y*"]);
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, hunch(glint(BASE)), hunch(down(BASE), 1), down(BASE), down(BASE), BASE] },
};
