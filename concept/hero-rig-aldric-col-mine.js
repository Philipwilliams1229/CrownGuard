// Aldric colour trials 3-5, the lead's own (owner, 2026-12-13: "wanna give me 3 of your own color variations too?").
// Recolours only of every clip in hero-rig-aldric.js + its cutscene file (via -col-blue.js's CLIPS); the navy line unchanged.
// Render one with hero-style-render.mjs mod=concept/hero-rig-aldric-col-mine-<black|forest|bronze>.js
import * as B from "./hero-rig-aldric.js";
export const SCHEMES = {
  // blackened steel, a brighter gold, a richer crimson
  black: { d: "#2c3240", m: "#4a5265", l: "#737d92", w: "#b4bccb", g: "#a87d22", G: "#e8bb48", r: "#5e0f1d", R: "#9a1f30", P: "#c83a48" },
  // today's steel and gold, the cloth a deep forest green
  forest: { r: "#1c3d2a", R: "#2d6343", P: "#4a8d5e" },
  // bronze armour, deep teal cloth, silver trim where the gold was
  bronze: { d: "#6b4a2e", m: "#a0723f", l: "#cfa063", w: "#f0d9a8", r: "#0f3c45", R: "#1d6670", P: "#3a8f96", g: "#8592a5", G: "#dde5f1" },
};
export const legendFor = (k) => { const L = { ...B.LEGEND, ...SCHEMES[k] }; L.x = L.w; return L; };
