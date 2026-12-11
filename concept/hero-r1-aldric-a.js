// Hero style round 1 (art/briefs/hero-style.md): Sir Aldric, attempt A ("straight").
// The reference's recipe: facing us, a big head (~40% of the height), a short wide body, stubby legs,
// flat fills with one shadow tone, a near-black line only where shapes meet.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, attempt A";
export const NOTE = "The reference's toy knight recipe on Aldric: a big open-faced helm with a gold brow band and a red plume, a red surcoat with a gold crown on the chest, a kite shield in red and gold, the longsword held upright clear of the face.";

export const LEGEND = {
  K: "#1c1820",                 // near-black: gaps where shapes meet
  M: "#b8c0d0", m: "#78809a", W: "#eef2f8",   // steel: fill, shadow, shine
  G: "#f0c040", g: "#b07c20",   // gold: fill, shadow
  R: "#d0303c", r: "#86202e",   // red (surcoat, cape, plume, shield): fill, shadow
  L: "#6a4428",                 // leather belt
  S: "#f2bc8e", s: "#c88a62",   // skin: fill, shadow under the helm's brim
  H: "#6a4026",                 // brows (his brown hair)
  E: "#22161c",                 // eyes
  B: "#eef2f8", b: "#9aa4b8",   // blade: lit edge, far edge
};

// rows 1-20 the head (plume, helm, face, gorget), 21-39 the body, 40-50 the legs; feet on the last row
const BASE = [
  "............................................",
  ".....................RRRr...................",
  "...................RRRRRRr..................",
  "..................RRRRRRRRr.................",
  "...................rRRRRrrr.................",
  ".......B..........MMMGGMmm..................",
  ".......Bb.......MWWMMMMMMMmm................",
  ".......Bb......MWMMMMMMMMMMmm...............",
  ".......Bb.....MWMMMMMMMMMMMMmm..............",
  ".......Bb.....MMMMMMMMMMMMMMmm..............",
  ".......Bb.....GGGGGGGGGGGGGGgg..............",
  ".......Bb.....MMssssssssssssmm..............",
  ".......Bb.....MMSSSSSSSSSSSSmm..............",
  ".......Bb.....MMSSSSSSSSSSSSmm..............",
  ".......Bb.....MMSHHHSSSSSHHSmm..............",
  ".......Bb.....MMSSEESSSSEESsmm..............",
  ".......Bb.....MMSSEESSSSEESsmm..............",
  ".......Bb.....MMSSSSSSSSSSssmm..............",
  ".......Bb......MMsSSSSSSSsmmm...............",
  ".......Bb.......MmsSSSSSsmm.................",
  ".......Bb.......KMMMMMMMmmK.................",
  ".......Bb..MMMMMRMMMMMMMmmrrMMMMm...........",
  ".......Bb.MWWMMMmRMMMMMmmRrMMMMMmm..........",
  ".......Bb.MWMMMMmRRRRRRRRRrMMMMmmm..........",
  ".......Bb.MMMMMmmRRRRRRRRRrMMMmmmm..........",
  ".......Bb.GGGGGGgRRGRGRGRRrGGGGGGg..........",
  ".......Bb.MMmKRRRRRGGGGgRRrrGGGGGGGGGGGGg...",
  ".......Bb.MMmKRRRRRGGGggRRrrGWRRRRGRRRRRg...",
  "....G..Bb.gMmKRRRRRRRRRRRRrrGRRRRRGRRRrrg...",
  "....GGGGGGgMmKRRRRRRRRRRRRrrGRRRRRGRRRrrg...",
  ".......MMMMMmKRRRRRRRRRRRRrrGGGGGGGGGGGGg...",
  "......mMWMMmmKLLLLLLGGGGLLLLGRRRRRGRRRrrg...",
  "......KmmmmmKrLLLLLLGGGgLLLLGRRRRRGRRRrrg...",
  ".......LL.RrrrKGRRRRRRRRRRrrGRRRRRGRRRrrg...",
  ".......Gg.RrrrKGRRRRRRRRRRrrrGRRRRGRRRrg....",
  ".........RrrrrKGRRRRRKKRRRrrrGRRRRGRRrrg....",
  ".........RrrrrKGRRRRRKKRRRrrrrGRRRGRrrg.....",
  ".........RrrrrKGRRRRRKKRRRrrrrGRRRGRrrg.....",
  ".........RrrrrKGRRRRRKKRRRrrrrrGRRGrrg......",
  ".........RrrrrGGGGGGGKKGGGggggrrGRGrg.......",
  ".........RrrrrKMMMmmKKKKMMMmmrrrrGg.........",
  "........RrrrrrKMMMmm....MMMmmrrrrrR.........",
  "........RrrrrrKMWMmm....MWMmmrrrrrR.........",
  "........RrrrrrKMMMmm....MMMmmrrrrrR.........",
  "........RrrrrrKMmmmm....mmmmmrrrrrR.........",
  "........RrrrrrKMMMmm....MMMmmrrrrrR.........",
  ".......RRrrrrrKMMMmm....MMMmmrrrrRR.........",
  "...............MMMmm....MMMmm...............",
  "...............MMMmm....MMMmm...............",
  "..............MMMMMm....MMMMMm..............",
  ".............KmmmmmK....KmmmmmK.............",
];

// a breath: everything above the waist (row 30, just over the belt) down one pixel and back
const BREATH = shift(BASE, 0, 30, 0, 1);
// the plume sways one pixel back on the breath's low point
const SWAY = nudge(BREATH, 18, 2, 27, 4, 1, 0);
// a blink: the eyes close to a line of brow colour
const BLINK = put(BASE, 18, 15, ["ss....ss", "SS....SS"]);

export const CLIPS = { idle: { ms: 1600, frames: [BASE, BREATH, SWAY, BLINK] } };
