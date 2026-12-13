// ============ THE WORLD MAP: the Rimewater's skin (stage 1: ramps, season, materials) ============
// Tones from the approved patch, concept/worldmap/style-rime-r2.js (SNOW, ROCK, GRAV, SEA, SEAB, MILK, ROAD, INK).
// Winter: snow in flat tones, rock by the rock rule, a navy sea with a white waterline, milky glacial rivers.
import { R, hx } from "../kit/core.js";

export default {
  id: "rime", name: "The Rimewater", season: "winter", ink: hx("#1a1626"),
  ground: {
    base: R("#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),          // SNOW
    alt: R("#5c6497", "#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3"),           // the blue-violet lee
    wet: R("#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),
    reed: R("#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),
    shore: R("#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4"),         // GRAV: shingle at the waterline
    high: null,
  },
  altK: 0.22, shoreW: 0.9, highFrom: 99, allSnow: true,
  rock: R("#2b2735", "#423b4a", "#5b5260", "#776c74", "#978a8e"),
  scree: R("#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4"),
  snow: R("#5c6497", "#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),
  // where the cold country is NOT under snow (fix round 1): tundra on the floors, fell on the slopes
  tundra: R("#3e4034", "#4a4c3c", "#5e5e48", "#767254", "#8c8662"),
  fell: R("#3a3432", "#4c4540", "#605850", "#776d62", "#8c8174"),
  ice: R("#4c6894", "#7898c0", "#a6c6de", "#cfe6f2", "#eef9fd"),                // glacier ice: blue in the crevasses
  snowline: 0, rockSlope: 0.65, rockline: 99, treeline: 9,
  sea: R("#eef5fb", "#5690a8", "#24506f", "#1b3a58", "#142a43"),             // the waterline, then SEAB
  river: R("#a8d4cc", "#5aa0a4", "#2f6c79"),                                 // MILK
  lake: R("#a8d4cc", "#356c88", "#1b3a58"),
  road: R("#6d6f90", "#8587a6", "#9ea1bc", "#b8bbd0", "#d0d3e2"),            // packed snow
};
