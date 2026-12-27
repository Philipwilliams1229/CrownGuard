// ============ THE WORLD MAP: Ashcrown's skin (the wild volcanic island; in no chapter) ============
// A placeholder for a later expansion (notes/campaign-and-map.md "The new continent"). Dark basalt and ash, a scoria cone, live
// lava in the crater and down the lobes' seams, wind-bent scrub low on the wet west side, black sand in the coves.
// Basalt from the Crownlands patch's BAS ramp (style-crown-r2.js); the rest new, kept in the house's flat steps.
import { R, hx } from "../kit/core.js";

export default {
  id: "ash", name: "Ashcrown", season: "summer", ink: hx("#18141a"),
  ground: {
    base: R("#2a3020", "#36402a", "#465234", "#58623e", "#6a7048"),          // scrub and heath on the wet side
    alt: R("#30302a", "#3e3c34", "#4e4a40", "#625c4e", "#76705e"),           // ash plain (old falls, grassed thin)
    wet: R("#283020", "#323c28", "#3e4a30", "#4c5838", "#5a6440"),
    reed: R("#283020", "#323c28", "#3e4a30", "#4c5838", "#5a6440"),
    shore: R("#141218", "#1e1b22", "#2a262e", "#38333a", "#48424a"),         // black sand
    high: R("#30302a", "#3e3c34", "#4e4a40", "#625c4e", "#76705e"),
  },
  altK: 0.4, shoreW: 1.2, highFrom: 4,
  cone: R("#241f22", "#342c2c", "#463a36", "#5a4a42", "#6e5c50", "#84705e"), // scoria and ash, red-brown cast
  basalt: R("#121016", "#18161e", "#24222c", "#34303c", "#4a4652", "#625c68"),  // BAS: the lobes, cooled
  lava: R("#3a1410", "#6a1e14", "#a8341a", "#e0642a", "#f8a040", "#ffe08a"),    // the live seam and the crater
  rock: R("#18161e", "#24222c", "#34303c", "#4a4652", "#625c68"),
  scree: R("#2a2628", "#3a3432", "#4c443e", "#605650", "#746a60"),
  snow: R("#9a9586", "#b0aa98"),
  snowline: 99, rockSlope: 1.0, rockline: 99, treeline: 5,
  sea: R("#c8d6d4", "#6a9ea4", "#3a7488", "#25536e", "#1a3a56"),
  river: R("#8ab4b0", "#4a7e8a", "#2e5c70"),
  lake: R("#8ab4b0", "#3a6a80", "#22465e"),
  road: R("#3e3834", "#524a44", "#686058", "#7e766c", "#948a7e"),
};
