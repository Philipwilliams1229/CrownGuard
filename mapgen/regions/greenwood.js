// ============ THE WORLD MAP: the Greenwood's skin (stage 1: ramps, season, materials) ============
// Tones from the approved patch, concept/worldmap/style-greenwood-r2.js (MEAD3, SEA5, RIV3, LAKE3, WETM, REED, SAND,
// ROCK, DIRT). Summer meadow; three flat greens in broad shapes; sandy bays; the delta's wet meadow and reed.
import { R, INK } from "../kit/core.js";

export default {
  id: "greenwood", name: "The Greenwood", season: "summer", ink: INK,
  ground: {
    base: R("#467a31", "#558d38", "#68a043", "#7fb04c"),                     // MEAD3: the meadow
    alt: R("#38662c", "#467a31", "#558d38", "#68a043"),                      // LUSH: the broad darker shapes
    wet: R("#3c5b30", "#4b6c35", "#5b7d3c", "#6d8e46"),                      // WETM: wet meadow
    reed: R("#435a2f", "#566f36", "#6c8340", "#86954c", "#a3a65c"),          // REED: the delta's reed beds
    shore: R("#b19868", "#c6ad7a", "#d8c18e", "#e6d3a4"),                    // SAND: the bays
    high: R("#50562c", "#666c36", "#7e8042", "#96944f"),                     // rough grass on the fells' feet
  },
  altK: 0.3, shoreW: 1.6, highFrom: 7,
  rock: R("#342f30", "#4b4543", "#635b56", "#7d746b", "#988e82", "#b3a998", "#cdc4b0"),
  scree: R("#635b56", "#7d746b", "#988e82", "#b3a998"),
  snow: R("#94a2c4", "#bcc8e0", "#dde4f0", "#f4f6fb"),
  snowline: 15, rockSlope: 0.95, rockline: 14, treeline: 12,
  sea: R("#e6f5ec", "#8fd4c4", "#4daeae", "#2d7d99", "#1f4a6c"),             // SEA5: foam, pale teal, teal, blue, navy
  river: R("#9ad4c6", "#4f9eac", "#347f98"),                                 // RIV3
  lake: R("#86c4b6", "#4a90a0", "#2e6a86"),                                  // LAKE3
  road: R("#80623e", "#987850", "#ae8e62", "#c3a477", "#d5b98d"),            // DIRT
};
