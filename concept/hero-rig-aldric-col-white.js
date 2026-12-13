// Aldric colour trial 2 (owner, 2026-12-13: "one where the armour is like a lighter whiter color with the blue").
// Trial 1's blue, and the steel lifted toward white (dark, body, light, glint), the navy line unchanged. Recolour only.
import * as T from "./hero-rig-aldric-col-blue.js";
export const STEEL_W = { d: "#8e9ab0", m: "#c3ccd9", l: "#e5eaf1", w: "#ffffff" };
export const LEGEND = { ...T.LEGEND, ...STEEL_W, x: STEEL_W.w };
export const FX = T.FX;
export const CLIPS = T.CLIPS;
