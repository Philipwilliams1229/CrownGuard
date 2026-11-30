// Ironford's water: the shared palettes and small helpers (builder W; ported from concept/ovi5-water.js).
// Nothing here touches the game: pure data and tiny functions.
import { DAY } from "../../../data/sun.js";
export { clamp, sstep, hs, vn, bay } from "../field.js";
export const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
export const pal = (...a) => a.map(hex);
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
// the approved water's ramp (waterlook / overhaul water.js), unchanged: the water's language is not ours to change
export const WA = pal("#18384a", "#1f4a5a", "#28606c", "#33787c", "#46908a", "#68aa98", "#96c6ac");
export const FOAM = hex("#f2f4e6"), FOAM2 = hex("#cfe2da"), SKY = hex("#a8ccc4");
// Iron's own materials: slate-blue masonry, cold rock, late-autumn moor turf (olive going to straw), rust bracken
export const SLATE = pal("#1f2429", "#323941", "#4a535d", "#66717c", "#8794a0", "#b0bcc4");
export const WARMST = pal("#3a342e", "#574d42", "#76695a", "#988a74", "#b8a98c", "#d4c8aa");
export const ROCK = pal("#1c2024", "#2c3238", "#434a52", "#5d6670", "#7b858e", "#9ca6ac");
export const ITURF = pal("#2a3322", "#3a4630", "#4c5a3a", "#66714a", "#848a58", "#a49e6a");
export const GRAN = pal("#4a5054", "#697072", "#8a9090", "#aaaea6", "#c8cac0", "#e4e4d8");
export const CAST = pal("#4e4a44", "#6e695f", "#8c8678", "#aaa392", "#c6bfab", "#e0d9c4");
export const RUST = pal("#4a2a1a", "#6a3c20", "#8a5428", "#a8723a");
export const MOSS = hex("#4a5a36"), WEED = hex("#34462e");
export const hour = () => {
  const warm = DAY.on ? DAY.warm || 0 : 0, rose = DAY.tone === "rose";
  return { warm, tint: rose ? hex("#6a5a7a") : hex("#7a6a62"), glit: rose ? hex("#ffc0a0") : hex("#ffc870"), hot: hex(DAY.col || "#ffffff"), shadeTint: rose ? hex("#2a2050") : warm > 0.4 ? hex("#2a2050") : hex("#14262e") };
};
export const faceTone = (fnx, fny) => {
  const L = DAY.L, l = Math.hypot(L[0], L[1]) || 1, lit = (fnx * L[0] + fny * L[1]) / l;
  return Math.max(1.85, 2.35 + lit * 1.45 + (fny > 0 ? 0.65 * fny : 0));
};

// ---- the edge kinds, Iron's: quay = a dressed-stone embankment wall (A), cut = rock gorge face (B), lip = moor turf,
// reeds = dead reed and bracken margin. `ST` is the option's style table.
export const KI_LIP = 0, KI_CUT = 1, KI_REEDS = 2, KI_QUAY = 3;
