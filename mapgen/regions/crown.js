// ============ THE WORLD MAP: the Crownlands' skin (stage 1: ramps, season, materials) ============
// Tones from the approved patch, concept/worldmap/style-crown-r2.js (RAMP: GRASS, PAST, MOOR, BRACK, SHING, ROCK,
// SCREE, SNOW, ROAD; WATER, the reference water). Early autumn: olive turf, brown moor on the high ground.
import { R, INK } from "../kit/core.js";

export default {
  id: "crown", name: "The Crownlands", season: "autumn", ink: INK,
  ground: {
    // round 2 (owner: blend the Crownlands and the meadow; the Crownlands clearly autumn): tawny, not the Greenwood's green
    base: R("#4a3e24", "#64522c", "#7e6a36", "#988442", "#ae9a52"),          // autumn grass, tawny
    alt: R("#4a4628", "#5e5a30", "#76703a", "#8e8644", "#a49c52"),           // the olive-ochre pasture shapes
    wet: R("#2e3220", "#3a3e24", "#444a28", "#50562c", "#5c6232"),           // BANK: damp ground by the water
    reed: R("#435a2f", "#566f36", "#6c8340", "#86954c", "#a3a65c"),          // (the delta's head: the Greenwood's reed)
    shore: R("#5a564e", "#767064", "#928a7a", "#aca390", "#c2baa4"),         // SHING
    high: R("#3a2c2a", "#544036", "#6c5640", "#84704c", "#9a8858"),          // MOOR
  },
  altK: 0.35, shoreW: 1.0, highFrom: 8,
  rock: R("#2c2830", "#443e46", "#5e5658", "#7e746c", "#9e9282"),
  scree: R("#44403f", "#5e5852", "#7a7268", "#988e7e", "#b0a692"),
  snow: R("#6e7ca0", "#94a2c4", "#bcc8e0", "#dde4f0", "#f4f6fb"),
  snowline: 19, rockSlope: 0.85, rockline: 16, treeline: 15,
  // the farm country's fields (the patch's STUB, PLOU, GREEN, PAST) and the hedge between them
  fields: [R("#6a5530", "#8a7040", "#a88e50", "#c0a662", "#d4bc78"), R("#3e4628", "#525e30", "#687438", "#808a44", "#989e52"),
    R("#432e22", "#5a3e2e", "#72523a", "#88684a", "#9a7a58"), R("#36452a", "#4a5c30", "#5e7238", "#768844", "#8e9e52"),
    R("#3e4628", "#525e30", "#687438", "#808a44", "#989e52"), R("#6a5530", "#8a7040", "#a88e50", "#c0a662", "#d4bc78")],
  hedge: R("#1e2616", "#2a3420", "#36452a"),
  sea: R("#d8e6e2", "#8cbab0", "#5e9894", "#2c6274", "#1a3c56"),             // WATER: the reference water
  river: R("#d8e6e2", "#5e9894", "#3e7a82"),
  lake: R("#d8e6e2", "#3e7a82", "#224e66"),
  road: R("#625a52", "#7c7368", "#988e80", "#b2a796", "#c8bdaa"),            // ROAD: paving
};
