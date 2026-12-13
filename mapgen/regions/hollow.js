// ============ THE WORLD MAP: the Hollowfen's skin (stage 1: ramps, season, materials) ============
// Tones from the approved patch, concept/worldmap/style-hollow-r2.js (P.fen, sedge, ochre, rust, downs, reed, mud,
// stone, road, sea, fenW, chan). Early autumn fen: dark olive, ochre and rust in broad patches, black-green water
// with a pale edge line (THE ONE MAP rule 1).
import { R, INK } from "../kit/core.js";

export default {
  id: "hollow", name: "The Hollowfen", season: "autumn", ink: INK,
  ground: {
    base: R("#303d2a", "#3a4830", "#455436", "#52603c", "#606c44"),          // fen
    alt: R("#4c4a2a", "#625a30", "#786c38", "#8c7e42", "#a0904e"),           // ochre
    wet: R("#283024", "#323c2a", "#3e4830", "#4a5436", "#58603e"),           // sedge
    reed: R("#283222", "#36422a", "#4a5432", "#5e663a", "#727842"),          // reedG: the green reed (the ochre reed read as rings)
    shore: R("#3a3228", "#4a4032", "#5a503e", "#6c624c", "#80765c"),         // mud
    high: R("#4a5030", "#5c6036", "#6e7040", "#82804a", "#949054"),          // downs
  },
  flats: R("#4e4a3c", "#686250", "#847c64", "#a0977a", "#b8ae90"),           // the tidal flats: pale buff mud-sand
  altK: 0.36, shoreW: 1.1, highFrom: 3.2,
  rust: R("#4e2e1c", "#643a22", "#7a4828", "#8e5832", "#a06a3e"),
  rock: R("#3a3836", "#52504a", "#6a675e", "#827e72", "#9a9586", "#b0aa98"),
  scree: R("#52504a", "#6a675e", "#827e72", "#9a9586"),
  snow: R("#9a9586", "#b0aa98"),
  snowline: 99, rockSlope: 1.0, rockline: 99, treeline: 99,
  sea: R("#8e9a84", "#5a7a70", "#3a5c5e", "#28444c", "#1a2e36"),
  river: R("#8e9a84", "#34483c", "#22342c"),                                 // chan, with the pale edge
  lake: R("#8e9a84", "#263a31", "#182822"),                                  // fenW
  road: R("#3e3a32", "#545044", "#6a6654", "#807a66", "#958e76", "#a8a088"), // cobble
};
