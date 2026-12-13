// Aldric colour trial 1 (owner, 2026-12-13: "I was thinking blue instead of red ... just all the red turned blue").
// A recolour only: every clip of hero-rig-aldric.js and its cutscene file (cut clips prefixed cut_), red letters -> blue
// at the same darkness (dark, body, lit). Nothing else changed.
import * as B from "./hero-rig-aldric.js";
import * as C from "./hero-rig-aldric-cut.js";
export const BLUE = { r: "#1d2a63", R: "#2c4a9a", P: "#4870c4" };
export const LEGEND = { ...B.LEGEND, ...BLUE };
export const FX = B.FX;
export const CLIPS = { ...B.CLIPS, ...Object.fromEntries(Object.entries(C.CLIPS).map(([k, v]) => ["cut_" + k, v])) };
