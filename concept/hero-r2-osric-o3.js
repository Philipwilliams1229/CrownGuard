// Hero style round 2: Brother Osric the Lantern, attempt O3 ("the detailed RPG style").
// A stout friar turned three-quarters to our right, weight on the near foot set forward: the gold flanged mace held
// up and out in the near fist, the far hand resting on his belly, a small brass lantern hung from the rope belt.
// Shaded as today's fig-friar.js is: one sun from the upper left, the habit's own ramp (lit left rim, body, shaded
// right side) with a tinted dark line round every part; more tone steps in small clusters for folds and the belly.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, attempt O3";
export const NOTE = "A stout, smiling friar turned three-quarters, foot forward: the flanged gold mace raised ready in his near fist, the other hand on his belly, a little lantern swinging at his hip. Today's habit, skin and gold ramps, lit from the upper left, with folds, a twisted rope belt, a gold cross and sandals.";
export const LEGEND = {
  // the habit (brown wool, today's ramp): shine, lit, body, shade, deep shade; K its tinted dark line
  "1": "#c27c46", H: "#a56736", h: "#86502f", d: "#662c20", D: "#4a1e18", K: "#2d1218",
  // skin: shine, lit, body, shade, deep; O its line; c the cheeks' blush; m the lips, M the smile's line
  W: "#ffe4b8", L: "#ffce95", S: "#e8b48a", s: "#c78c76", z: "#9e6766", O: "#5c2a26", c: "#ef9a86", m: "#c8706a", M: "#6a2228",
  // the eyes: white, pupil, catch-light
  e: "#f4eee4", E: "#2a1c2c", I: "#ffffff",
  // the tonsure's hair, greying: grey lit, body, shade; Q its line
  g: "#c4b6a4", G: "#86705c", q: "#684c4a", Q: "#362420",
  // the rope belt: lit, body, shade; X its line. C/k the undershirt's collar
  R: "#fff7d0", r: "#e4dcc4", x: "#b4a68a", X: "#6e5a40", C: "#ece8dc", k: "#b8ae9c",
  // gold (mace head, pommel, cross, lantern): shine, lit, body, shade; U its line
  "*": "#fffbe2", y: "#fff68d", Y: "#e8c860", u: "#c19b47", U: "#5a3c14",
  // the iron collar under the mace's head: lit, body, line
  T: "#d8dce6", i: "#9aa2b0", j: "#4a4e5e",
  // the haft's wood: lit, body; V its line
  a: "#a97c48", w: "#6a4424", V: "#2e1a0e",
  // the sandals: strap, sole
  B: "#5a3418", b: "#8c5e2e",
  // the lantern's glass: bright, warm
  F: "#fff0b0", f: "#ffb84a",
};
// 54 x 62. Rows 3-20 the head (bald dome, grey ring of hair low at the sides), 20-25 the cowl, 38-41 the
// rope belt, 40-48 the lantern, 57-61 the sandals; the mace stands at columns 2-15.
const BASE = [
  "......................................................",
  "......................................................",
  ".......UU.............................................",
  "......U*uU..............OOOOOO........................",
  "......UyuU............OOWWWWLLOO......................",
  ".....UUyuUU..........OWWWWWLLLSSSO....................",
  "....UyyYYYuU........OWWWWLLLLSSSSsO...................",
  "..UUy*YYYYuuUU......OWWWLLLLSSSSSssO..................",
  "..Uyy*yYYYYuuU.....OWWWLLLSSSSSSSssO..................",
  "..UUuyYYYYYuUU.....QQWLLLSSSSSSSSssO..................",
  "....UYYYYYuuU.....QggGLSSqqSSSSqqSsG..................",
  ".....UuYYuuU.....QgGGqLSqSSSSLSSSqsgQ.................",
  "......UUUUU......QgGLsOSSeIESLSeESsGQ.................",
  "......jTij.......QGqLzOSSeEESSseESsqQ.................",
  "......jiij.......QgGSsOccSsSSLzScSssO.................",
  "......VawV.......QGqOsSSSSSSSssSSsszO.................",
  "......VawV........QGqOSSSSSmSSSmssszO.................",
  "......VawV.........QQOSSSSSSMMMsssszO.................",
  ".......VawV.........OSSSSSSSSmSsssszO.................",
  ".......VawV..........OsssSSSSSsssszO..................",
  ".......VawV........KKKKOOzzzzzzzzOO...................",
  ".......VawV.....KKK111KkCCCCCCCCCkKKK.................",
  "........VawV...KK11111hKkCCCCCCkkKddDK................",
  "........VawV..K1dKKKhhhhhxhhhhxhddddDK................",
  "........VawV.K1HddDKdddhhhxhhxhddddKKKK...............",
  "........VawV.K1HddDKKKKdddddUddKKKKdDDKK..............",
  ".........VawV1HhddDKhhhKKKKUyUKdddddDDKK..............",
  ".........VawV1HhddDKhhhhhhUyYuUhdddddDDKK.............",
  ".........VawVHHhddDKhHHHhhhUuUhhdddKKKKKKK............",
  ".........VawVHhhddDKH11HHhhUuUhhhdKHHHddDK............",
  "..........VawVhhddDKH1HHHHdhUhhhhKHhhhddDK............",
  "..........VXrXhhddDKhHHHHhhdhhhOOOOhhdddDK............",
  "..........VXK11HhdKhhhHHhhhhhhOLLSsOhhddDK............",
  "..........VaKDDDDDKhhhhhhhhhhhOLSSzOddKKKK............",
  "...........OLLLSOKKhhhhhhhhhdhOSSssOKKdDDK............",
  "...........OWLSsOhhhhhhhhhhdhhhOOOOddddDDK............",
  "...........OSzSzOhhhhhdddddddhhhhhdddddDDK............",
  "...........OLSssOXXXXddddddddddhhhddXXXXDK............",
  "............OOOOHxRrxXXXXXXXXXXXXXXXRrxRK.............",
  "............VawVHrxRrRrxRrxRXRRrXRrxxRrxK.............",
  "............VawVHXXXXxRrxRrxXRrxXxRrXXXXX.............",
  "............VawVHhhhhXXXXXXXXrxxXXXXdDDUU.............",
  ".............VawVhhhhhhhhhhhhXXXdddddDUyYU............",
  ".............VUUVhhhhhhhhhdhXRXRXddddUuYYuU...........",
  ".............UyYUhHdhhhhhhdhXRXRXddddUFFfuU...........",
  ".............UYuUhHdhhhhhhdXrXhXrXdDdUFffuU...........",
  "............KHUUhhHdhhhhhhdXRXhXRXdDdUfffuU...........",
  "............KHHHhhHdhhhhhdhXxXhXxXdDdUuYYuU...........",
  "............KHHHhHdhhhhhhdhXrXhXrXddDdUUUU............",
  "............KHHHhHdhhhhhhdXRXhhhXRXdDddDDK............",
  "............KHHHhHdhhhhhhdXRXhhhXRXdDddDDK............",
  "............KHHHhHdhhhhhhhXrXhhhXrXdDddDDK............",
  "...........KHHHhhHdhhhhHdhXrXhhhxhxdDdddDDK...........",
  "...........KHHHhhHdhhhhHdhxhxhhhhhhdDdddDDK...........",
  "...........KdddddddddddHdhhhhhhhhhhdDdddDDK...........",
  "..........KddddddddddddddhhhhhhhhhhddDddDDK...........",
  "..........KKKKKKKKKKKKKhdhhhdhhhdhhhdDddDDK...........",
  ".............OLLSO.....KKddddddddddddDdddDDK..........",
  "............OLBBBsO......KKKKKKKKKKKKKKKKKKK..........",
  "...........OLLSSSssO...........OBBBO..................",
  "...........OWsLsLszO..........OSsSszO.................",
  "...........VbbbbbbbV..........VbbbbbV.................",
];
// the breath: the head and the raised mace settle a pixel into the cowl
const down = (f) => shift(f, 0, 19, 0, 1);
// a blink: the eyes close to a lid line (a smiling squint)
const blink = (f) => put(f, 25, 12, ["SSS...SS", "ssz...zs"]);
// the lantern's flame flickers
const flick = (f) => swap(swap(swap(f, "F", "#"), "f", "F"), "#", "f");
// the lantern swings a pixel toward us on its hook
const swing = (f) => nudge(f, 37, 42, 42, 48, 1, 0);
export const CLIPS = {
  idle: { ms: 1700, frames: [BASE, flick(BASE), down(BASE), swing(flick(down(BASE))), swing(down(blink(BASE))), flick(BASE)] },
};
